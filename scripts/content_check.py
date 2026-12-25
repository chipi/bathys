"""Check the curated files: python scripts/content_check.py [--no-source-check] [--content DIR]."""

import argparse
import json
import sys
from pathlib import Path

from jsonschema import Draft202012Validator
from referencing import Registry, Resource


def load(path, faults, where):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        faults.append(f"{where}: cannot be read: {error}")
        return None


def validators(schema_dir):
    schemas = {
        path.name.removesuffix(".schema.json"): json.loads(path.read_text(encoding="utf-8"))
        for path in sorted(schema_dir.glob("*.schema.json"))
    }
    registry = Registry().with_resources(
        (s["$id"], Resource.from_contents(s)) for s in schemas.values()
    )
    # A kind is a schema file beside the shared "entry" one, so a new kind needs no code.
    return {
        kind: Draft202012Validator(s, registry=registry)
        for kind, s in schemas.items()
        if kind != "entry"
    }


def sources_faults(entry):
    known = {s["id"] for s in entry["sources"]}
    if not known:
        yield "source", "the entry has no source for its text"
    for fact in entry["facts"]:
        if not fact["sources"]:
            yield "fact", f"fact '{fact['key']}' has no source"
    for video in entry.get("videos", []):
        if video.get("sample"):
            yield "sample", f"video '{video['title']}' is marked sample"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--no-source-check", action="store_true")
    parser.add_argument(
        "--content", type=Path, default=Path(__file__).resolve().parent.parent / "content"
    )
    args = parser.parse_args()

    faults, counts = [], {"schema": 0, "relation": 0, "source": 0, "fact": 0, "sample": 0}

    def fault(where, message, group=None):
        faults.append(f"{where}: {message}")
        if group:
            counts[group] += 1

    schema_dir = args.content / "_schema"
    kinds = validators(schema_dir)
    vocabulary = {
        r["name"]: r
        for r in json.loads((schema_dir / "relations.json").read_text(encoding="utf-8"))
    }
    external = (
        load(schema_dir / "external-ids.json", faults, "content/_schema/external-ids.json") or {}
    )

    entries, files = {}, 0
    for folder in sorted(p for p in args.content.iterdir() if p.is_dir() and p.name != "_schema"):
        if folder.name not in kinds:
            fault(f"content/{folder.name}", "folder has no schema", "schema")
            continue
        for path in sorted(folder.glob("*.json")):
            files += 1
            where = f"content/{folder.name}/{path.name}"
            # The file counts as present even when it does not load or validate, so one fault does
            # not cascade.
            entries[folder.name, path.stem] = None
            entry = load(path, faults, where)
            if entry is None:
                continue
            errors = sorted(
                kinds[folder.name].iter_errors(entry), key=lambda e: list(map(str, e.path))
            )
            # A failing shared schema drops what it had evaluated, so every field then also reads as
            # unexpected.
            shown = [e for e in errors if e.validator != "unevaluatedProperties"] or errors
            for error in shown:
                at = "/".join(map(str, error.path)) or "(root)"
                message = (
                    error.message if len(error.message) < 160 else f"fails '{error.validator}'"
                )
                fault(where, f"schema: {at}: {message}", "schema")
            if not errors:
                entries[folder.name, path.stem] = entry

    def exists(kind, ident):
        return (kind, ident) in entries or ident in external.get(kind, [])

    links = facts = 0
    for (kind, stem), entry in entries.items():
        if entry is None:
            continue
        where = f"content/{kind}/{stem}.json"
        if entry["id"] != stem:
            fault(where, f"id '{entry['id']}' differs from the file name", "schema")
        for what, values in (
            ("fact key", [f["key"] for f in entry["facts"]]),
            ("source id", [s["id"] for s in entry["sources"]]),
        ):
            for value in sorted({v for v in values if values.count(v) > 1}):
                fault(where, f"{what} '{value}' repeats", "schema")
        keys, listed = {f["key"] for f in entry["facts"]}, {s["id"] for s in entry["sources"]}
        facts += len(entry["facts"])
        for key in entry["card"]:
            if key not in keys:
                fault(where, f"card names fact '{key}', which the entry does not have", "relation")
        for fact in entry["facts"]:
            for source in fact["sources"]:
                if source not in listed:
                    fault(
                        where,
                        f"fact '{fact['key']}' names source '{source}', "
                        "which the file does not list",
                        "relation",
                    )
        for relation in entry["relations"]:
            links += 1
            name, to_kind, to_id = relation["relation"], relation["to_kind"], relation["to_id"]
            rule = vocabulary.get(name)
            if rule is None:
                fault(where, f"relation '{name}' is not in the vocabulary", "relation")
            elif not ({kind, "*"} & set(rule["from"]) and {to_kind, "*"} & set(rule["to"])):
                fault(where, f"relation '{name}' does not join {kind} to {to_kind}", "relation")
            if not exists(to_kind, to_id):
                fault(where, f"relation '{name}' -> {to_kind}/{to_id}: no such record", "relation")
        # A choice of picture is a link by id to a credit record, not a relation (RFC-004 §4).
        for picture in [entry[f] for f in ("pic",) if f in entry] + entry.get("gallery", []):
            links += 1
            if not exists("picture", picture):
                fault(where, f"picture '{picture}' has no credit record", "relation")
        if not args.no_source_check:
            for group, message in sources_faults(entry):
                fault(where, message, group)

    for line in faults:
        print(line)
    source_note = "off" if args.no_source_check else "on"
    print(
        f"{files} files, {facts} facts, {links} links by id; faults: {len(faults)} "
        f"(schema {counts['schema']}, reference {counts['relation']}, "
        f"facts with no source {counts['fact']}, entries with no source {counts['source']}, "
        f"sample marks {counts['sample']}); source check {source_note}"
    )
    return 1 if faults else 0


if __name__ == "__main__":
    sys.exit(main())
