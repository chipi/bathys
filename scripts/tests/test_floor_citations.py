"""A rift floor and a plain floor are held to their stops and sources, as a bottom is."""

from __future__ import annotations

import json
import shutil
from pathlib import Path

import pytest
import test_content_check as checks
from test_content_check import edit, REPO, run

# The two fields as the schema takes them, for a schema that does not hold them yet.
BOTTOM_STOPS = {"$ref": "#/properties/scene/properties/bottom/properties/stops"}
SCHEMA = {
    "rift": {"type": "object", "properties": {"stops": BOTTOM_STOPS}},
    "plain": {"type": "object", "required": ["lamp", "loss", "sights"]},
}
OWN_DAY = "model/test-auv.json"
FIGURE_DAY = "model/test-habitat.json"
# The made-up content, as the other tests of the check take it.
content = checks.content


@pytest.fixture(autouse=True)
def schema(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    folder = tmp_path / "schema"
    shutil.copytree(REPO / "schema", folder)
    model = json.loads((folder / "model.schema.json").read_text("utf-8"))
    for name, field in SCHEMA.items():
        model["properties"]["scene"]["properties"].setdefault(name, field)
    (folder / "model.schema.json").write_text(json.dumps(model), "utf-8")
    monkeypatch.setenv("BATHYS_SCHEMA_DIR", str(folder))


def rift(stop: str, citations: list) -> dict:
    view = {"eye": [6, 3, 6], "aim": [5, 0, 0]}
    seen = {"text": "Made-up lava and made-up warm water.", "citations": citations}
    at = {"at": [0, 0], "heading": 90, "up": 0, **view, "phone": view, "seen": seen}
    return {
        "datum_m": 9000.134,
        "ours": "A made-up floor.",
        "outside": "Everything on this made-up floor is invented.",
        "radius_m": 25,
        "step_m": 1,
        "stops": {stop: at},
    }


def plain(stop: str) -> dict:
    return {"lamp": "#ffd9a0", "loss": [0.3, 0.09, 0.05], "sights": {stop: "shrimp"}}


def checked(content: Path, model: str, field: str, value: dict) -> str:
    edit(content, model, lambda d: d["scene"].update({field: value}))
    done = run(content, "--no-source-check")
    assert done.returncode == (1 if "faults: 0 " not in done.stdout else 0), done.stderr
    return done.stdout


def first_stop(content: Path, model: str) -> str:
    scene = json.loads((content / model).read_text("utf-8"))["scene"]
    if "stops" not in scene:
        figure = content / "interactive" / f"{scene['figure']}.json"
        scene = json.loads(figure.read_text("utf-8"))
    return scene["stops"][0]["id"]


def test_floors_told_from_sources_are_taken(content: Path) -> None:
    stop = first_stop(content, OWN_DAY)
    assert "faults: 0 " in checked(content, OWN_DAY, "rift", rift(stop, [{"key": "s1"}]))
    assert "faults: 0 " in checked(content, OWN_DAY, "plain", plain(stop))
    stop = first_stop(content, FIGURE_DAY)
    assert "faults: 0 " in checked(content, FIGURE_DAY, "plain", plain(stop))


@pytest.mark.parametrize(
    "citations,fault", [([{"key": "nobody"}], "cites 'nobody'"), ([], "cites 'None'")]
)
def test_a_rift_stop_without_a_source_of_the_model_is_refused(
    content: Path, citations: list, fault: str
) -> None:
    stop = first_stop(content, OWN_DAY)
    assert fault in checked(content, OWN_DAY, "rift", rift(stop, citations))


@pytest.mark.parametrize("field", ["rift", "plain"])
def test_a_floor_that_names_no_stop_of_the_day_is_refused(content: Path, field: str) -> None:
    value = rift("nowhere", [{"key": "s1"}]) if field == "rift" else plain("nowhere")
    said = checked(content, OWN_DAY, field, value)
    assert f"the {field} names 'nowhere', no stop of the day" in said


def test_a_plain_over_an_uncited_stop_of_its_own_day_is_refused(content: Path) -> None:
    stop = first_stop(content, OWN_DAY)

    def strip(document: dict) -> None:
        document["scene"]["stops"][0].update(citations=[])
        document["scene"]["stops"][0].pop("quote", None)

    edit(content, OWN_DAY, strip)
    said = checked(content, OWN_DAY, "plain", plain(stop))
    assert f"stop '{stop}' cites no source of the model" in said


def test_a_plain_over_an_untold_stop_of_a_figure_is_refused(content: Path) -> None:
    stop = first_stop(content, FIGURE_DAY)
    gone = [{"ref": {"kind": "story", "id": "nobody"}, "quoted": ["Nothing."]}]
    edit(content, "interactive/test-dive.json", lambda d: d["stops"][0].update(held=gone))
    said = checked(content, FIGURE_DAY, "plain", plain(stop))
    assert f"the plain's '{stop}' cites no source that is there" in said


def test_a_bottom_stop_with_no_citation_is_refused(content: Path) -> None:
    edit(
        content,
        "model/test-sub.json",
        lambda d: d["scene"]["bottom"]["stops"]["floor"]["seen"].update(citations=[]),
    )
    assert "what 'floor' shows cites 'None'" in run(content, "--no-source-check").stdout
