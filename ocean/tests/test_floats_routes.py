"""Route 10, on floats made up for the test."""

from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

import pytest
from fastapi.testclient import TestClient
from synthetic import argo_index, argo_line

from bathys_ocean import argo, floats_routes
from bathys_ocean.tables import ocean_dataset, ocean_evidence, ocean_float, ocean_run

ROUTE = "/api/app/ocean/layers/floats"
NEWEST = datetime(1999, 3, 10, 12, 0, tzinfo=timezone.utc)
DAY = NEWEST.date()
DAILY = "public, max-age=300, s-maxage=900"
UNAVAILABLE = {"state": "unavailable", "floats": [], "truncated": False, "evidence": []}
# platform, lat, lon
PLACED = [
    (9900001, 10.0, 20.0),
    (9900002, -10.0, 179.5),
    (9900003, -11.0, -179.5),
    (9900004, -12.0, 0.0),
    (9900005, 89.999, -100.0),
    (9900006, -90.0, 100.0),
]


@pytest.fixture
def conn(database: None, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Any]:
    from podcast_scraper.db.engines import rw_engine

    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path / "data"))
    monkeypatch.setattr(floats_routes, "_today", lambda: DAY + timedelta(days=1))
    with rw_engine().connect().execution_options(isolation_level="AUTOCOMMIT") as c:
        for table in (ocean_float, ocean_evidence, ocean_dataset, ocean_run):
            c.execute(table.delete())
        yield c


def load(conn: Any, tmp_path: Path, show: str | None = "yes") -> None:
    """The floats of ``PLACED``, the first the newest, and the dataset set to ``show``."""
    made = [
        argo_line(platform, NEWEST - timedelta(hours=n), lat, lon)
        for n, (platform, lat, lon) in enumerate(PLACED)
    ]
    path = argo_index(tmp_path / "index.txt", made, updated=NEWEST + timedelta(hours=1))
    argo.load(tmp_path / "data", path)
    if show:
        conn.execute(ocean_dataset.update().values(show=show))


def ran(conn: Any, day: date, job: str = "argo.index", status: str = "succeeded") -> None:
    at = datetime(day.year, day.month, day.day, 12, tzinfo=timezone.utc)
    conn.execute(
        ocean_run.insert().values(
            job=job,
            scheduled_for=at,
            attempt=1,
            started_at=at,
            finished_at=at,
            status=status,
            source_period=day.isoformat(),
        )
    )


def ids(http: TestClient, bbox: str | None = None) -> list[str]:
    response = http.get(ROUTE, params={} if bbox is None else {"bbox": bbox})
    assert response.status_code == 200, response.text
    return [f["platform_id"][-1] for f in response.json()["floats"]]


def test_a_float_carries_its_position_time_and_evidence(
    conn: Any, tmp_path: Path, http: TestClient
) -> None:
    load(conn, tmp_path)
    ran(conn, DAY)

    response = http.get(ROUTE, params={"bbox": "19,9,21,11"})

    body = response.json()
    (record,) = body["evidence"]
    assert body["floats"] == [
        {
            "platform_id": "9900001",
            "profiled_at": "1999-03-10T12:00:00Z",
            "lon": 20.0,
            "lat": 10.0,
            "evidence_id": record["id"],
        }
    ]
    assert (body["state"], body["truncated"]) == ("current", False)
    assert (record["kind"], record["dataset_doi"]) == ("record", "10.17882/42182")
    assert record["short_name"] == argo.SHORT_NAME
    assert record["credit_text"] == (
        "These data were collected and made freely available by the International Argo Program and "
        "the national programs that contribute to it. (https://argo.ucsd.edu, "
        "https://www.ocean-ops.org). The Argo Program is part of the Global Ocean Observing "
        "System. https://doi.org/10.17882/42182"
    )
    assert response.headers["cache-control"] == DAILY


def test_a_box_keeps_its_west_and_south_edges_and_not_its_east_and_north(
    conn: Any, tmp_path: Path, http: TestClient
) -> None:
    load(conn, tmp_path)

    assert ids(http, "20,10,30,20") == ["1"]
    assert ids(http, "10,0,20,20") == []
    assert ids(http, "10,0,30,10") == []


