"""The state of a served value, with the clock moved (RFC-001 §6)."""

from __future__ import annotations

import os
from datetime import date, datetime, timedelta, timezone
from typing import Iterator

import pytest

from bathys_ocean.state import state_for

needs_db = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

JOB = "t.state"
RAN = date(1999, 3, 10)
NOON = datetime(1999, 3, 10, 12, tzinfo=timezone.utc)


@pytest.fixture
def conn(database: None) -> Iterator:
    from podcast_scraper.db.engines import reset_engines, rw_engine

    from bathys_ocean.tables import ocean_run

    reset_engines()
    with rw_engine().connect() as c:
        outer = c.begin()
        c.execute(ocean_run.delete())
        yield c
        outer.rollback()
    reset_engines()


def record(conn, status: str, finished: datetime, job: str = JOB) -> None:
    from bathys_ocean.tables import ocean_run

    conn.execute(
        ocean_run.insert().values(
            job=job,
            scheduled_for=finished,
            attempt=1,
            started_at=finished,
            finished_at=finished,
            status=status,
            source_period="x",
        )
    )


def test_no_value_is_unavailable_whatever_ran() -> None:
    assert state_for(None, JOB, None, today=RAN) == "unavailable"


@needs_db
@pytest.mark.parametrize(
    "days_on, state", [(0, "current"), (8, "current"), (9, "late"), (400, "late")]
)
def test_late_once_no_run_has_succeeded_for_eight_days(conn, days_on: int, state: str) -> None:
    record(conn, "succeeded", NOON.replace(hour=23, minute=59))
    today = RAN + timedelta(days=days_on)
    assert state_for(conn, JOB, today, today=today) == state


@needs_db
@pytest.mark.parametrize("age, state", [(0, "current"), (11, "current"), (12, "late")])
def test_late_once_the_value_is_older_than_eleven_days(conn, age: int, state: str) -> None:
    record(conn, "succeeded", NOON)
    assert state_for(conn, JOB, RAN - timedelta(days=age), today=RAN) == state


@needs_db
def test_only_a_succeeded_run_of_the_job_itself_counts(conn) -> None:
    record(conn, "failed", NOON)
    record(conn, "succeeded", NOON, job="t.other")
    assert state_for(conn, JOB, RAN, today=RAN) == "late"
    record(conn, "succeeded", NOON + timedelta(seconds=1))
    assert state_for(conn, JOB, RAN, today=RAN) == "current"


@needs_db
def test_data_with_two_writers_takes_the_newest_success_of_either(conn) -> None:
    jobs = (JOB, "t.other")
    record(conn, "succeeded", NOON - timedelta(days=10))
    record(conn, "succeeded", NOON, job="t.third")
    assert state_for(conn, jobs, RAN, today=RAN) == "late"
    record(conn, "succeeded", NOON, job="t.other")
    assert state_for(conn, jobs, RAN, today=RAN) == "current"
