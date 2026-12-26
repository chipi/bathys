"""The records the import's tests take from the body of content they run on (real or sample), by
what they are."""

from __future__ import annotations

import json

from bathys_ocean import roots

CONTENT = roots.content_dir()


def records(kind: str) -> list[dict]:
    return [json.loads(p.read_text()) for p in sorted((CONTENT / kind).glob("*.json"))]


def related(record: dict, relation: str) -> list[str]:
    return [r["to_id"] for r in record["relations"] if r["relation"] == relation]


def _cast() -> tuple[dict, dict, dict, dict]:
    """A mission somebody runs, the asset with a depth that it used, another asset and another
    mission."""
    assets = {a["id"]: a for a in records("asset")}
    for mission in records("mission"):
        for used in related(mission, "used"):
            if related(mission, "run_by") and isinstance(assets[used]["depth"], (int, float)):
                return (
                    mission,
                    assets[used],
                    next(a for a in assets.values() if a["id"] != used),
                    next(m for m in records("mission") if m["id"] != mission["id"]),
                )
    raise LookupError(f"{CONTENT} has no mission that is run by a body and used an asset")


RUN, DIVER, SHIP, OTHER = _cast()
