"""Where content, schemas, source packs and picture files are read from (RFC-019, slice 2).

Each has a setting; unset, it is the folder of this repository. A relative setting is read from the
repository root. The same settings and defaults as web/scripts/roots.mjs. Standard library only:
scripts/roots.py loads this file where the extension is not installed.
"""

from __future__ import annotations

import os
import sys
from pathlib import Path
from typing import TextIO

REPO = Path(__file__).resolve().parents[2]

ROOTS = {
    "content": ("BATHYS_CONTENT_DIR", "content"),
    "schema": ("BATHYS_SCHEMA_DIR", "schema"),
    "research": ("BATHYS_RESEARCH_DIR", "docs/research"),
    "pictures": ("BATHYS_PICTURES_DIR", "web/mockup"),
    "mockup": ("BATHYS_MOCKUP_DIR", "web/mockup"),
}


def folder(name: str) -> Path:
    setting, fallback = ROOTS[name]
    return (REPO / (os.environ.get(setting) or fallback)).resolve()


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


def line(**used: Path) -> str | None:
    """One line naming every root that is not the repository's own, or None.

    ``used`` replaces a setting with the folder a command line named.
    """
    moved = []
    for name, (_, fallback) in ROOTS.items():
        found = Path(used.get(name) or folder(name)).resolve()
        if found != (REPO / fallback).resolve():
            moved.append(f"{name}={found}")
    return "roots: " + " ".join(moved) if moved else None


def report(out: TextIO | None = None, **used: Path) -> None:
    found = line(**used)
    if found:
        print(found, file=out or sys.stdout, flush=True)
