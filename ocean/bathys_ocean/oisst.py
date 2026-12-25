"""Fetch one NOAA OISST v2.1 day from NCEI, keep the raw file, aggregate to 5 degree cells, and
store the cells with their evidence in the extension's tables."""

from __future__ import annotations

import hashlib
import os
import time
from dataclasses import dataclass
from datetime import date, datetime, timezone
from pathlib import Path

import httpx
import numpy as np

BASE_URL = (
    "https://www.ncei.noaa.gov/data/sea-surface-temperature-optimum-interpolation/v2.1/access/avhrr"
)
DATASET_ID = "noaa-oisst-v2.1-avhrr"
DATASET_DOI = "10.25921/RE9P-PT57"
CELL_DEG = 5
USER_AGENT = "bathys-prototype-02 (research prototype)"


class DayNotAvailable(RuntimeError):
    """NCEI has neither a final nor a preliminary file for the date."""


@dataclass(frozen=True)
class RawFile:
    path: Path
    file_name: str
    source_url: str
    product_state: str
    retrieved_at: datetime
    size_bytes: int
    sha256: str
    dataset_version: str


def data_dir(corpus_root: Path | None = None) -> Path:
    env = os.environ.get("OCEAN_DATA_DIR")
    if env:
        return Path(env)
    return (corpus_root or Path(".data")) / "ocean"


def _names(day: date) -> list[tuple[str, str]]:
    stamp = day.strftime("%Y%m%d")
    return [
        (f"oisst-avhrr-v02r01.{stamp}.nc", "final"),
        (f"oisst-avhrr-v02r01.{stamp}_preliminary.nc", "preliminary"),
    ]


def _get(http: httpx.Client, url: str, attempts: int = 4) -> httpx.Response:
    """NCEI drops connections now and then; retry transport errors with a growing pause."""
    for attempt in range(1, attempts + 1):
        try:
            return http.get(url, follow_redirects=True)
        except httpx.TransportError:
            if attempt == attempts:
                raise
            time.sleep(2 * attempt)
    raise AssertionError("unreachable")


def download(day: date, root: Path, client: httpx.Client | None = None) -> RawFile:
    """Final file if NCEI has it, else the preliminary one. The raw file is kept unchanged under
    ``root/raw/oisst/YYYYMM/``; a same-named file with different bytes is kept beside it."""
    own = client is None
    http = client or httpx.Client(headers={"User-Agent": USER_AGENT}, timeout=120)
    try:
        for name, state in _names(day):
            url = f"{BASE_URL}/{day.strftime('%Y%m')}/{name}"
            resp = _get(http, url)
            if resp.status_code == 404:
                continue
            resp.raise_for_status()
            body = resp.content
            retrieved = datetime.now(timezone.utc)
            digest = hashlib.sha256(body).hexdigest()
            folder = root / "raw" / "oisst" / day.strftime("%Y%m")
            folder.mkdir(parents=True, exist_ok=True)
            target = folder / name
            if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() != digest:
                target = folder / f"{name[:-3]}.{digest[:12]}.nc"
            if not target.exists():
                target.write_bytes(body)
            return RawFile(
                path=target,
                file_name=name,
                source_url=url,
                product_state=state,
                retrieved_at=retrieved,
                size_bytes=len(body),
                sha256=digest,
                dataset_version="v02r01",
            )
    finally:
        if own:
            http.close()
    raise DayNotAvailable(f"no OISST file for {day} at {BASE_URL}")


def cell_id(lat0: int, lon0: int) -> str:
    return f"{lat0:+03d}{lon0:+04d}"


