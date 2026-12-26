"""Detection published: the files and rows of ``heatwave-detect``, on made-up days and thresholds
on a grid of 10 degree cells, so that one cell is some 1.2 million km2 at the equator."""

from __future__ import annotations

import hashlib
import json
import os
from dataclasses import replace
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

import numpy as np
import pytest
import synthetic
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.engine import Connection

from bathys_ocean import cells, climatology as clim, detect, method_params, oisst, patches, publish
from bathys_ocean.tables import (
    metadata,
    ocean_curated_record,
    ocean_dataset,
    ocean_detection_day,
    ocean_event,
    ocean_event_day,
    ocean_event_place,
    ocean_evidence,
    ocean_import,
    ocean_place_heatwave,
)

SHAPE = (18, 36)
BASE, OTHER = "1982-2011", "1991-2020"
MEAN, P90 = 9.0, 10.0
COOL, MODERATE, STRONG = 9.5, 10.5, 11.5
FIRST, LAST = date(2019, 12, 1), date(2020, 2, 29)
LAND = (9, 30)
RETRIEVED = datetime(2000, 1, 1, tzinfo=timezone.utc)
WIPED = (
    "ocean_place_heatwave",
    "ocean_event_day",
    "ocean_event_place",
    "ocean_event",
    "ocean_detection_day",
    "ocean_curated_record",
    "ocean_import",
    "ocean_run",
    "ocean_evidence",
    "ocean_dataset",
)

PARAMS = replace(
    method_params.CURRENT,
    detect_from=FIRST,
    lead_in_days=5,
    min_peak_area_km2=100_000.0,
    event_opening=None,
)

needs_database = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)


@pytest.fixture(autouse=True)
def tiny() -> Iterator[None]:
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(clim, "GRID", SHAPE)
        yield


@pytest.fixture
def conn(database: None) -> Iterator[Connection]:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect().execution_options(isolation_level="AUTOCOMMIT") as open_:
        for name in WIPED:
            open_.execute(metadata.tables[name].delete())
        yield open_
        for name in WIPED:
            open_.execute(metadata.tables[name].delete())


def day(k: int) -> date:
    return FIRST + timedelta(days=k)


def index(d: date) -> int:
    return (d - FIRST).days


class World:
    """Sea everywhere but ``LAND``, cool unless ``hot`` says otherwise."""

    def __init__(self, last: date = LAST) -> None:
        self.days = cells.day_list(FIRST, last)
        self.sst = np.full((len(self.days), *SHAPE), COOL)
        self.sst[:, LAND[0], LAND[1]] = np.nan

    def hot(self, rows: Any, cols: Any, first: date, last: date, value: float = STRONG) -> World:
        self.sst[index(first) : index(last) + 1, rows, cols] = value
        return self

    def write(self, root: Path, days: list[date] | None = None, state: str = "final") -> World:
        days = self.days if days is None else days
        synthetic.raw_days(root, days, self.sst[[index(d) for d in days]], state)
        return self

    def thresholds(self, root: Path, baseline: str = BASE, mean: Any = MEAN, p90: Any = P90):
        land = np.isnan(self.sst[0])
        grids = (np.where(land, np.nan, np.broadcast_to(v, SHAPE)) for v in (mean, p90))
        synthetic.threshold_set(root, baseline, *grids)
        return self


def run(root: Path, baseline: str = BASE, params: method_params.Params = PARAMS, **more: Any):
    return detect.detect(root, baseline, params, **more)


def area(rows: Any, cols: Any) -> float:
    grid = np.broadcast_to(patches.cell_area_km2(SHAPE)[:, None], SHAPE)
    return float(grid[rows, cols].sum())


def band_share(cells_km2: float) -> float:
    lat = -90 + (np.arange(SHAPE[0]) + 0.5) * 10
    grid = np.broadcast_to(patches.cell_area_km2(SHAPE)[:, None], SHAPE).copy()
    grid[LAND] = 0
    return 100 * cells_km2 / float(grid[np.abs(lat) < 60].sum())


