"""List everything that is not finished: python scripts/todo_list.py [--root DIR] [--out FILE].

The content is the folder of scripts/roots.py; with --root, the content/ of that tree.

Two readings. The gaps the pages print a TODO note for are found in the content, and a TODO written
by hand is found in the content and the source. The notes' words are
web/src/lib/strings/todo.json, which the pages read too.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import roots  # noqa: E402

REPO = roots.REPO
WORDS = json.loads((REPO / "web/src/lib/strings/todo.json").read_text("utf-8"))
# The "See it now" rows that a route serves; every other row has nothing measured behind it.
MEASURED = json.loads((REPO / "web/src/lib/components/science/measured.json").read_text("utf-8"))
ENTRY_KINDS = ("asset", "mission", "organization", "place", "species")
# The figures the page draws by code.
DRAWN = (
    "year",
    "below",
    "weeks",
    "window",
    "curves",
    "lamps",
    "layers",
    "columns",
    "colourdepth",
    "balloon",
    "partials",
    "squares",
    "depths",
    "depthrecords",
    "heads",
    "overlap",
    "walls",
    "squeeze",
    "bulges",
    "orbits",
    "rays",
    "vertical",
    "dives",
    "bump",
    "atlantic",
    "crowded",
    "sinking",
    "bounce",
    "stripes",
    "choices",
    "core",
    "reach",
    "coast",
    "equator",
    "reefbelt",
)
OUT = "docs/wip/todo.md"

SOURCE_TREES = (
    ("web/src", (".ts", ".svelte", ".css", ".html", ".js")),
    ("ocean/bathys_ocean", (".py",)),
    ("scripts", (".py", ".sh", ".mjs")),
)
# The files that hold the convention itself.
OWN = (
    "web/src/lib/strings/todo.json",
    "web/src/lib/strings/todo.ts",
    "web/src/lib/components/ui/Todo.svelte",
    "scripts/todo_list.py",
)
WRITTEN = re.compile(r"\bTODO\b(?:\s*·\s*([a-z]+)\s*:)?[\s:]*(.*)")


class Items(list):
    def __init__(self, content: Path):
        super().__init__()
        self.content = content

    def note(self, key, what, page, file, **values):
        note = WORDS["notes"][key]
        action = re.sub(r"\{(\w+)\}", lambda m: str(values.get(m[1], "")), note["action"])
        self.append((note["category"], what, page, file, action))


def read(path: Path):
    return json.loads(path.read_text("utf-8"))


def listed_as(root: Path, content: Path, path: Path) -> str:
    """The name a row gives a file: a content file's is content/..., wherever that folder is."""
    if path.is_relative_to(content):
        return f"content/{path.relative_to(content).as_posix()}"
    return path.relative_to(root).as_posix()


def pieces(content: Path, folder: str):
    for path in sorted((content / folder).glob("*.json")):
        yield path.stem, read(path), f"content/{folder}/{path.name}"


def single(content: Path, name: str) -> dict:
    path = content / f"{name}.json"
    return read(path) if path.exists() else {}


def entries(items: Items) -> None:
    content = items.content
    records = {**single(content, "pictures"), **single(content, "graphics")}
    missions = {ident: d for ident, d, _ in pieces(content, "mission")}
    for kind in ENTRY_KINDS:
        for ident, d, file in pieces(content, kind):
            page = f"/atlas/{kind}/{ident}"
            name = d["name"]
            picture = d.get("pic") or (
                ident if kind == "asset" else next(iter(d.get("gallery", [])), None)
            )
            if picture not in records:
                items.note("entryPicture", name, page, file, name=name)
            if d.get("lede") == WORDS["noEntry"]:
                items.note("placeEntry", name, page, file)
            relation = {"asset": "used", "organization": "run_by"}.get(kind)
            linked = {
                m["name"]
                for m in missions.values()
                for r in m.get("relations", [])
                if r["relation"] == relation and r["to_id"] == ident
            }
            named = [f["value"] for f in d.get("facts", []) if f["key"].startswith("mission_")]
            for mission in dict.fromkeys(named):
                if mission not in linked:
                    items.note("missionEntry", f"{mission} ({name})", page, file)


def review(items: Items, d: dict, what: str, page: str, file: str) -> None:
    if not d.get("reviewed"):
        items.note("review", what, page, file)


