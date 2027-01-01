"""scripts/content_check.py: run with `python -m pytest scripts/tests`."""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))
import roots  # noqa: E402

CONTENT = roots.content_dir()
SAMPLE = REPO / "sample"
EXAMPLES = json.loads((REPO / "web" / "tests" / "fixtures" / "examples.json").read_text("utf-8"))


def run(root: Path, *extra: str, research: Path | None = None) -> subprocess.CompletedProcess:
    # Named, so that a setting of the caller's never reaches the made-up content.
    research = research or root.parent / "docs" / "research"
    return subprocess.run(
        [
            sys.executable,
            str(REPO / "scripts" / "content_check.py"),
            "--content",
            str(root),
            "--research",
            str(research),
            *extra,
        ],
        capture_output=True,
        text=True,
    )


@pytest.fixture
def content(tmp_path: Path) -> Path:
    root = tmp_path / "content"
    shutil.copytree(SAMPLE / "content", root)
    shutil.copytree(SAMPLE / "docs" / "research", tmp_path / "docs" / "research")
    finish(root)
    return root


def finish(root: Path) -> None:
    """Fill what the sample leaves out on purpose, so that a release refuses nothing and each test
    below sees the one fault it plants."""
    review = {"on": "2026-01-02", "file": "test-review.md"}
    for path in root.glob("*/*.json"):
        kind, document = path.parent.name, json.loads(path.read_text("utf-8"))
        if document.get("reviewed") is False:
            document["reviewed"] = review
        if kind == "place":
            document.setdefault("where", "A made-up sea")
            if not {"position", "geometry", "no_position"} & document.keys():
                document["no_position"] = "It was never placed on a map."
        if kind in ("mission", "asset") and "start_year" not in document:
            document["start_year"] = {"year": 2000, "sources": ["s1"]}
        if kind == "species":
            document.setdefault("scientific_name", {"value": "Probatus", "sources": ["s1"]})
        path.write_text(json.dumps(document))


def edit(root: Path, name: str, change) -> None:
    path = root / name
    document = json.loads(path.read_text("utf-8"))
    change(document)
    path.write_text(json.dumps(document))


def test_the_sample_as_it_is_fails_a_release_only_where_it_means_to() -> None:
    done = run(SAMPLE / "content", research=SAMPLE / "docs" / "research")
    assert done.returncode == 1
    faults = [line for line in done.stdout.splitlines() if line.startswith("content/")]
    assert faults == [
        "content/asset/test-auv.json: no start_year",
        "content/feature-article/test-now.json: no review is recorded",
        "content/mission/test-survey.json: no start_year",
        "content/place/test-sea.json: the place does not say where it is",
        "content/place/test-sea.json: the place has no position or geometry",
        "content/science-article/draft-unreviewed.json: no review is recorded",
        "content/species/test-turtle.json: no scientific_name",
        "content/story/draft-story.json: no review is recorded",
    ]


@pytest.mark.parametrize(
    "video, message",
    [
        ({"poster": "reef-photo"}, "video poster 'reef-photo' is no picture of ours"),
        ({"poster": "no-such-picture"}, "no-such-picture"),
        ({"source": "http://example.org/video"}, "does not match"),
        ({"length_s": 0}, "less than the minimum"),
    ],
)
def test_a_video_is_held_to_its_rules(content: Path, video: dict, message: str) -> None:
    held = {"title": "A", "credit": "B", "licence": "CC0", "source": "https://example.org/v"}
    edit(content, "asset/test-sub.json", lambda d: d.update(videos=[{**held, **video}]))
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and message in done.stdout, done.stdout


def test_an_entry_has_one_video_at_most(content: Path) -> None:
    held = {"title": "A", "credit": "B", "licence": "CC0", "source": "https://example.org/v"}
    edit(content, "asset/test-sub.json", lambda d: d.update(videos=[held, held]))
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and "maxItems" in done.stdout, done.stdout


@pytest.mark.parametrize(
    "checks, message",
    [
        ({"minimum": {"mission": 99}}, "fewer than 99"),
        (
            {"pins": [{"record": "place/test-wreck", "at": "position.lon", "is": 1}]},
            "position.lon is not 1",
        ),
        ({"pins": [{"record": "place/none", "at": "lede", "holds": "x"}]}, "does not hold 'x'"),
        ({"story_verdicts": {"test-story": 9}}, "story/test-story: 1 verdicts, declared 9"),
        ({"feature_articles_with_size": 9}, "declared 9"),
        ({"figures_asked": {"sst": ["test-light"]}}, "asks for no 'sst'"),
        ({"minimun": {}}, "'minimun' is no check"),
    ],
)
def test_a_declared_fact_that_is_not_held_fails(content: Path, checks: dict, message: str) -> None:
    (content / "checks.json").write_text(json.dumps(checks))
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and message in done.stdout, done.stdout


def test_the_fixtures_pass_the_release_check(content: Path) -> None:
    done = run(content)
    assert done.returncode == 0, done.stdout + done.stderr
    assert "faults: 0 " in done.stdout


def test_the_curated_files_still_pass() -> None:
    declared = json.loads((CONTENT / "checks.json").read_text("utf-8"))
    assert declared["minimum"]["mission"] and declared["minimum"]["asset"]
    done = run(CONTENT, "--no-source-check", research=roots.research_dir())
    assert done.returncode == 0, done.stdout + done.stderr


@pytest.mark.parametrize("field", ["type", "status", "years"])
def test_a_mission_without_type_status_or_years_fails(content: Path, field: str) -> None:
    edit(content, "mission/test-cruise.json", lambda d: d.pop(field))
    done = run(content, "--no-source-check")
    assert done.returncode == 1
    assert f"'{field}' is a required property" in done.stdout


@pytest.mark.parametrize("folder", ["entry", "common", "written", "glossary", "asett"])
def test_a_folder_that_is_no_listed_kind_fails(content: Path, folder: str) -> None:
    shutil.copytree(content / "asset", content / folder)
    done = run(content, "--no-source-check")
    assert done.returncode == 1
    assert f"content/{folder}: folder has no schema" in done.stdout


@pytest.mark.parametrize("case", EXAMPLES, ids=[c["schema"] for c in EXAMPLES])
def test_each_schema_accepts_its_example_and_rejects_a_broken_one(case: dict) -> None:
    import content_check

    validator = content_check.validators(roots.schema_dir())[case["schema"]]
    assert list(content_check.schema_faults(validator, case["example"])) == []
    assert list(content_check.schema_faults(validator, case["broken"]))


def test_an_end_year_of_none_needs_a_status_that_is_running(content: Path) -> None:
    edit(content, "mission/test-cruise.json", lambda d: d.update(end_year=None))
    done = run(content, "--no-source-check")
    assert done.returncode == 1
    assert "status" in done.stdout


RELEASE_FAULTS = [
    ("place/test-reef.json", lambda d: d.pop("where"), "does not say where"),
    ("place/test-reef.json", lambda d: d.pop("position"), "no position or geometry"),
    ("mission/test-cruise.json", lambda d: d.pop("start_year"), "no start_year"),
    ("asset/test-sub.json", lambda d: d.pop("end_year"), "no end_year"),
    ("species/test-fish.json", lambda d: d.pop("scientific_name"), "no scientific_name"),
    (
        "asset/test-sub.json",
        lambda d: d["start_year"].update(sources=[]),
        "start_year has no source",
    ),
    ("story/test-story.json", lambda d: d.update(reviewed=False), "no review is recorded"),
    ("story/test-story.json", lambda d: d["evidence"].clear() or d.update(sources=[]), "no source"),
    ("science-section/light.json", lambda d: d.pop("reviewed"), "no review is recorded"),
    ("glossary.json", lambda d: d.update(sources=[]), "no source is listed"),
    ("pictures.json", lambda d: d["reef-photo"].pop("sha256"), "has no sha256"),
    ("pictures.json", lambda d: d["reef-photo"].pop("licence_url"), "has no licence_url"),
]


