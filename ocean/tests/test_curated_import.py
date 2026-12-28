"""The curated import on a real Postgres, in a database of its own (conftest.py)."""

from __future__ import annotations

import json
import logging
import os
import shutil
from datetime import date
from pathlib import Path

import pytest
from body import CONTENT, DIVER, OTHER, related, RUN, SHIP
from sqlalchemy import select

from bathys_ocean import curated
from bathys_ocean.roots import schema_dir
from bathys_ocean.tables import ocean_curated_record, ocean_curated_relation, ocean_import

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

DIVER_ID, SHIP_ID, RUN_ID, OTHER_ID = DIVER["id"], SHIP["id"], RUN["id"], OTHER["id"]
BODY = related(RUN, "run_by")[0]
FILES = (
    f"asset/{DIVER_ID}.json",
    f"asset/{SHIP_ID}.json",
    f"mission/{RUN_ID}.json",
    f"mission/{OTHER_ID}.json",
)


@pytest.fixture
def content(database: None, tmp_path: Path) -> Path:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as c:
        for table in (ocean_curated_relation, ocean_curated_record, ocean_import):
            c.execute(table.delete())
    root = tmp_path / "content"
    for name in FILES:
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(CONTENT / name, root / name)
        # The real files gain years as they are sourced; each test states the years it needs.
        document = json.loads((root / name).read_text())
        for field in ("start_year", "end_year"):
            document.pop(field, None)
        (root / name).write_text(json.dumps(document))
    return root


def rows(table) -> list[dict]:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as c:
        return [dict(r) for r in c.execute(select(table)).mappings()]


def relations_of(files: tuple[str, ...]) -> int:
    vocabulary = json.loads((schema_dir() / "relations.json").read_text())
    imported = {r["name"] for r in vocabulary if r["imported"]}
    return sum(
        relation["relation"] in imported
        for f in files
        for relation in json.loads((CONTENT / f).read_text())["relations"]
    )


def run(root: Path, *extra: str) -> int:
    args = curated.parse(["--content", str(root), *extra])
    return curated.run_cli(args, logging.getLogger("test"))


def test_first_import_holds_keys_and_hashes(content: Path) -> None:
    result = curated.import_content(content)
    assert (result["files"], result["inserted"]) == (4, 4)
    assert result["relations_inserted"] == relations_of(FILES)
    assert result["relations_without_record"]["organization"] > 0

    records = {(r["kind"], r["id"]): r for r in rows(ocean_curated_record)}
    assert len(records) == 4
    for name in FILES:
        document = json.loads((content / name).read_text())
        row = records[(name.split("/")[0], document["id"])]
        assert row["record_hash"] == curated.record_hash(document)
        assert row["subkind"] == document["kind"]
    assert records[("asset", DIVER_ID)]["depth_m"] == DIVER["depth"]
    targets = {(r["from_id"], r["to_id"]) for r in rows(ocean_curated_relation)}
    assert (RUN_ID, BODY) in targets
    assert ("organization", BODY) not in records
    assert [r["status"] for r in rows(ocean_import)] == ["succeeded"]


def test_second_import_changes_nothing(content: Path) -> None:
    curated.import_content(content)
    before = rows(ocean_curated_record)
    result = curated.import_content(content)
    assert (result["inserted"], result["updated"], result["deleted"], result["unchanged"]) == (
        0,
        0,
        0,
        4,
    )
    assert result["relations_unchanged"] == result["relations"]
    assert rows(ocean_curated_record) == before
    assert len(rows(ocean_import)) == 2


def test_a_deleted_file_loses_its_row_and_relations(content: Path) -> None:
    curated.import_content(content)
    (content / "asset" / f"{DIVER_ID}.json").unlink()
    assert run(content, "--verify") == 1
    result = curated.import_content(content)
    assert result["deleted"] == 1
    assert result["relations_deleted"] == relations_of((f"asset/{DIVER_ID}.json",))
    assert DIVER_ID not in {r["id"] for r in rows(ocean_curated_record)}
    assert DIVER_ID not in {r["from_id"] for r in rows(ocean_curated_relation)}
    assert DIVER_ID in {r["to_id"] for r in rows(ocean_curated_relation)}
    assert run(content, "--verify") == 0


