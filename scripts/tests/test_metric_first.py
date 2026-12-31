"""Metric first: a figure in an imperial or nautical unit stands only in brackets after its twin."""

from __future__ import annotations

import sys
from pathlib import Path

import pytest
import test_content_check as checks
from test_content_check import edit, run

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from content_check import imperial_alone, imperial_faults  # noqa: E402

content = checks.content

TAKEN = [
    # Length
    "381 m (1,250 ft) down",
    "1.8 to 2.4 m (6 to 8 ft) high",
    "2 km (1.2 miles) out",
    "15 cm (six inches) across",
    "about five and a half metres (18 feet) long",
    "the first 45 metres or so (150 feet)",
    "18.1 m (59 ft 6 in)",
    "30 cm (a foot)",
    "900 m (1,000 yd)",
    "1.8 m (a fathom)",
    "5 km (2.7 nautical miles)",
    "a few metres (a few feet)",
    "about a metre and a half to two metres (five or six feet) long",
    "17,800 km (9,600 nmi)",
    "1.1 m³ (38 cu ft)",
    "under 1.5 kW (2 hp)",
    # Speed
    "5.5 km/h (three knots)",
    "5 km an hour (2.7 knots, 3.1 mph)",
    # Weight
    "458 kg (1,010 lb)",
    "11.8 tonnes (13 tons)",
    "4 t (4.4 short tons)",
    # Heat, pressure, volume, area
    "21 °C (70 °F)",
    "3 to 5 °C (37 to 41 °F)",
    "1,100 bar (16,000 pounds on every square inch)",
    "1,125 bar (16,300 psi)",
    "400 litres (88 gallons)",
    "6.9 million km² (2 million square nautical miles)",
    "26,000 km² (6.4 million acres)",
    # No figure, a shipyard, the foot of a thing
    "depths in feet and fathoms",
    "a yard in Turkey built her",
    "at a foot of the trench",
    # Another's words, and names
    "He wrote “at about 600 feet we saw it”.",
    'The label says "10 miles".',
    "‘five knots’ was the order",
    "Fifty Fathoms and Half Mile Down",
    # A gross ton measures a ship's room, not weight
    "302 gross tons",
]

REFUSED = [
    ("381 metres, or 1,250 feet", "1,250 feet"),
    ("1,250 ft (381 m)", "1,250 ft"),
    ("about 800 feet down", "800 feet"),
    ("2.4 m (6 to 8 ft)", "6 to 8 ft"),
    ("1.8 to 2.4 m, 6 to 8 ft", "6 to 8 ft"),
    ("381 m deep and dark (1,250 ft)", "1,250 ft"),
    ("381 kg (1,250 ft)", "1,250 ft"),
    ("12 (40 feet)", "40 feet"),
    ("a 30-foot wave", "30-foot"),
    ("two miles down", "two miles"),
    ("13 ft long", "13 ft"),
    ("5 in wide", "5 in"),
    ("a ledge one yard square", "one yard"),
    ("10 nautical miles off", "10 nautical miles"),
    ("he slows to two knots", "two knots"),
    ("about 800 lb", "800 lb"),
    ("Six tons of shot", "Six tons"),
    ("water at 36 °F", "36 °F"),
    ("16,000 psi", "16,000 psi"),
    ("88 gallons of fuel", "88 gallons"),
    ("6.4 million acres", "6.4 million acres"),
    ("9,600 nmi", "9,600 nmi"),
    ("a 38 cu ft bottle", "38 cu ft"),
    ("motors of under 2 hp", "2 hp"),
]


@pytest.mark.parametrize("text", TAKEN)
def test_a_metric_first_text_is_taken(text: str) -> None:
    assert imperial_alone(text) == []


@pytest.mark.parametrize("text,figure", REFUSED)
def test_an_imperial_figure_first_or_alone_is_refused(text: str, figure: str) -> None:
    assert figure in imperial_alone(text)


def test_quotations_sources_and_titles_keep_their_units() -> None:
    document = {
        "quote": {"text": "600 feet", "by": "A diver"},
        "body": [{"type": "quote", "text": "600 feet", "who": "A diver"}],
        "sources": [{"label": "The 90 mile survey"}],
        "citations": [{"key": "s1", "what": "length 59 ft"}],
        "text": "600 feet",
    }

    assert [field for field, _, _ in imperial_faults("test.json", document)] == ["text"]
    lists = {"reading": [{"title": "20 Miles Out", "about": "20 miles of it"}]}
    assert [f for f, _, _ in imperial_faults("lists.json", lists)] == ["reading.0.about"]
    record = {"one": {"author_or_credit": "600 feet", "alt": "600 feet"}}
    assert [f for f, _, _ in imperial_faults("pictures.json", record)] == ["one.alt"]


def test_the_check_names_the_file_the_field_and_the_sentence(content: Path) -> None:
    edit(content, "asset/test-sub.json", lambda d: d.update(about=["It lies 800 feet down."]))
    done = run(content, "--no-source-check")

    assert done.returncode == 1
    said = "content/asset/test-sub.json: about.0: '800 feet' has no metric figure before it"
    assert said in done.stdout
