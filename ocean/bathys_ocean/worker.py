"""``jobs-run``: the process that triggers the extension's jobs until the platform schedules them in
its public mode (RFC-001, D54). It builds the platform's scheduler and fires through the
platform's own spawn callback; it opens no port."""

from __future__ import annotations

import argparse
import logging
import signal
import threading
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Sequence

from . import runs

logger = logging.getLogger(__name__)

#: The scheduler's misfire grace: a late fire's slot is never older than this.
_GRACE = timedelta(seconds=3601)


def last_slot(cron: str, tz: str, now: datetime) -> datetime:
    """The cron slot a fire at ``now`` is for: the platform's callback is not told it."""
    from apscheduler.triggers.cron import CronTrigger

    trigger = CronTrigger.from_crontab(cron, timezone=tz)
    slot = now
    found = trigger.get_next_fire_time(None, now - _GRACE)
    while found is not None and found <= now:
        slot = found
        found = trigger.get_next_fire_time(found, found + timedelta(microseconds=1))
    return slot


def build_service(corpus_root: Path, config: Path) -> Any:
    from podcast_scraper.server.scheduler import make_app_spawn_callback, SchedulerService

    from . import EXTENSION

    # For an extension's kind the platform's callback only looks the runner up and calls it, so
    # it needs no application.
    platform_spawn = make_app_spawn_callback(None)

    def spawn(name: str, root: Path, yaml_path: Path, kind: str) -> None:
        if kind not in EXTENSION.job_kinds:
            logger.warning("jobs-run: %r has kind %r, not one of this worker's", name, kind)
            return
        cron = next(j.cron for j in service.jobs if j.name == name)
        slot = last_slot(cron, service.timezone, datetime.now(timezone.utc))
        token = runs.current_fire.set(runs.Fire(name, slot))
        try:
            platform_spawn(name, root, yaml_path, kind)
        finally:
            runs.current_fire.reset(token)

    service = SchedulerService(corpus_root=corpus_root, operator_yaml=config, spawn=spawn)
    return service


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper jobs-run")
    p.add_argument("--config", required=True, type=Path, help="YAML with scheduled_jobs:")
    p.add_argument("--corpus-root", required=True, type=Path, help="keeps the scheduler's state")
    ns = p.parse_args(list(argv))
    ns.command = "jobs-run"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    from podcast_scraper.db.engines import init_engines
    from podcast_scraper.db.settings import ENV_PIPELINE_RW_URL, pipeline_is_configured

    from . import EXTENSION

    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    if not pipeline_is_configured():
        log.error("set %s: without it no platform run record is written", ENV_PIPELINE_RW_URL)
        return 2
    init_engines()
    for job in EXTENSION.job_kinds:
        with runs.job_lock(job) as got:
            if got:
                runs.close_stale(job)

    stop = threading.Event()
    for sig in (signal.SIGTERM, signal.SIGINT):
        signal.signal(sig, lambda *_: stop.set())
    service = build_service(args.corpus_root, args.config)
    service.start()
    if not service.running:
        log.error("no job scheduled from %s", args.config)
        return 1
    for job in service.jobs:
        if job.enabled:
            next_run = service.next_run_at(job.name)
            log.info("jobs-run: %s (%s) next at %s", job.name, job.kind, next_run)
    stop.wait()
    service.shutdown()
    log.info("jobs-run: stopped")
    return 0
