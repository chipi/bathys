"""Fetch one NOAA OISST v2.1 day from NOAA's public cloud copy, keep the raw file, aggregate to 5
degree cells, and store the cells with their evidence in the extension's tables."""

from __future__ import annotations

import functools
import hashlib
import json
import os
import tempfile
import time
from dataclasses import dataclass
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Callable

import httpx
import numpy as np

#: NOAA's own copy for open use. NCEI's file server holds the same files in a folder its site asks
#: automated readers to stay out of, so nothing falls back to it, also when the copy is behind.
BASE_URL = (
    "https://noaa-cdr-sea-surface-temp-optimum-interpolation-pds.s3.amazonaws.com/data/v2.1/avhrr"
)
DATASET_ID = "noaa-oisst-v2.1-avhrr"
DATASET_DOI = "10.25921/RE9P-PT57"
CELL_DEG = 5
VERSION = "v02r01"
#: What an evidence record says was read from its file.
VARIABLES = "sst,anom,err"
USER_AGENT = "ocean-data-client/1.0"
#: Lines of the files the baseline's fetch keeps, and of those ``days-load`` keeps: two files,
#: because the first may be being appended to while a load runs.
BASELINE_MANIFEST = "baseline-manifest.jsonl"
DAYS_MANIFEST = "days-manifest.jsonl"


class DayNotAvailable(RuntimeError):
    """NOAA's copy has neither a final nor a preliminary file for the date."""


class Unfit(ValueError):
    """Bytes that are not the daily file of the day they are taken for."""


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
        (f"oisst-avhrr-{VERSION}.{stamp}.nc", "final"),
        (f"oisst-avhrr-{VERSION}.{stamp}_preliminary.nc", "preliminary"),
    ]


def _get(http: httpx.Client, url: str, attempts: int = 4) -> httpx.Response:
    """A connection drops now and then; retry transport errors with a growing pause."""
    for attempt in range(1, attempts + 1):
        try:
            return http.get(url, follow_redirects=True)
        except httpx.TransportError:
            if attempt == attempts:
                raise
            time.sleep(2 * attempt)
    raise AssertionError("unreachable")


def file_name(day: date, state: str) -> str:
    return next(name for name, held in _names(day) if held == state)


def places(folder: Path, name: str, sha256: str) -> tuple[Path, Path]:
    """Where a file of these bytes is kept: under its own name, or beside other bytes under it."""
    return folder / name, folder / f"{name[:-3]}.{sha256[:12]}.nc"


@functools.lru_cache(maxsize=2)
def _lines(path: Path, _mtime_ns: int, _size: int) -> dict[tuple[str, str], list[dict]]:
    """A manifest's lines by day and product state; a line cut short is not one."""
    found: dict[tuple[str, str], list[dict]] = {}
    with path.open(encoding="utf-8", errors="replace") as lines:
        for text in lines:
            try:
                line = json.loads(text)
                found.setdefault((line["day"], line["state"]), []).append(line)
            except (ValueError, TypeError, KeyError):
                continue
    return found


def manifest_lines(root: Path, day: date, state: str) -> list[dict]:
    """What both manifests record of the day's file of one product state: the newest retrieval
    first, of equal times the last appended."""
    found: list[dict] = []
    for manifest in (BASELINE_MANIFEST, DAYS_MANIFEST):
        path = root / "raw" / "oisst" / manifest
        if path.exists():
            stat = path.stat()
            found += _lines(path, stat.st_mtime_ns, stat.st_size).get((day.isoformat(), state), [])
    name = file_name(day, state)
    usable = [
        line
        for line in found
        if line.get("file") == name and {"url", "sha256", "bytes", "retrieved_at"} <= set(line)
    ]
    return sorted(reversed(usable), key=lambda line: str(line["retrieved_at"]), reverse=True)


