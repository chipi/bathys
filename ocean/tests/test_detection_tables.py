"""The synthetic rows of heatwave detection fit the tables, for the tests of the routes."""

from __future__ import annotations

import os
from datetime import date
from typing import Iterator

import pytest
import synthetic
from sqlalchemy import select
from sqlalchemy.engine import Connection

from bathys_ocean.tables import (
    ocean_detection_day,
    ocean_event,
    ocean_event_day,
    ocean_event_place,
    ocean_evidence,
)

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)


@pytest.fixture
def conn(database: None) -> Iterator[Connection]:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as open_:
        yield open_
        open_.rollback()


def _evidence(conn: Connection, evidence_id: int):
    stmt = select(ocean_evidence).where(ocean_evidence.c.id == evidence_id)
    return conn.execute(stmt).mappings().one()


def test_a_detection_day_row(conn: Connection) -> None:
    day = date(2000, 7, 9)
    evidence_id = synthetic.insert_detection_day(conn, day, share_percent=12.5)

    row = conn.execute(select(ocean_detection_day)).mappings().one()
    assert (row["day"], row["baseline"], row["share_percent"]) == (day, "1982-2011", 12.5)
    assert row["evidence_id"] == evidence_id
    held = _evidence(conn, evidence_id)
    assert (held["kind"], held["obs_date"]) == ("observation", None)
    assert (row["file_name"], row["sha256"]) == (held["file_name"], held["sha256"])


def test_an_event_with_its_days_and_a_lead_in(conn: Connection) -> None:
    days = [date(2000, 7, d) for d in (1, 2, 3)]
    evidence_id = synthetic.insert_detected_event(
        conn, "mhw-test-01", days, started_on=days[1], severity_level=2
    )

    event = conn.execute(select(ocean_event)).mappings().one()
    assert (event["started_on"], event["severity_level"]) == (days[1], 2)
    assert (event["region_id"], event["status"]) == (None, "detected")
    rows = conn.execute(select(ocean_event_day).order_by(ocean_event_day.c.day)).mappings().all()
    assert [(r["day"], r["in_event"]) for r in rows] == list(zip(days, [False, True, True]))
    assert [r["area_km2"] is None for r in rows] == [True, False, False]
    assert {r["evidence_id"] for r in rows} == {evidence_id} == {event["evidence_id"]}
    assert _evidence(conn, evidence_id)["obs_date"] is None


def test_an_event_place_row(conn: Connection) -> None:
    first, last = date(2000, 7, 1), date(2000, 7, 3)
    synthetic.insert_detected_event(conn, "mhw-test-01", [first, last])
    synthetic.insert_event_place(conn, "mhw-test-01", "test-place", first, last)

    row = conn.execute(select(ocean_event_place)).mappings().one()
    assert dict(row) == {
        "event_id": "mhw-test-01",
        "place_id": "test-place",
        "first_day": first,
        "last_day": last,
    }