@pytest.mark.parametrize("name,change,message", RELEASE_FAULTS)
def test_what_only_a_release_refuses(content: Path, name: str, change, message: str) -> None:
    edit(content, name, change)
    done = run(content)
    assert done.returncode == 1 and message in done.stdout, done.stdout


def test_our_own_picture_needs_no_fields_of_others(content: Path) -> None:
    def own(document: dict) -> None:
        record = document["reef-photo"]
        record.pop("sha256")
        record.pop("licence_url")
        record["own"] = True

    edit(content, "pictures.json", own)
    assert run(content).returncode == 0


def test_an_entry_may_use_a_drawing_as_its_picture(content: Path) -> None:
    drawings = json.loads((content / "graphics.json").read_text("utf-8"))
    assert "feature-test-open" in drawings
    edit(content, "place/test-reef.json", lambda d: d.update(pic="feature-test-open"))
    done = run(content, "--no-source-check")
    assert done.returncode == 0, done.stdout


REFERENCE_FAULTS = [
    ("science-article/test-light.json", lambda d: d["terms"].append("gl-none"), "term/gl-none"),
    (
        "science-section/light.json",
        lambda d: d["articles"].append("none"),
        "science-article/none",
    ),
    (
        "story/test-story.json",
        lambda d: d["chapters"][0]["ps"].append("[x](asset:none)"),
        "link (asset:none)",
    ),
    (
        "story/test-story.json",
        lambda d: d["chapters"][0]["ps"].append("[x](pulse.html)"),
        "link (pulse.html)",
    ),
    ("story/test-story.json", lambda d: d["chapters"][0]["ps"].append("{ev:none}"), "{ev:none}"),
    ("story/test-story.json", lambda d: d.update(collection="none"), "collection 'none'"),
    (
        "feature-article/test-reef.json",
        lambda d: d["body"].append({"type": "fig", "picture": "none", "caption": "c"}),
        "picture 'none'",
    ),
    (
        "story/test-story.json",
        lambda d: d["reviewed"].update(file="none.md"),
        "not in docs/research",
    ),
    ("lens.json", lambda d: d[0]["target"].update(id="none"), "science-section/none"),
    ("asset/test-sub.json", lambda d: d.update(gallery=["plate-fish"]), "no credit record"),
]


@pytest.mark.parametrize("name,change,message", REFERENCE_FAULTS)
def test_a_name_that_does_not_resolve_fails(content: Path, name: str, change, message: str) -> None:
    edit(content, name, change)
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and message in done.stdout, done.stdout


def test_a_planned_article_and_a_full_one_keep_to_their_fields(content: Path) -> None:
    edit(content, "science-article/test-planned.json", lambda d: d.update(sources=[]))
    edit(content, "science-article/test-light.json", lambda d: d.update(sources=[]))
    done = run(content, "--no-source-check")
    assert done.returncode == 1
    assert "test-planned.json: schema:" in done.stdout
    assert "test-light.json: schema:" in done.stdout


@pytest.mark.parametrize(
    "name,change,message",
    [
        (
            "asset/test-sub.json",
            lambda d: d["relations"].append(
                {"relation": "operated_by", "to_kind": "organization", "to_id": "whoi"}
            ),
            "organization/whoi: no such record",
        ),
        (
            "organization/test-institute.json",
            lambda d: d.update(pic="alvin"),
            "picture 'alvin' has no credit record",
        ),
    ],
)
def test_no_name_stands_without_its_record(content: Path, name: str, change, message: str) -> None:
    edit(content, name, change)
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and message in done.stdout, done.stdout


def gallery(*ids: str):
    return lambda d: d.update(gallery=list(ids))


FOUR = ("sample-diver-photo", "test-ship", "test-ship-deck", "test-expedition-photo")


@pytest.mark.parametrize("ids", [FOUR[:1], FOUR])
def test_a_place_takes_one_to_four_pictures_beside_its_pic(content: Path, ids) -> None:
    edit(content, "place/test-reef.json", gallery(*ids))
    done = run(content, "--no-source-check")
    assert done.returncode == 0, done.stdout


@pytest.mark.parametrize(
    "change",
    [
        gallery(),
        gallery(*FOUR, "test-agency-photo"),
        lambda d: (d.pop("pic"), d.update(gallery=["test-ship"])),
    ],
    ids=["none", "five", "without-pic"],
)
def test_the_schema_holds_the_limits_of_a_place_s_gallery(content: Path, change) -> None:
    edit(content, "place/test-reef.json", change)
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and "test-reef.json: schema:" in done.stdout, done.stdout


@pytest.mark.parametrize(
    "ids,message",
    [
        (["none"], "picture 'none' has no credit record"),
        (["plate-fish"], "picture 'plate-fish' has no credit record"),
        (["reef-photo"], "picture 'reef-photo' repeats"),
        (["test-ship", "test-ship"], "picture 'test-ship' repeats"),
    ],
)
def test_a_place_s_gallery_names_other_pictures_once_each(content: Path, ids, message) -> None:
    edit(content, "place/test-reef.json", gallery(*ids))
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and message in done.stdout, done.stdout


def test_a_source_named_only_by_a_position_is_not_the_text_s_source(content: Path) -> None:
    def only_the_position_is_sourced(document: dict) -> None:
        document["sources"] = document["sources"][:1]
        only = document["sources"][0]["id"]
        document["position"]["sources"] = [only]
        for fact in document["facts"]:
            fact["sources"] = []
        document["card"] = [fact["key"] for fact in document["facts"]][:2]

    edit(content, "place/test-reef.json", only_the_position_is_sourced)
    done = run(content)
    assert done.returncode == 1 and "no source for its text" in done.stdout, done.stdout


UNKNOWN_END = {"reason": "No page read says when it was retired.", "sources": []}
NO_POSITION = "It drifts, so it has no fixed position."

STATED_ABSENCES = [
    ("mission/test-cruise.json", "end_year", "end_year_unknown", UNKNOWN_END, "no end_year"),
    ("asset/test-sub.json", "end_year", "end_year_unknown", UNKNOWN_END, "no end_year"),
    ("place/test-reef.json", "position", "no_position", NO_POSITION, "no position or geometry"),
]


@pytest.mark.parametrize("name,value,stated,statement,message", STATED_ABSENCES)
def test_a_stated_absence_stands_in_for_the_value(
    content: Path, name: str, value: str, stated: str, statement, message: str
) -> None:
    def state(document: dict) -> None:
        del document[value]
        document[stated] = statement

    edit(content, name, state)
    done = run(content)
    assert done.returncode == 0, done.stdout + done.stderr


@pytest.mark.parametrize("name,value,stated,statement,message", STATED_ABSENCES)
def test_a_value_and_its_stated_absence_together_fail(
    content: Path, name: str, value: str, stated: str, statement, message: str
) -> None:
    edit(content, name, lambda d: d.update({stated: statement}))
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and "schema:" in done.stdout, done.stdout


