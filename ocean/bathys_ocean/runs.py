"""What every job attempt goes through: the job's lock, a row in ``ocean_run``, the platform's run
record and the retries (RFC-001)."""

from __future__ import annotations

import logging
import os
import re
import time
from contextlib import contextmanager
from contextvars import ContextVar
from dataclasses import dataclass
from datetime import date, datetime, timezone
from typing import Callable, Iterator, Optional, Sequence

from sqlalchemy import func, select

logger = logging.getLogger(__name__)

FAIL_FIRST_ENV = "OCEAN_TEST_FAIL_FIRST_ATTEMPT"


@dataclass(frozen=True)
class Fire:
    """The schedule entry and slot behind a run. The platform's runner signature carries neither
    the slot nor an attempt, so the worker leaves them here."""

    name: str
    scheduled_for: datetime


current_fire: ContextVar[Optional[Fire]] = ContextVar("ocean_fire", default=None)


@dataclass(frozen=True)
class Job:
    name: str
    dataset_id: str
    #: Stores one period and returns the number of records written; 0 when the provider has not
    #: published it.
    work: Callable[[date], int]
    max_attempts: int = 3
    retry_pause_s: float = 30.0


@contextmanager
def job_lock(job: str) -> Iterator[bool]:
    """A session-level advisory lock, so a killed process releases it with its connection."""
    from podcast_scraper.db.engines import rw_engine

    key = func.hashtext(f"ocean_run:{job}")
    with rw_engine().connect().execution_options(isolation_level="AUTOCOMMIT") as conn:
        got = conn.execute(select(func.pg_try_advisory_lock(key))).scalar_one()
        try:
            yield got
        finally:
            if got:
                conn.execute(select(func.pg_advisory_unlock(key)))


def close_stale(job: str) -> int:
    """Close the job's ``running`` rows as ``stale``. Call it only while holding the job's lock:
    holding it proves that no process is still working on them."""
    from podcast_scraper.db.engines import pipeline_rw_engine, rw_engine
    from podcast_scraper.db.ingestion_runs import mark_job_runs_stale
    from podcast_scraper.db.settings import pipeline_is_configured

    from .tables import ocean_run

    open_rows = (ocean_run.c.job == job) & (ocean_run.c.status == "running")
    with rw_engine().connect() as conn:
        found = conn.execute(
            select(ocean_run.c.id, ocean_run.c.platform_run_id).where(open_rows)
        ).all()
    if not found:
        return 0
    # The platform's row first: a crash between the two leaves ours open, and the next start
    # does both again.
    platform_ids = [r.platform_run_id for r in found if r.platform_run_id]
    if platform_ids and pipeline_is_configured():
        mark_job_runs_stale(pipeline_rw_engine(), platform_ids)
    with rw_engine().begin() as conn:
        conn.execute(
            ocean_run.update()
            .where(ocean_run.c.id.in_([r.id for r in found]))
            .values(status="stale", finished_at=func.now())
        )
    logger.warning("job %s: marked %d open run(s) stale", job, len(found))
    return len(found)


def run(job: Job, periods: Sequence[date]) -> Optional[tuple[date, int]]:
    """Work through ``periods`` in order until one writes records. Returns that period and its
    count, the last period and 0 when none did, or ``None`` when another process holds the job."""
    with job_lock(job.name) as got:
        if not got:
            logger.info("job %s: another process is running it; nothing recorded", job.name)
            return None
        close_stale(job.name)
        fire = current_fire.get()
        if fire is None:
            fire = Fire("direct", datetime.now(timezone.utc))
        for period in periods:
            count = _attempts(job, fire, period)
            if count:
                return period, count
        return periods[-1], 0


def _attempts(job: Job, fire: Fire, period: date) -> int:
    attempt = 1
    while True:
        row_id, record = _open(job, fire, period, attempt)
        try:
            if attempt == 1 and os.environ.get(FAIL_FIRST_ENV):
                raise RuntimeError(f"failure forced by {FAIL_FIRST_ENV}")
            count = job.work(period)
        except Exception as exc:
            _close(row_id, record, "failed", 0, _short(exc))
            logger.warning(
                "job %s: period %s attempt %d failed: %s", job.name, period, attempt, _short(exc)
            )
            if attempt >= job.max_attempts:
                raise
            attempt += 1
            time.sleep(job.retry_pause_s)
            continue
        _close(row_id, record, "succeeded", count, None)
        logger.info(
            "job %s: period %s attempt %d succeeded, %d record(s)", job.name, period, attempt, count
        )
        return count


def _short(exc: BaseException) -> str:
    """The class and the first line, with any address removed: it may carry a credential."""
    first = (str(exc).splitlines() or [""])[0]
    first = re.sub(r"[a-z][a-z0-9+.-]*://\S+", "<url>", first)
    return f"{type(exc).__name__}: {first}"[:300]


def _record(run_key: str, status: str) -> bool:
    """The platform's run record, written by the platform's own function. No feed, so no source,
    and no summary: the pipeline's run lists show only rows that have one."""
    from podcast_scraper.db import ingestion_runs

    outcome = ingestion_runs.record_run(run_key, None, status=status)
    if outcome != "written":
        logger.warning("platform run record %s not written: %s", run_key, outcome)
    return outcome == "written"


def _open(job: Job, fire: Fire, period: date, attempt: int) -> tuple[int, Optional[str]]:
    """Both rows as ``running``, committed before the work, so a rolled back or killed job still
    leaves them."""
    from podcast_scraper.db.engines import rw_engine

    from .tables import ocean_run

    slot = fire.scheduled_for.astimezone(timezone.utc)
    run_key = f"ocean:{job.name}:{fire.name}:{slot:%Y%m%dT%H%M%S.%fZ}:{period}:{attempt}"
    with rw_engine().begin() as conn:
        row_id = conn.execute(
            ocean_run.insert()
            .values(
                job=job.name,
                dataset_id=job.dataset_id,
                scheduled_for=slot,
                attempt=attempt,
                started_at=func.clock_timestamp(),
                status="running",
                source_period=period.isoformat(),
                platform_run_id=run_key,
            )
            .returning(ocean_run.c.id)
        ).scalar_one()
    if _record(run_key, "running"):
        return row_id, run_key
    with rw_engine().begin() as conn:
        conn.execute(
            ocean_run.update().where(ocean_run.c.id == row_id).values(platform_run_id=None)
        )
    return row_id, None


def _close(
    row_id: int, record: Optional[str], status: str, count: int, error: Optional[str]
) -> None:
    from podcast_scraper.db.engines import rw_engine

    from .tables import ocean_observation, ocean_run

    with rw_engine().begin() as conn:
        conn.execute(
            ocean_run.update()
            .where(ocean_run.c.id == row_id)
            .values(
                status=status,
                finished_at=func.clock_timestamp(),
                records_written=count,
                error=error,
                newest_value_day=select(func.max(ocean_observation.c.obs_date)).scalar_subquery(),
            )
        )
    if record:
        _record(record, status)
