"""The cut along the Equator (RFC-023), drawn as "Under the surface" on Pulse, and the command
``sea-under``.

``sea_month`` reads the mapped floats and the usual of each month; this product takes its own cut
from them: the twelve newest months, the mean of 2 S to 2 N, from 130 E to 79 W and down to
400 m. It publishes one bundle, ``interactive/sea-under/{rev}/``, served by the two routes of
RFC-022: each month's degrees from usual, one byte a cell, and in ``data.json`` the depth of the
20 C water this month and in its usual, and the warmest point.
"""

from __future__ import annotations

import argparse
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
from sqlalchemy import select

from . import dayfile, interactive_build as built, oisst, runs, sea_month
from .tables import ocean_dataset, ocean_evidence

ID = "sea-under"
JOB = "sea-under"
METHOD_VERSION = "sea-under-v1"
MONTHS = 12

PROVIDER = "Scripps Institution of Oceanography"
DATASET_ID = "argo-rg-2019"
VERSION = "2019"
DOI = "10.17882/42182"
TITLE = "Roemmich-Gilson Argo Climatology, 2019 version, and its monthly extensions"
SHORT_NAME = "Roemmich-Gilson Argo Climatology"
LANDING_URL = "https://sio-argo.ucsd.edu/RG_Climatology.html"
#: What the provider's pages say of terms; the product's page names no licence (RFC-014).
LICENCE = "No named licence for the maps; the provider asks for acknowledgement"
LICENCE_URL = "https://sio-argo.ucsd.edu/RG_Climatology.html"
CREDIT = (
    "Roemmich, D. and J. Gilson, 2009: The 2004-2008 mean and annual cycle of temperature, "
    "salinity, and steric height in the global ocean from the Argo Program. Progress in "
    "Oceanography, 82, 81-100. These data were collected and made freely available by the "
    "International Argo Program and the national programs that contribute to it "
    "(https://argo.ucsd.edu, https://www.ocean-ops.org). The Argo Program is part of the "
    f"Global Ocean Observing System. Argo (2000), SEANOE, https://doi.org/{DOI}"
)

#: The box of the cut: degrees of latitude either side of the Equator, degrees east, dbar.
HALF_WIDTH = 2.0
WEST, EAST = 130.0, 281.0
#: The levels kept reach just past the picture's 400 m, so that its foot can be drawn.
DEEPEST_HELD = 420.0
DEEPEST_DRAWN = 400.0
#: The water whose lower edge is drawn, degrees C.
EDGE = 20.0
#: The smoothing of that edge, and the step of its points, in columns.
EDGE_SMOOTHING = 1.6
EDGE_STEP = 2
#: A byte of a frame: this many to the degree around ``ZERO``; 0 is a cell with no value.
PER_DEGREE, ZERO = 8, 128
#: A month with less of the surface of the box than this held is not one to publish.
LEAST_HELD = 0.9


class CheckFailed(ValueError):
    """An input or a result that must not be published."""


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


def warmest(anomaly: np.ndarray, pressure: np.ndarray, lon: np.ndarray) -> list[float]:
    """``[longitude, depth, degrees above usual]`` of the warmest cell that is drawn."""
    drawn = np.where(pressure[:, None] <= DEEPEST_DRAWN, anomaly, np.nan)
    level, column = np.unravel_index(np.nanargmax(drawn), drawn.shape)
    value = round(float(drawn[level, column]), 1)
    return [float(lon[column]), float(pressure[level]), value]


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
        raise CheckFailed(f"{name}: too little of the surface of the cut holds a value")
    if not np.nanmax(np.abs(anomaly)) < 20:
        raise CheckFailed(f"{name}: degrees from usual out of any sense")
    lines = {
        key: [
            [float(x), round(float(d), 1)]
            for x, d in zip(lon[::EDGE_STEP], edge_depth(field, pressure)[::EDGE_STEP])
        ]
        for key, field in (("now", now), ("usual", usual))
    }
    said = {"month": name, **lines, "peak": warmest(anomaly, pressure, lon)}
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
        raise CheckFailed(f"the newest month would go back from {before}")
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