@pytest.mark.parametrize("name,value,stated,statement,message", STATED_ABSENCES)
def test_neither_the_value_nor_its_stated_absence_fails(
    content: Path, name: str, value: str, stated: str, statement, message: str
) -> None:
    edit(content, name, lambda d: d.pop(value))
    done = run(content)
    assert done.returncode == 1 and message in done.stdout, done.stdout


def test_an_end_year_of_none_beside_an_unknown_one_fails(content: Path) -> None:
    edit(
        content,
        "asset/test-sub.json",
        lambda d: d.update(end_year=None, end_year_unknown=UNKNOWN_END),
    )
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and "schema:" in done.stdout, done.stdout


def test_a_reason_names_only_listed_sources(content: Path) -> None:
    def name_one(document: dict) -> None:
        document.pop("end_year")
        document["end_year_unknown"] = {**UNKNOWN_END, "sources": ["s99"]}

    edit(content, "asset/test-sub.json", name_one)
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and "end_year_unknown names source 's99'" in done.stdout


@pytest.mark.parametrize(
    "fields",
    [
        {"licence": "CC BY 4.0", "licence_id": "CC-BY-4.0"},
        {"licence": "All rights reserved", "licence_id": "CC0-1.0"},
    ],
    ids=["open-licence", "open-id"],
)
def test_our_own_photograph_under_an_open_licence_fails(content: Path, fields: dict) -> None:
    edit(
        content,
        "pictures.json",
        lambda d: d["reef-photo"].update(own=True, author_or_credit="Photo © A. Diver", **fields),
    )
    done = run(content, "--no-source-check")
    assert done.returncode == 1
    assert "our own photograph is all rights reserved" in done.stdout


def test_our_own_photograph_with_all_rights_reserved_passes(content: Path) -> None:
    def ours(document: dict) -> None:
        record = document["reef-photo"]
        del record["licence_url"]
        record.update(
            own=True,
            author_or_credit="Photo © A. Diver",
            licence="All rights reserved",
            licence_id="all-rights-reserved",
        )

    edit(content, "pictures.json", ours)
    done = run(content, "--no-source-check")
    assert done.returncode == 0, done.stdout + done.stderr


def test_a_picture_by_others_with_all_rights_reserved_fails(content: Path) -> None:
    edit(
        content,
        "pictures.json",
        lambda d: d["reef-photo"].update(
            licence="All rights reserved", licence_id="all-rights-reserved"
        ),
    )
    done = run(content, "--no-source-check")
    assert done.returncode == 1
    assert "only our own photograph is shown with all rights reserved" in done.stdout


@pytest.mark.parametrize("day, fails", [("2026-12-26", False), ("last week", True)])
def test_a_source_may_record_the_day_it_was_checked(content: Path, day: str, fails: bool) -> None:
    name = next(p for p in sorted((content / "place").glob("*.json"))).name
    edit(content, f"place/{name}", lambda d: d["sources"][0].update(checked=day))

    assert ("checked" in run(content, "--no-source-check").stdout) is fails


def title_of(root: Path, name: str) -> str:
    return json.loads((root / name).read_text("utf-8"))["title"]


def says(root: Path, sentence: str) -> subprocess.CompletedProcess:
    """The content check of the sample with one more paragraph in a science article."""
    edit(
        root,
        "science-article/test-light.json",
        lambda d: d["parts"][0]["ps"].append(sentence),
    )
    return run(root, "--no-source-check")


@pytest.mark.parametrize(
    "piece", ["science-article/test-sst", "story/test-story", "feature-article/test-reef"]
)
@pytest.mark.parametrize("quotes", ["\u201c\u201d", "\u2018\u2019", "''", '""'])
def test_a_promise_of_a_piece_that_is_there_in_full_fails(
    content: Path, piece: str, quotes: str
) -> None:
    title = title_of(content, f"{piece}.json")
    sentence = f"A piece still to come, {quotes[0]}{title},{quotes[1]} takes this up."
    done = says(content, f"First. {sentence} Last.")
    line = f"content/science-article/test-light.json: '{title}' is there in full: {sentence}"
    assert done.returncode == 1 and line in done.stdout.splitlines(), done.stdout
    assert "promises already kept 1" in done.stdout


@pytest.mark.parametrize(
    "sentence",
    [
        "A science article still to come, \u201c{planned}\u201d, takes this up.",
        "A science article still to come, \u201cA title of nothing\u201d, takes this up.",
        "The science article \u201c{full}\u201d takes this up.",
        "More is still to come. The science article \u201c{full}\u201d takes this up.",
        "{full} is a title without its marks, still to come.",
    ],
)
def test_other_sentences_are_no_fault(content: Path, sentence: str) -> None:
    text = sentence.format(
        planned=title_of(content, "science-article/test-planned.json"),
        full=title_of(content, "science-article/test-sst.json"),
    )
    if "More is still to come." in text:
        # True only for now, so it is listed (docs/recipes/standing-sentences.md).
        said = {"piece": "science-article/test-light", "says": "More is still to come."}
        edit(content, "standing.json", lambda d: d.append({**said, "always": "made up"}))
    done = says(content, text)
    assert done.returncode == 0, done.stdout
    assert "promises already kept 0" in done.stdout


def test_a_sources_label_is_no_promise(content: Path) -> None:
    title = title_of(content, "science-article/test-sst.json")
    edit(
        content,
        "science-article/test-light.json",
        lambda d: d["sources"][0].update(label=f"\u201c{title}\u201d is still to come"),
    )
    done = run(content, "--no-source-check")
    assert done.returncode == 0, done.stdout


def test_an_introduction_names_a_review_file_that_is_there(content: Path) -> None:
    edit(content, "science.json", lambda d: d["reviewed"].update(file="none.md"))
    done = run(content, "--no-source-check")
    assert done.returncode == 1
    assert "content/science.json: review file 'none.md' is not in docs/research" in done.stdout


def test_a_release_refuses_an_introduction_with_no_review(content: Path) -> None:
    edit(content, "science.json", lambda d: d.update(reviewed=False))
    assert run(content, "--no-source-check").returncode == 0
    done = run(content)
    assert done.returncode == 1
    assert "content/science.json: no review is recorded" in done.stdout, done.stdout


def person(source: str = "s1") -> list[dict]:
    return [{"person": "Tessa Example", "sources": [source]}]


def test_a_person_operator_names_a_source_of_the_entry(content: Path) -> None:
    edit(content, "asset/test-auv.json", lambda d: d.update(person_operators=person("s9")))
    done = run(content, "--no-source-check")
    message = "operator 'Tessa Example' names source 's9', which the file does not list"
    assert done.returncode == 1 and message in done.stdout, done.stdout


@pytest.mark.parametrize(
    "name,change",
    [
        ("asset/test-auv.json", lambda d: d["person_operators"][0].update(sources=[])),
        ("asset/test-auv.json", lambda d: d.update(person_operators=[])),
        ("asset/test-auv.json", lambda d: d.pop("person_operators")),
        ("asset/test-sub.json", lambda d: d.update(person_operators=person())),
        ("mission/test-cruise.json", lambda d: d.update(person_operators=person())),
        ("mission/test-expedition.json", lambda d: d.update(person_operators=person())),
        ("mission/test-survey.json", lambda d: d.pop("person_operators")),
    ],
)
def test_an_entry_has_one_kind_of_operator(content: Path, name: str, change) -> None:
    edit(content, name, change)
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and f"{name}: schema:" in done.stdout, done.stdout


