"""The product ``el-nino`` (RFC-023) and its command: from 2020, the daily anomaly off Peru and in
the Niño 3.4 box, whether an El Niño is under way and since when, the first day each passed two
degrees above usual, the Pacific along the Equator over the last twelve months and the weekly
frames of the map played week by week. The Pulse page, that map and "What we watch" read them.

The daily anomalies are those of ``ocean-temperature``, which the manifest names.
"""

from __future__ import annotations

import argparse
import gzip
import logging
from dataclasses import dataclass
from datetime import date, timedelta
from functools import cache
from pathlib import Path
from typing import Callable, Sequence

import numpy as np
from scipy import ndimage

from . import (
    cells,
    comparison,
    interactive_build as built,
    named_areas,
    products,
    temperature,
    watch,
)
from .products import CheckFailed

ID = "el-nino"
BASELINE = "1982-2011"
#: The first day of the product's history.
FIRST = date(2020, 1, 1)
#: NOAA's threshold of an El Niño, asked of the mean of the last thirteen weeks in its own box.
NINO_FROM = 0.5
NINO_DAYS = 91
#: Degrees above usual of which a sea's first day is named.
WARM = 2
#: The year this one is set beside.
BESIDE = 1997
#: The figure whose weekly frames the product holds.
FIGURE = "el-nino-peru"

LAT, LON = built.LAT, built.LON

Read = Callable[[built.Input, str], np.ndarray]


@dataclass(frozen=True)
class Known:
    """What a reader takes from the product: its revision, each daily anomaly, the weekly frames
    by day and the rest of its ``data.json``."""

    rev: str
    series: dict[str, dict[date, float]]
    frames: dict[date, np.ndarray]
    data: dict
    product: str = ID

    @property
    def beside(self) -> list | None:
        """Off Peru week by week through 1997 and 1998; ``None`` without the comparison record."""
        return self.data.get("peru-beside")


def thinned(days: Sequence[date], step: int) -> list[date]:
    """Every ``step``-th day from the first, and the last."""
    return sorted(set(days[::step]) | {days[-1]}) if days else []


def recent_days(held: Sequence[date], last: date) -> list[date]:
    """The days of the thirteen weeks to ``last``, one in four."""
    return [d for d in held if (last - d).days < NINO_DAYS][::4]


def nino_began(held: Sequence[date], last: date, mean_of: Callable[[date], float]) -> date | None:
    """The first day of the El Niño under way on ``last``, ``None`` where none is: the earliest
    end, going back week by week, of an unbroken run of thirteen-week means at the threshold."""

    def under_way(end: date) -> bool:
        weeks = [d for d in held if 0 <= (end - d).days < NINO_DAYS][::4]
        return bool(weeks) and float(np.mean([mean_of(d) for d in weeks])) >= NINO_FROM

    if not under_way(last):
        return None
    first = last
    while under_way(first - timedelta(days=7)):
        first -= timedelta(days=7)
    return first


def state(
    held: Sequence[date], nino: Callable[[date], float], peru: Callable[[date], float]
) -> dict:
    """Whether an El Niño is under way on the newest of ``held``, the year it began or else last
    year, and the first day from that year on that each sea passed two degrees above usual."""
    days = sorted(held)
    last = days[-1]
    mean_now = float(np.mean([nino(d) for d in recent_days(days, last)]))
    began = nino_began(days, last, nino)
    # An El Niño keeps the year in which it began; without one, last year stands beside this one.
    since = began.year if began else last.year - 1
    first_warm: dict[str, str | None] = {"peru": None, "nino34": None}
    of = {"peru": peru, "nino34": nino}
    for day in (d for d in days if d.year >= since):
        if all(first_warm.values()):
            break
        for name, found in first_warm.items():
            if found is None and of[name](day) >= WARM:
                first_warm[name] = day.isoformat()
    return {
        "began": None if began is None else began.isoformat(),
        "since": since,
        "el-nino": {"under-way": began is not None, "mean": round(mean_now, 2)},
        "first-warm": first_warm,
    }


