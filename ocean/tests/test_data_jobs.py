"""The extension's data jobs under the platform's jobs worker: offline, a made-up index in place of
the download, and both run tables in the tests' own database."""

from __future__ import annotations

import json
import logging
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

import httpx
import pytest
from sqlalchemy import func, select
from synthetic import argo_index, argo_line

from bathys_ocean import argo, runs
from bathys_ocean.tables import (
    ocean_dataset,
    ocean_evidence,
    ocean_float,
    ocean_float_count,
    ocean_run,
)

SLOT = datetime(2026, 12, 25, 4, 0, tzinfo=timezone.utc)
NEWEST = datetime(1999, 3, 10, 12, 0, tzinfo=timezone.utc)
KIND = "argo.index"
FIRST = "job:argo-daily:2026-12-25T04:00:00Z:1"
SECOND = "job:argo-daily:2026-12-25T04:00:00Z:2"
# A yearly slot: the scheduler the worker starts fires nothing while a test runs.
SCHEDULE = """
data_jobs:
  - name: argo-daily
    cron: "0 0 1 1 *"
    kind: argo.index
"""
log = logging.getLogger(__name__)


class Provider:
    """The answer to the index's address: the made-up file, or the next status put in ``fail``."""

    def __init__(self, body: bytes) -> None:
        self.body = body
        self.asked: list[str] = []
        self.fail: list[int] = []

    def serve(self, request: httpx.Request) -> httpx.Response:
        self.asked.append(str(request.url))
        status = self.fail.pop(0) if self.fail else 200
        headers = {"content-length": str(len(self.body))} if status == 200 else {}
        return httpx.Response(status, stream=httpx.ByteStream(self.body), headers=headers)


@pytest.fixture
def provider(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Provider:
    lines = [
        argo_line(9900001, NEWEST, 1.0, 1.0),
        argo_line(9900002, NEWEST - timedelta(days=1), "", ""),
    ]
    path = argo_index(
        tmp_path / "index.gz", lines, updated=NEWEST + timedelta(days=1), compress=True
    )
    provider = Provider(path.read_bytes())
    real = httpx.Client
    monkeypatch.setattr(
        argo.httpx,
        "Client",
        lambda **kw: real(transport=httpx.MockTransport(provider.serve), **kw),
    )
    return provider


@pytest.fixture
def env(database: None, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Path]:
    from podcast_scraper.db.engines import pipeline_rw_engine, reset_engines, rw_engine
    from podcast_scraper.db.schema import ingestion_runs

    monkeypatch.setenv("PODCAST_DATABASE_PIPELINE_RW_URL", os.environ["PODCAST_DATABASE_URL"])
    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path / "data"))
    monkeypatch.delenv(runs.FAIL_FIRST_ENV, raising=False)
    reset_engines()
    with rw_engine().begin() as c:
        for table in (ocean_float, ocean_evidence, ocean_dataset, ocean_run):
            c.execute(table.delete())
    with pipeline_rw_engine().begin() as c:
        c.execute(ingestion_runs.delete())
    yield tmp_path / "data"
    reset_engines()


@pytest.fixture
def worker(env: Path, tmp_path: Path) -> Iterator[Any]:
    """The platform's worker with the jobs the installed extensions declare."""
    from podcast_scraper.db.engines import pipeline_rw_engine
    from podcast_scraper.extensions import data_jobs
    from podcast_scraper.jobs_worker import JobsWorker

    schedule = tmp_path / "jobs.yaml"
    schedule.write_text(SCHEDULE, encoding="utf-8")
    started = JobsWorker(schedule, tmp_path, engine=pipeline_rw_engine, jobs=data_jobs())
    started.start()
    yield started
    # Also cancels the retry a failed attempt leaves waiting.
    started.stop()


def attempt(worker: Any, number: int = 1, slot: datetime = SLOT) -> str:
    return worker.run_attempt("argo-daily", KIND, slot, number)


def platform_rows() -> dict[str, Any]:
    from podcast_scraper.db.engines import pipeline_rw_engine
    from podcast_scraper.db.schema import ingestion_runs

    with pipeline_rw_engine().connect() as c:
        return {r.natural_id: r for r in c.execute(ingestion_runs.select())}


def our_rows() -> list[Any]:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as c:
        return c.execute(ocean_run.select().order_by(ocean_run.c.id)).all()


