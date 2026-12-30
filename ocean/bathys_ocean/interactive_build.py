"""The data of the interactive figures that draw daily sea temperature (RFC-022), and the command
``interactive-build``.

A figure's bundle is built from the daily files already held, which are opened for reading only; it
fetches nothing. ``{data}/interactive/{id}/{rev}/`` holds ``data.json`` (the series),
``manifest.json`` (every input file and its SHA-256, as a month's value has one) and, for a figure
with a map, ``frames-{year}.bin.gz``: one byte a cell, the frames of a year one after the other.
``{data}/interactive/{id}/current.json`` names the revision and its evidence record.

The revision is the manifest's digest, so the same inputs under the same method give the same one.
What a figure's words claim about the series is recomputed here, and a claim that does not hold
stops the build.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import logging
import re
import shutil
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Callable, Sequence

import numpy as np
from scipy import ndimage
from sqlalchemy import select
from sqlalchemy.engine import Connection

from . import climatology, dayfile, oisst, runs
from .tables import ocean_evidence

JOB = "oisst.interactive"
METHOD_VERSION = "interactive-v3"
#: The first day of the record; these figures alone read back to it.
FIRST_DAY = date(1982, 1, 1)
#: The rows and columns of a daily file: cell centres from 89.875 S and 0.125 E.
LAT = -89.875 + 0.25 * np.arange(720)
LON = 0.125 + 0.25 * np.arange(1440)
#: Degrees Celsius from usual at which a frame's classes begin. Class 0 is within one degree of
#: usual, 1 to 3 cooler (1 the coolest), 4 to 9 warmer.
COOL_EDGES = (-1.0, -2.0, -3.0)
WARM_EDGES = (1.0, 2.0, 3.0, 4.0, 5.0, 6.0)
#: How many cells of a frame stand across one cell of a source file, so that the edges of the
#: classes run smooth; the values between cell centres are drawn straight from one to the next.
FINE = 2
#: The smoothing of a frame, in cells of the source.
SMOOTHING = 1.1
#: How far, in cells, the sea's values are carried under the land, so that no seam shows at a coast.
UNDER_LAND = 5


@dataclass(frozen=True)
class Map:
    west: float
    south: float
    east: float
    north: float
    editions: tuple[tuple[int, int], ...]


@dataclass(frozen=True)
class Figure:
    #: The series, each the area-weighted mean of one variable over an area of ``areas``.
    series: tuple[str, ...]
    variable: str
    #: One day held in so many.
    step: int
    map: Map | None = None


FIGURES = {
    # Every day: a pass over the whole record takes a few minutes, and a year's mean is then that
    # of all its days.
    "sea-surface-years": Figure(series=("ocean", "med", "coral"), variable="sst", step=1),
    # One day in seven: the map moves week by week.
    "el-nino-peru": Figure(
        series=("peru",),
        variable="anom",
        step=7,
        map=Map(west=-140, south=-22, east=-68, north=12, editions=((1997, 1998), (2023, 2026))),
    ),
    # The Pulse page's numbers and its map, which ``pulse_build`` makes.
    "pulse": Figure(series=(), variable="anom", step=1),
}


class ClaimFailed(ValueError):
    """A claim of a figure's words that its series do not bear out."""


def areas(sea: np.ndarray, names: Sequence[str]) -> dict[str, np.ndarray]:
    """The cells of each named area on the grid of the files; ``sea`` is true where a day file
    holds a value."""
    lat = LAT[:, None]
    lon = LON[None, :]
    signed = (lon + 180) % 360 - 180
    out = {}
    for name in names:
        if name == "ocean":
            out[name] = np.broadcast_to(np.abs(lat) <= 60, sea.shape)
        elif name == "coral":
            out[name] = (lat >= -24) & (lat <= -10) & (lon >= 142) & (lon <= 154)
        elif name == "peru":
            out[name] = (lat >= -15) & (lat <= -5) & (lon >= 278) & (lon <= 284)
        elif name == "med":
            keep = sea & (lat > 30) & (lat < 46) & (signed > -5.6) & (signed < 37)
            # The Bay of Biscay, then the Sea of Marmara and the Black Sea, are no part of it.
            keep &= ~((signed < 0) & (lat > 40))
            keep &= ~((signed > 26.7) & (lat > 40))
            # The files begin at Greenwich, which the sea crosses: turned half round to be joined.
            labels, found = ndimage.label(np.roll(keep, 720, axis=1), structure=np.ones((3, 3)))
            largest = np.bincount(labels.ravel())[1:].argmax() + 1 if found else -1
            out[name] = np.roll(labels == largest, -720, axis=1)
        else:
            raise ValueError(f"no area {name}")
    return out


