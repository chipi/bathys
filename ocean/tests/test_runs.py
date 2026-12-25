"""The run wrapper beyond one period: the range entry point and the day a run row reports."""

from __future__ import annotations

import os
from contextlib import contextmanager
from datetime import date, datetime, timezone

import pytest
from test_jobs import DAY, env, our_rows, platform_rows  # noqa: F401  (``env`` is a fixture)

from bathys_ocean import dayfile, jobs, runs

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

DAYS = [date(1999, 3, day) for day in (4, 5, 6, 7, 8)]


def test_a_run_row_reports_the_newest_day_of_its_own_job(env) -> None:  # noqa: F811
    jobs.run_daily("oisst-daily", env, None)
    for day in ("1999-02-01", "1999-02-03"):
        folder = env / "maps" / "day" / day
        folder.mkdir(parents=True)
        (folder / "current.json").write_text("{}", encoding="utf-8")

    runs.run(runs.Job(dayfile.JOB, "d", lambda _d: 1), [DAY])
    runs.run(runs.Job("t.job", "d", lambda _d: 1), [DAY])

    assert [(r.job, r.newest_value_day) for r in our_rows()] == [
        ("oisst.daily", DAY),
        ("dayfile.write", date(1999, 2, 3)),
        ("t.job", None),
    ]


def test_a_range_stores_every_period_and_passes_the_empty_ones(env) -> None:  # noqa: F811
    job = runs.Job("t.job", "d", lambda d: 0 if d == DAYS[1] else 2)
    ran = runs.run_range(job, DAYS[:3] + DAYS[:1], batch=2)
    assert ran == runs.RangeRun({DAYS[0]: 2, DAYS[1]: 0, DAYS[2]: 2})
    assert [(r.source_period, r.status, r.records_written) for r in our_rows()] == [
        ("1999-03-04", "succeeded", 2),
        ("1999-03-05", "succeeded", 0),
        ("1999-03-06", "succeeded", 2),
    ]
    assert len(platform_rows()) == 3


def test_a_range_stops_at_a_failure_and_a_second_call_finishes_it(env) -> None:  # noqa: F811
    stored: set[date] = set()
    broken = {DAYS[2]}

    def work(day: date) -> int:
        if day in broken:
            raise OSError("no disk")
        if day in stored:
            return 0
        stored.add(day)
        return 1

    job = runs.Job("t.job", "d", work, max_attempts=2)
    ran = runs.run_range(job, DAYS, batch=2)
    assert (ran.failed, ran.error, ran.held) == (DAYS[2], "OSError: no disk", False)
    assert ran.done == {DAYS[0]: 1, DAYS[1]: 1} and ran.left == tuple(DAYS[2:])
    assert [r.status for r in our_rows()] == ["succeeded", "succeeded", "failed", "failed"]

    broken.clear()
    again = runs.run_range(job, DAYS)
    assert again == runs.RangeRun(dict(zip(DAYS, (0, 0, 1, 1, 1))))


def test_a_range_takes_the_lock_once_a_batch_and_stops_when_it_is_held(
    env, monkeypatch: pytest.MonkeyPatch  # noqa: F811
) -> None:
    taken: list[str] = []
    real = runs.job_lock

    @contextmanager
    def lock(name: str):
        taken.append(name)
        if len(taken) == 3:
            yield False
            return
        with real(name) as got:
            yield got

    monkeypatch.setattr(runs, "job_lock", lock)
    ran = runs.run_range(runs.Job("t.job", "d", lambda _d: 1), DAYS, batch=2)
    assert taken == ["t.job"] * 3
    assert ran.held and ran.left == (DAYS[4],) and len(ran.done) == 4
    assert len(our_rows()) == 4


def test_a_range_closes_the_row_a_killed_run_left(env) -> None:  # noqa: F811
    job = runs.Job("t.job", "d", lambda _d: 1)
    with runs.job_lock(job.name):
        runs._open(job, runs.Fire("direct", datetime.now(timezone.utc)), DAY, 1)
    runs.run_range(job, [DAY])
    assert [r.status for r in our_rows()] == ["stale", "succeeded"]