def counts() -> list[int]:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as c:
        return [
            c.execute(select(func.count()).select_from(t)).scalar_one()
            for t in (ocean_float, ocean_float_count, ocean_evidence)
        ]


def message(natural_id: str) -> str:
    return platform_rows()[natural_id].summary["error"]["message"]


def test_the_extension_declares_the_argo_index_with_one_retry_after_ten_minutes() -> None:
    from podcast_scraper.extensions import data_jobs

    job = data_jobs()[KIND]

    assert (job.max_attempts, job.backoff_s) == (2, 600)


def test_a_run_leaves_the_platform_s_row_and_ours_under_its_id(
    worker: Any, provider: Provider
) -> None:
    started = datetime.now(timezone.utc)

    assert attempt(worker) == "succeeded"

    assert list(platform_rows()) == [FIRST]
    record = platform_rows()[FIRST]
    assert (record.status, record.job_kind) == ("succeeded", KIND)
    assert record.summary["counts"] == {
        "floats": 1,
        "written": 1,
        "lines": 2,
        "rejected": 0,
        "no_position": 1,
        "reporting_floats": 2,
        "reporting_without_position": 1,
    }
    (row,) = our_rows()
    assert (row.job, row.status, row.attempt, row.records_written) == (KIND, "succeeded", 1, 1)
    assert row.platform_run_id == FIRST
    # The start of the run and not the slot: the platform's row holds the slot.
    # The slot is of this process's clock and the start of the database's, which may run behind.
    assert started <= row.scheduled_for <= row.started_at + timedelta(seconds=1)
    assert row.newest_value_day == NEWEST.date()
    assert provider.asked == [f"{argo.URL}.gz"]


def test_a_failed_attempt_and_its_retry(worker: Any, provider: Provider) -> None:
    provider.fail = [503]

    assert attempt(worker, 1) == "failed"
    assert attempt(worker, 2) == "succeeded"

    rows = platform_rows()
    assert {k: r.status for k, r in rows.items()} == {FIRST: "failed", SECOND: "succeeded"}
    first, second = our_rows()
    assert (first.status, first.attempt, first.platform_run_id) == ("failed", 1, FIRST)
    assert (second.status, second.attempt, second.platform_run_id) == ("succeeded", 1, SECOND)
    assert first.scheduled_for < second.scheduled_for
    assert "://" not in json.dumps(rows[FIRST].summary)
    assert message(FIRST) == "argo.index failed: see its ocean_run row and the worker's log"


def test_an_error_outside_the_job_s_own_leaves_no_address(
    worker: Any, monkeypatch: pytest.MonkeyPatch
) -> None:
    def broken(*_: Any) -> None:
        raise OSError("GET https://user:secret@example.org/x?token=abc failed")

    monkeypatch.setattr(argo, "attempt", broken)

    assert attempt(worker) == "failed"

    assert "://" not in json.dumps(platform_rows()[FIRST].summary)


def test_a_held_lock_fails_the_attempt(worker: Any, provider: Provider) -> None:
    with runs.job_lock(KIND) as got:
        assert got
        assert attempt(worker) == "failed"

    assert message(FIRST) == "argo.index did not run: another process holds its lock"
    assert (our_rows(), provider.asked) == ([], [])


def test_without_a_data_directory_nothing_is_downloaded(
    worker: Any, provider: Provider, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.delenv("OCEAN_DATA_DIR")

    assert attempt(worker) == "failed"

    assert message(FIRST) == "OCEAN_DATA_DIR is not set: argo.index downloads nothing without it"
    assert (our_rows(), provider.asked) == ([], [])


def test_a_second_run_changes_no_counts(worker: Any, provider: Provider) -> None:
    assert attempt(worker) == "succeeded"
    first = counts()

    assert attempt(worker, slot=SLOT + timedelta(days=1)) == "succeeded"

    assert first == counts() == [1, 1, 1]
    assert [r.records_written for r in our_rows()] == [1, 0]


def test_a_hand_run_after_a_worker_run_keeps_its_own_record(
    worker: Any, provider: Provider, tmp_path: Path
) -> None:
    attempt(worker)

    assert argo.run_cli(argo.parse(["--file", str(tmp_path / "index.gz")]), log) == 0

    hand = our_rows()[-1]
    assert hand.platform_run_id.startswith("ocean:argo.index:direct:")
    assert platform_rows()[hand.platform_run_id].status == "succeeded"
    assert len(platform_rows()) == 2