def mapped(root: Path, record: dict, place: str = "test-seamount") -> subprocess.CompletedProcess:
    """The content with one map record, named by a place."""
    made = {
        "file": "img/sample/planted-map.png",
        "title": "A made-up map",
        "author_or_credit": "Bathys",
        "licence": "CC BY 4.0",
        "licence_id": "CC-BY-4.0",
        "source_page_url": "",
        "own": True,
        "map": True,
        "marks": ["test-seamount"],
        "caption": "A made-up map.",
        "alt": "A map of nowhere.",
    }
    made |= record
    made = {key: value for key, value in made.items() if value is not None}
    edit(root, "pictures.json", lambda d: d.update({"planted-map": made}))
    edit(root, f"place/{place}.json", lambda d: d.update(maps=["planted-map"]))
    return run(root)


def test_a_map_of_our_own_with_its_words_passes(content: Path) -> None:
    done = mapped(content, {})
    assert done.returncode == 0, done.stdout


@pytest.mark.parametrize(
    ("record", "message"),
    [
        ({"map": None}, "map 'planted-map' is not recorded as a map (map)"),
        ({"own": None}, "map 'planted-map' is not our own work (own)"),
        ({"alt": None}, "map 'planted-map' has no text alternative (alt)"),
        ({"caption": None}, "map 'planted-map' has no caption to name its data"),
    ],
)
def test_a_map_that_cannot_be_shown_fails(content: Path, record: dict, message: str) -> None:
    done = mapped(content, record)
    assert done.returncode == 1
    assert f"content/place/test-seamount.json: {message}" in done.stdout


def test_a_map_with_no_record_fails(content: Path) -> None:
    edit(content, "place/test-seamount.json", lambda d: d.update(maps=["no-such-map"]))
    done = run(content)
    assert done.returncode == 1
    assert "picture 'no-such-map' has no credit record" in done.stdout


def test_a_place_with_no_position_takes_only_a_map_of_a_region(content: Path) -> None:
    done = mapped(content, {"marks": ["test-wreck"]}, "test-ridge")
    assert done.returncode == 1
    assert (
        "content/place/test-ridge.json: map 'planted-map' may mark a point, "
        "and the place has no_position (region_only)" in done.stdout
    )

    done = mapped(content, {"marks": [], "region_only": True}, "test-ridge")
    assert done.returncode == 0, done.stdout


def planted(root: Path, **fields) -> None:
    """One map record, named by nothing."""
    made = {
        "file": "img/sample/planted-map.png",
        "title": "A made-up map",
        "author_or_credit": "Bathys",
        "licence": "CC BY 4.0",
        "licence_id": "CC-BY-4.0",
        "source_page_url": "",
        "own": True,
        "map": True,
        "marks": ["test-seamount"],
        "caption": "A made-up map.",
        "alt": "A map of nowhere.",
    } | fields
    made = {key: value for key, value in made.items() if value is not None}
    edit(root, "pictures.json", lambda d: d.update({"planted-map": made}))


def faults_of(root: Path) -> list[str]:
    done = run(root)
    return [line for line in done.stdout.splitlines() if line.startswith("content/")]


def withhold(root: Path, place: str) -> None:
    def change(document: dict) -> None:
        document.pop("position", None)
        document.pop("geometry", None)
        document.pop("maps", None)
        document["no_position"] = "A made-up reason to withhold it."

    edit(root, f"place/{place}.json", change)


@pytest.mark.parametrize(
    ("fields", "message"),
    [
        ({"marks": None}, "map 'planted-map' does not list what it marks (marks)"),
        ({"marks": []}, "map 'planted-map' marks no place and is not region_only"),
        ({"marks": ["no-such-place"]}, "map 'planted-map' marks -> place/no-such-place"),
    ],
)
def test_a_map_says_what_it_marks(content: Path, fields: dict, message: str) -> None:
    planted(content, **fields)
    assert any(message in line for line in faults_of(content))


# Named by nothing, by a place with a position, or by a science figure: the record is at fault.
@pytest.mark.parametrize("named_by", [None, "place", "science-figure"])
def test_no_map_marks_a_withheld_place_whoever_names_it(content: Path, named_by) -> None:
    withhold(content, "test-wreck")
    planted(content, marks=["test-seamount", "test-wreck"], region_only=True)
    if named_by == "place":
        edit(content, "place/test-seamount.json", lambda d: d.update(maps=["planted-map"]))
    if named_by == "science-figure":
        edit(
            content,
            "science-article/test-sst.json",
            lambda d: d.update(
                figs={
                    "made": {
                        "picture": "planted-map",
                        "alt": "A map.",
                        "marks": [],
                        "keys": [],
                        "caption": "A map.",
                    }
                }
            ),
        )
    message = "map 'planted-map' marks place/test-wreck, whose position is withheld"
    assert f"content/pictures.json: {message}" in faults_of(content)


@pytest.mark.parametrize("side", ["mission", "place"])
def test_a_mission_to_a_withheld_place_takes_only_a_map_of_a_region(
    content: Path, side: str
) -> None:
    withhold(content, "test-ridge")
    planted(content)
    joined = {"relation": "visited", "to_kind": "place", "to_id": "test-ridge"}
    back = {"relation": "see_also", "to_kind": "mission", "to_id": "test-cruise"}

    def mission(document: dict) -> None:
        document["maps"] = ["planted-map"]
        if side == "mission":
            document["relations"].append(joined)

    edit(content, "mission/test-cruise.json", mission)
    if side == "place":
        edit(content, "place/test-ridge.json", lambda d: d["relations"].append(back))
    message = (
        "content/mission/test-cruise.json: map 'planted-map' is not region_only, and the mission "
        "is related to place/test-ridge, whose position is withheld"
    )
    assert message in faults_of(content)

    planted(content, region_only=True)
    assert message not in faults_of(content)


@pytest.mark.parametrize(
    ("name", "change", "field"),
    [
        ("place/test-ridge.json", lambda d: d.update(pic="planted-map"), "pic"),
        ("asset/test-sub.json", lambda d: d.update(gallery=["planted-map"]), "gallery"),
        ("place/test-reef.json", lambda d: d.update(gallery=["planted-map"]), "gallery"),
        (
            "story/test-story.json",
            lambda d: d.update(
                hero={"picture": "planted-map", "alt": "A map.", "caption": "A map."}
            ),
            "hero",
        ),
        ("feature-article/test-reef.json", lambda d: d.update(hero="planted-map"), "hero"),
    ],
)
def test_a_map_is_no_picture_of_an_entry_or_a_piece(
    content: Path, name: str, change, field: str
) -> None:
    planted(content)
    edit(content, name, change)
    message = (
        f"content/{name}: {field} names the map 'planted-map'; only maps and a science figure may"
    )
    assert message in faults_of(content)


def test_a_map_is_not_recorded_under_an_assets_id(content: Path) -> None:
    planted(content)
    edit(content, "pictures.json", lambda d: d.update({"test-sub": d["planted-map"]}))
    assert any("the asset's id names the map 'test-sub'" in line for line in faults_of(content))