def mean_over(field: np.ndarray, area: np.ndarray) -> float | None:
    """The area-weighted mean of the cells of ``area`` that hold a value."""
    held = area & np.isfinite(field)
    if not held.any():
        return None
    weights = np.broadcast_to(np.cos(np.radians(LAT))[:, None], field.shape)[held]
    return round(float(np.average(field[held], weights=weights)), 3)


def classes(field: np.ndarray, box: Map) -> np.ndarray:
    """One frame: the box's cells in classes, rows from the north."""
    rows = (LAT > box.south) & (LAT < box.north)
    cols = (LON > box.west % 360) & (LON < box.east % 360)
    part = field[np.ix_(rows, cols)]
    empty = ~np.isfinite(part)
    if empty.any() and not empty.all():
        away, (i, j) = ndimage.distance_transform_edt(empty, return_indices=True)
        part = np.where(empty & (away < UNDER_LAND), part[i, j], part)
    finer = ndimage.zoom(np.nan_to_num(part), FINE, order=1, grid_mode=True, mode="nearest")
    smooth = ndimage.gaussian_filter(finer, SMOOTHING * FINE)
    out = np.zeros(smooth.shape, np.uint8)
    for k, edge in enumerate(COOL_EDGES):
        out[smooth <= edge] = len(COOL_EDGES) - k
    for k, edge in enumerate(WARM_EDGES):
        out[smooth >= edge] = len(COOL_EDGES) + 1 + k
    return out[::-1]


def read_field(path: Path, variable: str) -> np.ndarray:
    """A variable of a daily file as degrees, NaN where it holds nothing; the file is only read."""
    import netCDF4

    with netCDF4.Dataset(str(path), "r") as ds:
        return np.ma.filled(ds.variables[variable][0, 0].astype("f4"), np.nan)


@dataclass(frozen=True)
class Input:
    day: date
    path: Path
    sha256: str
    state: str
    retrieved_at: str


def inputs(root: Path, last: date, step: int) -> list[Input]:
    """One day held in ``step`` from the first of the record, a final file before a preliminary
    one, as the manifests of the fetches record them."""
    days = [FIRST_DAY + timedelta(days=k) for k in range((last - FIRST_DAY).days + 1)]
    # The same line of the manifests that the heatwave's baseline reads for a day.
    lines = climatology._manifest(root, days)
    return [
        Input(
            day=day,
            path=climatology._raw_path(root, day, lines[day]),
            sha256=lines[day]["sha256"],
            state=lines[day]["state"],
            retrieved_at=lines[day]["retrieved_at"],
        )
        for day in [day for day in days if day in lines][::step]
    ]


def _years(dates: Sequence[date], values: Sequence[float | None]) -> dict[int, list]:
    out: dict[int, list] = {}
    for day, value in zip(dates, values):
        if value is not None:
            out.setdefault(day.year, []).append((day.timetuple().tm_yday, value))
    return out


