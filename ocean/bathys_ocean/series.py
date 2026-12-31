"""The global band's daily and monthly values and the command ``series-build``.

The band is ``global-60``: every sea cell of a day file whose centre lies from 60 S to 60 N,
weighted by the cosine of its latitude. ``sst`` and ``anom`` are each a row of a day, with mean,
minimum and maximum over the band. The anomaly is the one the day file carries, the provider's
against its own climatology; none is computed here. Values outside the range NOAA's file declares
valid are left out (``dayfile.read_valid``): on 9 February 2026 that is 21 cells off eastern North
America, whose anomaly the file gives as -12 to -16 degrees.

``err_mean`` is the area-weighted mean of the cells' error estimates. It is not the error of the
band's mean: under any correlation between cells that is no larger, so this is an upper bound
(RFC-003 section 2). The anomaly's is the temperature's.

A daily row names the one evidence of its day file. A monthly row is made from many, so it names an
evidence of its own: a manifest under ``series/`` listing each day's file and SHA-256. A month's
mean is the mean of its daily means, over the ``days`` held.

The command redoes each day whose rows are missing or name other evidence than the day file's
pointer, and each month whose rows are not what its days give. A month's manifest names the
definition it was made under (``METHOD_VERSION``, the band's limits and ``SEA_CELLS``); under
another one every day of the month is redone, also outside ``--from`` and ``--to``, so that no
month is made of two. A change to ``band_figures`` therefore takes a new ``METHOD_VERSION``.
One run row per month.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import logging
from dataclasses import asdict, dataclass
from datetime import date, timedelta
from pathlib import Path
from typing import Callable, Sequence

import numpy as np
from sqlalchemy import func, select
from sqlalchemy.engine import Connection

from . import dayfile, named_areas, oisst, runs
from .tables import ocean_evidence, ocean_region_value

JOB = "oisst.aggregate"
REGION = "global-60"
SOUTH, NORTH = float(named_areas.BAND.south), float(named_areas.BAND.north)
# The source's sea mask does not change from day to day, and a day file cannot tell a sea cell
# with no value from land, so coverage needs the count from outside the file.
SEA_CELLS = 508_178
VARIABLES = ("sst", "anom")
CLIMATOLOGY = "1971-2000"
METHOD_VERSION = "region-mean-v2"


@dataclass(frozen=True)
class Figures:
    mean: float | None
    min: float | None
    max: float | None
    err_mean: float | None
    coverage: float


def band_figures(day: dayfile.Day, sea_cells: int | None = None) -> dict[str, Figures]:
    lat = -89.875 + 0.25 * np.arange(dayfile.ROWS)
    inside = (lat >= SOUTH) & (lat <= NORTH)
    weights = np.repeat(np.cos(np.radians(lat[inside]))[:, None], dayfile.COLS, axis=1)
    err = day.err[inside]
    out: dict[str, Figures] = {}
    for name in VARIABLES:
        plane = getattr(day, name)[inside]
        held = plane != dayfile.MISSING
        coverage = float(held.sum() / (sea_cells or SEA_CELLS))
        if not held.any():
            out[name] = Figures(None, None, None, None, coverage)
            continue
        # In single precision, as the daily files scale their values: the same number, to the
        # last bit, that the readers of the raw files work out.
        values = plane[held].astype(np.float32) * np.float32(1 / dayfile.SCALE)
        bounded = held & (err != dayfile.MISSING)
        out[name] = Figures(
            mean=float(np.average(values, weights=weights[held])),
            min=float(values.min()),
            max=float(values.max()),
            err_mean=(
                float(np.average(err[bounded] / dayfile.SCALE, weights=weights[bounded]))
                if bounded.any()
                else None
            ),
            coverage=coverage,
        )
    if out["sst"].mean is None:
        raise ValueError(f"the day file of {day.day} has no sea value from 60 S to 60 N")
    return out


def _month(day: date) -> date:
    return day.replace(day=1)


def _next_month(month: date) -> date:
    return date(month.year + month.month // 12, month.month % 12 + 1, 1)


def _pointers(root: Path, first: date, last: date) -> dict[date, dict]:
    maps = dayfile.maps_dir(root)
    found = {}
    for path in (maps / "day").glob("*/current.json"):
        day = date.fromisoformat(path.parent.name)
        if first <= day <= last:
            found[day] = dayfile.current(maps, day)
    return found


def _stale(conn: Connection, pointers: dict[date, dict]) -> list[date]:
    """The days whose rows are not those of the day file the pointer names."""
    if not pointers:
        return []
    t = ocean_region_value.c
    stored: dict[date, set] = {}
    for row in conn.execute(
        select(t.day, t.variable, t.evidence_id).where(
            t.region_id == REGION, t.step == "day", t.day.between(min(pointers), max(pointers))
        )
    ):
        stored.setdefault(row.day, set()).add((row.variable, row.evidence_id))
    return sorted(
        day
        for day, pointer in pointers.items()
        if stored.get(day) != {(name, pointer["evidence_id"]) for name in VARIABLES}
    )


def _definition() -> dict:
    """What decides a day's figures besides its day file."""
    return {
        "method_version": METHOD_VERSION,
        "south": SOUTH,
        "north": NORTH,
        "sea_cells": SEA_CELLS,
    }