def rows(conn: Connection, table: Any, *order: str) -> list[dict]:
    stmt = select(table).order_by(*(table.c[name] for name in order))
    return [dict(row) for row in conn.execute(stmt).mappings()]


def events(conn: Connection, baseline: str = BASE) -> dict[str, dict]:
    return {
        r["event_id"]: r for r in rows(conn, ocean_event, "event_id") if r["baseline"] == baseline
    }


def detected(conn: Connection, d: date, baseline: str = BASE) -> dict:
    return next(
        r
        for r in rows(conn, ocean_detection_day, "day")
        if r["day"] == d and r["baseline"] == baseline
    )


def evidence(conn: Connection, evidence_id: int) -> dict:
    stmt = select(ocean_evidence).where(ocean_evidence.c.id == evidence_id)
    return dict(conn.execute(stmt).mappings().one())


def place(conn: Connection, place_id: str, row: int, col: int) -> None:
    import_id = conn.execute(
        ocean_import.insert()
        .values(imported_at=RETRIEVED, status="succeeded", counts={})
        .returning(ocean_import.c.id)
    ).scalar_one()
    lon = (col + 0.5) * 10
    conn.execute(
        ocean_curated_record.insert().values(
            kind="place",
            id=place_id,
            subkind="reef",
            lon=lon - 360 if lon >= 180 else lon,
            lat=-90 + (row + 0.5) * 10,
            record_hash="x",
            import_id=import_id,
        )
    )


def cleared(conn: Connection) -> None:
    conn.execute(
        ocean_dataset.insert().values(
            provider=synthetic.PROVIDER,
            dataset_id=oisst.DATASET_ID,
            short_name="TEST DATA",
            licence="none: test data",
            credit_text="TEST DATA: made up for a test, not an observation",
            show="yes",
        )
    )


def folder(root: Path, baseline: str = BASE) -> Path:
    return root / "detection" / PARAMS.method_version / baseline


def grid_of(root: Path, d: date, baseline: str = BASE) -> dict[str, np.ndarray]:
    held = folder(root, baseline)
    current = json.loads((held / "current.json").read_text())["run"]
    with np.load(held / "runs" / current / "days" / f"{d}.npz") as arrays:
        return {name: arrays[name] for name in ("state", "track")}


ID = "mhw-1982-20200110-01"
CORE = (9, 4)


def one_event(root: Path, first: date = date(2020, 1, 10), last: date = date(2020, 1, 20)) -> World:
    return World().hot(*CORE, first, last).thresholds(root).write(root)


def test_the_nearest_sea_cell_of_a_land_position_is_within_30_km() -> None:
    sea = np.ones((720, 1440), dtype=bool)
    sea[360, 0] = False
    lon, lat = 0.2, 0.125

    cell, km = detect.nearest_sea(sea, lon, lat, 30.0)

    assert cell == 360 * 1440 + 1
    assert km == pytest.approx(19.46, abs=0.05)
    assert detect.nearest_sea(sea, 0.375, 0.125, 30.0) == (360 * 1440 + 1, 0.0)
    sea[357:364, :5] = False
    sea[357:364, -5:] = False
    assert detect.nearest_sea(sea, lon, lat, 30.0) is None


def test_a_parameter_left_unset_is_refused(tmp_path: Path) -> None:
    with pytest.raises(detect.Refused, match="detect_from"):
        run(tmp_path, params=replace(PARAMS, detect_from=None))


@needs_database
def test_a_moderate_heatwave_has_a_share_and_no_event(conn: Connection, tmp_path: Path) -> None:
    block = (slice(8, 11), slice(4, 7))
    World().hot(*block, date(2020, 1, 10), date(2020, 1, 20), MODERATE).thresholds(tmp_path).write(
        tmp_path
    )

    run(tmp_path)

    held = detected(conn, date(2020, 1, 15))
    assert held["area_km2"] == pytest.approx(area(*block))
    assert held["share_percent"] == pytest.approx(band_share(area(*block)))
    assert held["events_open"] == 0
    assert (detected(conn, date(2020, 1, 9))["share_percent"]) == 0
    assert rows(conn, ocean_event, "event_id") == []
    state = grid_of(tmp_path, date(2020, 1, 15))["state"]
    assert set(state[block].ravel().tolist()) == {1}
    assert state.sum() == 9


