"""Route 1's two coastal figures, on day files made up for the test."""

from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

import numpy as np
import pytest
from fastapi.testclient import TestClient
from synthetic import band_grid, daily_evidence, day_file

from bathys_ocean import dayfile, oisst, series_routes
from bathys_ocean.tables import ocean_dataset, ocean_evidence, ocean_region_value, ocean_run

TODAY = "/api/app/ocean/today"
NEWEST = date(1999, 3, 10)
WEEK = NEWEST - timedelta(days=7)
CALIFORNIA = "sst_california_coast"
PERU = "sst_anomaly_peru_coast"
# The centres are 40.125 N, 124.125 W and 12.625 S, 77.625 W; every cell not named is land.
OFF_CALIFORNIA = (520, 943)
OFF_PERU = (309, 1129)


@pytest.fixture
def data_root(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    root = tmp_path / "data"
    monkeypatch.setenv("OCEAN_DATA_DIR", str(root))
    return root


@pytest.fixture
def conn(database: None, data_root: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Any]:
    from podcast_scraper.db.engines import rw_engine

    monkeypatch.setattr(series_routes, "_today", lambda: NEWEST + timedelta(days=1))
    with rw_engine().connect().execution_options(isolation_level="AUTOCOMMIT") as c:
        for table in (ocean_region_value, ocean_evidence, ocean_dataset, ocean_run):
            c.execute(table.delete())
        yield c


def wrote(conn: Any, day: date, job: str = "dayfile.write") -> None:
    at = datetime(day.year, day.month, day.day, 12, tzinfo=timezone.utc)
    conn.execute(
        ocean_run.insert().values(
            job=job,
            scheduled_for=at,
            attempt=1,
            started_at=at,
            finished_at=at,
            status="succeeded",
            source_period=day.isoformat(),
        )
    )


def held(
    conn: Any,
    root: Path,
    day: date,
    sst: float,
    anom: float,
    *,
    state: str = "final",
    show: str = "yes",
    cells: tuple = (OFF_CALIFORNIA, OFF_PERU),
    evidence_id: int | None = None,
) -> int:
    if evidence_id is None:
        evidence_id = daily_evidence(conn, day, state, show=show)
    grid = band_grid({cell: sst for cell in cells})
    day_file(root, day, grid, evidence_id, anom=np.where(np.isfinite(grid), anom, np.nan))
    return evidence_id


def figures(http: TestClient) -> dict[str, dict]:
    response = http.get(TODAY)
    assert response.status_code == 200, response.text
    return {f["key"]: f for f in response.json()["figures"]}


def test_each_region_is_read_from_the_newest_day_file_with_the_change_on_a_week(
    conn: Any, http: TestClient, data_root: Path
) -> None:
    week_ago = held(conn, data_root, WEEK, 12.0, 1.0)
    held(conn, data_root, NEWEST - timedelta(days=6), 30.0, 9.0)
    newest = held(conn, data_root, NEWEST, 12.5, 1.25, state="preliminary")
    wrote(conn, NEWEST)

    body = http.get(TODAY).json()
    shown = {f["key"]: f for f in body["figures"]}

    common = {
        "unit": "degC",
        "delta_basis": "week",
        "err": pytest.approx(0.25),
        "as_of": "1999-03-10",
        "state": "current",
        "dataset_id": oisst.DATASET_ID,
        "evidence_id": [newest, week_ago],
    }
    assert shown[CALIFORNIA] == {
        "key": CALIFORNIA,
        "value": pytest.approx(12.5),
        "baseline": None,
        "delta": pytest.approx(0.5),
        **common,
    }
    assert shown[PERU] == {
        "key": PERU,
        "value": pytest.approx(1.25),
        "baseline": "1971-2000",
        "delta": pytest.approx(0.25),
        **common,
    }
    assert {e["id"]: e["product_state"] for e in body["evidence"]} == {
        newest: "preliminary",
        week_ago: "final",
    }


def test_without_the_day_a_week_before_there_is_no_change(
    conn: Any, http: TestClient, data_root: Path
) -> None:
    newest = held(conn, data_root, NEWEST, 12.5, 1.25)
    wrote(conn, NEWEST)

    for key in (CALIFORNIA, PERU):
        figure = figures(http)[key]
        assert (figure["delta"], figure["delta_basis"], figure["evidence_id"]) == (
            None,
            None,
            [newest],
        )


def test_with_no_day_file_the_coastal_figures_are_absent(conn: Any, http: TestClient) -> None:
    daily_evidence(conn, NEWEST)

    assert set(figures(http)) == {"sst", "sst_anomaly"}


def test_a_day_file_without_its_evidence_record_gives_no_figure(
    conn: Any, http: TestClient, data_root: Path
) -> None:
    daily_evidence(conn, NEWEST)
    held(conn, data_root, NEWEST, 12.5, 1.25, evidence_id=999_999_999)

    assert set(figures(http)) == {"sst", "sst_anomaly"}


@pytest.mark.parametrize("show", ["to_verify", "conditional", "no"])
def test_a_dataset_that_may_not_be_shown_gives_no_coastal_figure(
    conn: Any, http: TestClient, data_root: Path, show: str
) -> None:
    held(conn, data_root, NEWEST, 12.5, 1.25, show=show)

    body = http.get(TODAY).json()

    assert (body["figures"], body["evidence"]) == ([], [])


def test_a_region_with_no_value_on_the_day_is_absent(
    conn: Any, http: TestClient, data_root: Path
) -> None:
    held(conn, data_root, NEWEST, 12.5, 1.25, cells=(OFF_PERU,))

    assert set(figures(http)) == {"sst", "sst_anomaly", PERU}


def test_the_state_is_late_when_the_day_files_are_not_written(
    conn: Any, http: TestClient, data_root: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    held(conn, data_root, NEWEST, 12.5, 1.25)
    wrote(conn, NEWEST, "series-build")

    assert figures(http)[PERU]["state"] == "late"
    wrote(conn, NEWEST)
    assert figures(http)[PERU]["state"] == "current"
    monkeypatch.setattr(series_routes, "_today", lambda: NEWEST + timedelta(days=12))
    wrote(conn, NEWEST + timedelta(days=12))
    assert figures(http)[PERU]["state"] == "late"


def test_a_day_file_that_cannot_be_read_is_503(
    conn: Any, http: TestClient, data_root: Path
) -> None:
    held(conn, data_root, NEWEST, 12.5, 1.25)
    folder = dayfile.day_dir(dayfile.maps_dir(data_root), NEWEST)
    next(folder.glob("*.bin.gz")).write_bytes(b"not a day file")

    response = http.get(TODAY)

    assert (response.status_code, response.headers["cache-control"]) == (503, "no-store")