def _keep(
    folder: Path,
    name: str,
    body: bytes,
    digest: str,
    check: Callable[[Path], None] | None = None,
) -> Path:
    """Write to a temporary name and link it into place: a file appears whole or not at all, and a
    link, unlike a rename, never takes the place of a file another writer made."""
    handle, temp = tempfile.mkstemp(prefix=".tmp-", dir=folder)
    try:
        with os.fdopen(handle, "wb") as out:
            out.write(body)
        os.chmod(temp, 0o644)
        if check is not None:
            check(Path(temp))
        for target in places(folder, name, digest):
            try:
                os.link(temp, target)
                return target
            except FileExistsError:
                if hashlib.sha256(target.read_bytes()).hexdigest() == digest:
                    return target
        raise RuntimeError(f"other bytes are kept under both names of {name}")
    finally:
        os.unlink(temp)


def fetch(
    day: date,
    state: str,
    root: Path,
    http: httpx.Client,
    check: Callable[[Path], None] | None = None,
) -> RawFile | None:
    """The day's file of one product state, kept unchanged under ``root/raw/oisst/YYYYMM/``; a
    same-named file with different bytes is kept beside it. ``None`` when there is none.

    ``check`` sees the bytes before they are under a raw file's name and raises ``Unfit`` to
    refuse them; refused bytes are not kept, so nothing can take them for a raw file."""
    name = file_name(day, state)
    url = f"{BASE_URL}/{day.strftime('%Y%m')}/{name}"
    resp = _get(http, url)
    if resp.status_code == 404:
        return None
    resp.raise_for_status()
    body = resp.content
    retrieved = datetime.now(timezone.utc)
    digest = hashlib.sha256(body).hexdigest()
    folder = root / "raw" / "oisst" / day.strftime("%Y%m")
    folder.mkdir(parents=True, exist_ok=True)
    try:
        path = _keep(folder, name, body, digest, check)
    except Unfit as why:
        raise Unfit(
            f"the provider's {name} for {day} is not usable: {why} "
            f"({len(body)} bytes, sha256 {digest[:12]}); nothing was kept"
        ) from why
    return RawFile(
        path=path,
        file_name=name,
        source_url=url,
        product_state=state,
        retrieved_at=retrieved,
        size_bytes=len(body),
        sha256=digest,
        dataset_version=VERSION,
    )


def download(
    day: date,
    root: Path,
    client: httpx.Client | None = None,
    check: Callable[[Path], None] | None = None,
) -> RawFile:
    """The final file where there is one, else the preliminary one."""
    own = client is None
    http = client or httpx.Client(headers={"User-Agent": USER_AGENT}, timeout=120)
    try:
        for _name, state in _names(day):
            raw = fetch(day, state, root, http, check)
            if raw is not None:
                return raw
    finally:
        if own:
            http.close()
    raise DayNotAvailable(f"no OISST file for {day} at {BASE_URL}")


def cell_id(lat0: int, lon0: int) -> str:
    return f"{lat0:+03d}{lon0:+04d}"


def aggregate_cells(nc_path: Path, day: date | None = None) -> list[dict]:
    """Mean ``sst``, ``anom`` and ``err`` per 5 degree cell (south-west corner id). A cell with no
    valid ocean point (land) is left out. Returns plain dicts. With ``day``, a file whose own date
    is another is ``Unfit``."""
    import xarray as xr

    with xr.open_dataset(nc_path) as ds:
        if day is not None:
            stamps = np.asarray(ds["time"].values).astype("datetime64[D]")
            if stamps.tolist() != [day]:
                raise Unfit("file of another day")
        sst = np.asarray(ds["sst"].isel(time=0, zlev=0).values, dtype="float64")
        anom = np.asarray(ds["anom"].isel(time=0, zlev=0).values, dtype="float64")
        err = (
            np.asarray(ds["err"].isel(time=0, zlev=0).values, dtype="float64")
            if "err" in ds
            else np.full(sst.shape, np.nan)
        )
        lat = np.asarray(ds["lat"].values)
        lon = np.asarray(ds["lon"].values)
    step = round(CELL_DEG / 0.25)
    if sst.shape != (720, 1440) or not np.isclose(lat[0], -89.875) or not np.isclose(lon[0], 0.125):
        raise ValueError(f"unexpected OISST grid {sst.shape}, lat0={lat[0]}, lon0={lon[0]}")
    rows, cols = sst.shape[0] // step, sst.shape[1] // step

    def blocks(a: np.ndarray) -> np.ndarray:
        return a.reshape(rows, step, cols, step).transpose(0, 2, 1, 3).reshape(rows, cols, -1)

    s, a = blocks(sst), blocks(anom)
    e = np.where(np.isfinite(s), blocks(err), np.nan)
    n_sst = np.isfinite(s).sum(axis=2)
    n_anom = np.isfinite(a).sum(axis=2)
    n_err = np.isfinite(e).sum(axis=2)
    with np.errstate(invalid="ignore"):
        sum_s = np.nansum(s, axis=2)
        sum_a = np.nansum(a, axis=2)
        sum_e = np.nansum(e, axis=2)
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
                    "err_mean": float(sum_e[r, c] / n_err[r, c]) if n_err[r, c] else None,
                    "n_valid": int(n_sst[r, c]),
                    "coverage": float(n_sst[r, c] / (step * step)),
                }
            )
    return out


