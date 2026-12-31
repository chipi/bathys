# A site is a place walked round, or a tour through one craft. The village's fields are asked of the
# first alone.
from pathlib import Path

import pytest
import test_content_check as checker

# The made-up content, copied for each test to edit.
content = checker.content
edit, faults_of = checker.edit, checker.faults_of

VILLAGE_ONLY = [
    "mission",
    "place",
    "moment",
    "things",
    "finishes",
    "glow",
    "parts",
    "reef",
    "life",
    "bubbles",
    "lights",
    "water",
    "saucer",
    "places",
    "species",
    "ships",
    "buildings",
]


def test_a_tour_without_the_village_fields_passes(content: Path) -> None:
    assert not [line for line in faults_of(content) if "site/test-tour" in line]


@pytest.mark.parametrize("field", VILLAGE_ONLY)
def test_a_village_without_one_of_its_fields_is_refused(content: Path, field: str) -> None:
    edit(content, "site/test-bare-site.json", lambda document: document.pop(field))
    assert any("site/test-bare-site" in line and field in line for line in faults_of(content))


def test_a_tour_names_a_craft_of_its_own(content: Path) -> None:
    edit(content, "site/test-tour.json", lambda document: document.update(tour="test-habitat"))
    assert any("site/test-tour" in line and "the tour" in line for line in faults_of(content))
