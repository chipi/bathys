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
from dataclasses import dataclass
from pathlib import Path

import yaml
from podcast_scraper.extensions import DataJob, JobRun

from . import roots

logger = logging.getLogger(__name__)

Step = tuple[str, ...]

#: The schedule the feeds run by, read by ``podcast_scraper jobs run --schedule``.
SCHEDULE = Path(__file__).with_name("feeds.yaml")
ITEMS = "ocean.items"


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
        ),
        (
            _figure("el-nino-peru"),
            _figure("sea-surface-years"),
            _figure("pulse"),
            *_told("sea-surface", "marine-heatwaves", "el-nino"),
        ),
    ),
    "feed.sea-ice": Feed((("sea-ice",), *_told("sea-ice-arctic", "sea-ice-antarctic"))),
    "feed.reef-heat": Feed((("reef-heat",), *_told("reef-heat"))),
    "feed.floats": Feed((("argo-index",), ("ocean-floats",))),
    "feed.deep-sea": Feed(
        (("sea-slices",), ("sea-this-month",), ("sea-under",), *_told("under-the-equator"))
    ),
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
        logger.error("%s: %s", " ".join(step), type(exc).__name__)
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


def sources_spec() -> dict:
    """The platform's list of sources, one for each source that writes records. Nobody but an
    operator sees an item of a source in review."""
    from . import item_types, records

    return {
        "feeds": [
            {
                "url": item_types.address(rule.source),
                "content_type": rule.type,
                "transport": item_types.TRANSPORT,
                "audience": "review",
            }
            for rule in records.rules().values()
        ]
    }


def store_items(run: JobRun) -> None:
    """The platform's own ingest over our sources: the way news comes in."""
    from podcast_scraper import cli

    run.corpus_root.mkdir(parents=True, exist_ok=True)
    spec = run.corpus_root / "ocean.feeds.spec.yaml"
    spec.write_text(yaml.safe_dump(sources_spec(), sort_keys=False), encoding="utf-8")
    argv = ["--feeds-spec", str(spec), "--output-dir", str(run.corpus_root)]
    if cli.main([*argv, "--no-transcript-cache"]) != 0:
        raise FeedFailed(f"{run.kind}: the platform's ingest failed: see the worker's log")


JOBS = {kind: DataJob(run=run, max_attempts=3, backoff_s=1800) for kind in FEEDS} | {
    ITEMS: DataJob(run=store_items, max_attempts=3, backoff_s=600)
}
