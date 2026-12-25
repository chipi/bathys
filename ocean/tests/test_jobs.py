"""The job wrapper and the worker: offline, a synthetic file in place of the download, and both run
tables in the tests' own database."""

from __future__ import annotations

import os
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Iterator

import pytest
from sqlalchemy import func, select
from test_oisst import client_serving, synthetic_nc

from bathys_ocean import jobs, oisst, runs, worker

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

DAY = date(1999, 3, 4)


@pytest.fixture
def env(database: None, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Path]:
    from podcast_scraper.db.engines import pipeline_rw_engine, reset_engines, rw_engine
    from podcast_scraper.db.schema import ingestion_runs

    from bathys_ocean.tables import ocean_evidence, ocean_observation, ocean_run

    monkeypatch.setenv("PODCAST_DATABASE_PIPELINE_RW_URL", os.environ["PODCAST_DATABASE_URL"])
    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path))
    monkeypatch.setenv(jobs.JOB_DAY_ENV, DAY.isoformat())
    monkeypatch.delenv(runs.FAIL_FIRST_ENV, raising=False)
    monkeypatch.setattr(runs.time, "sleep", lambda _s: None)
    body = synthetic_nc(tmp_path / "s.nc", 10.0)
    real = oisst.fetch_and_store
    monkeypatch.setattr(
        oisst, "fetch_and_store", lambda day, root: real(day, root, client_serving(body, "final"))
    )
    reset_engines()
    with rw_engine().begin() as c:
        for t in (ocean_run, ocean_observation, ocean_evidence):
            c.execute(t.delete())
    with pipeline_rw_engine().begin() as c:
        c.execute(ingestion_runs.delete())
    yield tmp_path
    reset_engines()


def our_rows() -> list:
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_run

    with rw_engine().connect() as c:
        return c.execute(ocean_run.select().order_by(ocean_run.c.id)).all()


def platform_rows() -> dict:
    from podcast_scraper.db.engines import pipeline_rw_engine
    from podcast_scraper.db.schema import ingestion_runs

    with pipeline_rw_engine().connect() as c:
        return {r.natural_id: r for r in c.execute(ingestion_runs.select())}


def counts(root: Path) -> tuple[int, int, int]:
    from podcast_scraper.db.engines import rw_engine

    from bathys_ocean.tables import ocean_evidence, ocean_observation

    with rw_engine().connect() as c:
        n = [
            c.execute(select(func.count()).select_from(t)).scalar_one()
            for t in (ocean_observation, ocean_evidence)
        ]
    return n[0], n[1], len(list((root / "raw").rglob("*.nc")))


def test_a_run_writes_both_records(env: Path) -> None:
    jobs.run_daily("oisst-daily", env, None)
    (row,) = our_rows()
    assert (row.job, row.status, row.attempt) == ("oisst.daily", "succeeded", 1)
    assert row.source_period == "1999-03-04" and row.records_written == counts(env)[0] > 0
    assert row.newest_value_day == DAY and row.finished_at >= row.started_at
    record = platform_rows()[row.platform_run_id]
    assert record.status == "succeeded" and record.finished_at and record.summary is None


def test_forced_failure_then_retry(env: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv(runs.FAIL_FIRST_ENV, "1")
    jobs.run_daily("oisst-daily", env, None)
    first, second = our_rows()
    assert (first.status, first.attempt) == ("failed", 1)
    assert (second.status, second.attempt) == ("succeeded", 2)
    assert first.error.startswith("RuntimeError: failure forced")
    assert first.scheduled_for == second.scheduled_for
    record = platform_rows()
    assert record[first.platform_run_id].status == "failed"
    assert record[second.platform_run_id].status == "succeeded"


def test_the_last_attempt_raises_and_the_error_holds_no_url(env: Path) -> None:
    def work(_day: date) -> int:
        raise OSError("GET https://user:secret@example.org/x?token=abc failed")

    with pytest.raises(OSError):
        runs.run(runs.Job("t.job", "d", work, max_attempts=2), [DAY])
    assert [(r.status, r.attempt) for r in our_rows()] == [("failed", 1), ("failed", 2)]
    assert our_rows()[0].error == "OSError: GET <url> failed"


def test_an_unpublished_period_succeeds_and_the_next_is_tried(env: Path) -> None:
    job = runs.Job("t.job", "d", lambda d: 0 if d == DAY else 5)
    assert runs.run(job, [DAY, date(1999, 3, 3)]) == (date(1999, 3, 3), 5)
    assert [(r.status, r.records_written) for r in our_rows()] == [
        ("succeeded", 0),
        ("succeeded", 5),
    ]


def test_an_open_row_turns_stale_only_when_nobody_holds_the_job(env: Path) -> None:
    job = jobs.daily_job(env)
    fire = runs.Fire("oisst-daily", datetime.now(timezone.utc))
    with runs.job_lock(job.name) as got:
        assert got
        runs._open(job, fire, DAY, 1)
        assert runs.run(job, [DAY]) is None
        assert [r.status for r in our_rows()] == ["running"]
        assert [r.status for r in platform_rows().values()] == ["running"]
    with runs.job_lock(job.name) as got:
        assert got and runs.close_stale(job.name) == 1
    assert [r.status for r in our_rows()] == ["stale"]
    assert [r.status for r in platform_rows().values()] == ["stale"]


def test_the_same_day_twice_changes_no_count(env: Path) -> None:
    args = jobs.parse(["--date", DAY.isoformat()])
    assert jobs.run_cli(args, jobs.logger) == 0
    before = counts(env)
    assert jobs.run_cli(args, jobs.logger) == 0
    assert counts(env) == before and before[1:] == (1, 1)
    assert [r.status for r in our_rows()] == ["succeeded", "succeeded"]


def test_last_slot() -> None:
    now = datetime(2026, 1, 1, 10, 7, 30, tzinfo=timezone.utc)
    assert worker.last_slot("*/2 * * * *", "UTC", now) == now.replace(minute=6, second=0)
    assert worker.last_slot("0 4 * * *", "UTC", now) == now


def test_the_platform_scheduler_fires_the_runner_and_ignores_other_kinds(env: Path) -> None:
    config = env / "schedule.yaml"
    config.write_text(
        "scheduled_jobs:\n"
        "  - {name: oisst-daily, cron: '*/2 * * * *', kind: oisst.daily}\n"
        "  - {name: feeds, cron: '*/2 * * * *', kind: pipeline}\n",
        encoding="utf-8",
    )
    service = worker.build_service(env, config)
    service.start()
    try:
        assert service.running and service.next_run_at("oisst-daily")
        service._fire("feeds")
        assert our_rows() == []
        service._fire("oisst-daily")
    finally:
        service.shutdown()
    (row,) = our_rows()
    assert row.status == "succeeded" and ":oisst-daily:" in row.platform_run_id
    assert row.scheduled_for.second == 0 and row.scheduled_for.minute % 2 == 0