def peru_points(held: Sequence[date], first: int, peru: Callable[[date], float]) -> list[list]:
    """Off Peru week by week through the year ``first`` and the next."""
    chosen = [d for d in sorted(held) if first <= d.year <= first + 1]
    return [[d.isoformat(), peru(d)] for d in thinned(chosen, 7)]


def same_week(day: date, year: int) -> date:
    """The day of the weekly line of ``year``, every seventh from 1 January, at or just before
    ``day``'s day of the year."""
    at = date(year, day.month, 28 if (day.month, day.day) == (2, 29) else day.day)
    return at - timedelta(days=(at - date(year, 1, 1)).days % 7)


def pacific(
    by_day: dict[date, built.Input], days: Sequence[date], thr: cells.Thresholds, read: Read
) -> dict:
    """The Pacific along the Equator, from 120 E to the American coast, a column a degree and a row
    for each of ``days``: tenths of a degree from the 1982 to 2011 mean of the day, lightly
    smoothed, null over land."""
    box = named_areas.EQUATOR_PACIFIC
    rows, cols = box.rows(LAT), box.cols(LON)
    taken = []
    for day in days:
        part = (read(by_day[day], "sst") - thr.day(day)[0])[np.ix_(rows, cols)]
        held = np.isfinite(part)
        count = held.sum(axis=0)
        total = np.where(held, part, 0).sum(axis=0)
        taken.append(np.where(count > 0, total / np.maximum(count, 1), np.nan))
    field = np.array(taken)
    sea = np.isfinite(field)

    def smoothed(a: np.ndarray) -> np.ndarray:
        return ndimage.gaussian_filter(a.astype("f4"), (1.1, 5))

    wet = smoothed(sea)
    even = smoothed(np.where(sea, field, 0)) / np.maximum(wet, 0.05)
    # Four cells of a quarter degree to a column.
    wide = field.shape[1] // 4
    values = []
    for row, land in zip(even, ~sea):
        for c in range(wide):
            cut = slice(c * 4, c * 4 + 4)
            values.append(None if land[cut].sum() > 2 else int(round(float(row[cut].mean()) * 10)))
    return {
        "west": box.west,
        "east": box.east,
        "columns": wide,
        "days": [d.isoformat() for d in days],
        "values": values,
    }


def _frame_days(span: Sequence[built.Input]) -> list[built.Input]:
    """The weekly days of the map's editions from ``FIRST``."""
    figure = built.FIGURES[FIGURE]
    return [
        i
        for i in span
        if (i.day - built.FIRST_DAY).days % figure.step == 0
        and any(a <= i.day.year <= b for a, b in figure.map.editions)
    ]


def method(thr: cells.Thresholds) -> dict:
    box = built.FIGURES[FIGURE].map
    return {
        "version": built.METHOD_VERSION,
        "page": 3,
        "beside": 1,
        "baseline": BASELINE,
        "thresholds": thr.evidence_name,
        "threshold-of-el-nino": [NINO_FROM, NINO_DAYS],
        "areas": named_areas.definitions(("peru", "nino34", "equator-pacific")),
        "map": {
            "west": box.west,
            "south": box.south,
            "east": box.east,
            "north": box.north,
            "editions": [list(e) for e in box.editions],
            "smoothing-cells": built.SMOOTHING,
            "cells-per-source-cell": built.FINE,
            "cool-edges": list(built.COOL_EDGES),
            "warm-edges": list(built.WARM_EDGES),
        },
    }


def _held_frames(found: products.Published) -> dict[date, np.ndarray]:
    out: dict[date, np.ndarray] = {}
    rows, cols = found.data["map"]["rows"], found.data["map"]["columns"]
    for year, days in found.data["map"]["frames"].items():
        body = gzip.decompress((found.folder / f"frames-{year}.bin.gz").read_bytes())
        stack = np.frombuffer(body, np.uint8).reshape(len(days), rows, cols)
        out |= {date.fromisoformat(day): frame for day, frame in zip(days, stack)}
    return out


