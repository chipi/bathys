"""Where content, schemas, source packs and picture files are read from (RFC-019).

The schemas are a folder of this repository. Each other folder is, in this order: the one its own
setting names; else the one in the sibling clone of the content or pictures repository, as the
store's settings name it (.content-store.env, or the environment, which wins), where that folder
exists; else the made-up sample's. A relative setting is read from the repository root.
The same rule as web/scripts/roots.mjs. Standard library only: scripts/roots.py loads this file
where the extension is not installed.
"""

from __future__ import annotations

import os
import re
import sys
from pathlib import Path
from typing import TextIO

REPO = Path(__file__).resolve().parents[2]
SETTINGS_FILE = ".content-store.env"

# name: (its setting, the clone that holds it, its folder there, the sample's folder)
ROOTS = {
    "content": ("BATHYS_CONTENT_DIR", "content", "content", "sample/content"),
    "schema": ("BATHYS_SCHEMA_DIR", None, "", "schema"),
    "research": ("BATHYS_RESEARCH_DIR", "content", "docs/research", "sample/docs/research"),
    "pictures": ("BATHYS_PICTURES_DIR", "pictures", "", ".build/sample-pictures"),
    # The sample holds no mock-up: the folder is not there.
    "mockup": ("BATHYS_MOCKUP_DIR", "content", "web/mockup", "sample/web/mockup"),
}


def store_settings() -> dict[str, str]:
    found = {}
    file = REPO / SETTINGS_FILE
    if file.is_file():
        for line in file.read_text(encoding="utf-8").splitlines():
            name, equals, value = line.strip().partition("=")
            if equals and not name.startswith("#"):
                found[name.strip()] = value.strip().strip("\"'")
    found.update({k: v for k, v in os.environ.items() if k.startswith("BATHYS_STORE_") and v})
    return found


def clone(store: str) -> Path | None:
    """The sibling folder of one of the store's repositories, or None where none is named."""
    found = store_settings()
    folder = found.get(f"BATHYS_STORE_{store.upper()}_DIR", "")
    url = found.get(f"BATHYS_STORE_{store.upper()}_URL", "")
    if not folder and url:
        # As `git clone` would name it, beside this repository.
        folder = f"../{re.split('[/:]', url.rstrip('/'))[-1].removesuffix('.git')}"
    return (REPO / folder).resolve() if folder else None


def folder(name: str) -> Path:
    setting, store, inside, sample = ROOTS[name]
    if os.environ.get(setting):
        return (REPO / os.environ[setting]).resolve()
    beside = clone(store) if store else None
    if beside and (beside / inside).is_dir():
        return (beside / inside).resolve()
    return (REPO / sample).resolve()


def content_dir() -> Path:
    return folder("content")


def schema_dir() -> Path:
    return folder("schema")


def research_dir() -> Path:
    return folder("research")


def pictures_dir() -> Path:
    return folder("pictures")


def mockup_dir() -> Path:
    return folder("mockup")


def line(**used: Path) -> str:
    """Which body of content is used. ``used`` may name the folder a command line gave. No path
    here starts at the root of a disk: the line may stand in a public log."""
    content = Path(used.get("content") or content_dir()).resolve()
    if content == (REPO / ROOTS["content"][3]).resolve():
        return "content: the sample"
    if content.name == "content" and not content.is_relative_to(REPO):
        return f"content: the content repository at {os.path.relpath(content.parent, REPO.parent)}"
    return f"content: the folder {os.path.relpath(content, REPO)}"


def report(out: TextIO | None = None, **used: Path) -> None:
    """Prints the line once: a program started by one that printed it says nothing."""
    found = line(**used)
    if os.environ.get("BATHYS_ROOTS_REPORTED") in (found, "make"):
        return
    os.environ["BATHYS_ROOTS_REPORTED"] = found
    print(found, file=out or sys.stdout, flush=True)