def check_claims(claims: Sequence[dict], dates: Sequence[date], series: dict[str, list]) -> None:
    """Each claim again from the series. A year's mean is taken of the whole year, and also of each
    year only up to the latest day held, so that a part year is never ranked against whole ones
    alone."""
    for claim in claims:
        kind, name = claim["kind"], claim["series"]
        if name not in series:
            raise ClaimFailed(f"{kind}: no series {name}")
        years = _years(dates, series[name])
        latest = max(years)
        cut = years[latest][-1][0]
        orders = []
        for end in (366, cut):
            means = {y: np.mean([v for d, v in held if d <= end]) for y, held in years.items()}
            orders.append((sorted(means, key=lambda y: means[y], reverse=True), means))
        if kind == "warmest-years-are-last":
            last = set(range(latest - claim["count"] + 1, latest + 1))
            holds = all(set(order[: claim["count"]]) == last for order, _ in orders)
        elif kind == "warmest-two-level":
            pair = set(claim["years"])
            holds = all(
                set(order[:2]) == pair and means[order[0]] - means[order[1]] < claim["within"]
                for order, means in orders
            )
        elif kind == "latest-mostly-above":
            first, last_base = claim["base"]
            base: dict[int, list] = {}
            for year in range(first, last_base + 1):
                for day, value in years.get(year, []):
                    base.setdefault(day, []).append(value)
            compared = [(v, np.median(base[d])) for d, v in years[latest] if d in base]
            holds = sum(v > mid for v, mid in compared) > len(compared) / 2
        elif kind == "highest-to-date":
            at = date.fromisoformat(claim["date"])
            before = [(d, v) for d, v in zip(dates, series[name]) if v is not None and d <= at]
            holds = (
                bool(before)
                and before[-1][0] == at
                and before[-1][1] > max((v for _, v in before[:-1]), default=-np.inf)
                # The figure said of that day, to the place it is said to.
                and ("value" not in claim or round(before[-1][1], 1) == claim["value"])
            )
        else:
            raise ClaimFailed(f"no kind of claim {kind}")
        if not holds:
            raise ClaimFailed(f"the claim does not hold: {json.dumps(claim, sort_keys=True)}")


@dataclass(frozen=True)
class Bundle:
    id: str
    rev: str
    folder: Path
    manifest: bytes
    held: list[Input]


def build(
    figure_id: str,
    held: list[Input],
    out: Path,
    claims: Sequence[dict] = (),
    read: Callable[[Path, str], np.ndarray] = read_field,
) -> Bundle:
    """The bundle of one figure from ``held``, written under its revision."""
    figure = FIGURES[figure_id]
    if not held:
        raise LookupError("no day file is held")
    # The sea's mask is the same on every day; the newest gives it.
    sea = np.isfinite(read(held[-1].path, figure.variable))
    taken = areas(sea, figure.series)
    series: dict[str, list] = {name: [] for name in figure.series}
    frames: dict[int, list[np.ndarray]] = {}
    drawn: dict[int, list[str]] = {}
    for item in held:
        field = read(item.path, figure.variable)
        for name, area in taken.items():
            series[name].append(mean_over(field, area))
        year = item.day.year
        if figure.map and any(a <= year <= b for a, b in figure.map.editions):
            frames.setdefault(year, []).append(classes(field, figure.map))
            drawn.setdefault(year, []).append(item.day.isoformat())
    dates = [item.day for item in held]
    check_claims(claims, dates, series)

    method = {
        "version": METHOD_VERSION,
        "series": list(figure.series),
        "variable": figure.variable,
        "one-day-in": figure.step,
    }
    if figure.map:
        method["smoothing-cells"] = SMOOTHING
        method["cells-per-source-cell"] = FINE
        method["cool-edges"] = list(COOL_EDGES)
        method["warm-edges"] = list(WARM_EDGES)
    listed = [
        {
            "day": item.day.isoformat(),
            "file": item.path.name,
            "sha256": item.sha256,
            "state": item.state,
        }
        for item in held
    ]
    record_of = {"figure": figure_id, "method": method, "inputs": listed}
    manifest = (json.dumps(record_of, indent=1) + "\n").encode("utf-8")
    rev = hashlib.sha256(manifest).hexdigest()[:16]
    data = {
        "id": figure_id,
        "first": dates[0].isoformat(),
        "last": dates[-1].isoformat(),
        "one-day-in": figure.step,
        "dates": [day.isoformat() for day in dates],
        "series": series,
        "preliminary": [item.day.isoformat() for item in held if item.state != "final"],
    }
    folder = out / figure_id / rev
    folder.mkdir(parents=True, exist_ok=True)
    if figure.map:
        rows, cols = next(iter(frames.values()))[0].shape if frames else (0, 0)
        data["map"] = {
            "west": figure.map.west,
            "south": figure.map.south,
            "east": figure.map.east,
            "north": figure.map.north,
            "columns": cols,
            "rows": rows,
            "cool-edges": list(COOL_EDGES),
            "warm-edges": list(WARM_EDGES),
            "frames": {str(year): days for year, days in drawn.items()},
        }
    for year, stack in frames.items():
        body = gzip.compress(np.stack(stack).tobytes(), compresslevel=9, mtime=0)
        dayfile._publish(folder, f"frames-{year}.bin.gz", body)
    dayfile._publish(folder, "data.json", json.dumps(data, separators=(",", ":")).encode("utf-8"))
    dayfile._publish(folder, "manifest.json", manifest)
    return Bundle(figure_id, rev, folder, manifest, held)