def build(
    held: list[built.Input],
    out: Path,
    root: Path,
    temperatures: temperature.Known,
    *,
    record: comparison.Record | None = None,
    read: Read | None = None,
) -> built.Bundle:
    """The bundle through the newest day of ``held``, from the daily anomalies of
    ``temperatures``; the one that stands where nothing it was built from has changed."""
    read = read or (lambda item, variable: built.read_field(item.path, variable))
    span = [i for i in held if i.day >= FIRST]
    if not span or [i.day for i in span] != cells.day_list(FIRST, span[-1].day):
        raise CheckFailed(f"the days are not all held from {FIRST}")
    thr = cells.thresholds(root, BASELINE)
    by_day = {i.day: i for i in span}
    last = span[-1].day
    extra: dict = {"products": {temperatures.product: temperatures.rev}}
    if record is not None:
        extra["comparison"] = record.rev
    before = products.current(out, ID)
    frames: dict[date, np.ndarray] = {}
    if before:
        if before.data["last"] > last.isoformat():
            raise CheckFailed(f"the newest day would go back from {before.data['last']}")
        said = before.said()
        if said["method"] == products.method_of(method(thr)):
            of = {line["day"]: line["sha256"] for line in said["inputs"]}
            now = {i.day.isoformat(): i.sha256 for i in span}
            if of == now and all(said.get(k) == extra.get(k) for k in ("products", "comparison")):
                return built.Bundle(ID, before.rev, before.folder, before.manifest, span)
            frames = {
                day: frame
                for day, frame in _held_frames(before).items()
                if of.get(day.isoformat()) == now.get(day.isoformat())
            }

    peru = temperatures.series["peru-anomaly"]
    nino = temperatures.series["nino34-anomaly"]
    days = [i.day for i in span]
    if any(d not in peru or d not in nino for d in days):
        raise CheckFailed(f"{temperatures.product} does not hold every day")
    said_of = state(days, cache(nino.__getitem__), peru.__getitem__)
    if said_of["since"] < FIRST.year:
        raise CheckFailed(f"the El Niño began before the product's history, in {said_of['since']}")
    sea_days = temperature.sampled_days(days, temperature.months_back(last))

    box = built.FIGURES[FIGURE].map
    by_year: dict[int, list[np.ndarray]] = {}
    drawn: dict[int, list[str]] = {}
    for item in _frame_days(span):
        frame = frames.get(item.day)
        if frame is None:
            frame = built.classes(read(item, "anom"), box)
        by_year.setdefault(item.day.year, []).append(frame)
        drawn.setdefault(item.day.year, []).append(item.day.isoformat())
    data = {
        "first": days[0].isoformat(),
        "last": last.isoformat(),
        "dates": [d.isoformat() for d in days],
        "series": {"peru": [peru[d] for d in days], "nino34": [nino[d] for d in days]},
        **said_of,
        "peru-points": peru_points(days, said_of["since"], peru.__getitem__),
        "pacific": pacific(by_day, sea_days, thr, read),
        "map": built.map_of(box, by_year, drawn),
        "preliminary": [i.day.isoformat() for i in span if i.state != "final"],
    }
    if record is not None:
        then = record.series("peru")
        first_two = [d for d in then if BESIDE <= d.year <= BESIDE + 1]
        data["peru-beside"] = peru_points(first_two, BESIDE, then.__getitem__)
    data["watch"] = watch.stored(_page(span, peru, nino, said_of, record))
    files = {
        f"frames-{year}.bin.gz": gzip.compress(np.stack(stack).tobytes(), compresslevel=9, mtime=0)
        for year, stack in by_year.items()
    }
    return products.write_days(out, ID, method(thr), span, data, files, extra)