@pytest.mark.parametrize(
    ("name", "change"),
    [
        ("place/test-seamount.json", lambda d: d.update(maps=[])),
        ("place/test-seamount.json", lambda d: d.update(maps=["a", "b", "c"])),
        ("place/test-seamount.json", lambda d: d.update(maps=["a", "a"])),
        ("asset/test-sub.json", lambda d: d.update(maps=["planted-map"])),
        ("pictures.json", lambda d: d["planted-map"].update(map=False)),
        ("pictures.json", lambda d: d["planted-map"].update(region_only=False)),
        ("pictures.json", lambda d: d["planted-map"].update(marks=["a", "a"])),
    ],
)
def test_the_schemas_hold_the_limits_of_a_map(content: Path, name: str, change) -> None:
    planted(content)
    edit(content, name, change)
    assert any(line.startswith(f"content/{name}: schema:") for line in faults_of(content))


MODEL = "model/test-sub.json"
DIVING = "model/test-habitat.json"
OWN_DAY = "model/test-auv.json"


def named(document: dict, part: str) -> dict:
    return next(found for found in document["parts"] if found["id"] == part)


# One planted fault for each rule of a craft model.
MODEL_FAULTS = [
    (MODEL, lambda d: named(d, "hull")["citations"].append({"key": "s9"}), "names source 's9'"),
    (MODEL, lambda d: d["finishes"]["bare-steel"]["citations"][0].update(key="s9"), "source 's9'"),
    (MODEL, lambda d: named(d, "hull").pop("confidence"), "'confidence' is a required property"),
    (MODEL, lambda d: named(d, "turret").update(citations=[]), "is not cited"),
    (MODEL, lambda d: named(d, "hull").pop("does_citations"), "from a source it lacks"),
    (MODEL, lambda d: named(d, "rail").update(parent="keel"), "names 'keel'"),
    (MODEL, lambda d: named(d, "rail").update(finish="gold"), "names 'gold'"),
    (MODEL, lambda d: named(d, "walkway")["finish_zones"][0].update(finish="gold"), "names 'gold'"),
    (MODEL, lambda d: named(d, "paint").update(paint_targets=["keel"]), "names 'keel'"),
    (MODEL, lambda d: named(d, "hull-walls").update(hidden_inside="deck"), "names 'deck'"),
    (MODEL, lambda d: named(d, "rail").update(colour="puce"), "names 'puce'"),
    (MODEL, lambda d: d["shells"]["hull"].append("keel"), "shell 'hull' names 'keel'"),
    (MODEL, lambda d: d["halves"]["parts"].append("keel"), "halves names 'keel'"),
    (MODEL, lambda d: d["presets"][2]["ids"].append("keel"), "preset 'sphere' names 'keel'"),
    (MODEL, lambda d: d["decals"][0].update(part="keel"), "decal 'name-board' names 'keel'"),
    (MODEL, lambda d: d["paint_schemes"]["hull"]["parts"].append("keel"), "scheme 'hull' names"),
    (MODEL, lambda d: d["finishes"]["hull-paint"].update(scheme="stripes"), "names 'stripes'"),
    (MODEL, lambda d: d["groups"][1].update(parent="keel"), "group 'float' names 'keel'"),
    (MODEL, lambda d: d["parts"].append(dict(d["parts"][0])), "part id 'hull' repeats"),
    (MODEL, lambda d: d["groups"].append(dict(d["groups"][0])), "group id 'test-sub' repeats"),
    (MODEL, lambda d: d["presets"].append(dict(d["presets"][0])), "preset id 'threequarter'"),
    (MODEL, lambda d: named(d, "hull").update(note="See notes.md"), "names a file of ours"),
    (MODEL, lambda d: named(d, "hull").update(note="From ./shots/a.png"), "names a file of ours"),
    (MODEL, lambda d: d["sources"][0].update(label="Dossier L42"), "names a file of ours"),
    (MODEL, lambda d: d.update(still="no-such-picture"), "has no credit record"),
    (MODEL, lambda d: d.update(id="test-other"), "differs from the file name"),
    ("asset/test-sub.json", lambda d: d.update(model="test-tow"), "no such record"),
    ("asset/test-sub.json", lambda d: d.update(model="test-habitat"), "is not the asset's id"),
    ("asset/test-sub.json", lambda d: d.pop("model"), "does not name this model"),
    (MODEL, lambda d: named(d, "spare-line").pop("reason"), "schema"),
    (MODEL, lambda d: named(d, "hull").pop("params"), "schema"),
    (MODEL, lambda d: d.update(working_notes="no page shows this"), "schema"),
    (MODEL, lambda d: named(d, "hull")["does_citations"][0].update(key="s9"), "source 's9'"),
    (MODEL, lambda d: d["sources"][0].update(short="notes.md"), "names a file of ours"),
    (MODEL, lambda d: d["disclosure"].update(about=["{mesured} rest"]), "no count: {mesured}"),
    (MODEL, lambda d: d["presets"][2].update(ids=[]), "preset 'sphere' names no drawn part"),
    (MODEL, lambda d: d["presets"][2].update(ids=["spare-line"]), "names no drawn part"),
    (MODEL, lambda d: d["presets"][2].update(ids=["walkway"]), "names no drawn part"),
    (MODEL, lambda d: named(d, "hull")["features"].update(seam_y=[1]), "schema"),
    (MODEL, lambda d: d["principal"].append("keel"), "the principal parts names 'keel'"),
    (MODEL, lambda d: d["disclosure"].update(counts="{mesured}"), "no count: {mesured}"),
    (MODEL, lambda d: d["disclosure"].update(about=["{seen} parts"]), "a count belongs in"),
    (MODEL, lambda d: named(d, "hull").update(material_citations=[{"key": "s9"}]), "source 's9'"),
    (MODEL, lambda d: named(d, "hull").update(material="steel (p.11)"), "has a page in its"),
    (MODEL, lambda d: d["views"][0].update(invented="Everything."), "schema"),
    (DIVING, lambda d: d["scene"].update(figure="test-column"), "no figure of a section"),
    (DIVING, lambda d: d["scene"].update(missions=["no-mission"]), "no such record"),
    (DIVING, lambda d: d["scene"].update(still="no-such-picture"), "has no credit record"),
    (DIVING, lambda d: d["scene"]["water"].reverse(), "from the surface down"),
    (DIVING, lambda d: d["scene"]["window"].update(part="keel"), "the scene names 'keel'"),
    (DIVING, lambda d: d["scene"]["cabin"]["parts"].append("keel"), "the scene names 'keel'"),
    (DIVING, lambda d: d["scene"]["moments"].update(nowhere={}), "no stop of its figure"),
    (OWN_DAY, lambda d: d["scene"]["stops"][0]["citations"][0].update(key="s9"), "cites no source"),
    (OWN_DAY, lambda d: d["scene"]["stops"][1].update(id="leave"), "share an id"),
    (OWN_DAY, lambda d: d["scene"]["stops"][0].update(minute=1), "for some and not all"),
    (OWN_DAY, lambda d: d["scene"].update(figure="test-dive"), "schema"),
    (MODEL, lambda d: d["presets"][0].update(studio={"background": "#d3d3d3"}), "schema"),
]


@pytest.mark.parametrize("name,change,message", MODEL_FAULTS)
def test_a_craft_model_holds_to_its_rules(content: Path, name: str, change, message: str) -> None:
    edit(content, name, change)
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and message in done.stdout, done.stdout


def test_a_model_with_no_asset_is_an_orphan(content: Path) -> None:
    (content / "asset" / "test-habitat.json").unlink()
    done = run(content, "--no-source-check")
    assert done.returncode == 1
    assert "asset/test-habitat: no such record" in done.stdout


