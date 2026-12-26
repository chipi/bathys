"""The sample under sample/ holds every shape the schemas allow, and the named cases
(sample/README.md). Run with `python -m pytest scripts/tests`."""

from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

import pytest
from jsonschema import Draft202012Validator
from referencing import Registry, Resource

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))
import content_check  # noqa: E402
import roots  # noqa: E402

SAMPLE = REPO / "sample" / "content"
SCHEMAS = roots.schema_dir()
# `if`, `not`, `contains`, `dependentSchemas` and `propertyNames` restate a rule about fields that
# are declared elsewhere; they add nothing for the sample to hold.
BRANCHES = ("allOf", "anyOf", "oneOf")
# Optional properties at the top of a file there is one of: the sample cannot hold them and lack
# them at once.
ONCE = {"bathys:glossary#/properties/checked"}


def read(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


class Coverage:
    def __init__(self, content: Path):
        self.content = content
        self.schemas = {p.name.removesuffix(".schema.json"): read(p) for p in schema_files()}
        self.registry = Registry().with_resources(
            (s["$id"], Resource.from_contents(s)) for s in self.schemas.values()
        )
        self.declared: dict[str, str] = {}
        self.present: set[str] = set()
        self.absent: set[str] = set()
        self.values: set[tuple[str, str]] = set()
        self.enums: dict[tuple[str, str], str] = {}
        self.optional: set[str] = set()
        for schema in self.schemas.values():
            self.declare(schema, schema["$id"] + "#")

    def declare(self, schema, at: str) -> None:
        if not isinstance(schema, dict):
            return
        for value in schema.get("enum", [schema["const"]] if "const" in schema else []):
            self.enums[at, json.dumps(value)] = f"{at}: value {json.dumps(value)}"
        for name, sub in schema.get("properties", {}).items():
            self.declared[f"{at}/properties/{name}"] = name
        for where, sub in children(schema, at):
            self.declare(sub, where)

    def resolve(self, ref: str, at: str):
        target = ref if not ref.startswith("#") else at.split("#")[0] + ref
        uri, _, pointer = target.partition("#")
        found = self.registry.contents(uri)
        for part in pointer.strip("/").split("/") if pointer.strip("/") else []:
            found = found[part]
        return found, f"{uri}#{pointer}"

    def valid(self, schema, instance, at: str) -> bool:
        if isinstance(schema, dict) and "$ref" in schema and schema["$ref"].startswith("#"):
            schema, at = self.resolve(schema["$ref"], at)
        return Draft202012Validator(schema, registry=self.registry).is_valid(instance)

    def walk(self, schema, instance, at: str, path: tuple, document) -> None:
        if not isinstance(schema, dict):
            return
        if "$ref" in schema:
            found, where = self.resolve(schema["$ref"], at)
            self.walk(found, instance, where, path, document)
        for value in schema.get("enum", [schema["const"]] if "const" in schema else []):
            if type(instance) is type(value) and instance == value:
                self.values.add((at, json.dumps(value)))
        if isinstance(instance, dict):
            named = schema.get("properties", {})
            for name, sub in named.items():
                point = f"{at}/properties/{name}"
                if name not in instance:
                    self.absent.add(point)
                    continue
                self.present.add(point)
                if point not in self.optional and self.removable(document, path + (name,)):
                    self.optional.add(point)
                self.walk(sub, instance[name], point, path + (name,), document)
            extra = schema.get("additionalProperties")
            if isinstance(extra, dict):
                for name in instance.keys() - named.keys():
                    self.walk(
                        extra,
                        instance[name],
                        f"{at}/additionalProperties",
                        path + (name,),
                        document,
                    )
        if isinstance(instance, list):
            prefix = schema.get("prefixItems", [])
            for k, item in enumerate(instance):
                if k < len(prefix):
                    where = f"{at}/prefixItems/{k}"
                    self.walk(prefix[k], item, where, path + (k,), document)
                elif "items" in schema:
                    self.walk(schema["items"], item, f"{at}/items", path + (k,), document)
        for word in BRANCHES:
            for k, sub in enumerate(schema.get(word, [])):
                where = f"{at}/{word}/{k}"
                if word == "allOf" or self.valid(sub, instance, where):
                    self.walk(sub, instance, where, path, document)
        if "if" in schema:
            word = "then" if self.valid(schema["if"], instance, at) else "else"
            self.walk(schema.get(word), instance, f"{at}/{word}", path, document)

    def removable(self, document, path: tuple) -> bool:
        """Whether the whole document stays valid without this property: it is optional here."""
        kind, content = document
        copy = json.loads(json.dumps(content))
        holder = copy
        for step in path[:-1]:
            holder = holder[step]
        del holder[path[-1]]
        schema = self.schemas[kind]
        return Draft202012Validator(schema, registry=self.registry).is_valid(copy)

    def run(self) -> list[str]:
        faults = []
        kinds = read(SCHEMAS / "kinds.json")
        documents = []
        for kind in kinds["catalogue"] + kinds["written"]:
            found = sorted((self.content / kind).glob("*.json"))
            if not found:
                faults.append(f"kind '{kind}': no record in the sample")
            documents += [(kind, read(p)) for p in found]
        for name in content_check.SINGLE_FILES:
            path = self.content / f"{name}.json"
            if path.is_file():
                documents.append((name, read(path)))
            else:
                faults.append(f"single file '{name}.json': not in the sample")
        for kind, document in documents:
            schema = self.schemas[kind]
            self.walk(schema, document, schema["$id"] + "#", (), (kind, document))
        for point in sorted(self.declared.keys() - self.present):
            faults.append(f"{point}: the property never appears")
        for point in sorted(self.optional - self.absent - ONCE):
            faults.append(f"{point}: optional, and present in every record that could hold it")
        faults += [
            f"{self.enums[key]} never appears" for key in sorted(self.enums.keys() - self.values)
        ]
        relations = {
            r.get("relation") for _, d in documents if isinstance(d, dict) for r in related(d)
        }
        for rule in read(SCHEMAS / "relations.json"):
            if rule["name"] not in relations:
                faults.append(f"relation '{rule['name']}': no record uses it")
        return faults


def schema_files() -> list[Path]:
    return sorted(SCHEMAS.glob("*.schema.json"))


def related(document: dict):
    return document.get("relations", [])


def children(schema: dict, at: str):
    for word in ("properties", "$defs"):
        for name, sub in schema.get(word, {}).items():
            yield f"{at}/{word}/{name}", sub
    for word in ("items", "additionalProperties", "then", "else"):
        if isinstance(schema.get(word), dict):
            yield f"{at}/{word}", schema[word]
    for word in (*BRANCHES, "prefixItems"):
        for k, sub in enumerate(schema.get(word, [])):
            yield f"{at}/{word}/{k}", sub


def records(kind: str) -> list[dict]:
    return [read(p) for p in sorted((SAMPLE / kind).glob("*.json"))]


def test_the_sample_holds_everything_the_schemas_allow() -> None:
    faults = Coverage(SAMPLE).run()
    assert not faults, "\n".join(faults)


@pytest.fixture
def copy(tmp_path: Path) -> Path:
    shutil.copytree(SAMPLE, tmp_path / "content")
    return tmp_path / "content"


def change(path: Path, edit) -> None:
    document = read(path)
    edit(document)
    path.write_text(json.dumps(document), encoding="utf-8")


def test_it_fails_when_an_optional_property_loses_its_only_absence(copy: Path) -> None:
    without = [p for p in (copy / "place").glob("*.json") if "where" not in read(p)]
    assert len(without) == 1
    change(without[0], lambda d: d.update(where="Somewhere made up"))

    assert Coverage(copy).run() == [
        "bathys:place#/properties/where: optional, and present in every record that could hold it"
    ]


def test_it_fails_when_an_enum_value_loses_its_only_use(copy: Path) -> None:
    used = [p for p in (copy / "species").glob("*.json") if read(p)["kind"] == "reptile"]
    assert len(used) == 1
    change(used[0], lambda d: d.update(kind="fish"))

    assert Coverage(copy).run() == [
        'bathys:species#/properties/kind: value "reptile" never appears'
    ]


def test_it_fails_when_a_kind_has_no_record(copy: Path) -> None:
    shutil.rmtree(copy / "feature-article")
    assert "kind 'feature-article': no record in the sample" in Coverage(copy).run()


def test_the_named_cases_are_in_the_sample() -> None:
    pictures = read(SAMPLE / "pictures.json")
    articles, stories, places = records("science-article"), records("story"), records("place")
    rows = [p["cases"] for a in articles for p in a.get("parts", []) if "cases" in p]
    assert any(len({r[0] for r in table}) < len(table) for table in rows), "rows that begin alike"
    assert any("hero" not in s for s in stories), "a story with no picture"
    assert any(a["state"] == "planned" for a in articles), "a planned article"
    assert any(a.get("reviewed") is False for a in articles + stories), "an unreviewed piece"
    assert any("missing-" in r["file"] for r in pictures.values()), "a missing picture file"
    assert any("end_year_unknown" in r for r in records("mission") + records("asset"))
    assert any(
        r.get("own") and r["licence_id"] == "all-rights-reserved" for r in pictures.values()
    ), "the owner's photograph"
    assert any(abs(p.get("position", {}).get("lon", 0)) == 180 for p in places), "the antimeridian"
    text = "".join(p.read_text(encoding="utf-8") for p in SAMPLE.rglob("*.json"))
    for script, first, last in (("Cyrillic", "Ѐ", "ӿ"), ("Greek", "Ͱ", "Ͽ"), ("kana", "ぁ", "ヿ")):
        assert any(first <= c <= last for c in text), script


def test_the_sample_shows_a_todo_of_each_category(tmp_path: Path) -> None:
    import todo_list

    words = todo_list.WORDS
    items = todo_list.Items(SAMPLE)
    todo_list.entries(items)
    todo_list.written_pieces(items)
    found = {item[0] for item in items}
    if sum(todo_list.unchecked(read(p)) for p in todo_list.content_files(SAMPLE)):
        found.add(words["notes"]["checkDates"]["category"])
    assert set(words["categories"]) <= found