def _page(
    span: list[built.Input],
    peru: dict[date, float],
    nino: dict[date, float],
    said_of: dict,
    record: comparison.Record | None,
) -> watch.Stored:
    """What "What we watch" says of the product (``watch``)."""
    days = [i.day for i in span]
    day = days[-1]
    version = built.METHOD_VERSION
    warm = said_of["first-warm"]
    facts = [
        watch.Fact(key="equator", value=nino[day], unit="degC", day=day),
        watch.Fact(key="under-way", value=int(said_of["el-nino"]["under-way"]), day=day),
        watch.Fact(key="since", value=said_of["began"], day=day),
        watch.Fact(key="mean-13-weeks", value=said_of["el-nino"]["mean"], unit="degC", day=day),
        watch.Fact(key="first-warm-peru", value=warm["peru"], day=day),
        watch.Fact(key="first-warm-nino34", value=warm["nino34"], day=day),
    ]
    if record is not None:
        then = same_week(day, BESIDE)
        value = record.series("peru").get(then)
        if value is not None:
            facts.append(
                watch.Fact(
                    key=f"same-week-{BESIDE}",
                    value=value,
                    unit="degC",
                    day=then,
                    source=comparison.SOURCE,
                )
            )
    named = {"peru": (peru, "The sea off Peru"), "nino34": (nino, "The Niño 3.4 box")}
    lines = [
        watch.monthly(
            "peru",
            f"The sea off Peru, {day.year}",
            {d: v for d, v in peru.items() if d.year == day.year and d <= day},
        )
    ]
    compared = []
    if record is not None:
        then = {d: v for d, v in record.series("peru").items() if BESIDE <= d.year <= BESIDE + 1}
        first = date(BESIDE, 1, 1)
        if then and min(then) == first:
            through = cells.day_list(first, max(then))
            compared = [
                watch.Series(
                    key=f"peru-{BESIDE}",
                    name=f"The sea off Peru, {BESIDE} and {BESIDE + 1}",
                    choice="compare",
                    unit="degC",
                    first=first,
                    values=[then.get(d) for d in through],
                    source=comparison.SOURCE,
                )
            ]
            lines.append(
                watch.monthly(
                    f"peru-{BESIDE}",
                    f"The sea off Peru, {BESIDE}",
                    {d: v for d, v in then.items() if d.year == BESIDE},
                )
            )
    fetched = watch.loaded(span)
    return watch.Stored(
        today=watch.Said(
            id=ID,
            question="Is the Pacific running hot?",
            value=peru[day],
            unit="degC",
            subject="The sea off Peru",
            day=day,
            newest_input_day=day,
            last_loaded=fetched.date(),
            lag_days=0,
            preliminary=span[-1].state != "final",
            facts=facts,
            method_version=version,
            published_at=watch.now(),
        ),
        history=watch.History(
            series=[
                watch.Series(
                    key=key,
                    name=name,
                    choice="anomaly",
                    unit="degC",
                    first=days[0],
                    values=[held[d] for d in days],
                )
                for key, (held, name) in named.items()
            ]
            + compared,
            preliminary=[i.day for i in span if i.state != "final"],
            marks=[watch.extreme("highest", key, held) for key, (held, _) in named.items()],
        ),
        map=None,
        citation=watch.citation(
            "El Niño watch",
            "the sea off Peru, 5° S to 15° S and 82° W to 76° W",
            version,
            day,
            fetched,
            watch.beside_usual(peru[day]),
        ),
        method=watch.method(version, FIRST, (watch.CPC, watch.NCEI, watch.ATBD)),
        drawing=watch.LineDrawing(lines=lines),
    )


def values(out: Path, root: Path, held: list[built.Input]) -> Known:
    """The product's values for a reader of ``held``, which ends no later than the product."""
    found = products.of_files(out, ID, method(cells.thresholds(root, BASELINE)), held)
    data = found.data
    if data["last"] < max(i.day for i in held).isoformat():
        raise LookupError(f"the {ID} bundle ends on {data['last']}; run {ID}")
    days = [date.fromisoformat(d) for d in data["dates"]]
    series = {name: dict(zip(days, values)) for name, values in data["series"].items()}
    return Known(found.rev, series, _held_frames(found), data)


parse = products.parser(ID)


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    def made(root: Path, day: date) -> built.Bundle:
        out = built.bundles_dir(root)
        held = built.inputs(root, day, 1)
        return build(
            held,
            out,
            root,
            temperature.values(out, held),
            record=comparison.reading(root),
        )

    return products.run_held(ID, log, made)
