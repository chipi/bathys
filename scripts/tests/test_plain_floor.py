"""The plain floor of a dive scene: the schema takes what the sample holds and no other sight."""

from __future__ import annotations

import json
import sys
from pathlib import Path

from jsonschema import Draft202012Validator
from referencing import Registry, Resource

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))
import roots  # noqa: E402


def faults(plain) -> list[str]:
    schemas = [
        json.loads(path.read_text(encoding="utf-8"))
        for path in Path(roots.schema_dir()).glob("*.schema.json")
    ]
    registry = Registry().with_resources((s["$id"], Resource.from_contents(s)) for s in schemas)
    model = next(s for s in schemas if s["$id"] == "bathys:model")
    at = {"$ref": "bathys:model#/properties/scene/properties/plain"}
    assert "plain" in model["properties"]["scene"]["properties"]
    return [e.message for e in Draft202012Validator(at, registry=registry).iter_errors(plain)]


def sample():
    path = REPO / "sample" / "content" / "model" / "test-auv.json"
    return json.loads(path.read_text(encoding="utf-8"))["scene"]["plain"]


def test_the_sample_floor_is_taken():
    assert faults(sample()) == []


def test_a_sight_that_is_not_named_is_refused():
    assert faults({**sample(), "sights": {"floor": "a-fish"}})


def test_a_floor_without_its_lamp_is_refused():
    plain = sample()
    del plain["lamp"]
    assert faults(plain)