def test_a_box_with_west_greater_than_east_crosses_the_date_line(
    conn: Any, tmp_path: Path, http: TestClient
) -> None:
    load(conn, tmp_path)

    assert ids(http, "170,-20,-170,0") == ["2", "3"]
    assert ids(http, "-170,-20,170,0") == ["4"]


def test_boxes_that_touch_the_poles(conn: Any, tmp_path: Path, http: TestClient) -> None:
    load(conn, tmp_path)

    assert ids(http, "-180,80,180,90") == ["5"]
    assert ids(http, "-180,-90,180,-80") == ["6"]
    assert ids(http, "-180,-90,180,90") == ids(http) == ["1", "2", "3", "4", "5", "6"]


def test_the_cap_keeps_the_newest_and_says_it_cut(
    conn: Any, tmp_path: Path, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    load(conn, tmp_path)
    monkeypatch.setattr(floats_routes, "MAX_FLOATS", 4)

    body = http.get(ROUTE).json()

    assert [f["platform_id"][-1] for f in body["floats"]] == ["1", "2", "3", "4"]
    assert body["truncated"] is True
    monkeypatch.setattr(floats_routes, "MAX_FLOATS", 6)
    assert http.get(ROUTE).json()["truncated"] is False


@pytest.mark.parametrize("show", [None, "to_verify", "conditional", "no"])
def test_an_uncleared_dataset_serves_nothing(
    conn: Any, tmp_path: Path, http: TestClient, show: str | None
) -> None:
    load(conn, tmp_path, show)
    ran(conn, DAY)

    response = http.get(ROUTE)

    assert (response.status_code, response.json()) == (200, UNAVAILABLE)


def test_nothing_loaded_is_unavailable(conn: Any, http: TestClient) -> None:
    assert http.get(ROUTE).json() == UNAVAILABLE


@pytest.mark.parametrize(
    "days_on, run_on, state", [(11, 11, "current"), (12, 12, "late"), (9, 0, "late")]
)
def test_the_state_follows_the_clock_and_the_runs(
    conn: Any,
    tmp_path: Path,
    http: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    days_on: int,
    run_on: int,
    state: str,
) -> None:
    load(conn, tmp_path)
    ran(conn, DAY + timedelta(days=run_on))
    ran(conn, DAY + timedelta(days=days_on), job="oisst.daily")
    monkeypatch.setattr(floats_routes, "_today", lambda: DAY + timedelta(days=days_on))

    assert http.get(ROUTE).json()["state"] == state
    # A box with no float in it has the layer's state.
    assert http.get(ROUTE, params={"bbox": "1,1,2,2"}).json()["state"] == state


def test_an_unchanged_answer_is_304(conn: Any, tmp_path: Path, http: TestClient) -> None:
    load(conn, tmp_path)
    etag = http.get(ROUTE).headers["etag"]

    response = http.get(ROUTE, headers={"If-None-Match": etag})

    assert (response.status_code, response.content) == (304, b"")


@pytest.mark.parametrize(
    "bbox",
    [
        "",
        "1,2,3",
        "1,2,3,4,5",
        "a,0,1,1",
        "nan,0,1,1",
        "0,0,inf,1",
        "-181,0,1,1",
        "0,0,181,1",
        "0,-91,1,1",
        "0,0,1,91",
        "0,10,1,10",
        "0,10,1,5",
        "5,0,5,1",
    ],
)
def test_a_malformed_box_is_422(conn: Any, http: TestClient, bbox: str) -> None:
    response = http.get(ROUTE, params={"bbox": bbox})

    assert (response.status_code, response.headers["cache-control"]) == (422, "no-store")


def test_no_database_is_503(http: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    from podcast_scraper.db import engines
    from sqlalchemy.exc import OperationalError

    def down(query: Any) -> None:
        raise OperationalError("select", {}, Exception("down"))

    monkeypatch.setattr(engines, "read_with_retry", down)

    response = http.get(ROUTE)

    assert (response.status_code, response.headers["cache-control"]) == (503, "no-store")
