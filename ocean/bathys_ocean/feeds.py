"""The feeds: each source's commands in their order, as one data job of the platform's, and the job
that gives the platform the items they wrote (ADR-033).

A step is one of the extension's own commands, so a feed and a hand run share one code path, its
locks, retries and run rows. A step that fails ends its feed, and what was published before stays
served. The fetch and the storing of items are two jobs: they fail for different reasons, and the
second, tried again, asks no provider for anything.

The platform keeps a failed job's text as it is, so an exception that leaves a job here carries a
fixed one: which step."""

from __future__ import annotations

import logging
import os
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

from podcast_scraper.extensions import DataJob, JobRun

from . import roots, runs

logger = logging.getLogger(__name__)

Step = tuple[str, ...]

#: The schedule the feeds run by, read by ``podcast_scraper jobs run --schedule``.
SCHEDULE = Path(__file__).with_name("feeds.yaml")
ITEMS = "ocean.items"
REPORT = "ocean.report"
#: The longest an ingest may take; it asks nobody for anything and takes seconds.
INGEST_S = 1800


def _told(*sources: str) -> tuple[Step, ...]:
    return tuple(("records-write", "--source", source) for source in sources)


def _figure(name: str) -> Step:
    return ("interactive-build", "--id", name)


@dataclass(frozen=True)
class Feed:
    steps: tuple[Step, ...]
    #: Run after the steps, each whether or not another failed: a figure that is refused keeps its
    #: last bundle, and does not keep the next from being built.
    apart: tuple[Step, ...] = ()


#: The comparison record is no step: it is made once, from files a server need not hold.
FEEDS = {
    "feed.temperature": Feed(
        (
            ("days-load",),
            ("series-build",),
            ("ocean-temperature",),
            ("el-nino",),
            ("seas",),
            ("heatwave-detect", "--baseline", "1982-2011"),
            ("heatwave-detect", "--baseline", "1991-2020"),
            ("marine-heatwaves",),
            ("places-today",),
            # Last: the files no weekly run reads go, once this code has published (raw_prune).
            ("raw-prune",),
            ("detection-prune",),
        ),
        (
            _figure("el-nino-peru"),
            _figure("sea-surface-years"),
            _figure("pulse"),
            *_told("sea-surface", "marine-heatwaves", "el-nino"),
        ),
    ),
    "feed.sea-ice": Feed((("sea-ice",),), _told("sea-ice-arctic", "sea-ice-antarctic")),
    "feed.reef-heat": Feed((("reef-heat",), *_told("reef-heat"))),
    "feed.floats": Feed((("argo-index",), ("ocean-floats",))),
    # Apart from the floats' maps: another server's, and it changes only with a new edition.
    "feed.atlas": Feed((("sea-slices",),)),
    "feed.deep-sea": Feed((("sea-this-month",), ("sea-under",), *_told("under-the-equator"))),
    "feed.sea-level": Feed((("slow-records", "--only", "sea-level"), *_told("sea-level"))),
    "feed.ocean-heat": Feed((("slow-records", "--only", "sea-heat"), *_told("ocean-heat"))),
    "feed.acidity": Feed((("slow-records", "--only", "sea-acidity"), *_told("acidity"))),
}


class FeedFailed(RuntimeError):
    """The step that did not succeed, and nothing of its cause."""


def _argv(step: Step) -> list[str]:
    """The step's arguments; a figure's with the claims its words make, where its content is."""
    argv = list(step[1:])
    if step[0] == "interactive-build":
        claims = roots.content_dir() / "interactive" / f"{argv[1]}.json"
        if claims.is_file():
            argv += ["--claims", str(claims)]
    return argv


def _succeeds(step: Step) -> bool:
    from . import EXTENSION

    command = EXTENSION.cli_commands[step[0]]
    try:
        return command.run(command.parse(_argv(step)), logger) == 0
    except Exception as exc:
        logger.error("%s: %s", " ".join(step), runs._short(exc))
        return False


def run(run: JobRun) -> None:
    if not os.environ.get("OCEAN_DATA_DIR"):
        raise FeedFailed(f"OCEAN_DATA_DIR is not set: {run.kind} fetches nothing without it")
    feed = FEEDS[run.kind]
    done = 0
    for step in feed.steps:
        if not _succeeds(step):
            raise FeedFailed(f"{run.kind} stopped at {' '.join(step)}: see the worker's log")
        done += 1
        run.record({"steps": done})
    failed = []
    for step in feed.apart:
        if _succeeds(step):
            done += 1
            run.record({"steps": done})
        else:
            failed.append(" ".join(step))
    if failed:
        raise FeedFailed(f"{run.kind} did not do {', '.join(failed)}: see the worker's log")


def store_items(run: JobRun) -> None:
    """In a process of its own: an ingest sets logging, traces and exits for a whole process."""
    command = [sys.executable, "-m", "podcast_scraper.cli", "items-store"]
    try:
        done = subprocess.run(
            [*command, "--corpus-root", str(run.corpus_root)], check=False, timeout=INGEST_S
        )
    except subprocess.TimeoutExpired:
        raise FeedFailed(f"{run.kind}: the ingest was stopped after {INGEST_S} s") from None
    if done.returncode != 0:
        raise FeedFailed(f"{run.kind}: the platform's ingest failed: see the worker's log")


def report(run: JobRun) -> None:
    """A ``feed_status`` event for each feed; then it fails when one is late or a source is quiet,
    so that the platform's row of this job and the log say it with nobody asking."""
    from . import obs, sources_report

    lines = sources_report.read()
    for line in lines:
        obs.feed_status(
            line.feed,
            late=line.late,
            quiet=line.quiet,
            last_good_run=line.succeeded,
            newest_day=line.newest,
        )
    found = [line for line in lines if line.late or line.quiet]
    for line in found:
        logger.error("%s", line)
    if found:
        raise FeedFailed(f"{run.kind}: late or quiet: {', '.join(line.feed for line in found)}")


JOBS = {kind: DataJob(run=run, max_attempts=3, backoff_s=1800) for kind in FEEDS} | {
    ITEMS: DataJob(run=store_items, max_attempts=3, backoff_s=600),
    REPORT: DataJob(run=report),
}
