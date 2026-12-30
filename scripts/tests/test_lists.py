"""The content check's rules for the reading list and the watch list, on the sample."""

from __future__ import annotations

import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))
import content_check  # noqa: E402

SAMPLE = REPO / "sample" / "content"


def faults(change, strict=False):
    check = content_check.Check(SAMPLE, strict=strict, research=SAMPLE.parent / "docs" / "research")
    check.read_all()
    document = json.loads((SAMPLE / "lists.json").read_text(encoding="utf-8"))
    change(document)
    check.lists("content/lists.json", document)
    return check.faults


def first(document):
    return document["reading"][0]["entries"][0]


def test_the_sample_lists_hold():
    assert faults(lambda document: None, strict=True) == []


def test_a_link_to_no_record_is_a_fault():
    def change(document):
        first(document)["goes"] = [{"kind": "place", "id": "nowhere"}]

    assert any("place/nowhere" in fault for fault in faults(change))


def test_an_entry_listed_twice_is_a_fault():
    def change(document):
        document["reading"][1]["entries"].append(first(document))

    assert any("reading entry id" in fault for fault in faults(change))


def test_a_release_wants_the_review():
    def change(document):
        document["reviewed"] = False

    assert faults(change) == []
    assert any("no review" in fault for fault in faults(change, strict=True))


def test_a_cover_is_recorded_as_shown_to_identify_the_work():
    def change(document):
        first(document)["cover"] = "reef-photo"

    assert any("identification-thumbnail" in fault for fault in faults(change))
