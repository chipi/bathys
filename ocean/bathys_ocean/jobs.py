"""The job kind ``oisst.daily`` and the CLI subcommand ``oisst-fetch``."""

from __future__ import annotations

import argparse
import logging
import os
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Sequence

from . import oisst, runs

logger = logging.getLogger(__name__)

JOB_KIND = "oisst.daily"
#: Pins the scheduled job to one day, so that a test run fetches a final file, and the same one.
JOB_DAY_ENV = "OCEAN_JOB_DAY"


def daily_job(root: Path) -> runs.Job:
    def work(day: date) -> int:
        try:
            result = oisst.fetch_and_store(day, root)
        except oisst.DayNotAvailable:
            logger.info("job %s: no file for %s yet", JOB_KIND, day)
            return 0
        logger.info("job %s: stored %s", JOB_KIND, result)
        return result["cells"]

    return runs.Job(name=JOB_KIND, dataset_id=oisst.DATASET_ID, work=work)


def daily_periods() -> list[date]:
    """The newest day NCEI may have, looking back from ``OCEAN_PROTO_LAG_DAYS`` (default 2, the
    preliminary lag) for up to three days."""
    pinned = os.environ.get(JOB_DAY_ENV)
    if pinned:
        return [date.fromisoformat(pinned)]
    lag = int(os.environ.get("OCEAN_PROTO_LAG_DAYS", "2"))
    today = datetime.now(timezone.utc).date()
    return [today - timedelta(days=back) for back in range(lag, lag + 3)]


def run_daily(job_name: str, corpus_root: Path, app: Any) -> None:
    """Scheduler entry (``scheduled_jobs: [{kind: oisst.daily}]``). ``app`` is ``None`` under
    ``jobs-run``, so nothing here may use it."""
    done = runs.run(daily_job(oisst.data_dir(corpus_root)), daily_periods())
    if done is not None and not done[1]:
        logger.warning("job %s (%s): no OISST day found", JOB_KIND, job_name)


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper oisst-fetch")
    p.add_argument("--date", required=True, type=date.fromisoformat, help="YYYY-MM-DD")
    ns = p.parse_args(list(argv))
    ns.command = "oisst-fetch"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    import json

    try:
        done = runs.run(daily_job(oisst.data_dir()), [args.date])
    except Exception as exc:
        log.error("%s: %s", args.date, type(exc).__name__)
        return 1
    if done is None:
        log.error("%s is held by another process", JOB_KIND)
        return 1
    day, cells = done
    if not cells:
        log.error("no OISST file for %s", day)
        return 1
    print(json.dumps({"date": day.isoformat(), "cells": cells}))
    return 0