def test_an_unreviewed_scene_is_refused_by_a_release(content: Path) -> None:
    edit(content, DIVING, lambda d: d["scene"].update(reviewed=False))
    done = run(content)
    assert done.returncode == 1
    assert "content/model/test-habitat.json: no review is recorded" in done.stdout
    assert run(content, "--no-source-check").returncode == 0


def test_an_unreviewed_model_is_refused_by_a_release(content: Path) -> None:
    edit(content, MODEL, lambda d: d.update(reviewed=False))
    done = run(content)
    assert done.returncode == 1
    assert "content/model/test-sub.json: no review is recorded" in done.stdout
    assert run(content, "--no-source-check").returncode == 0


def test_a_bottom_that_names_no_stop_of_the_day_is_refused(content: Path) -> None:
    edit(
        content, "model/test-sub.json", lambda d: d["scene"]["bottom"].update(broken_from="nowhere")
    )
    done = run(content)
    assert done.returncode == 1
    assert "the bottom names 'nowhere', no stop of the day" in done.stdout


def test_a_bottom_that_cites_no_source_of_the_model_is_refused(content: Path) -> None:
    def cite(document: dict) -> None:
        document["scene"]["bottom"]["stops"]["floor"]["seen"]["citations"] = [{"key": "nobody"}]

    edit(content, "model/test-sub.json", cite)
    done = run(content)
    assert done.returncode == 1
    assert "what 'floor' shows cites 'nobody', no source of the model" in done.stdout


def test_a_rift_floor_is_read_and_one_short_of_a_field_is_refused(content: Path) -> None:
    assert run(content, "--no-source-check").returncode == 0
    edit(content, OWN_DAY, lambda d: d["scene"]["rift"].pop("radius_m"))
    done = run(content, "--no-source-check")
    assert done.returncode == 1
    assert "radius_m" in done.stdout


FIGURE = "interactive/test-column.json"


def item(document: dict, name: str) -> dict:
    return next(found for found in document["items"] if found["name"] == name)


def fish(document: dict) -> dict:
    return item(document, "Test Fish")


# One planted fault for each rule of an interactive figure.
FIGURE_FAULTS = [
    (FIGURE, lambda d: fish(d).update(quoted=["7 m"]), "does not hold '7 m'"),
    (FIGURE, lambda d: fish(d).update(line="seen at 21 m"), "21 is said and not quoted"),
    (FIGURE, lambda d: fish(d).update({"depth-m": 25}), "25 m is not what its words say"),
    (FIGURE, lambda d: fish(d).update(placed="middle"), "placed at the middle, is not"),
    (FIGURE, lambda d: fish(d).update(placed="deeper"), "placed at the deeper, is not"),
    (FIGURE, lambda d: fish(d)["ref"].update(id="test-eel"), "no such record"),
    (
        FIGURE,
        lambda d: fish(d)["drawing"].update(graphic="plate-eel"),
        "drawing -> graphic/plate-eel",
    ),
    (FIGURE, lambda d: fish(d)["drawing"].update(subject="eel"), "does not name its subject"),
    (FIGURE, lambda d: fish(d)["drawing"].update(subject="Invented"), "the piece does not name"),
    (FIGURE, lambda d: d["zones"][0].update(text="The first 201 metres."), "201 is said"),
    (FIGURE, lambda d: d["facts"][0].update(quoted=["9 km"]), "does not hold '9 km'"),
    (FIGURE, lambda d: d["pressure"].update({"metres-per-bar": 12}), "metres-per-bar is not in"),
    (
        FIGURE,
        lambda d: d["pressure"].update(deepest={"m": 9000, "bar": 999, "quoted": ["930 bar"]}),
        "pressure at depth is not in its",
    ),
    (FIGURE, lambda d: d["floor"].update({"depth-m": 8000}), "the floor: 8000 m is not"),
    (FIGURE, lambda d: d["pressure"].update(note="About 901 bar."), "901 is said and not"),
    (FIGURE, lambda d: d["floor"].update(text=["It is 7 m."]), "the floor: 7 is said"),
    (FIGURE, lambda d: d["items"].append(dict(d["items"][0])), "item name 'Test Fish' repeats"),
    (FIGURE, lambda d: d.update(still="no-such-picture"), "has no credit record"),
    (FIGURE, lambda d: d.update(id="test-other"), "differs from the file name"),
    (FIGURE, lambda d: fish(d).update({"depth_m": 20}), "test-column.json: schema: items/0"),
    (FIGURE, lambda d: d.pop("sources"), "schema: (root): 'sources'"),
    (FIGURE, lambda d: fish(d).pop("quoted"), "test-column.json: schema: items/0: 'quoted'"),
    ("place/test-reef.json", lambda d: d["facts"][0].update(value="35 m"), "does not hold '20 m'"),
    ("species/test-fish.json", lambda d: d["scientific_name"].update(value="Alius"), "not Alius"),
    (
        "science-article/test-light.json",
        lambda d: d["parts"][1].update(interactive="test-ladder"),
        "no such record",
    ),
]


@pytest.mark.parametrize("name,change,message", FIGURE_FAULTS)
def test_an_interactive_figure_holds_to_its_rules(
    content: Path, name: str, change, message: str
) -> None:
    edit(content, name, change)
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and message in done.stdout, done.stdout


def test_no_science_section_takes_the_address_of_the_figures(content: Path) -> None:
    edit(content, "science-section/light.json", lambda d: d.update(id="figures"))
    done = run(content, "--no-source-check")
    assert "is the address of the interactive figures" in done.stdout


def test_a_figure_keeps_its_depth_in_kilometres_and_ranges() -> None:
    import content_check

    assert content_check.placed_as_said(7200, None, ["7.2 km deep"])
    assert content_check.placed_as_said(5551, None, ["5,551 ± 14 m"])
    assert content_check.placed_as_said(800, "deeper", ["about 54 to more than 800 m"])
    assert content_check.placed_as_said(117.5, "middle", ["about 105 to 130 m"])
    assert not content_check.placed_as_said(1962, None, ["in 1962, 10 m down"])


def test_a_release_refuses_a_figure_with_no_review(content: Path) -> None:
    edit(content, FIGURE, lambda d: d.update(reviewed=False))
    done = run(content)
    assert done.returncode == 1
    assert "content/interactive/test-column.json: no review is recorded" in done.stdout
    assert run(content, "--no-source-check").returncode == 0


def test_a_release_refuses_a_figure_that_quotes_a_withheld_piece(content: Path) -> None:
    edit(content, "science-article/test-light.json", lambda d: d.update(reviewed=False))
    done = run(content)
    assert "quotes science-article/test-light, which a release withholds" in done.stdout
    assert "withholds" not in run(content, "--no-source-check").stdout


def said_only_as(document: dict, value: str) -> None:
    """Makes the reef say its depth one way only."""
    document["facts"][0].update(value=value)


def test_a_quote_is_not_the_tail_of_a_longer_figure(content: Path) -> None:
    edit(content, "place/test-reef.json", lambda d: said_only_as(d, "2,320 m"))
    done = run(content, "--no-source-check")
    assert "item 'Test Reef': place/test-reef does not hold '20 m'" in done.stdout


def test_a_quote_is_not_found_in_an_address(content: Path) -> None:
    edit(
        content,
        "place/test-reef.json",
        lambda d: d["sources"][0].update(url="https://example.org/77m"),
    )
    edit(content, FIGURE, lambda d: fish(d).update(ref=REEF, quoted=["77m"], line="x"))
    done = run(content, "--no-source-check")
    assert "place/test-reef does not hold '77m'" in done.stdout


REEF = {"kind": "place", "id": "test-reef"}