def test_verify_names_a_row_changed_by_hand_and_a_reimport_repairs_it(
    content: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    from podcast_scraper.db.engines import rw_engine

    curated.import_content(content)
    assert run(content, "--verify") == 0
    record, relation = ocean_curated_record, ocean_curated_relation
    with rw_engine().begin() as c:
        c.execute(record.update().where(record.c.id == DIVER_ID).values(depth_m=1))
        c.execute(relation.delete().where(relation.c.from_id == RUN_ID))
    changed = rows(record)
    capsys.readouterr()

    assert run(content, "--verify") == 1
    out = capsys.readouterr().out
    depth = DIVER["depth"]
    assert f"record asset/{DIVER_ID}: depth_m is 1.0 in the row, {depth} in the files" in out
    assert f"relation mission/{RUN_ID} run_by organization/{BODY}: in the files, no row" in out
    assert rows(record) == changed
    assert len(rows(ocean_import)) == 1

    assert curated.import_content(content)["updated"] == 1
    assert run(content, "--verify") == 0


def test_position_geometry_date_and_unimported_relations(content: Path) -> None:
    place = {
        "id": "test-place",
        "kind": "seamount",
        "position": {"lon": -10.5, "lat": 4, "precision": "approximate"},
        "geometry": {"type": "Polygon", "coordinates": [[[-11, 3], [-10, 3], [-10, 5], [-11, 3]]]},
        "relations": [{"relation": "see_also", "to_kind": "asset", "to_id": SHIP_ID}],
    }
    mission = content / "mission" / f"{OTHER_ID}.json"
    document = json.loads(mission.read_text())
    document["relations"].append(
        {"relation": "visited", "to_kind": "place", "to_id": "test-place", "on": "1999-03-04"}
    )
    mission.write_text(json.dumps(document))
    (content / "place").mkdir()
    (content / "place" / "test-place.json").write_text(json.dumps(place))

    curated.import_content(content)
    row = next(r for r in rows(ocean_curated_record) if r["kind"] == "place")
    assert (row["lon"], row["lat"], row["position_precision"]) == (-10.5, 4, "approximate")
    assert (row["min_lon"], row["min_lat"], row["max_lon"], row["max_lat"]) == (-11, 3, -10, 5)
    assert row["geometry"] == place["geometry"]
    stored = {
        r["relation"]: r
        for r in rows(ocean_curated_relation)
        if "test-place" in (r["from_id"], r["to_id"])
    }
    assert stored["visited"]["on"].isoformat() == "1999-03-04"
    assert "see_also" not in stored
    assert run(content, "--verify") == 0


def test_a_failed_import_leaves_the_rows_and_records_the_run(content: Path) -> None:
    curated.import_content(content)
    before = rows(ocean_curated_record)
    (content / "asset" / f"{SHIP_ID}.json").write_text("{")
    assert run(content) == 1
    assert rows(ocean_curated_record) == before
    assert [r["status"] for r in rows(ocean_import)] == ["succeeded", "failed"]
    assert run(content.parent) == 1
    assert rows(ocean_curated_record) == before


def write(root: Path, name: str, document: dict) -> None:
    (root / name).parent.mkdir(parents=True, exist_ok=True)
    (root / name).write_text(json.dumps(document))


def test_written_pieces_are_not_imported(content: Path) -> None:
    write(content, "science-article/test-piece.json", {"id": "test-piece"})
    result = curated.import_content(content)
    assert result["files"] == 4
    assert "science-article" not in result["records_by_kind"]
    assert run(content, "--verify") == 0


def test_a_folder_of_no_listed_kind_fails_and_keeps_the_rows(content: Path) -> None:
    curated.import_content(content)
    before = rows(ocean_curated_record)
    (content / "asset").rename(content / "asett")
    assert run(content) == 1
    assert rows(ocean_curated_record) == before


def test_years_become_the_first_and_last_day(content: Path) -> None:
    path = content / "asset" / f"{DIVER_ID}.json"
    document = json.loads(path.read_text())
    document["start_year"] = {"year": 1964, "sources": ["s1"]}
    document["end_year"] = None
    path.write_text(json.dumps(document))
    path = content / "asset" / f"{SHIP_ID}.json"
    document = json.loads(path.read_text())
    document["start_year"] = {"year": 1970, "sources": ["s1"]}
    document["end_year"] = {"year": 2016, "sources": ["s1"]}
    path.write_text(json.dumps(document))

    curated.import_content(content)
    dates = {r["id"]: (r["date_start"], r["date_end"]) for r in rows(ocean_curated_record)}
    assert dates[DIVER_ID] == (date(1964, 1, 1), None)
    assert dates[SHIP_ID] == (date(1970, 1, 1), date(2016, 12, 31))
    assert dates[OTHER_ID] == (None, None)
    assert run(content, "--verify") == 0


def test_an_end_year_not_known_is_no_end_date(content: Path) -> None:
    path = content / "asset" / f"{SHIP_ID}.json"
    document = json.loads(path.read_text())
    document["start_year"] = {"year": 1970, "sources": ["s1"]}
    document["end_year_unknown"] = {"reason": "No page read says.", "sources": []}
    path.write_text(json.dumps(document))

    curated.import_content(content)
    row = next(r for r in rows(ocean_curated_record) if r["id"] == SHIP_ID)
    assert (row["date_start"], row["date_end"]) == (date(1970, 1, 1), None)
    assert run(content, "--verify") == 0


def test_a_folder_with_no_record_fails_and_keeps_the_rows(content: Path, tmp_path: Path) -> None:
    curated.import_content(content)
    before = rows(ocean_curated_record)
    (tmp_path / "empty" / "asset").mkdir(parents=True)
    assert run(tmp_path / "empty") == 1
    assert run(tmp_path / "no-such-folder") == 1
    assert rows(ocean_curated_record) == before
