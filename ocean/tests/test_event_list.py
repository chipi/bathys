"""Route 4 (the event list), on rows made up for the test."""

from __future__ import annotations

import os
from datetime import date, datetime, timedelta, timezone
from typing import Any, Iterator

import pytest
import synthetic
from fastapi.testclient import TestClient
from sqlalchemy.engine import Connection
from sqlalchemy.exc import OperationalError

from bathys_ocean import common, event_list, events, method_params, tables

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

EVENTS = "/api/app/ocean/events"
VERSION = method_params.CURRENT.method_version
NEWEST = date(2021, 3, 20)
START = date(2021, 3, 1)
WIPED = (
    "ocean_event_day",
    "ocean_event_place",
    "ocean_event",
    "ocean_detection_day",
    "ocean_climatology",
    "ocean_region_value",
    "ocean_curated_relation",
    "ocean_curated_record",
    "ocean_import",
    "ocean_run",
    "ocean_evidence",
    "ocean_dataset",
)


def wipe(conn: Connection) -> None:
    for name in WIPED:
        conn.execute(tables.metadata.tables[name].delete())


@pytest.fixture
def conn(database: None, monkeypatch: pytest.MonkeyPatch) -> Iterator[Connection]:
    from podcast_scraper.db.engines import rw_engine

    monkeypatch.setattr(events, "_today", lambda: NEWEST + timedelta(days=1), raising=False)
    with rw_engine().connect().execution_options(isolation_level="AUTOCOMMIT") as open_:
        wipe(open_)
        yield open_
        wipe(open_)


def ran(conn: Connection, day: date, job: str = "heatwave.detect") -> None:
    at = datetime(day.year, day.month, day.day, 12, tzinfo=timezone.utc)
    conn.execute(
        tables.ocean_run.insert().values(
            job=job,
            scheduled_for=at,
            attempt=1,
            started_at=at,
            finished_at=at,
            status="succeeded",
            source_period=day.isoformat(),
        )
    )


def detected_day(conn: Connection, day: date = NEWEST, **more: Any) -> int:
    return synthetic.insert_detection_day(conn, day, method_version=VERSION, **more)


def event(conn: Connection, event_id: str, **more: Any) -> int:
    values = {"area_km2": 1000.0, "lon": -30.0, "lat": 40.0, "severity_level": 1, **more}
    days = values.pop("days", [START])
    return synthetic.insert_detected_event(conn, event_id, days, method_version=VERSION, **values)


def ids(http: TestClient, query: str = "") -> list[str]:
    answer = http.get(EVENTS + query)
    assert answer.status_code == 200, answer.text
    return [e["id"] for e in answer.json()["events"]]


def test_an_open_event_with_its_evidence(conn: Connection, http: TestClient) -> None:
    detected_day(conn)
    ran(conn, NEWEST)
    evidence_id = event(conn, "mhw-a", days=[START, NEWEST])

    answer = http.get(EVENTS)
    body = answer.json()

    assert {k: v for k, v in body.items() if k not in ("events", "evidence")} == {
        "baseline": "1982-2011",
        "state": "current",
        "count": 1,
        "truncated": False,
        "open_on": "2021-03-13",
    }
    assert body["events"] == [
        {
            "id": "mhw-a",
            "baseline": "1982-2011",
            "kind": "marine_heatwave",
            "region_id": None,
            "region_name": "North Atlantic Ocean, central",
            "place_id": None,
            "lon": -30.0,
            "lat": 40.0,
            "since": "2021-03-01",
            "until": None,
            "day_count": 20,
            "severity_level": 1,
            "area_km2": 1000.0,
            "status": "detected",
            "evidence_id": evidence_id,
        }
    ]
    assert [e["id"] for e in body["evidence"]] == [evidence_id]
    assert [e["short_name"] for e in body["evidence"]] == ["TEST DATA"] * 1
    assert answer.headers["cache-control"] == common.DAILY
    again = http.get(EVENTS, headers={"If-None-Match": answer.headers["etag"]})
    assert (again.status_code, again.content) == (304, b"")


def test_the_largest_area_is_first(conn: Connection, http: TestClient) -> None:
    detected_day(conn)
    event(conn, "mhw-small", area_km2=10.0)
    event(conn, "mhw-large", area_km2=900.0)
    event(conn, "mhw-unmeasured", area_km2=None)
    event(conn, "mhw-middle", area_km2=500.0)

    assert ids(http) == ["mhw-large", "mhw-middle", "mhw-small", "mhw-unmeasured"]


def test_open_is_the_default_and_a_retracted_event_is_never_listed(
    conn: Connection, http: TestClient
) -> None:
    detected_day(conn)
    event(conn, "mhw-open", area_km2=3.0)
    event(conn, "mhw-closed", area_km2=2.0, ended_on=date(2021, 3, 5))
    event(conn, "mhw-gone", status="retracted")

    assert ids(http) == ["mhw-open"]
    assert ids(http, "?status=open") == ["mhw-open"]
    assert ids(http, "?status=all") == ["mhw-open", "mhw-closed"]
    closed = http.get(EVENTS + "?status=all").json()["events"][1]
    assert (closed["until"], closed["day_count"]) == ("2021-03-05", 5)


