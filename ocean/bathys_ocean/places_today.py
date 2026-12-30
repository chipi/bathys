"""The product ``places-today`` (RFC-023) and its command: how many of our places are in a marine
heatwave, day by day from 2020, and which on the settled day. "What we watch" reads it.

It works no heatwave out. A place's cell is the one the detection gives it, and each day's state at
that cell is read from the day grids of the detection's published run, against 1982 to 2011.

A heatwave is five days, so the newest days undercount: what the product shows ends ``SHOWN_BACK``
days before the newest detected day, the day Pulse's heatwaves are shown of, and the newest day's
count stands beside it as ``newest-day-unsettled``. The
command refuses a newest day whose states are not those the detection wrote for the places.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import logging
from dataclasses import dataclass
from datetime import date, timedelta
from pathlib import Path
from typing import Callable

import numpy as np

from . import cells, climatology, interactive_build as built, products, watch
from .marine_heatwaves import SHOWN_BACK
from .products import CheckFailed

ID = "places-today"
METHOD_VERSION = "places-today-v2"
BASELINE = "1982-2011"
#: The first day of the product's history.
FIRST = date(2020, 1, 1)
#: A place's code on the map.
NOT_WORKED_OUT, IN_HEATWAVE, NOT_IN_ONE = 0, 1, 2


@dataclass(frozen=True)
class Place:
    id: str
    name: str
    lon: float
    lat: float
    #: The flat index of its cell in the daily files' grid; None where no sea is within reach.
    cell: int | None


@dataclass(frozen=True)
class Detected:
    """The detection's published run: each day's digest and its grid of states."""

    run: str
    days: dict[date, str]
    state: Callable[[date], np.ndarray]


def published_run(root: Path) -> Detected:
    folder = root / "detection" / climatology.METHOD_VERSION / BASELINE
    try:
        run = json.loads((folder / "current.json").read_bytes())["run"]
    except FileNotFoundError as exc:
        raise LookupError("no detection is published; run heatwave-detect") from exc
    held = folder / "runs" / run
    manifest = json.loads((held / "manifest.json").read_bytes())

    def state(day: date) -> np.ndarray:
        with np.load(held / "days" / f"{day.isoformat()}.npz") as arrays:
            return arrays["state"]

    days = {date.fromisoformat(d): said["state_sha"] for d, said in manifest["days"].items()}
    return Detected(run, days, state)


def method() -> dict:
    return {"version": METHOD_VERSION, "heatwaves": climatology.METHOD_VERSION, "page": 1}


def build(
    held: list[built.Input],
    out: Path,
    places: list[Place],
    detected: Detected,
    sea: np.ndarray,
    *,
    written: dict[str, bool] | None = None,
) -> built.Bundle:
    """The bundle through the newest detected day. ``held`` is the daily files from ``FIRST``,
    ``sea`` their sea cells, and ``written`` whether each place is in a heatwave on the newest day
    as the detection wrote it."""
    days = sorted(d for d in detected.days if d >= FIRST)
    if not days or days != cells.day_list(FIRST, days[-1]):
        raise CheckFailed(f"the detected days are not all held from {FIRST}")
    last = days[-1]
    span = [i for i in held if FIRST <= i.day <= last]
    if [i.day for i in span] != days:
        raise CheckFailed(f"the daily files are not all held from {FIRST} to {last}")
    listed = [[p.id, p.name, p.lon, p.lat, p.cell] for p in places]
    of_places = hashlib.sha256(json.dumps(listed).encode("utf-8")).hexdigest()
    extra = {"detection": detected.run, "places": of_places}
    before = products.current(out, ID)
    kept: dict[date, tuple[str, int]] = {}
    if before:
        if before.data["last"] > last.isoformat():
            raise CheckFailed(f"the newest day would go back from {before.data['last']}")
        said = before.said()
        if said["method"] == products.method_of(method()) and said["places"] == of_places:
            if said["detection"] == detected.run:
                return built.Bundle(ID, before.rev, before.folder, before.manifest, span)
            kept = {
                date.fromisoformat(d): (sha, count)
                for d, sha, count in zip(
                    before.data["dates"], before.data["grids"], before.data["counts"]
                )
            }

    with_cell = [p for p in places if p.cell is not None]
    at = np.array([p.cell for p in with_cell], dtype=np.int64)
    counts = []
    for day in days:
        sha, count = kept.get(day, ("", 0))
        if sha != detected.days[day]:
            count = int((detected.state(day).ravel()[at] > 0).sum())
        counts.append(count)
    newest = detected.state(last).ravel()[at] > 0
    now = {p.id: bool(flag) for p, flag in zip(with_cell, newest)}
    if written is not None and written != now:
        differ = sorted(k for k in {*written, *now} if written.get(k) != now.get(k))
        raise CheckFailed(f"the states of {differ} are not those the detection wrote")

    shown = last - timedelta(days=SHOWN_BACK)
    if shown < FIRST:
        raise CheckFailed(f"no day from {FIRST} is settled yet")
    then = detected.state(shown).ravel()[at] > 0
    of_shown = {p.id: bool(flag) for p, flag in zip(with_cell, then)}

    data = {
        "first": days[0].isoformat(),
        "last": last.isoformat(),
        "shown": shown.isoformat(),
        "dates": [d.isoformat() for d in days],
        "counts": counts,
        "grids": [detected.days[d] for d in days],
    }
    grid = watch.small_grid(np.zeros(sea.shape, np.uint8), sea)
    data["watch"] = watch.stored(
        _page(span, shown, dict(zip(days, counts)), places, of_shown, grid)
    )
    files = {watch.MAP_FILE: gzip.compress(grid.tobytes(), compresslevel=9, mtime=0)}
    return products.write_days(out, ID, method(), span, data, files, extra)


def _page(
    span: list[built.Input],
    day: date,
    every_count: dict[date, int],
    places: list[Place],
    now: dict[str, bool],
    grid: np.ndarray,
) -> watch.Stored:
    """What "What we watch" says of the product (``watch``), of the settled ``day``; ``now`` is
    each place's state on it."""
    last = max(every_count)
    counts = {d: v for d, v in every_count.items() if d <= day}
    points = [
        watch.Point(
            lon=p.lon,
            lat=p.lat,
            name=p.name,
            code=NOT_WORKED_OUT if p.id not in now else IN_HEATWAVE if now[p.id] else NOT_IN_ONE,
        )
        for p in places
    ]
    of_map = watch.small_map(
        grid,
        day,
        ("in a heatwave", "not in one"),
        f"Our places, and which were in a marine heatwave on {watch.long_day(day)}.",
        points,
    )
    marks = [watch.extreme("highest", "in-heatwave", counts)]
    before = watch.a_year_before(day)
    if before in counts:
        marks.append(
            watch.Mark(key="year-before", series="in-heatwave", value=counts[before], day=before)
        )
    fetched = watch.loaded(span)
    days = sorted(counts)
    return watch.Stored(
        today=watch.Said(
            id=ID,
            question="What is the sea doing at our places?",
            value=counts[day],
            of=len(now),
            unit="count",
            subject="our places",
            day=day,
            newest_input_day=last,
            last_loaded=fetched.date(),
            lag_days=SHOWN_BACK,
            preliminary=any(i.state != "final" for i in span if i.day >= day),
            facts=[
                watch.Fact(
                    key="not-worked-out", value=len(places) - len(now), unit="count", day=day
                ),
                watch.Fact(
                    key="newest-day-unsettled", value=every_count[last], unit="count", day=last
                ),
            ],
            method_version=METHOD_VERSION,
            published_at=watch.now(),
        ),
        history=watch.History(
            series=[
                watch.Series(
                    key="in-heatwave",
                    name="Places in a marine heatwave",
                    choice="count",
                    unit="count",
                    first=days[0],
                    values=[counts[d] for d in days],
                )
            ],
            preliminary=[i.day for i in span if i.day <= day and i.state != "final"],
            marks=marks,
        ),
        map=of_map,
        citation=watch.citation(
            "Our places today",
            "against 1982 to 2011",
            METHOD_VERSION,
            day,
            fetched,
            f"{counts[day]} of {len(now)} places in a marine heatwave",
            source=watch.HEATWAVE_SOURCE,
        ),
        method=watch.method(
            METHOD_VERSION, FIRST, (watch.HOBDAY_2016, watch.HOBDAY_2018, watch.NCEI)
        ),
        drawing=watch.MapDrawing(info=of_map),
    )