@needs_database
def test_only_the_strong_core_of_a_moderate_area_is_an_event(
    conn: Connection, tmp_path: Path
) -> None:
    block = (slice(8, 11), slice(4, 7))
    world = World().hot(*block, date(2020, 1, 10), date(2020, 1, 20), MODERATE)
    world.hot(*CORE, date(2020, 1, 10), date(2020, 1, 20)).thresholds(tmp_path).write(tmp_path)

    run(tmp_path)

    ((event_id, event),) = events(conn).items()
    assert event_id == ID
    assert event["area_km2"] == pytest.approx(area(*CORE))
    assert (event["min_lon"], event["max_lon"], event["min_lat"], event["max_lat"]) == (
        40,
        50,
        0,
        10,
    )
    assert (event["lon"], event["lat"], event["severity_level"]) == (45, 5, 2)
    assert detected(conn, date(2020, 1, 15))["area_km2"] == pytest.approx(area(*block))
    track = grid_of(tmp_path, date(2020, 1, 15))["track"]
    assert np.count_nonzero(track) == 1 and track[CORE] > 0


@needs_database
def test_a_cell_under_the_smallest_gap_is_shared_and_never_in_an_event(
    conn: Connection, tmp_path: Path
) -> None:
    p90 = np.full(SHAPE, P90)
    p90[CORE] = MEAN + 0.05
    one_event(tmp_path).thresholds(tmp_path, p90=p90)

    run(tmp_path)

    assert detected(conn, date(2020, 1, 15))["area_km2"] == pytest.approx(area(*CORE))
    assert rows(conn, ocean_event, "event_id") == []
    assert grid_of(tmp_path, date(2020, 1, 15))["state"][CORE] == cells.STATE_NO_CATEGORY


@needs_database
def test_an_opening_keeps_a_block_and_drops_a_lone_cell(conn: Connection, tmp_path: Path) -> None:
    block = (slice(8, 11), slice(4, 7))
    spell = date(2020, 1, 10), date(2020, 1, 20)
    World().hot(*block, *spell).hot(3, 20, *spell).thresholds(tmp_path).write(tmp_path)

    run(tmp_path, params=replace(PARAMS, event_opening=3))

    (event,) = events(conn).values()
    assert event["area_km2"] == pytest.approx(area(*block))


@needs_database
def test_an_event_its_days_and_its_evidence(conn: Connection, tmp_path: Path) -> None:
    one_event(tmp_path)

    summary = run(tmp_path)

    event = events(conn)[ID]
    assert (event["started_on"], event["ended_on"]) == (date(2020, 1, 10), date(2020, 1, 20))
    assert (event["peak_anomaly"], event["peak_on"]) == (2.5, date(2020, 1, 10))
    assert (event["status"], event["kind"], event["region_id"]) == (
        "detected",
        "marine_heatwave",
        None,
    )
    days = rows(conn, ocean_event_day, "day")
    assert [d["day"] for d in days] == cells.day_list(date(2020, 1, 5), date(2020, 1, 20))
    lead, own = days[:5], days[5:]
    assert {(d["in_event"], d["area_km2"], d["anomaly"], d["threshold"]) for d in lead} == {
        (False, None, 0.5, 1.0)
    }
    assert {(d["in_event"], d["anomaly"], d["threshold"], d["err_mean"]) for d in own} == {
        (True, 2.5, 1.0, 0.25)
    }
    assert own[0]["area_km2"] == pytest.approx(area(*CORE))
    raw = evidence(conn, days[0]["evidence_id"])
    assert (raw["obs_date"], raw["retrieved_at"]) == (date(2020, 1, 5), RETRIEVED)
    assert raw["file_name"] == synthetic.source_name(date(2020, 1, 5))

    of_event = evidence(conn, event["evidence_id"])
    assert (of_event["obs_date"], of_event["kind"]) == (None, "observation")
    assert (of_event["period_start"], of_event["period_end"]) == (
        date(2020, 1, 5),
        date(2020, 1, 20),
    )
    assert (of_event["climatology"], of_event["method_version"]) == (BASE, PARAMS.method_version)
    assert of_event["retrieved_at"] == RETRIEVED and of_event["bbox"] == "40,0,50,10"
    manifest = (folder(tmp_path) / "events" / of_event["file_name"]).read_bytes()
    assert hashlib.sha256(manifest).hexdigest() == of_event["sha256"]

    shown = detected(conn, date(2020, 1, 20))
    assert shown["events_open"] == 1
    assert detected(conn, date(2020, 1, 21))["events_open"] == 0
    of_day = evidence(conn, shown["evidence_id"])
    assert (of_day["obs_date"], of_day["file_name"], of_day["sha256"]) == (
        None,
        shown["file_name"],
        shown["sha256"],
    )
    assert (of_day["period_start"], of_day["period_end"]) == (date(2020, 1, 20),) * 2
    assert summary["events"] == 1