def _month_inputs(conn: Connection, month: date) -> tuple[list, bytes]:
    """The month's daily rows with what their evidence says, and the manifest that lists them."""
    t, ev = ocean_region_value.c, ocean_evidence.c
    rows = conn.execute(
        select(
            t.day,
            t.variable,
            t.mean,
            t.min,
            t.max,
            t.coverage,
            t.err_mean,
            t.product_state,
            ev.file_name,
            ev.sha256,
            ev.retrieved_at,
        )
        .join(ocean_evidence, ev.id == t.evidence_id)
        .where(t.region_id == REGION, t.step == "day", t.day >= month, t.day < _next_month(month))
        .order_by(t.day, t.variable)
    ).all()
    manifest = {
        "region_id": REGION,
        "month": f"{month:%Y-%m}",
        "definition": _definition(),
        "inputs": [
            {
                "day": row.day.isoformat(),
                "file": row.file_name,
                "sha256": row.sha256,
                "state": row.product_state,
            }
            for row in rows
            if row.variable == "sst"
        ],
    }
    return rows, (json.dumps(manifest, indent=1) + "\n").encode("utf-8")


def _monthly_evidence(conn: Connection, month: date) -> list:
    t, ev = ocean_region_value.c, ocean_evidence.c
    return conn.execute(
        select(ev.file_name, ev.sha256)
        .join(ocean_region_value, t.evidence_id == ev.id)
        .where(t.region_id == REGION, t.step == "month", t.day == month)
        .distinct()
    ).all()


def _redefined(root: Path, evidence: list) -> bool:
    """Whether a month's value was made under another definition, or its manifest is gone."""
    for row in evidence:
        try:
            manifest = json.loads((root / "series" / REGION / row.file_name).read_bytes())
        except FileNotFoundError:
            return True
        if manifest.get("definition") != _definition():
            return True
    return False


def months_to_build(
    conn: Connection, root: Path, first: date, last: date
) -> dict[date, list[date]]:
    """Each month with work, oldest first, with its stale days from ``first`` to ``last``."""
    pointers = _pointers(root, first, last)
    stale = _stale(conn, pointers)
    t = ocean_region_value.c
    held = conn.execute(
        select(t.day).where(t.region_id == REGION, t.step == "day", t.day.between(first, last))
    ).scalars()
    todo: dict[date, list[date]] = {}
    for month in sorted({_month(day) for day in [*pointers, *held]}):
        days = [day for day in stale if _month(day) == month]
        evidence = _monthly_evidence(conn, month)
        if _redefined(root, evidence):
            days = sorted(_pointers(root, month, _next_month(month) - timedelta(days=1)))
        digest = hashlib.sha256(_month_inputs(conn, month)[1]).hexdigest()
        if days or {row.sha256 for row in evidence} != {digest}:
            todo[month] = days
    return todo


def _build_day(conn: Connection, root: Path, day: date) -> int:
    maps = dayfile.maps_dir(root)
    pointer = dayfile.current(maps, day)
    content = (dayfile.day_dir(maps, day) / f"{pointer['rev']}.bin.gz").read_bytes()
    figures = band_figures(dayfile.read_valid(content))
    state = conn.execute(
        select(ocean_evidence.c.product_state).where(ocean_evidence.c.id == pointer["evidence_id"])
    ).one_or_none()
    if state is None:
        raise LookupError(f"the day file of {day} names an evidence record that is not held")
    t = ocean_region_value.c
    conn.execute(
        ocean_region_value.delete().where(t.region_id == REGION, t.step == "day", t.day == day)
    )
    conn.execute(
        ocean_region_value.insert(),
        [
            {
                "region_id": REGION,
                "day": day,
                "step": "day",
                "variable": name,
                "baseline": "",
                "product_state": state.product_state,
                "days": 1,
                "evidence_id": pointer["evidence_id"],
                **asdict(figures[name]),
            }
            for name in VARIABLES
        ],
    )
    return len(VARIABLES)


def _of(values: list, reduce: Callable) -> float | None:
    held = [value for value in values if value is not None]
    return float(reduce(held)) if held else None


