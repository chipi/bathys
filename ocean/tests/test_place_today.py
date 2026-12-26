"""Route 7, on a day file and curated rows made up for the test."""

from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

import numpy as np
import pytest
from fastapi.testclient import TestClient
from synthetic import band_grid, daily_evidence, day_file

from bathys_ocean import oisst, place_today
from bathys_ocean.tables import (
    ocean_curated_record,
    ocean_dataset,
    ocean_evidence,
    ocean_import,
    ocean_run,
)

DAY = date(1999, 3, 10)
# The centre of this cell is 10.125 N, 20.125 E.
HERE = (400, 80)


@pytest.fixture
def data_root(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    root = tmp_path / "data"
    monkeypatch.setenv("OCEAN_DATA_DIR", str(root))
    return root


@pytest.fixture
def conn(database: None, data_root: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Any]:
    from podcast_scraper.db.engines import rw_engine

    monkeypatch.setattr(place_today, "_today", lambda: DAY + timedelta(days=1))
    with rw_engine().connect().execution_options(isolation_level="AUTOCOMMIT") as c:
        for table in (ocean_curated_record, ocean_import, ocean_evidence, ocean_dataset, ocean_run):
            c.execute(table.delete())
        yield c


def place(conn: Any, place_id: str, lon: float | None, lat: float | None) -> None:
    import_id = conn.execute(
        ocean_import.insert()
        .values(imported_at=datetime.now(timezone.utc), status="succeeded", counts={})
        .returning(ocean_import.c.id)
    ).scalar_one()
    conn.execute(
        ocean_curated_record.insert().values(
            kind="place",
            id=place_id,
            subkind="reef",
            lon=lon,
            lat=lat,
            record_hash="0" * 64,
            import_id=import_id,
        )
    )


def held(
    conn: Any,
    root: Path,
    cells: dict[tuple[int, int], float],
    day: date = DAY,
    *,
    anom: float = 0.8,
    show: str = "yes",
) -> int:
    evidence_id = daily_evidence(conn, day, show=show)
    sst = band_grid(cells)
    day_file(root, day, sst, evidence_id, anom=np.where(np.isfinite(sst), anom, np.nan))
    ran = datetime(day.year, day.month, day.day, 12, tzinfo=timezone.utc)
    conn.execute(
        ocean_run.insert().values(
            job="dayfile.write",
            scheduled_for=ran,
            attempt=1,
            started_at=ran,
            finished_at=ran,
            status="succeeded",
            source_period=day.isoformat(),
        )
    )
    return evidence_id


def ask(http: TestClient, place_id: str = "p") -> dict[str, Any]:
    response = http.get(f"/api/app/ocean/places/{place_id}/today")
    assert response.status_code == 200, response.text
    return response.json()


def test_a_sea_cell_of_the_newest_day(conn: Any, http: TestClient, data_root: Path) -> None:
    place(conn, "p", 20.2, 10.2)
    held(conn, data_root, {HERE: 11.0}, DAY - timedelta(days=1))
    evidence_id = held(conn, data_root, {HERE: 27.31})

    body = ask(http)

    assert body.pop("evidence")[0]["id"] == evidence_id
    assert body == {
        "baseline": "1982-2011",
        "as_of": "1999-03-10",
        "surface_temperature": 27.31,
        "surface_anomaly": 0.8,
        "surface_climatology": "1971-2000",
        "surface_err": 0.25,
        "surface_state": "current",
        "surface_dataset_id": oisst.DATASET_ID,
        "surface_evidence_id": evidence_id,
        "surface_cell": {"lon": 20.125, "lat": 10.125},
        "surface_offset_km": None,
        "surface_reason": None,
    }


def test_an_old_newest_day_is_late(
    conn: Any, http: TestClient, data_root: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    place(conn, "p", 20.125, 10.125)
    held(conn, data_root, {HERE: 27.0})
    monkeypatch.setattr(place_today, "_today", lambda: DAY + timedelta(days=4))

    assert ask(http)["surface_state"] == "late"


def test_a_place_on_a_land_cell_takes_the_nearest_sea_cell_and_says_how_far(
    conn: Any, http: TestClient, data_root: Path
) -> None:
    # 18.0 km south of the centre of the cell to the north, about 29 km from the one to the east.
    place(conn, "p", 20.125, 10.2131)
    held(conn, data_root, {(401, 80): 26.0, (400, 81): 30.0})

    body = ask(http)

    assert body["surface_temperature"] == 26.0
    assert body["surface_cell"] == {"lon": 20.125, "lat": 10.375}
    assert body["surface_offset_km"] == pytest.approx(18.0, abs=0.05)
    assert body["surface_state"] == "current"


def test_a_place_with_no_sea_cell_within_30_km_has_no_value_and_says_why(
    conn: Any, http: TestClient, data_root: Path
) -> None:
    place(conn, "p", 20.125, 10.125)
    held(conn, data_root, {(402, 80): 26.0})

    body = ask(http)

    assert (body["surface_state"], body["surface_reason"]) == ("unavailable", "inland")
    assert [body[k] for k in ("as_of", "surface_temperature", "surface_anomaly")] == [None] * 3
    assert (body["surface_cell"], body["surface_evidence_id"], body["evidence"]) == (None, None, [])


@pytest.mark.parametrize(
    "lon, cell, centre",
    [
        (-20.125, 1359, -20.125),
        (179.99, 720, -179.875),
        (-179.99, 719, 179.875),
        (0.01, 1439, -0.125),
    ],
)
def test_a_longitude_west_of_greenwich_and_across_a_seam(
    conn: Any, http: TestClient, data_root: Path, lon: float, cell: int, centre: float
) -> None:
    place(conn, "p", lon, 10.125)
    held(conn, data_root, {(400, cell): 24.0})

    body = ask(http)

    assert body["surface_temperature"] == 24.0
    assert body["surface_cell"]["lon"] == centre


def test_with_no_day_held_the_value_is_unavailable(conn: Any, http: TestClient) -> None:
    place(conn, "p", 20.125, 10.125)
    daily_evidence(conn, DAY)

    body = ask(http)

    assert (body["surface_state"], body["surface_reason"]) == ("unavailable", None)
    assert (body["surface_temperature"], body["as_of"], body["evidence"]) == (None, None, [])


@pytest.mark.parametrize("show", ["to_verify", "conditional", "no"])
def test_a_dataset_that_may_not_be_shown_gives_nothing(
    conn: Any, http: TestClient, data_root: Path, show: str
) -> None:
    place(conn, "p", 20.125, 10.125)
    held(conn, data_root, {HERE: 27.0}, show=show)

    assert ask(http) == {"baseline": "1982-2011", "evidence": []}


def test_a_place_without_a_position_has_no_surface_group(
    conn: Any, http: TestClient, data_root: Path
) -> None:
    place(conn, "p", None, None)
    held(conn, data_root, {HERE: 27.0})

    assert ask(http) == {"baseline": "1982-2011", "evidence": []}


def test_an_unknown_place_is_404(conn: Any, http: TestClient) -> None:
    answered = http.get("/api/app/ocean/places/nowhere/today")

    assert (answered.status_code, answered.headers["cache-control"]) == (404, "no-store")
    assert answered.json() == {"detail": "no place nowhere"}