def test_a_figure_said_in_another_unit_is_not_quoted(content: Path) -> None:
    edit(content, FIGURE, lambda d: fish(d).update(line="seen at 20 km"))
    done = run(content, "--no-source-check")
    assert "20 km is said and not quoted" in done.stdout


@pytest.mark.parametrize(
    "ref", [{"kind": "term", "id": "gl-reef"}, {"kind": "view", "id": "pulse"}]
)
def test_a_term_or_a_view_holds_no_words_to_quote(content: Path, ref: dict) -> None:
    edit(
        content, FIGURE, lambda d: fish(d).update({"ref": ref, "depth-m": 999, "quoted": ["999 m"]})
    )
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and "is no piece whose words can be quoted" in done.stdout


def test_a_fact_stands_at_a_depth_its_words_give(content: Path) -> None:
    edit(content, FIGURE, lambda d: d["facts"][0].update({"depth-m": 50}))
    done = run(content, "--no-source-check")
    assert "the fact at 50 m: 50 m is not what its words say" in done.stdout


def test_a_fact_may_stand_inside_a_span_its_words_give() -> None:
    import content_check

    assert content_check.within(4500, ["between 4,000 and 4,800 metres"])
    assert not content_check.within(5000, ["between 4,000 and 4,800 metres"])


def test_a_zone_begins_at_a_depth_its_words_give(content: Path) -> None:
    edit(content, FIGURE, lambda d: d["zones"][1].update({"from-m": 900}))
    done = run(content, "--no-source-check")
    assert "the zone from 900 m: 900 m is not what its words say" in done.stdout


def test_a_drawing_of_one_letter_names_nothing(content: Path) -> None:
    edit(content, FIGURE, lambda d: fish(d)["drawing"].update(subject="a"))
    done = run(content, "--no-source-check")
    assert "does not name its subject" in done.stdout


def test_a_still_is_no_map(content: Path) -> None:
    edit(content, FIGURE, lambda d: d.update(still="test-locator-map"))
    done = run(content, "--no-source-check")
    assert "test-column.json: still names the map" in done.stdout


def test_the_drawing_of_a_fact_is_held_like_any_other(content: Path) -> None:
    edit(
        content,
        "interactive/test-column-short.json",
        lambda d: d["facts"][0]["drawing"].update(subject="eel"),
    )
    done = run(content, "--no-source-check")
    assert "the fact at 20 m: the record of plate-fish does not name its subject" in done.stdout


DIVE = "interactive/test-dive.json"


def halt(document: dict, ident: str) -> dict:
    return next(found for found in document["stops"] if found["id"] == ident)


# One planted fault for each rule of a figure that is a dive on a section.
DIVE_FAULTS = [
    (lambda d: halt(d, "floor")["quote"].update(text="we landed"), "not in s1 word for word"),
    (lambda d: halt(d, "floor")["quote"].update(source="s9"), "s9"),
    (lambda d: halt(d, "floor")["held"][0].update(quoted=["at 29,000 feet"]), "does not hold"),
    (lambda d: halt(d, "floor")["held"][1].update(quoted=["7,000 m"]), "does not hold '7,000 m'"),
    (lambda d: halt(d, "dark").update(text="Dark at 701 m."), "stop 'dark': 701"),
    (lambda d: halt(d, "dark").update(text="At 07:45 it was dark."), "07:45 is said and not"),
    (lambda d: halt(d, "dark").update(clock="08:31"), "08:31 is not its minute"),
    (lambda d: halt(d, "dark").update(minute=31, clock="08:31"), "08:31 is not a time its words"),
    (lambda d: halt(d, "dark").update(feet=9700), "9700 ft is not a depth its words give"),
    (lambda d: d["timeline"].__setitem__(1, [30, 9000]), "9800 ft is not on the timeline"),
    (lambda d: halt(d, "dark").update(text='It was "dark".'), "stands outside its quote"),
    (lambda d: d["stops"].reverse(), "out of order"),
    (lambda d: d["stops"].append(dict(d["stops"][-1])), "stop id 'surface' repeats"),
    (lambda d: d["levels"][0].update({"value-m": 8000}), "the level 'gauge': 8000 m is not"),
    (lambda d: d["levels"][0].update(text="the floor, 9,100 m"), "the level 'gauge': 9100"),
    (lambda d: d["notes"][0].update(text="About 7,700 m."), "the note 'The cut': 7700"),
    (lambda d: d["notes"][1].update(text="Drawn 3 times."), "holds it to nothing"),
    (lambda d: d["profile"].update({"grid-landing-m": 7000}), "at the landing is not"),
    (lambda d: d["profile"].update({"grid-deepest-m": 9900}), "grid's deepest is not"),
    (lambda d: d["profile"].update({"landing-km": 200}), "does not run from 0 past"),
    (lambda d: d.update({"source-pack": "none.json"}), "is not in docs/research"),
    (lambda d: d["source-names"].update(s9="A ghost"), "s9"),
    (lambda d: d["plan"].update(picture="plate-fish"), "plate-fish"),
    (lambda d: d["craft"].update(graphic="draw-nothing"), "graphic/draw-nothing"),
    (lambda d: d["pressure"].update({"metres-per-bar": 12}), "metres-per-bar is not in"),
    (lambda d: d.pop("profile"), "schema: (root): 'profile'"),
    (lambda d: halt(d, "floor").update(bar=1), "the pressure there is"),
    (lambda d: d["pressure"]["deepest"].update(bar=999), "pressure at depth is not in its"),
    (lambda d: d["plate-note"].update(text="At 7,100 m."), "the note on the plate: 7100"),
    (lambda d: d["plate-note"].update(short="At 7,100 m."), "the note on the plate: 7100"),
    (lambda d: halt(d, "dark").update(text="It was 3 °C."), "stop 'dark': 3 is said"),
    (lambda d: d["notes"][0].pop("worked"), "09:45 is said and not quoted"),
    (lambda d: d.update(zones=[]), "test-dive.json: schema"),
    (lambda d: halt(d, "floor")["quote"].pop("by"), "schema: stops/3/quote"),
]


@pytest.mark.parametrize("change,message", DIVE_FAULTS)
def test_a_dive_on_a_section_holds_to_its_rules(content: Path, change, message: str) -> None:
    edit(content, DIVE, change)
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and message in done.stdout, done.stdout


@pytest.mark.parametrize("name", ["mission/test-expedition.json", "story/test-story.json"])
def test_a_piece_names_only_a_figure_there_is(content: Path, name: str) -> None:
    edit(content, name, lambda d: d.update(interactive="test-ladder"))
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and "no such record" in done.stdout, done.stdout


def test_a_story_figure_names_a_picture_that_is_there(content: Path) -> None:
    edit(
        content,
        "story/test-story.json",
        lambda d: d["chapters"][0]["figure"].update(picture="no-such-picture"),
    )
    assert any("no-such-picture" in line for line in faults_of(content))


@pytest.mark.parametrize("count, faulted", [(3, False), (4, True)])
def test_a_science_article_holds_three_figures_and_no_fourth(
    content: Path, count: int, faulted: bool
) -> None:
    figure = {"alt": "A figure.", "marks": [], "keys": [], "caption": "A figure."}
    edit(
        content,
        "science-article/test-sst.json",
        lambda d: d.update(figs={f"made-{n}": figure for n in range(count)}),
    )
    found = faults_of(content)
    assert any("science-article/test-sst" in line and "figs" in line for line in found) is faulted