@needs_database
def test_an_event_from_2019_keeps_its_start_and_nothing_is_stored_before_2020(
    conn: Connection, tmp_path: Path
) -> None:
    World().hot(*CORE, date(2019, 12, 20), LAST).thresholds(tmp_path).write(tmp_path)

    run(tmp_path)

    (event,) = events(conn).values()
    assert event["event_id"] == "mhw-1982-20191220-01"
    assert (event["started_on"], event["ended_on"]) == (date(2019, 12, 20), None)
    assert rows(conn, ocean_event_day, "day")[0]["day"] == date(2020, 1, 1)
    assert rows(conn, ocean_detection_day, "day")[0]["day"] == date(2020, 1, 1)
    assert sorted((folder(tmp_path) / "runs").glob("*/days/2019-*.npz")) == []


@needs_database
def test_a_second_run_writes_nothing_and_changes_no_id(conn: Connection, tmp_path: Path) -> None:
    one_event(tmp_path)
    assert run(tmp_path)["written"] > 0
    held = {t.name: rows(conn, t, *[c.name for c in t.primary_key]) for t in metadata.sorted_tables}

    assert run(tmp_path)["written"] == 0

    assert held == {
        t.name: rows(conn, t, *[c.name for c in t.primary_key]) for t in metadata.sorted_tables
    }
    assert len(list((folder(tmp_path) / "runs").iterdir())) == 1


@needs_database
def test_a_later_run_adds_its_days_and_keeps_the_id(conn: Connection, tmp_path: Path) -> None:
    world = World().hot(*CORE, date(2020, 1, 10), LAST).thresholds(tmp_path)
    world.write(tmp_path, cells.day_list(FIRST, date(2020, 1, 31)))
    run(tmp_path)
    before = detected(conn, date(2020, 1, 15))

    world.write(tmp_path, cells.day_list(date(2020, 2, 1), LAST))
    run(tmp_path)

    assert list(events(conn)) == [ID]
    assert detected(conn, date(2020, 1, 15)) == before
    assert detected(conn, LAST)["events_open"] == 1
    assert max(d["day"] for d in rows(conn, ocean_event_day, "day")) == LAST


@needs_database
def test_a_final_file_that_moves_the_start_keeps_the_id(conn: Connection, tmp_path: Path) -> None:
    changed = date(2020, 1, 9)
    first = World().hot(*CORE, date(2020, 1, 10), date(2020, 1, 20)).thresholds(tmp_path)
    first.write(tmp_path, [d for d in first.days if d != changed])
    first.write(tmp_path, [changed], "preliminary")
    run(tmp_path)
    assert detected(conn, changed)["product_state"] == "preliminary"
    assert evidence(conn, events(conn)[ID]["evidence_id"])["product_state"] == "preliminary"

    World().hot(*CORE, changed, date(2020, 1, 20)).write(tmp_path, [changed])
    run(tmp_path)

    ((event_id, event),) = events(conn).items()
    assert (event_id, event["started_on"]) == (ID, changed)
    held = detected(conn, changed)
    assert held["product_state"] == "final"
    assert evidence(conn, held["evidence_id"])["product_state"] == "final"
    lead_in = [d["day"] for d in rows(conn, ocean_event_day, "day")]
    assert lead_in == cells.day_list(date(2020, 1, 4), date(2020, 1, 20))


