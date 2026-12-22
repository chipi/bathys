"""The job kind ``oisst.daily`` and the CLI subcommand ``oisst-fetch``."""

from __future__ import annotations

import argparse
import logging
import os
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Sequence

from . import oisst

logger = logging.getLogger(__name__)

JOB_KIND = "oisst.daily"


def run_daily(job_name: str, corpus_root: Path, app: Any) -> None:
    """Scheduler entry (``scheduled_jobs: [{kind: oisst.daily}]``): the newest day NCEI has, looking
    back from ``OCEAN_PROTO_LAG_DAYS`` (default 2, the preliminary lag) for up to three days."""
    lag = int(os.environ.get("OCEAN_PROTO_LAG_DAYS", "2"))
    today = datetime.now(timezone.utc).date()
    for back in range(lag, lag + 3):
        day = today - timedelta(days=back)
        try:
            result = oisst.fetch_and_store(day, oisst.data_dir(corpus_root))
        except oisst.DayNotAvailable:
            logger.info("job %s: no file for %s yet", job_name, day)
            continue
        logger.info("job %s: stored %s", job_name, result)
        return
    logger.warning("job %s: no OISST day found in the last %d days", job_name, lag + 3)


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper oisst-fetch")
    p.add_argument("--date", required=True, type=date.fromisoformat, help="YYYY-MM-DD")
    ns = p.parse_args(list(argv))
    ns.command = "oisst-fetch"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    import json

    try:
        result = oisst.fetch_and_store(args.date, oisst.data_dir())
    except oisst.DayNotAvailable as exc:
        log.error("%s", exc)
        return 1
    print(json.dumps(result))
    return 0
