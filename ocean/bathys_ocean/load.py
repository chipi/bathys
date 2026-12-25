"""The range load of days and the command ``days-load``. Not built: these are its signatures.

A day is stored as ``oisst.py`` and ``dayfile.py`` store it, with these differences, which the
build of this module makes:

- A raw file already on disk is used and not downloaded again, when its SHA-256 and size match the
  manifest line that records it; its ``retrieved_at`` is that line's. With no line or other bytes
  it is downloaded again. A manifest is never rebuilt and no time is invented.
- A day's observation rows are deleted and inserted in one transaction, so none of an older file
  stays and every row of a day names one evidence record. ``err_mean`` is the unweighted mean of
  ``err`` over the points of ``sst_mean``, null only where the file holds no ``err``; evidence
  ``variables`` reads ``sst,anom,err``.
- A final file's evidence names the preliminary one in ``supersedes_id``; the older row stays. A
  conflict updates ``variables`` only, never ``retrieved_at``, size, SHA-256 or URL. A final day
  is never replaced by a preliminary file.
- The day file is written after the rows. A day whose ``current.json`` does not name its best
  evidence is unfinished, whatever the run rows say; older revisions stay.
- Every day still held as preliminary is asked for again, however old.
- A day the provider has not published is success with 0 records. A second run writes nothing.

The command prints one JSON line and exits 0 when done, also with nothing to do, 1 on a failure or
a held lock and 2 on bad arguments. It runs through ``runs.run_range``, one run row per day.
"""

from __future__ import annotations

import argparse
import logging
from datetime import date
from pathlib import Path
from typing import Sequence

import httpx
from sqlalchemy.engine import Connection

from . import oisst, runs

#: The first day of the record that is loaded (D93).
FIRST_DAY = date(2020, 1, 1)


def days_to_load(conn: Connection, root: Path, first: date, last: date) -> list[date]:
    """The days from ``first`` to ``last``, both included, that are missing, preliminary or
    unfinished, oldest first."""
    raise NotImplementedError


def held_raw(day: date, root: Path) -> oisst.RawFile | None:
    """The day's raw file on disk as its manifest line describes it, final before preliminary, or
    ``None`` when no file there matches a line."""
    raise NotImplementedError


def load_day(day: date, root: Path, client: httpx.Client | None = None) -> int:
    """Store one day, rows and then day file; returns the records written, 0 for a day already
    complete or not published."""
    raise NotImplementedError


def load_days(
    first: date, last: date, root: Path, client: httpx.Client | None = None
) -> runs.RangeRun:
    """``load_day`` over ``days_to_load`` under ``runs.run_range``."""
    raise NotImplementedError


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper days-load")
    p.add_argument("--from", dest="first", type=date.fromisoformat, default=FIRST_DAY)
    p.add_argument("--to", dest="last", type=date.fromisoformat, help="YYYY-MM-DD")
    ns = p.parse_args(list(argv))
    ns.command = "days-load"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    log.error("days-load is not built yet")
    return 1