def test_the_kind_the_day_and_the_baseline_choose(conn: Connection, http: TestClient) -> None:
    detected_day(conn)
    event(conn, "mhw-early", area_km2=3.0, ended_on=date(2021, 3, 5))
    event(conn, "mhw-late", area_km2=2.0, days=[date(2021, 3, 10)])
    event(conn, "tc-one", area_km2=1.0, baseline="", kind="tropical_cyclone")
    event(conn, "mhw-other", baseline="1991-2020")

    assert ids(http) == ["mhw-late", "tc-one"]
    assert ids(http, "?kind=tropical_cyclone") == ["tc-one"]
    assert ids(http, "?status=all&day=2021-03-05") == ["mhw-early", "tc-one"]
    assert ids(http, "?status=all&day=2021-03-06") == ["tc-one"]
    assert ids(http, "?status=all&day=2021-02-28") == []
    assert ids(http, "?baseline=1991-2020") == ["mhw-other", "tc-one"]
    tc = http.get(EVENTS + "?kind=tropical_cyclone").json()["events"][0]
    assert (tc["baseline"], tc["day_count"]) == (None, None)


def test_the_list_is_capped_and_says_so(
    conn: Connection, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    assert event_list.MAX_EVENTS == 200
    monkeypatch.setattr(event_list, "MAX_EVENTS", 2)
    detected_day(conn)
    for n in (1, 2, 3):
        event(conn, f"mhw-{n}", area_km2=float(n))

    body = http.get(EVENTS).json()

    assert [e["id"] for e in body["events"]] == ["mhw-3", "mhw-2"]
    assert (body["count"], body["truncated"]) == (3, True)
    assert len(body["evidence"]) == 2


def test_the_place_is_the_one_the_detection_found_then_the_regions(
    conn: Connection, http: TestClient
) -> None:
    detected_day(conn)
    event(conn, "mhw-a", region_id=synthetic.REGION)
    conn.execute(
        tables.ocean_curated_relation.insert().values(
            from_kind="place",
            from_id="by-region",
            relation="in_region",
            to_kind="region",
            to_id=synthetic.REGION,
        )
    )
    assert http.get(EVENTS).json()["events"][0]["place_id"] == "by-region"

    synthetic.insert_event_place(conn, "mhw-a", "z-place", START, START)
    synthetic.insert_event_place(conn, "mhw-a", "m-place", START, START)

    assert http.get(EVENTS).json()["events"][0]["place_id"] == "m-place"


def test_an_empty_list_says_whether_it_means_none(
    conn: Connection, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    def answered() -> tuple[list, str]:
        body = http.get(EVENTS).json()
        return body["events"], body["state"]

    detected_day(conn)
    ran(conn, NEWEST)
    assert answered() == ([], "current")

    monkeypatch.setattr(events, "_today", lambda: NEWEST + timedelta(days=12))
    assert answered() == ([], "late")


def test_with_no_detection_row_the_state_stays_current(conn: Connection, http: TestClient) -> None:
    event(conn, "mhw-a")

    body = http.get(EVENTS).json()

    assert (body["state"], body["events"][0]["day_count"]) == ("current", None)


@pytest.mark.parametrize("show", ["to_verify", "conditional", "no"])
def test_an_uncleared_dataset_lists_nothing(conn: Connection, http: TestClient, show: str) -> None:
    event(conn, "mhw-a", show=show)
    detected_day(conn, show=show)
    ran(conn, NEWEST)

    body = http.get(EVENTS + "?status=all").json()

    assert (body["events"], body["evidence"], body["count"]) == ([], [], 0)
    assert body["state"] == "unavailable"


@pytest.mark.parametrize(
    "query", ["?status=closed", "?kind=flood", "?day=soon", "?baseline=1971-2000"]
)
def test_a_bad_parameter(conn: Connection, http: TestClient, query: str) -> None:
    assert http.get(EVENTS + query).status_code == 422


def test_an_unreachable_database(http: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def unreachable(run: Any) -> None:
        raise OperationalError("select", {}, Exception("down"))

    monkeypatch.setattr("podcast_scraper.db.engines.read_with_retry", unreachable)

    answer = http.get(EVENTS)

    assert (answer.status_code, answer.headers["cache-control"]) == (503, "no-store")


def test_open_means_alive_on_the_shown_day_a_week_back(conn: Connection, http: TestClient) -> None:
    shown = NEWEST - timedelta(days=7)
    detected_day(conn)
    event(conn, "mhw-still", area_km2=4.0, days=[START, NEWEST])
    event(conn, "mhw-ended-since", area_km2=3.0, days=[START, shown], ended_on=shown)
    event(conn, "mhw-ended-before", area_km2=2.0, ended_on=shown - timedelta(days=1))
    event(conn, "mhw-born-since", area_km2=1.0, days=[shown + timedelta(days=1), NEWEST])

    body = http.get(EVENTS).json()

    assert [e["id"] for e in body["events"]] == ["mhw-still", "mhw-ended-since"]
    assert (body["count"], body["open_on"]) == (2, shown.isoformat())
    assert ids(http, f"?day={NEWEST}") == ["mhw-still", "mhw-born-since"]
    assert "open_on" not in http.get(EVENTS + "?status=all").json()


def test_an_area_not_seen_to_the_newest_day_is_counted_to_its_last_day_row(
    conn: Connection, http: TestClient
) -> None:
    detected_day(conn)
    event(conn, "mhw-vanished", days=[START, NEWEST - timedelta(days=3)])

    (listed,) = http.get(EVENTS).json()["events"]

    assert (listed["until"], listed["day_count"]) == (None, 17)
