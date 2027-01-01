"""What is true only for now is on a list, and the list is held to the texts."""

from __future__ import annotations

import json
import sys
from datetime import date
from pathlib import Path

import pytest
import test_content_check as checks
from test_content_check import run

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import standing  # noqa: E402

content = checks.content

OF_NOW = [
    "A little under 29 percent is mapped so far.",
    "We found no report that it has been done.",
    "Whether it stands is open, and we could not confirm it.",
    "The latest agency estimate is 1,898 whales.",
    "Today some 4,000 floats are at work.",
    "Much of the floor is still unmapped.",
    "As of December 2026 no law forbids it.",
    "Her institute plans to restore her by 2027.",
    "The species has not yet been described.",
]
FOR_GOOD = [
    "In June 2026 they counted 41 penguins.",
    "The sea stood 120 metres lower than it does today.",
    "The mix was still changing when the record ended.",
    "He said “we have found no trace so far”.",
    "As of old, they set sail in spring.",
    "It will be dark at 200 metres.",
]


@pytest.mark.parametrize("sentence", OF_NOW)
def test_a_sentence_that_speaks_of_now_is_found(sentence: str) -> None:
    assert list(standing.speaking_of_now("a.json", {"text": f"First. {sentence}"})) == [sentence]


@pytest.mark.parametrize("sentence", FOR_GOOD)
def test_a_dated_or_a_general_one_is_not(sentence: str) -> None:
    assert list(standing.speaking_of_now("a.json", {"text": sentence})) == []


def entry(piece: str, says: str) -> dict:
    return {"piece": piece, "says": says, "again": "2027-07-01", "look": "the count"}


def test_the_list_and_the_texts_say_the_same() -> None:
    one, other = ("species/a", "It is still so."), ("species/b", "None so far.")

    assert list(standing.list_faults([entry(*one), entry(*other)], [one, other])) == []
    assert list(standing.list_faults([entry(*one), entry(*one)], [one, other])) == [
        "species/a is listed twice: It is still so.",
        "species/b says what is true only for now, and it is not listed: None so far.",
    ]
    assert list(standing.list_faults([entry(*one)], [])) == [
        "species/a no longer says: It is still so."
    ]


def test_an_entry_is_due_on_its_day_and_announced_before() -> None:
    listed = [
        entry("a", "x") | {"again": "2027-07-01"},
        entry("b", "x") | {"again": "2027-08-20"},
        entry("c", "x") | {"again": "2028-01-01"},
        {"piece": "d", "says": "x", "always": "a definition"},
    ]
    late, soon = standing.due(listed, date(2027, 7, 1))

    assert [e["piece"] for e in late] == ["a"]
    assert [e["piece"] for e in soon] == ["b"]


def test_the_content_check_names_a_sentence_that_is_not_listed(content: Path) -> None:
    (content / "standing.json").unlink(missing_ok=True)
    path = next(iter(sorted((content / "species").glob("*.json"))))
    document = json.loads(path.read_text(encoding="utf-8"))
    document["lede"] = "We found no count of it so far."
    path.write_text(json.dumps(document), encoding="utf-8")

    found = run(content)

    assert (
        f"species/{path.stem} says what is true only for now, and it is not listed: "
        "We found no count of it so far."
    ) in found.stdout
