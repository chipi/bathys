"""The cut along the Equator (RFC-023), drawn as "Under the surface" on Pulse, and the command
``sea-under``.

``sea_month`` reads the mapped floats and the usual of each month, and ``sea_this_month`` says what
the warmest and the coolest of the mean along the Equator are, so that the two views of one month
say one number. This product draws the twelve newest months of that cut, down to 400 m, and
publishes one bundle, ``interactive/sea-under/{rev}/``, served by the two routes of RFC-022: each
month's degrees from usual, one byte a cell, and in ``data.json`` the depth of the 20 C water this
month and in its usual, the warmest and coolest points, and the mean of the middle of the ocean.
"""

from __future__ import annotations

import gzip
import hashlib
import json
import logging
from calendar import monthrange
from datetime import date, datetime, timezone
from pathlib import Path

import httpx
import numpy as np
from scipy import ndimage

from . import dayfile, interactive_build as built, products, sea_month, sea_this_month
from .sea_this_month import DATASET, EAST, HALF_WIDTH, WEST

ID = "sea-under"
JOB = "sea-under"
METHOD_VERSION = "sea-under-v2"
MONTHS = 12

#: The levels kept reach just past the picture's 400 m, so that its foot can be drawn.
DEEPEST_HELD = 420.0
#: The middle of the ocean, degrees east, and the depth its mean is taken to.
MIDDLE_WEST, MIDDLE_EAST, MIDDLE_BOTTOM = 180.0, 260.0, 300.0
#: The water whose lower edge is drawn, degrees C.
EDGE = 20.0
#: The smoothing of that edge, and the step of its points, in columns.
EDGE_SMOOTHING = 1.6
EDGE_STEP = 2
#: A byte of a frame: this many to the degree around ``ZERO``; 0 is a cell with no value.
PER_DEGREE, ZERO = 8, 128
#: A month with less of the surface of the box than this held is not one to publish.
LEAST_HELD = 0.9