@needs_database
def test_an_event_no_longer_supported_is_retracted_and_stays(
    conn: Connection, tmp_path: Path
) -> None:
    one_event(tmp_path)
    run(tmp_path)

    run(tmp_path, params=replace(PARAMS, min_peak_area_km2=5e7))

    assert events(conn)[ID]["status"] == "retracted"
    assert rows(conn, ocean_event_day, "day")
    assert detected(conn, date(2020, 1, 15))["events_open"] == 0
    assert run(tmp_path, params=replace(PARAMS, min_peak_area_km2=5e7))["written"] == 0


@needs_database
def test_a_change_of_an_old_day_needs_rebuild(conn: Connection, tmp_path: Path) -> None:
    world = one_event(tmp_path)
    run(tmp_path)
    before = rows(conn, ocean_detection_day, "day")
    world.thresholds(tmp_path, p90=12.0)

    with pytest.raises(detect.Refused, match="--rebuild"):
        run(tmp_path)

    assert rows(conn, ocean_detection_day, "day") == before
    run(tmp_path, rebuild=True)
    assert detected(conn, date(2020, 1, 15))["share_percent"] == 0
    assert events(conn)[ID]["status"] == "retracted"


@needs_database
def test_a_through_before_what_is_published_needs_rebuild(conn: Connection, tmp_path: Path) -> None:
    one_event(tmp_path)
    run(tmp_path)

    with pytest.raises(detect.Refused, match="--rebuild"):
        run(tmp_path, through=date(2020, 1, 31))

    run(tmp_path, through=date(2020, 1, 31), rebuild=True)
    assert max(r["day"] for r in rows(conn, ocean_detection_day, "day")) == date(2020, 1, 31)