def test_a_science_article_takes_no_third_generated_explainer(content: Path) -> None:
    drawings = json.loads((content / "graphics.json").read_text("utf-8"))
    ident = next(k for k, v in drawings.items() if v.get("tool") != "drawn-by-code")
    figure = {"picture": ident, "alt": "A.", "marks": [], "keys": [], "caption": "A."}
    edit(
        content,
        "science-article/test-sst.json",
        lambda d: d.update(figs={f"made-{n}": figure for n in range(3)}),
    )
    assert any("generated explainers" in line for line in faults_of(content))


YEARS = "interactive/test-years.json"


def first_sea(document: dict) -> dict:
    return document["seas"][0]


# One planted fault for each rule of a chart of the years.
YEARS_FAULTS = [
    (lambda d: first_sea(d)["says"][0]["claim"].update(series="med"), "a claim is of another"),
    (lambda d: first_sea(d)["says"][0].update(text="It is 3 degrees warmer."), "3 is said and no"),
    (lambda d: first_sea(d).update(ticks=[10, 40]), "a tick is off its axis"),
    (lambda d: first_sea(d).update(low=40), "a tick is off its axis"),
    (lambda d: d["seas"].append(dict(d["seas"][0])), "sea 'ocean' repeats"),
    (lambda d: first_sea(d)["says"][0].pop("claim"), "schema: seas/0/says/0"),
    (lambda d: d.update(pressure={}), "test-years.json: schema"),
    (lambda d: d.pop("seas"), "schema: (root): 'seas'"),
    (lambda d: d.pop("to"), "schema: (root): 'to'"),
]


@pytest.mark.parametrize("change,message", YEARS_FAULTS)
def test_a_chart_of_the_years_holds_to_its_rules(content: Path, change, message: str) -> None:
    edit(content, YEARS, change)
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and message in done.stdout, done.stdout


# The places a sentence leaves for the years the bundle names, and what its claim states for them.
YEARS_NAMED = [
    (
        lambda d: first_sea(d)["says"][0].update(text="The warmest years."),
        "a sentence has no place",
    ),
    (lambda d: first_sea(d)["says"][0]["claim"].pop("years"), "a claim states no years"),
    (lambda d: first_sea(d)["says"][0]["claim"].update(count=3), "another count of years"),
    (lambda d: d["seas"][1]["says"][0].pop("otherwise"), "no words for one year"),
    (lambda d: d["seas"][2]["says"][0]["claim"].pop("year"), "a claim states no year"),
]


@pytest.mark.parametrize("change,message", YEARS_NAMED)
def test_a_sentence_of_the_years_leaves_the_place_of_what_it_names(
    content: Path, change, message: str
) -> None:
    edit(content, YEARS, change)
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and message in done.stdout, done.stdout


MAP = "interactive/test-map.json"


def first_edition(document: dict) -> dict:
    return document["editions"][0]


# One planted fault for each rule of a map played week by week.
MAP_FAULTS = [
    (lambda d: d["editions"].append(dict(first_edition(d))), "edition 'later' repeats"),
    (lambda d: first_edition(d).update(first=1985), "its years are the wrong way round"),
    (lambda d: first_edition(d)["says"][0].update(text="It is 3 degrees warmer."), "3 is said and"),
    (lambda d: d["editions"][1]["says"][0].update(source="s9"), "s9"),
    (lambda d: d.update(under="no-such-picture"), "no-such-picture"),
    (lambda d: d.update(over="no-such-picture"), "no-such-picture"),
    (lambda d: d.pop("to"), "schema: (root): 'to'"),
    (lambda d: d.pop("boxed"), "schema: (root): 'boxed'"),
    (lambda d: d.update(pressure={}), "test-map.json: schema"),
]


@pytest.mark.parametrize("change,message", MAP_FAULTS)
def test_a_map_played_week_by_week_holds_to_its_rules(content: Path, change, message: str) -> None:
    edit(content, MAP, change)
    done = run(content, "--no-source-check")
    assert done.returncode == 1 and message in done.stdout, done.stdout


# Metres first: a metric figure stands beside the account's own, in brackets.
METRIC = [
    ("Dark at about 2,990 m (9,800 ft).", None),
    ("A hole of 30 cm (a foot), by 97 cm (38 inches).", None),
    ("Dark at about 2,500 m (9,800 ft).", "stop 'dark': 2500"),
    ("Dark at about 2,990 m (9,000 ft).", "stop 'dark': 2990"),
    ("Dark at about 2,990 m.", "stop 'dark': 2990"),
    ("A hole of 45 cm (a foot).", "stop 'dark': 45"),
]


@pytest.mark.parametrize("text,fault", METRIC)
def test_a_metric_figure_is_held_by_the_feet_beside_it(
    content: Path, text: str, fault: str | None
) -> None:
    pack = content.parent / "docs" / "research" / "test-dive-sources.json"
    held = json.loads(pack.read_text("utf-8"))
    words = "It was a foot wide and 38 inches long."
    held["s1"]["excerpts"].append(words)
    pack.write_text(json.dumps(held), "utf-8")

    def plant(document: dict) -> None:
        halt(document, "dark").update(text=text)
        halt(document, "dark")["held"].append({"source": "s1", "quoted": [words]})

    edit(content, DIVE, plant)
    done = run(content, "--no-source-check")
    if fault is None:
        assert done.returncode == 0, done.stdout
    else:
        assert done.returncode == 1 and fault in done.stdout, done.stdout


# A range in feet or °F stands only in brackets right after the same range in metric units.
RANGES = [
    ("It stood 1.8 to 2.4 m (6 to 8 ft) high.", None),
    ("It stood 1.8–2.4 m (6–8 feet) high.", None),
    ("It was 15 to 20 cm (6 to 8 inches) wide.", None),
    ("The water was at 3 to 5 °C (37 to 41 °F).", None),
    ("It stood 6 to 8 ft (1.8 to 2.4 m) high.", "stop 'dark': 1.8"),
    ("It stood 2.4 m (6 to 8 ft) high.", "stop 'dark': 2.4"),
    ("It stood 1.8 m or more (6 to 8 ft).", "stop 'dark': 1.8"),
    ("It stood 3 to 4 m (6 to 8 ft) high.", "stop 'dark': 3"),
    ("It stood 1.8 to 2.4 m high, 6 to 8 ft.", "stop 'dark': 2.4"),
    ("The water was at 3 to 9 °C (37 to 41 °F).", "stop 'dark': 3"),
    ("It stood 7 to 9 ft high.", "stop 'dark': 7"),
]


@pytest.mark.parametrize("text,fault", RANGES)
def test_a_metric_range_is_held_by_the_range_in_brackets_after_it(
    content: Path, text: str, fault: str | None
) -> None:
    pack = content.parent / "docs" / "research" / "test-dive-sources.json"
    held = json.loads(pack.read_text("utf-8"))
    words = "It stood 6 to 8 ft high, 6 to 8 inches wide, in water of 37 to 41 °F."
    held["s1"]["excerpts"].append(words)
    pack.write_text(json.dumps(held), "utf-8")

    def plant(document: dict) -> None:
        halt(document, "dark").update(text=text)
        halt(document, "dark")["held"].append({"source": "s1", "quoted": [words]})

    edit(content, DIVE, plant)
    done = run(content, "--no-source-check")
    if fault is None:
        assert done.returncode == 0, done.stdout
    else:
        assert done.returncode == 1 and fault in done.stdout, done.stdout