def record(conn: Connection, bundle: Bundle) -> int:
    """The bundle's evidence record: its manifest, as a month's value has one (``series.py``)."""
    from sqlalchemy.dialects.postgresql import insert

    digest = hashlib.sha256(bundle.manifest).hexdigest()
    name = f"{bundle.id}.{bundle.rev[:12]}.json"
    preliminary = any(item.state != "final" for item in bundle.held)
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
            retrieved_at=max(datetime.fromisoformat(item.retrieved_at) for item in bundle.held),
            size_bytes=len(bundle.manifest),
            sha256=digest,
            period_start=bundle.held[0].day,
            period_end=bundle.held[-1].day,
            bbox="-180,-90,180,90",
            method_version=METHOD_VERSION,
            climatology="1971-2000" if FIGURES[bundle.id].variable == "anom" else None,
        )
        .on_conflict_do_nothing(constraint="ocean_evidence_file_sha")
    )
    return conn.execute(
        select(ocean_evidence.c.id).where(
            ocean_evidence.c.file_name == name, ocean_evidence.c.sha256 == digest
        )
    ).scalar_one()


def point(out: Path, bundle: Bundle, evidence_id: int) -> None:
    """Names the revision as the figure's current one, last of all."""
    pointer = {"rev": bundle.rev, "evidence_id": evidence_id}
    dayfile._publish(out / bundle.id, "current.json", json.dumps(pointer).encode("utf-8"))


#: The revisions of a figure that are kept beside the current one. A manifest is some megabytes,
#: and a revision a day would otherwise add about a gigabyte a year.
KEPT = 7


def prune(folder: Path, current: str) -> None:
    """Removes a figure's older revisions, the newest ``KEPT`` and ``current`` staying. Only a
    folder named as a revision is one: the pointer and the caches beside them are never touched."""
    older = sorted(
        (
            path
            for path in folder.iterdir()
            if path.is_dir() and path.name != current and re.fullmatch(r"[0-9a-f]{16}", path.name)
        ),
        key=lambda path: path.stat().st_mtime_ns,
        reverse=True,
    )
    for path in older[KEPT:]:
        shutil.rmtree(path)


def claims_of(document: list | dict) -> list:
    """The claims of a list, or of a figure's content file, where each sentence carries its own."""
    if isinstance(document, list):
        return document
    parts = document.get("seas", []) + document.get("editions", [])
    return [said["claim"] for part in parts for said in part["says"] if "claim" in said]


def bundles_dir(root: Path | None = None) -> Path:
    return (root or oisst.data_dir()) / "interactive"


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper interactive-build")
    p.add_argument("--id", required=True, choices=sorted(FIGURES))
    p.add_argument("--claims", type=Path, help="a JSON list of the claims the figure's words make")
    ns = p.parse_args(list(argv))
    ns.command = "interactive-build"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    from podcast_scraper.db.engines import rw_engine

    root = oisst.data_dir()
    claims = claims_of(json.loads(args.claims.read_text("utf-8"))) if args.claims else []
    today = datetime.now(timezone.utc).date()

    def work(day: date) -> int:
        held = inputs(root, day, FIGURES[args.id].step)
        if args.id == "pulse":
            from . import pulse_build

            with rw_engine().connect() as conn:
                events, published = pulse_build.open_events(conn)
            bundle = pulse_build.build(held, bundles_dir(root), root, events, published)
        else:
            bundle = build(args.id, held, bundles_dir(root), claims)
        with rw_engine().begin() as conn:
            evidence_id = record(conn, bundle)
        point(bundles_dir(root), bundle, evidence_id)
        prune(bundles_dir(root) / bundle.id, bundle.rev)
        log.info("interactive-build: %s %s, %d days", args.id, bundle.rev, len(held))
        return len(held)

    # One attempt: the inputs are on disk, so a second one fails the same way.
    job = runs.Job(name=JOB, dataset_id=oisst.DATASET_ID, work=work, max_attempts=1)
    try:
        ran = runs.run(job, [today])
    except (LookupError, ClaimFailed, OSError) as exc:
        log.error("interactive-build: %s", exc)
        return 1
    if ran is None:
        log.info("interactive-build: another process is running it")
    return 0