@needs_database
def test_a_run_killed_between_files_and_database_is_completed_by_the_next(
    conn: Connection, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    one_event(tmp_path)

    def killed(*_: Any) -> int:
        raise KeyboardInterrupt

    with monkeypatch.context() as patch:
        patch.setattr(publish, "publish", killed)
        with pytest.raises(KeyboardInterrupt):
            run(tmp_path)
    assert rows(conn, ocean_detection_day, "day") == []
    assert rows(conn, ocean_event, "event_id") == []

    run(tmp_path)

    assert list(events(conn)) == [ID]
    assert events(conn)[ID]["status"] == "detected"
    assert run(tmp_path)["written"] == 0


@needs_database
def test_each_place_has_its_own_state(
    conn: Connection, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    spell = date(2020, 2, 10), LAST
    world = World().hot(3, 3, *spell, MODERATE).hot(*CORE, *spell)
    world.hot(9, 29, *spell, MODERATE).hot(9, 31, *spell, MODERATE)
    world.hot(3, 3, date(2020, 2, 20), date(2020, 2, 20)).thresholds(tmp_path).write(tmp_path)
    monkeypatch.setattr(detect, "PLACE_REACH_KM", 1500.0)
    place(conn, "in-moderate", 3, 3)
    place(conn, "in-strong", *CORE)
    place(conn, "quiet", 12, 12)
    place(conn, "on-land", *LAND)

    summary = run(tmp_path)

    held = {r["place_id"]: r for r in rows(conn, ocean_place_heatwave, "place_id")}
    moderate = held["in-moderate"]
    assert (moderate["as_of"], moderate["started_on"], moderate["days"]) == (LAST, spell[0], 20)
    assert (moderate["category"], moderate["highest_category"], moderate["offset_km"]) == (1, 2, 0)
    assert (moderate["baseline"], moderate["method_version"]) == (BASE, PARAMS.method_version)
    assert moderate["evidence_id"] == detected(conn, LAST)["evidence_id"]
    quiet = held["quiet"]
    assert (quiet["started_on"], quiet["days"], quiet["category"]) == (None, 0, None)
    assert held["on-land"]["offset_km"] == pytest.approx(1108, abs=5)
    assert held["on-land"]["category"] == 1
    assert summary["places_on_land"] == {"on-land": held["on-land"]["offset_km"]}
    of_events = {
        (r["place_id"], r["first_day"], r["last_day"])
        for r in rows(conn, ocean_event_place, "event_id", "place_id")
    }
    assert of_events == {
        ("in-moderate", date(2020, 2, 20), date(2020, 2, 20)),
        ("in-strong", *spell),
    }

    monkeypatch.setattr(detect, "PLACE_REACH_KM", 30.0)
    summary = run(tmp_path)
    assert "on-land" not in {r["place_id"] for r in rows(conn, ocean_place_heatwave, "place_id")}
    assert summary["places_without_state"] == ["on-land"]


@needs_database
def test_a_place_in_a_moderate_heatwave_has_a_state_and_no_event(
    conn: Connection, tmp_path: Path
) -> None:
    World().hot(3, 3, date(2020, 2, 10), LAST, MODERATE).thresholds(tmp_path).write(tmp_path)
    place(conn, "in-moderate", 3, 3)

    run(tmp_path)

    (held,) = rows(conn, ocean_place_heatwave, "place_id")
    assert (held["started_on"], held["category"]) == (date(2020, 2, 10), 1)
    assert rows(conn, ocean_event, "event_id") == []
    assert rows(conn, ocean_event_place, "event_id") == []


@needs_database
def test_each_baseline_names_the_others_event(conn: Connection, tmp_path: Path) -> None:
    world = one_event(tmp_path)
    world.thresholds(tmp_path, OTHER)
    run(tmp_path, BASE)
    assert events(conn)[ID]["counterpart_id"] is None

    run(tmp_path, OTHER)

    other = "mhw-1991-20200110-01"
    assert events(conn, OTHER)[other]["counterpart_id"] == ID
    assert events(conn)[ID]["counterpart_id"] == other
    assert run(tmp_path, BASE)["written"] == 0
    assert run(tmp_path, OTHER)["written"] == 0


@needs_database
def test_check_passes_and_names_what_is_wrong(conn: Connection, tmp_path: Path) -> None:
    one_event(tmp_path)
    place(conn, "in-strong", *CORE)
    run(tmp_path)
    assert detect.check(tmp_path, BASE, PARAMS)["failures"] == []

    conn.execute(
        ocean_detection_day.update()
        .where(ocean_detection_day.c.day == date(2020, 1, 15))
        .values(share_percent=99)
    )
    conn.execute(ocean_event.update().values(started_on=date(2020, 1, 11)))

    failures = detect.check(tmp_path, BASE, PARAMS)["failures"]
    assert any("2020-01-15" in f and "share" in f for f in failures)
    assert any(ID in f for f in failures)


@needs_database
def test_the_routes_read_what_a_run_writes(
    conn: Connection, tmp_path: Path, http: TestClient
) -> None:
    World().hot(*CORE, date(2020, 1, 10), LAST).thresholds(tmp_path).write(tmp_path)
    cleared(conn)
    place(conn, "in-strong", *CORE)

    run(tmp_path)

    listed = http.get("/api/app/ocean/events").json()
    assert [(e["id"], e["place_id"], e["day_count"]) for e in listed["events"]] == [
        (ID, "in-strong", 51)
    ]
    one = http.get(f"/api/app/ocean/events/{ID}").json()
    assert (one["days"][0]["day"], one["as_of"]) == ("2020-01-05", LAST.isoformat())
    figures = {f["key"]: f for f in http.get("/api/app/ocean/today").json()["figures"]}
    assert figures["heatwave_area_share"]["as_of"] == (LAST - timedelta(days=7)).isoformat()
    assert figures["heatwave_area_share"]["value"] == pytest.approx(band_share(area(*CORE)))
    timeline = http.get("/api/app/ocean/places/in-strong/timeline").json()
    assert [e["ref_id"] for e in timeline["entries"]] == [ID]