def day_cells(nc_path: Path, day: date) -> list[dict]:
    """``aggregate_cells`` of a file that is the day's own daily file, with sea on it; ``Unfit``
    for any other bytes."""
    try:
        cells = aggregate_cells(nc_path, day)
    except Unfit:
        raise
    except (OSError, RuntimeError, ValueError, KeyError, IndexError) as exc:
        # Not the library's message: it carries the local path.
        raise Unfit(f"it cannot be read ({type(exc).__name__})") from exc
    if not cells:
        raise Unfit("no cell of sea")
    return cells


def store(day: date, raw: RawFile, cells: list[dict]) -> dict:
    """One transaction: the evidence row, then the day's rows in place of any held, so that every
    row of a day names one file. A day held from a final file, or from a newer one of the same
    state, is left as it is and reported with 0 cells. Older evidence rows stay."""
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import select
    from sqlalchemy.dialects.postgresql import insert

    from .tables import ocean_evidence as evidence, ocean_observation as observation

    if not cells:
        raise ValueError(f"{raw.file_name} has no cell of sea")
    with rw_engine().begin() as conn:
        held = conn.execute(
            select(evidence.c.id, evidence.c.product_state, evidence.c.retrieved_at)
            .join(observation, observation.c.evidence_id == evidence.c.id)
            .where(observation.c.obs_date == day)
            .limit(1)
        ).first()
        known = conn.execute(
            select(evidence.c.id, evidence.c.retrieved_at)
            .where(evidence.c.file_name == raw.file_name)
            .where(evidence.c.sha256 == raw.sha256)
        ).first()
        retrieved = known.retrieved_at if known else raw.retrieved_at
        final = raw.product_state == "final"
        kept = (
            held is not None
            and (known is None or held.id != known.id)
            and (held.product_state == "final", held.retrieved_at) > (final, retrieved)
        )
        if kept:
            evidence_id, written = held.id, 0
        else:
            evidence_id = conn.execute(
                insert(evidence)
                .values(
                    dataset_id=DATASET_ID,
                    dataset_version=raw.dataset_version,
                    dataset_doi=DATASET_DOI,
                    variables=VARIABLES,
                    obs_date=day,
                    file_name=raw.file_name,
                    source_url=raw.source_url,
                    product_state=raw.product_state,
                    retrieved_at=raw.retrieved_at,
                    size_bytes=raw.size_bytes,
                    sha256=raw.sha256,
                    supersedes_id=held.id if held is not None and final else None,
                )
                .on_conflict_do_update(
                    constraint="ocean_evidence_file_sha", set_={"variables": VARIABLES}
                )
                .returning(evidence.c.id)
            ).scalar_one()
            conn.execute(observation.delete().where(observation.c.obs_date == day))
            conn.execute(
                observation.insert(),
                [{"obs_date": day, "evidence_id": evidence_id, **c} for c in cells],
            )
            written = len(cells)
    return {
        "date": day.isoformat(),
        "evidence_id": evidence_id,
        "cells": written,
        "file_name": raw.file_name,
        "product_state": raw.product_state,
        "sha256": raw.sha256,
    }


def fetch_and_store(day: date, root: Path, client: httpx.Client | None = None) -> dict:
    cells: list[dict] = []

    def check(path: Path) -> None:
        cells[:] = day_cells(path, day)

    raw = download(day, root, client, check)
    return store(day, raw, cells)