def months_to(year: int, month: int, count: int = MONTHS) -> list[tuple[int, int]]:
    """The ``count`` months that end with this one, the oldest first."""
    index = year * 12 + month - 1
    return [(i // 12, i % 12 + 1) for i in range(index - count + 1, index + 1)]


def box(pressure: np.ndarray, lat: np.ndarray, lon: np.ndarray) -> tuple[np.ndarray, ...]:
    """The levels, rows and columns of the cut; the columns run eastwards from 130 E."""
    east = lon % 360
    levels = np.flatnonzero(pressure <= DEEPEST_HELD)
    rows = np.flatnonzero(np.abs(lat) <= HALF_WIDTH)
    columns = np.flatnonzero((east >= WEST) & (east <= EAST))
    return levels, rows, columns[np.argsort(east[columns])]


def mean_across(field: np.ndarray) -> np.ndarray:
    """``[level, column]``: the mean over the rows that hold a value, NaN where none does."""
    held = np.isfinite(field)
    total = np.where(held, field, 0).sum(axis=1)
    count = held.sum(axis=1)
    return np.where(count, total / np.maximum(count, 1), np.nan)


def filled(field: np.ndarray) -> np.ndarray:
    """Each empty cell takes the value of the nearest held one."""
    empty = ~np.isfinite(field)
    nearest = ndimage.distance_transform_edt(empty, return_distances=False, return_indices=True)
    return field[tuple(nearest)]


def edge_depth(temperature: np.ndarray, pressure: np.ndarray) -> np.ndarray:
    """In each column of ``[level, column]``, the depth at which the water has cooled to ``EDGE``:
    the first level where the column is colder throughout."""
    smooth = ndimage.gaussian_filter(filled(temperature), [0, EDGE_SMOOTHING])
    return np.array([np.interp(-EDGE, -column, pressure) for column in smooth.T])


def middle_mean(anomaly: np.ndarray, pressure: np.ndarray, lon: np.ndarray) -> float:
    """The mean of the middle of the ocean down to ``MIDDLE_BOTTOM``, each metre counting alike."""
    columns = (lon >= MIDDLE_WEST) & (lon <= MIDDLE_EAST)
    by_level = np.nanmean(anomaly[:, columns], axis=1)
    metres = np.arange(0.5, MIDDLE_BOTTOM)
    return round(float(np.interp(metres, pressure, by_level).mean()), 2)


def cells(anomaly: np.ndarray) -> np.ndarray:
    held = np.isfinite(anomaly)
    stepped = np.round(np.where(held, anomaly, 0) * PER_DEGREE) + ZERO
    return np.where(held, np.clip(stepped, 1, 255), 0).astype("u1")


def cut_month(month: sea_month.Month) -> tuple[dict, np.ndarray, dict]:
    """``(month for data.json, frame, grid)``."""
    levels, rows, columns = box(month.pressure, month.lat, month.lon)
    at = np.ix_(levels, rows, columns)
    now = mean_across(month.temperature[at])
    usual = mean_across(month.usual[at])
    anomaly = mean_across((month.temperature - month.usual)[at])
    pressure = month.pressure[levels]
    lon = (month.lon % 360)[columns]
    name = f"{month.year}-{month.month:02d}"
    if np.isfinite(anomaly[0]).mean() < LEAST_HELD:
        raise products.CheckFailed(f"{name}: too little of the surface of the cut holds a value")
    if not np.nanmax(np.abs(anomaly)) < 20:
        raise products.CheckFailed(f"{name}: degrees from usual out of any sense")
    lines = {
        key: [
            [float(x), round(float(d), 1)]
            for x, d in zip(lon[::EDGE_STEP], edge_depth(field, pressure)[::EDGE_STEP])
        ]
        for key, field in (("now", now), ("usual", usual))
    }
    found = sea_this_month.equator(month)
    points = {
        key: [point["lon"] % 360, point["depth"], point["value"]]
        for key, point in (("peak", found["warm"]), ("cool", found["cool"]))
    }
    middle = middle_mean(anomaly, pressure, lon)
    said = {"month": name, **lines, **points, "middle": middle}
    grid = {"lon": [float(x) for x in lon], "depth": [float(p) for p in pressure]}
    return said, cells(anomaly), grid


def published_month(out: Path) -> str | None:
    """The newest month of the bundle that stands."""
    try:
        rev = json.loads((out / ID / "current.json").read_bytes())["rev"]
        data = json.loads((out / ID / rev / "data.json").read_bytes())
    except FileNotFoundError:
        return None
    return data["months"][-1]["month"]


def build(root: Path, out: Path, today: date, download: sea_month.Download) -> built.Bundle:
    """The bundle of the twelve newest months, written under its revision. Nothing is named as
    current here."""
    usual = sea_month.read_usual(root, download)
    newest = sea_month.newest_month(today, root, download)
    before = published_month(out)
    if before and "{}-{:02d}".format(*newest) < before:
        raise products.CheckFailed(f"the newest month would go back from {before}")
    said, frames, inputs, grid = [], [], {}, {}
    for year, number in months_to(*newest):
        month = sea_month.read_month(root, year, number, usual, download)
        one, frame, grid = cut_month(month)
        said.append(one)
        frames.append(frame)
        inputs.update({item["file"]: item["sha256"] for item in month.inputs})

    record_of = {
        "product": ID,
        "method": {"version": METHOD_VERSION, "reading": sea_month.METHOD_VERSION},
        "inputs": [{"file": file, "sha256": sha} for file, sha in inputs.items()],
    }
    manifest = (json.dumps(record_of, indent=1) + "\n").encode("utf-8")
    rev = hashlib.sha256(manifest).hexdigest()[:16]
    data = {
        "id": ID,
        "baseline": [sea_month.BASE_FIRST, sea_month.BASE_LAST],
        "grid": grid,
        "months": said,
    }
    folder = out / ID / rev
    folder.mkdir(parents=True, exist_ok=True)
    body = gzip.compress(np.stack(frames).tobytes(), compresslevel=9, mtime=0)
    dayfile._publish(folder, f"frames-{newest[0]}.bin.gz", body)
    dayfile._publish(folder, "data.json", json.dumps(data, separators=(",", ":")).encode("utf-8"))
    dayfile._publish(folder, "manifest.json", manifest)
    return built.Bundle(ID, rev, folder, manifest, [])


def publish(root: Path, today: date, download: sea_month.Download) -> int:
    """One run: builds, records and names the revision, the pointer last. Returns 1 when a new
    revision stands and 0 when the inputs are those of the one that does, which is named again:
    a database made anew holds other ids than the pointer."""
    out = built.bundles_dir(root)
    current = products.current_rev(out, ID)
    bundle = build(root, out, today, download)
    months = json.loads((bundle.folder / "data.json").read_bytes())["months"]
    first, last = (
        [int(part) for part in one["month"].split("-")] for one in (months[0], months[-1])
    )
    end = date(*last, monthrange(*last)[1])
    products.stand(out, bundle, DATASET, date(*first, 1), end)
    return int(bundle.rev != current)


parse = products.parser("sea-under")


def run_cli(args, log: logging.Logger) -> int:
    def job(root: Path, http: httpx.Client) -> int:
        today = datetime.now(timezone.utc).date()
        return publish(root, today, sea_month.web_download(http))

    return products.run("sea-under", DATASET.dataset_id, log, job)