def written_pieces(items: Items) -> None:
    content = items.content
    for ident, d, file in pieces(content, "story"):
        page = f"/stories/{ident}"
        if not d.get("hero"):
            items.note("storyOpening", d["title"], page, file)
        review(items, d, d["title"], page, file)
    for ident, d, file in pieces(content, "science-section"):
        if not d.get("opener"):
            items.note("sectionOpener", d["name"], f"/science/{ident}", file)
    for ident, d, file in pieces(content, "science-article"):
        section = f"/science/{d['section']}"
        title = d["title"]
        if d["state"] == "planned":
            items.note("plannedArticle", title, section, file)
            continue
        page = f"{section}/{ident}"
        if not d.get("hero"):
            items.note("articleOpening", title, page, file)
        for part in d.get("parts", []):
            key = part.get("fig")
            figure = d.get("figs", {}).get(key)
            if figure is not None and key not in DRAWN and not figure.get("picture"):
                items.note("figure", f"{title}: {part['h']}", page, file)
        for row in (d.get("live") or {}).get("rows", []):
            if row["label"] not in MEASURED:
                items.note("measure", f"{title}: {row['label']}", page, file)
        review(items, d, title, page, file)
    places = {ident: d for ident, d, _ in pieces(content, "place")}
    for ident, d, file in pieces(content, "feature-article"):
        page = f"/atlas/place/{ident}/story"
        if not d.get("hero"):
            items.note("featureOpening", d["title"], page, file)
        size = places.get(ident, {}).get("size", [])
        if len(size) == 3 and size[1] and any(b["type"] == "scale" for b in d.get("body", [])):
            items.note("scaleLength", d["title"], page, f"content/place/{ident}.json")
        review(items, d, d["title"], page, file)
    glossary = single(content, "glossary")
    if glossary:
        review(items, glossary, "Glossary", "/science/glossary", "content/glossary.json")


def unchecked(value) -> int:
    """The sources under ``value`` that record no day they were checked."""
    if isinstance(value, list):
        return sum(unchecked(v) for v in value)
    if not isinstance(value, dict):
        return 0
    own = int({"id", "label", "url"} <= value.keys() and "checked" not in value)
    return own + sum(unchecked(v) for v in value.values())


def content_files(content: Path):
    yield from sorted(content.rglob("*.json"))


def source_files(root: Path, content: Path):
    yield from content_files(content)
    for tree, suffixes in SOURCE_TREES:
        for path in sorted((root / tree).rglob("*")):
            parts = path.relative_to(root).parts
            if (
                path.suffix in suffixes
                and path.is_file()
                and ".test." not in path.name
                and "tests" not in parts
                and path.relative_to(root).as_posix() not in OWN
            ):
                yield path


def by_hand(root: Path, items: Items) -> None:
    for path in source_files(root, items.content):
        file = listed_as(root, items.content, path)
        for number, line in enumerate(path.read_text("utf-8").splitlines(), 1):
            found = WRITTEN.search(line)
            if found:
                action = found[2].strip(" \"',") or "say what has to be done"
                items.append(
                    (found[1] or "unsorted", "Written by hand", "", f"{file}:{number}", action)
                )


def collect(root: Path, content: Path) -> Items:
    items = Items(content)
    entries(items)
    written_pieces(items)
    count = sum(unchecked(read(path)) for path in content_files(content))
    if count:
        items.note("checkDates", "Every list of sources", "/library", "content/", count=count)
    for key, note in WORDS["notes"].items():
        if note.get("runtime"):
            items.note(key, note["runtime"], "", "web/src/lib/strings/todo.json")
    by_hand(root, items)
    return items


def cell(text: str) -> str:
    return re.sub(r"([|*_\[\]<>])", r"\\\1", text)


def render(items: Items) -> str:
    counts = Counter(item[0] for item in items)
    order = [c for c in WORDS["categories"] if c in counts]
    order += sorted(set(counts) - set(order))
    lines = [
        "# The TODO list",
        "",
        "Generated by `scripts/todo_list.py` (`make todo`); it is not edited by hand. A row is one",
        "thing that is not finished: its page, its file and what has to be done. A release build",
        "prints no TODO note.",
        "",
        "## Count by category",
        "",
        "| Category | Count |",
        "|---|---|",
        *(f"| {category} | {counts[category]} |" for category in order),
        f"| all | {len(items)} |",
    ]
    for category in order:
        lines += ["", f"## {category.capitalize()}", ""]
        lines += ["| What | Page | File | To do |", "|---|---|---|---|"]
        for _, what, page, file, action in sorted(i for i in items if i[0] == category):
            where = f"`{page}`" if page else "none of its own"
            lines.append(f"| {cell(what)} | {where} | `{file}` | {cell(action)} |")
    return "\n".join(lines) + "\n"


def default_out() -> Path:
    """Beside the content it lists, in the content repository; on the sample, under .build/."""
    content = roots.content_dir()
    if content.is_relative_to(REPO):
        return REPO / ".build" / "todo.md"
    return content.parent / OUT


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--root", type=Path)
    parser.add_argument("--out", type=Path)
    args = parser.parse_args(argv)
    root = (args.root or REPO).resolve()
    content = (args.root / "content") if args.root else roots.content_dir()
    # On the error stream: the output is the list itself.
    roots.report(sys.stderr, content=content)
    text = render(collect(root, content.resolve()))
    out = args.out or (root / OUT if args.root else default_out())
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text, encoding="utf-8")
    sys.stdout.write(text)
    return 0


if __name__ == "__main__":
    sys.exit(main())