def aggregate_cells(nc_path: Path) -> list[dict]:
    """Mean ``sst`` and ``anom`` per 5 degree cell (south-west corner id). A cell with no valid
    ocean point (land) is left out. Returns plain dicts."""
    import xarray as xr

    with xr.open_dataset(nc_path) as ds:
        sst = np.asarray(ds["sst"].isel(time=0, zlev=0).values, dtype="float64")
        anom = np.asarray(ds["anom"].isel(time=0, zlev=0).values, dtype="float64")
        lat = np.asarray(ds["lat"].values)
        lon = np.asarray(ds["lon"].values)
    step = round(CELL_DEG / 0.25)
    if sst.shape != (720, 1440) or not np.isclose(lat[0], -89.875) or not np.isclose(lon[0], 0.125):
        raise ValueError(f"unexpected OISST grid {sst.shape}, lat0={lat[0]}, lon0={lon[0]}")
    rows, cols = sst.shape[0] // step, sst.shape[1] // step

    def blocks(a: np.ndarray) -> np.ndarray:
        return a.reshape(rows, step, cols, step).transpose(0, 2, 1, 3).reshape(rows, cols, -1)

    s, a = blocks(sst), blocks(anom)
    n_sst = np.isfinite(s).sum(axis=2)
    n_anom = np.isfinite(a).sum(axis=2)
    with np.errstate(invalid="ignore"):
        sum_s = np.nansum(s, axis=2)
        sum_a = np.nansum(a, axis=2)
    out: list[dict] = []
    for r in range(rows):
        lat0 = -90 + r * CELL_DEG
        for c in range(cols):
            if n_sst[r, c] == 0:
                continue
            lon0 = c * CELL_DEG
            if lon0 >= 180:
                lon0 -= 360
            out.append(
                {
                    "cell_id": cell_id(lat0, lon0),
                    "lat0": lat0,
                    "lon0": lon0,
                    "sst_mean": float(sum_s[r, c] / n_sst[r, c]),
                    "anom_mean": float(sum_a[r, c] / n_anom[r, c]) if n_anom[r, c] else None,
                    "n_valid": int(n_sst[r, c]),
                    "coverage": float(n_sst[r, c] / (step * step)),
                }
            )
    return out


def store(day: date, raw: RawFile, cells: list[dict]) -> dict:
    """One transaction: the evidence row, then every cell (a final file replaces the preliminary
    one's values for the day; the preliminary evidence row stays)."""
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy.dialects.postgresql import insert

    from .tables import ocean_evidence, ocean_observation

    with rw_engine().begin() as conn:
        conn.execute(
            insert(ocean_evidence)
            .values(
                dataset_id=DATASET_ID,
                dataset_version=raw.dataset_version,
                dataset_doi=DATASET_DOI,
                variables="sst,anom",
                obs_date=day,
                file_name=raw.file_name,
                source_url=raw.source_url,
                product_state=raw.product_state,
                retrieved_at=raw.retrieved_at,
                size_bytes=raw.size_bytes,
                sha256=raw.sha256,
            )
            .on_conflict_do_nothing(constraint="ocean_evidence_file_sha")
        )
        evidence_id = conn.execute(
            ocean_evidence.select()
            .with_only_columns(ocean_evidence.c.id)
            .where(ocean_evidence.c.file_name == raw.file_name)
            .where(ocean_evidence.c.sha256 == raw.sha256)
        ).scalar_one()
        rows = [{"obs_date": day, "evidence_id": evidence_id, **c} for c in cells]
        ins = insert(ocean_observation)
        conn.execute(
            ins.on_conflict_do_update(
                index_elements=["obs_date", "cell_id"],
                set_={
                    k: ins.excluded[k]
                    for k in (
                        "lat0",
                        "lon0",
                        "sst_mean",
                        "anom_mean",
                        "n_valid",
                        "coverage",
                        "evidence_id",
                    )
                },
            ),
            rows,
        )
    return {
        "date": day.isoformat(),
        "evidence_id": evidence_id,
        "cells": len(cells),
        "file_name": raw.file_name,
        "product_state": raw.product_state,
        "sha256": raw.sha256,
    }


def fetch_and_store(day: date, root: Path, client: httpx.Client | None = None) -> dict:
    raw = download(day, root, client)
    return store(day, raw, aggregate_cells(raw.path))