def record(conn, bundle: built.Bundle, retrieved_at: datetime) -> int:
    """The dataset's row and the bundle's evidence record, its manifest. What the row says of
    showing is changed only by ``dataset-show``."""
    from sqlalchemy.dialects.postgresql import insert

    described = {
        "title": TITLE,
        "short_name": SHORT_NAME,
        "doi": DOI,
        "landing_url": LANDING_URL,
        "licence": LICENCE,
        "licence_url": LICENCE_URL,
        "credit_text": CREDIT,
        "cadence": "monthly",
    }
    conn.execute(
        insert(ocean_dataset)
        .values(provider=PROVIDER, dataset_id=DATASET_ID, **described)
        .on_conflict_do_update(index_elements=["provider", "dataset_id"], set_=described)
    )
    months = json.loads((bundle.folder / "data.json").read_bytes())["months"]
    year, number = (int(part) for part in months[-1]["month"].split("-"))
    first_year, first_number = (int(part) for part in months[0]["month"].split("-"))
    digest = hashlib.sha256(bundle.manifest).hexdigest()
    name = f"{bundle.id}.{bundle.rev[:12]}.json"
    conn.execute(
        insert(ocean_evidence)
        .values(
            kind="observation",
            dataset_id=DATASET_ID,
            dataset_version=VERSION,
            dataset_doi=DOI,
            variables="temperature",
            file_name=name,
            source_url=sea_month.BASE,
            # The provider may still map a month again.
            product_state="preliminary",
            retrieved_at=retrieved_at,
            size_bytes=len(bundle.manifest),
            sha256=digest,
            period_start=date(first_year, first_number, 1),
            period_end=date(year, number, monthrange(year, number)[1]),
            method_version=METHOD_VERSION,
            climatology=f"{sea_month.BASE_FIRST}-{sea_month.BASE_LAST}",
        )
        .on_conflict_do_nothing(constraint="ocean_evidence_file_sha")
    )
    return conn.execute(
        select(ocean_evidence.c.id).where(
            ocean_evidence.c.file_name == name, ocean_evidence.c.sha256 == digest
        )
    ).scalar_one()


def publish(root: Path, today: date, download: sea_month.Download) -> int:
    """One run: builds, records and names the revision, the pointer last. Returns 1 when a new
    revision stands and 0 when the inputs are those of the one that does."""
    from podcast_scraper.db.engines import rw_engine

    out = built.bundles_dir(root)
    try:
        current = json.loads((out / ID / "current.json").read_bytes())["rev"]
    except FileNotFoundError:
        current = None
    bundle = build(root, out, today, download)
    with rw_engine().begin() as conn:
        evidence_id = record(conn, bundle, datetime.now(timezone.utc))
    # Named again where nothing is new: a database made anew holds other ids than the pointer.
    built.point(out, bundle, evidence_id)
    built.prune(out / ID, bundle.rev)
    return int(bundle.rev != current)


def parse(argv) -> argparse.Namespace:
    ns = argparse.ArgumentParser(prog="podcast_scraper sea-under").parse_args(list(argv))
    ns.command = "sea-under"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    root = oisst.data_dir()
    changed: list[int] = []

    def work(day: date) -> int:
        with httpx.Client(headers={"User-Agent": sea_month.USER_AGENT}, timeout=120) as http:
            changed.append(publish(root, day, sea_month.web_download(http)))
        return changed[-1]

    job = runs.Job(name=JOB, dataset_id=DATASET_ID, work=work, max_attempts=2)
    try:
        ran = runs.run(job, [datetime.now(timezone.utc).date()])
    except (LookupError, ValueError, OSError, httpx.HTTPError) as exc:
        log.error("sea-under: %s", exc)
        return 1
    if ran is None:
        log.info("sea-under: another process is running it")
    else:
        log.info("sea-under: %s", "published" if changed[-1] else "nothing new")
    return 0
