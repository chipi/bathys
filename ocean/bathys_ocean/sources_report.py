"""The command ``sources-report``: a line for each feed, so that a source that goes quiet is seen.
It says when the feed last ran and how, the newest number held of its sources and their newest
record. It ends with 1 when a feed has not succeeded for ``LATE``, or never has."""

from __future__ import annotations

import argparse
import logging
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Sequence

import yaml
from sqlalchemy import func, select, text
from sqlalchemy.engine import Connection

from . import feeds
from .tables import ocean_record

#: A daily feed that has not succeeded for two days is late; a weekly one, for eight.
LATE = {"day": timedelta(days=2), "week": timedelta(days=8)}
#: The platform's row of an attempt: ``job:{entry}:{slot}:{attempt}``.
RUNS = text(
    "SELECT natural_id, status FROM corpus.ingestion_runs "
    "WHERE job_kind = :kind ORDER BY natural_id"
)


@dataclass(frozen=True)
class Line:
    feed: str
    last_run: str
    succeeded: datetime | None
    late: bool
    records: str

    def __str__(self) -> str:
        good = f"{self.succeeded:%Y-%m-%d %H:%M} UTC" if self.succeeded else "never"
        mark = "LATE " if self.late else "ok   "
        return (
            f"{mark}{self.feed:<18} last good run {good}; last run {self.last_run}; {self.records}"
        )


def _slot(natural_id: str) -> datetime:
    return datetime.fromisoformat(natural_id.split(":", 2)[2].rsplit(":", 1)[0])


def _told(conn: Connection, kind: str) -> str:
    feed = feeds.FEEDS.get(kind)
    steps = feed.steps + feed.apart if feed else ()
    sources = [step[-1] for step in steps if step[0] == "records-write"]
    newest = dict(
        conn.execute(
            select(ocean_record.c.source, func.max(ocean_record.c.period))
            .where(ocean_record.c.source.in_(sources))
            .group_by(ocean_record.c.source)
        ).all()
    )
    return ", ".join(f"{s} {newest.get(s, 'no record')}" for s in sources) or "makes no records"


def lines(conn: Connection, runs: Connection, now: datetime) -> list[Line]:
    """``conn`` reads our tables, ``runs`` the platform's."""
    schedule = yaml.safe_load(feeds.SCHEDULE.read_text(encoding="utf-8"))["data_jobs"]
    out = []
    for entry in schedule:
        found = runs.execute(RUNS, {"kind": entry["kind"]}).all()
        found.sort(key=lambda row: _slot(row.natural_id))
        good = [_slot(row.natural_id) for row in found if row.status == "succeeded"]
        late = LATE["day" if entry["cron"].endswith("*") else "week"]
        out.append(
            Line(
                feed=entry["name"],
                last_run=found[-1].status if found else "none",
                succeeded=good[-1] if good else None,
                late=not good or now - good[-1] > late,
                records=_told(conn, entry["kind"]),
            )
        )
    return out


def parse(argv: Sequence[str]) -> argparse.Namespace:
    ns = argparse.ArgumentParser(prog="podcast_scraper sources-report").parse_args(list(argv))
    ns.command = "sources-report"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    from podcast_scraper.db.engines import init_pipeline_engine, pipeline_rw_engine, rw_engine

    init_pipeline_engine()
    with rw_engine().connect() as conn, pipeline_rw_engine().connect() as runs:
        found = lines(conn, runs, datetime.now(timezone.utc))
    for line in found:
        print(line)
    return int(any(line.late for line in found))