def _names(content: Path) -> dict[str, str]:
    found = {}
    for path in (content / "place").glob("*.json"):
        document = json.loads(path.read_bytes())
        found[document["id"]] = document.get("short_name") or document.get("name") or document["id"]
    return found


parse = products.parser(ID)


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import select

    from . import detect, method_params, roots
    from .tables import ocean_place_heatwave as place_state

    def made(root: Path, day: date) -> built.Bundle:
        held = built.inputs(root, day, 1)
        detected = published_run(root)
        newest = [i for i in held if i.day == max(detected.days)]
        if not newest:
            raise LookupError("the daily file of the detected day is not held")
        sea = np.isfinite(built.read_field(newest[0].path, "sst"))
        names = _names(roots.content_dir())
        places = []
        for place_id, (lon, lat) in sorted(detect.read_places().items()):
            found = detect.nearest_sea(sea, lon, lat, detect.PLACE_REACH_KM)
            cell = None if found is None else found[0]
            places.append(Place(place_id, names.get(place_id, place_id), lon, lat, cell))
        stmt = select(place_state.c.place_id, place_state.c.started_on).where(
            place_state.c.baseline == BASELINE,
            place_state.c.method_version == method_params.CURRENT.method_version,
        )
        with rw_engine().connect() as conn:
            written = {row.place_id: row.started_on is not None for row in conn.execute(stmt)}
        return build(held, built.bundles_dir(root), places, detected, sea, written=written)

    return products.run_held(ID, log, made, baseline=BASELINE)