def _manifest_evidence(
    conn: Connection, root: Path, month: date, rows: list, content: bytes
) -> int:
    from sqlalchemy.dialects.postgresql import insert

    digest = hashlib.sha256(content).hexdigest()
    name = f"{month:%Y-%m}.{digest[:12]}.json"
    folder = root / "series" / REGION
    folder.mkdir(parents=True, exist_ok=True)
    dayfile._publish(folder, name, content)
    preliminary = any(row.product_state != "final" for row in rows)
    conn.execute(
        insert(ocean_evidence)
        .values(
            kind="observation",
            dataset_id=oisst.DATASET_ID,
            dataset_version=oisst.VERSION,
            dataset_doi=oisst.DATASET_DOI,
            variables=oisst.VARIABLES,
            file_name=name,
            source_url=oisst.BASE_URL,
            product_state="preliminary" if preliminary else "final",
            # The newest of the inputs' own times: nothing was retrieved to build this.
            retrieved_at=max(row.retrieved_at for row in rows),
            size_bytes=len(content),
            sha256=digest,
            period_start=min(row.day for row in rows),
            period_end=max(row.day for row in rows),
            bbox=f"-180,{SOUTH:g},180,{NORTH:g}",
            method_version=METHOD_VERSION,
            climatology=CLIMATOLOGY,
        )
        .on_conflict_do_nothing(constraint="ocean_evidence_file_sha")
    )
    return conn.execute(
        select(ocean_evidence.c.id).where(
            ocean_evidence.c.file_name == name, ocean_evidence.c.sha256 == digest
        )
    ).scalar_one()


def _build_month(conn: Connection, root: Path, month: date) -> int:
    """Replace the month's rows if its days now give others; returns the rows written."""
    rows, content = _month_inputs(conn, month)
    if not rows:
        return 0
    evidence_id = _manifest_evidence(conn, root, month, rows, content)
    built = []
    for name in VARIABLES:
        of = [row for row in rows if row.variable == name]
        built.append(
            {
                "region_id": REGION,
                "day": month,
                "step": "month",
                "variable": name,
                "baseline": "",
                "mean": _of([row.mean for row in of], np.mean),
                "min": _of([row.min for row in of], min),
                "max": _of([row.max for row in of], max),
                "coverage": _of([row.coverage for row in of], np.mean),
                "err_mean": _of([row.err_mean for row in of], np.mean),
                "product_state": (
                    "preliminary" if any(r.product_state != "final" for r in of) else "final"
                ),
                "days": len(of),
                "evidence_id": evidence_id,
            }
        )
    t = ocean_region_value.c
    ours = (t.region_id == REGION) & (t.step == "month") & (t.day == month)
    stored = conn.execute(ocean_region_value.select().where(ours)).mappings()
    if {row["variable"]: dict(row) for row in stored} == {row["variable"]: row for row in built}:
        return 0
    conn.execute(ocean_region_value.delete().where(ours))
    conn.execute(ocean_region_value.insert(), built)
    return len(built)


def build(root: Path, first: date, last: date) -> tuple[runs.RangeRun, int, int]:
    """Run ``months_to_build`` under ``runs.run_range``; returns the run, the days and the months
    written."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as conn:
        todo = months_to_build(conn, root, first, last)
    written = {"days": 0, "months": 0}

    def work(month: date) -> int:
        with rw_engine().begin() as conn:
            days = sum(_build_day(conn, root, day) for day in todo[month])
            monthly = _build_month(conn, root, month)
        written["days"] += len(todo[month])
        written["months"] += bool(monthly)
        return days + monthly

    # One attempt: the input is on disk, so a second one fails the same way.
    job = runs.Job(name=JOB, dataset_id=oisst.DATASET_ID, work=work, max_attempts=1)
    return runs.run_range(job, list(todo)), written["days"], written["months"]


def newest_day() -> date | None:
    from podcast_scraper.db.engines import rw_engine

    t = ocean_region_value.c
    with rw_engine().connect() as conn:
        return conn.execute(select(func.max(t.day)).where(t.step == "day")).scalar_one()


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper series-build")
    p.add_argument("--from", dest="first", type=date.fromisoformat, help="YYYY-MM-DD")
    p.add_argument("--to", dest="last", type=date.fromisoformat, help="YYYY-MM-DD")
    ns = p.parse_args(list(argv))
    if ns.first and ns.last and ns.last < ns.first:
        p.error("--to is before --from")
    ns.command = "series-build"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    try:
        ran, days, months = build(oisst.data_dir(), args.first or date.min, args.last or date.max)
    except Exception as exc:
        ran, days, months = runs.RangeRun({}, error=runs._short(exc)), 0, 0
    print(
        json.dumps(
            {
                "from": args.first.isoformat() if args.first else None,
                "to": args.last.isoformat() if args.last else None,
                "days_written": days,
                "months_written": months,
                "records": sum(ran.done.values()),
                "months_left": len(ran.left),
                "failed": ran.failed.isoformat() if ran.failed else None,
                "error": ran.error,
                "held": ran.held,
            }
        )
    )
    if ran.held:
        log.error("%s is held by another process", JOB)
    elif ran.error:
        log.error("series-build: %s", ran.error)
    return 1 if ran.held or ran.error else 0
