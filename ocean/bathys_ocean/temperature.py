"""The product ``ocean-temperature`` (RFC-023) and its command: from 2020, each day's mean
temperature of the band, the Mediterranean and the Coral Sea box, and the mean anomaly of the band
and of each named sea. The year chart, the Pulse page and the products ``el-nino`` and ``seas`` read
them.

The values are worked out from the raw daily files, as the figures and the comparison record work
theirs out. A run reads only the days whose files are not those of the bundle that stands.
"""

from __future__ import annotations

import argparse
import logging
from dataclasses import dataclass
from datetime import date
from pathlib import Path
from typing import Callable

import numpy as np

from . import bundles, cells, interactive_build as built, named_areas, series
from .bundles import CheckFailed

ID = "ocean-temperature"
#: The first day of the product's history.
FIRST = date(2020, 1, 1)
AREAS = ("ocean", "med", "coral")
#: The areas whose anomaly is held, as ``{area}-anomaly``.
ANOMALIES = ("ocean", "peru", "med", "nino34", "carib")
#: Each series and the range it must lie in, in degrees.
RANGES = {
    "ocean": (10, 30),
    "med": (10, 32),
    "coral": (15, 35),
    "ocean-anomaly": (-5, 5),
    "peru-anomaly": (-10, 10),
    "med-anomaly": (-8, 8),
    "nino34-anomaly": (-8, 8),
    "carib-anomaly": (-8, 8),
}

Read = Callable[[Path, str], np.ndarray]


@dataclass(frozen=True)
class Known:
    """What a reader takes from the product: its revision and each series by day."""

    rev: str
    series: dict[str, dict[date, float]]
    product: str = ID


def method() -> dict:
    return {
        "version": series.METHOD_VERSION,
        "sums": built.METHOD_VERSION,
        "areas": named_areas.definitions(sorted({*AREAS, *ANOMALIES})),
    }


def _held_values(found: bundles.Published) -> dict[str, dict[date, float]]:
    days = [date.fromisoformat(d) for d in found.data["dates"]]
    return {name: dict(zip(days, values)) for name, values in found.data["series"].items()}


def _values(todo: list[built.Input], read: Read) -> dict[str, dict[date, float]]:
    sst, _, _ = built.series_of(todo, "sst", AREAS, read)
    anom, _, _ = built.series_of(todo, "anom", ANOMALIES, read)
    days = [i.day for i in todo]
    named = {**sst, **{f"{name}-anomaly": values for name, values in anom.items()}}
    return {name: dict(zip(days, values)) for name, values in named.items()}


def build(held: list[built.Input], out: Path, *, read: Read | None = None) -> built.Bundle:
    """The bundle of the days of ``held`` from ``FIRST``; the one that stands where nothing it was
    built from has changed."""
    read = read or built.read_field
    span = [i for i in held if i.day >= FIRST]
    if not span or [i.day for i in span] != cells.day_list(FIRST, span[-1].day):
        raise CheckFailed(f"the days are not all held from {FIRST}")
    before = bundles.current(out, ID)
    known: dict[str, dict[date, float]] = {}
    of: dict[str, str] = {}
    if before:
        if before.data["last"] > span[-1].day.isoformat():
            raise CheckFailed(f"the newest day would go back from {before.data['last']}")
        if before.said()["method"] == bundles.method_of(method()):
            known = _held_values(before)
            of = {line["day"]: line["sha256"] for line in before.said()["inputs"]}
    changed = [i for i in span if of.get(i.day.isoformat()) != i.sha256]
    if before and not changed and len(of) == len(span):
        return built.Bundle(ID, before.rev, before.folder, before.manifest, span)

    newest = span[-1]
    todo = changed if changed and changed[-1] is newest else [*changed, newest]
    sea = np.isfinite(read(newest.path, "sst"))
    band = int((sea & named_areas.BAND.rows(built.LAT)[:, None]).sum())
    if band != series.SEA_CELLS:
        raise CheckFailed(f"the band holds {band} sea cells, not {series.SEA_CELLS}")
    found = _values(todo, read)
    days = [i.day for i in span]
    values = {
        name: [found[name].get(day, known.get(name, {}).get(day)) for day in days]
        for name in RANGES
    }
    for name, (low, high) in RANGES.items():
        outside = [v for v in values[name] if v is None or not low <= v <= high]
        if outside:
            raise CheckFailed(f"{name} holds {outside[0]}, outside {low} to {high}")
    data = {
        "first": days[0].isoformat(),
        "last": days[-1].isoformat(),
        "dates": [day.isoformat() for day in days],
        "series": values,
        "preliminary": [i.day.isoformat() for i in span if i.state != "final"],
    }
    return bundles.write(out, ID, method(), span, data)


def values(out: Path, held: list[built.Input]) -> Known:
    """The product's values for a reader of ``held``."""
    found = bundles.of_files(out, ID, method(), held)
    return Known(found.rev, _held_values(found))


parse = bundles.parser(ID)


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    def made(root: Path, day: date) -> built.Bundle:
        return build(built.inputs(root, day, 1), built.bundles_dir(root))

    return bundles.run(ID, log, made)
