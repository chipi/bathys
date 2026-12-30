"""The day file (D95): one file of values for one day, coloured and read in the browser, and the
command ``day-file``.

``maps/day/{day}/{rev}.bin.gz`` under the data directory is a gzip stream of a 32 byte
little-endian header (``HEADER``) and four planes of 1,440 x 720 cells, rows from the south and
columns eastward from 0 degrees, as in the source:

- ``sst``, ``anom``, ``err``: int16 hundredths of a degree, the source's own step, so nothing is
  lost. ``MISSING`` is no data. Each is stored as the residual against the cells to the west, south
  and south-west (mod 2^16), zigzag coded, all low bytes then all high bytes.
- ``mask``: one byte: ``LAND`` for a cell with no sea value, else the ice cover in percent.

The revision is a hash of the file's own bytes, so a name never changes its content.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import logging
import os
import struct
import tempfile
from dataclasses import dataclass, replace
from datetime import date
from pathlib import Path
from typing import Sequence

import numpy as np

from . import oisst, runs

JOB = "dayfile.write"
MAGIC = b"BSST"
VERSION = 1
# magic, version, header size, columns, rows, day as YYYYMMDD, units per degree, missing,
# latitude and longitude of the first cell's centre, cell size.
HEADER = struct.Struct("<4sHHHHIHhfff")
LAYERS = ("sst", "anom", "err", "ice")
ROWS, COLS = 720, 1440
SCALE = 100
MISSING = -32768
LAND = 255
#: The range NOAA's daily files declare valid (``valid_min``, ``valid_max``), in hundredths. A day
#: file holds every value of its source; a value outside its range is read as missing, as the
#: readers of the raw files read it (RFC-023). On 9 February 2026, 21 cells off eastern North
#: America hold an anomaly of -12 to -16 degrees.
VALID = {"sst": (-300, 4500), "anom": (-1200, 1200), "err": (0, 1000)}

# BA-03 §1.3, read and cleared there; only the operator command sets ``show`` (RFC-014).
PROVIDER = "NOAA NCEI"
TITLE = "NOAA 1/4 Degree Daily Optimum Interpolation Sea Surface Temperature (OISST) v2.1"
#: The name a page prints under a value; NCEI titles the set "NOAA ... (OISST)", "OISST v2.1".
SHORT_NAME = "NOAA OISST v2.1"
LICENCE = "NOAA CDR Program Use Agreement"
#: NCEI's own citation of version 2.1, the one loaded, and the paper it asks to be cited with it.
CREDIT = (
    "Sea surface temperature: NOAA OISST v2.1, a NOAA Climate Data Record. "
    "Huang, B., Liu, C., Banzon, V. F., Freeman, E., Graham, G., Hankins, W., Smith, T. M. and "
    "Zhang, H.-M. (2020): NOAA 0.25-degree Daily Optimum Interpolation Sea Surface Temperature "
    "(OISST), Version 2.1. NOAA National Centers for Environmental Information. "
    "doi:10.25921/RE9P-PT57. Method: Huang, B. and others (2021), Journal of Climate 34, "
    "2923-2939, doi:10.1175/JCLI-D-20-0166.1."
)


@dataclass(frozen=True)
class Day:
    day: date
    sst: np.ndarray
    anom: np.ndarray
    err: np.ndarray
    mask: np.ndarray


@dataclass(frozen=True)
class Written:
    rev: str
    path: Path
    bytes: int
    unchanged: bool


def maps_dir(root: Path | None = None) -> Path:
    return (root or oisst.data_dir()) / "maps"


def day_dir(root: Path, day: date) -> Path:
    return root / "day" / day.isoformat()


def _read(nc_path: Path) -> dict[str, np.ndarray]:
    import xarray as xr

    with xr.open_dataset(nc_path) as ds:
        lat, lon = np.asarray(ds["lat"].values), np.asarray(ds["lon"].values)
        if (lat.size, lon.size) != (ROWS, COLS) or not (
            np.isclose(lat[0], -89.875) and np.isclose(lon[0], 0.125)
        ):
            raise ValueError(f"unexpected OISST grid {lat.size}x{lon.size}")
        return {
            name: np.asarray(ds[name].isel(time=0, zlev=0).values, dtype="float64")
            for name in LAYERS
        }


def _hundredths(values: np.ndarray, land: np.ndarray) -> np.ndarray:
    held = np.isfinite(values)
    scaled = np.rint(np.where(held, values, 0) * SCALE)
    if np.abs(scaled).max() > 32767:
        raise ValueError("a value does not fit in int16 hundredths")
    out = np.where(held, scaled, MISSING).astype("<i2")
    # Land repeats the sea value west of it: the mask already says it is land, and a run of one
    # value compresses to almost nothing.
    last = np.where(land, 0, np.arange(COLS))
    np.maximum.accumulate(last, axis=1, out=last)
    return np.where(land, np.take_along_axis(out, last, axis=1), out)


def _pack(plane: np.ndarray) -> bytes:
    padded = np.zeros((ROWS + 1, COLS + 1), dtype=np.int16)
    padded[1:, 1:] = plane
    residual = np.diff(np.diff(padded, axis=0), axis=1)
    zigzag = ((residual << 1) ^ (residual >> 15)).astype("<u2")
    return zigzag.view("u1").reshape(-1, 2).T.tobytes()


def _unpack(body: bytes) -> np.ndarray:
    halves = np.frombuffer(body, "u1").reshape(2, ROWS, COLS).astype("<u2")
    zigzag = halves[0] | (halves[1] << 8)
    residual = ((zigzag >> 1) ^ (0 - (zigzag & 1))).astype(np.int16)
    return residual.cumsum(axis=0, dtype=np.int16).cumsum(axis=1, dtype=np.int16)


def encode(nc_path: Path, day: date) -> bytes:
    values = _read(nc_path)
    land = ~np.isfinite(values["sst"])
    ice = np.nan_to_num(values["ice"] * 100)
    mask = np.where(land, LAND, np.rint(ice)).astype("u1")
    header = HEADER.pack(
        MAGIC,
        VERSION,
        HEADER.size,
        COLS,
        ROWS,
        int(day.strftime("%Y%m%d")),
        SCALE,
        MISSING,
        -89.875,
        0.125,
        0.25,
    )
    planes = [_pack(_hundredths(values[name], land)) for name in ("sst", "anom", "err")]
    # mtime 0: unchanged input gives the same bytes.
    return gzip.compress(b"".join([header, *planes, mask.tobytes()]), compresslevel=9, mtime=0)


def decode(content: bytes) -> Day:
    body = gzip.decompress(content)
    magic, version, size, cols, rows, stamp, *_ = HEADER.unpack_from(body)
    if (magic, version, cols, rows) != (MAGIC, VERSION, COLS, ROWS):
        raise ValueError("not a day file of this version")
    cells = ROWS * COLS
    mask = np.frombuffer(body, "u1", cells, size + 6 * cells).reshape(ROWS, COLS)
    planes = [
        np.where(mask == LAND, MISSING, _unpack(body[size + 2 * cells * i :][: 2 * cells]))
        for i in range(3)
    ]
    return Day(date(stamp // 10000, stamp // 100 % 100, stamp % 100), *planes, mask)


def read_valid(content: bytes) -> Day:
    """A day file as every number is worked out from it: ``decode``, with each value outside the
    provider's declared range (``VALID``) read as missing."""
    held = decode(content)
    planes = {}
    for name, (low, high) in VALID.items():
        plane = getattr(held, name)
        planes[name] = np.where((plane < low) | (plane > high), MISSING, plane)
    return replace(held, **planes)


def _publish(folder: Path, name: str, content: bytes) -> None:
    handle, temp = tempfile.mkstemp(prefix=".tmp-", dir=folder)
    try:
        with os.fdopen(handle, "wb") as out:
            out.write(content)
        # mkstemp is private to the writer; the public server reads as another user.
        os.chmod(temp, 0o644)
        os.replace(temp, folder / name)
    finally:
        Path(temp).unlink(missing_ok=True)


def write_file(nc_path: Path, root: Path, day: date) -> Written:
    content = encode(nc_path, day)
    rev = hashlib.sha256(content).hexdigest()[:16]
    folder = day_dir(root, day)
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f"{rev}.bin.gz"
    unchanged = path.exists()
    if not unchanged:
        _publish(folder, path.name, content)
    elif path.read_bytes() != content:
        raise RuntimeError(f"revision {rev} of {day} is on disk with other bytes")
    return Written(rev, path, len(content), unchanged)


def current(root: Path, day: date) -> dict | None:
    """``{"rev", "evidence_id"}`` of the day's newest file, or ``None`` when none was written."""
    try:
        return json.loads((day_dir(root, day) / "current.json").read_bytes())
    except FileNotFoundError:
        return None


def _source(day: date, root: Path) -> tuple[int, Path]:
    """The evidence and raw file the day's rows come from: final before preliminary, then the
    newest."""
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import select

    from .tables import ocean_evidence as ev

    stmt = (
        select(ev.c.id, ev.c.file_name, ev.c.sha256)
        .where(ev.c.dataset_id == oisst.DATASET_ID, ev.c.obs_date == day)
        .order_by((ev.c.product_state == "final").desc(), ev.c.retrieved_at.desc())
        .limit(1)
    )
    with rw_engine().connect() as conn:
        row = conn.execute(stmt).first()
    if row is None:
        raise LookupError(f"no day {day} is stored; run oisst-fetch first")
    folder = root / "raw" / "oisst" / day.strftime("%Y%m")
    for name in (row.file_name, f"{row.file_name[:-3]}.{row.sha256[:12]}.nc"):
        path = folder / name
        if path.exists() and hashlib.sha256(path.read_bytes()).hexdigest() == row.sha256:
            return row.id, path
    raise LookupError(f"no raw file of {day} matches its evidence")


def write_day(day: date, root: Path) -> Written:
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy.dialects.postgresql import insert

    from .tables import ocean_dataset

    evidence_id, source = _source(day, root)
    done = write_file(source, maps_dir(root), day)
    pointer = {"rev": done.rev, "evidence_id": evidence_id}
    _publish(day_dir(maps_dir(root), day), "current.json", json.dumps(pointer).encode())
    with rw_engine().begin() as conn:
        conn.execute(
            insert(ocean_dataset)
            .values(
                provider=PROVIDER,
                dataset_id=oisst.DATASET_ID,
                title=TITLE,
                short_name=SHORT_NAME,
                doi=oisst.DATASET_DOI,
                licence=LICENCE,
                credit_text=CREDIT,
                cadence="daily",
            )
            .on_conflict_do_update(
                index_elements=["provider", "dataset_id"],
                set_={"short_name": SHORT_NAME, "credit_text": CREDIT},
            )
        )
    return done


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper day-file")
    p.add_argument("--day", required=True, type=date.fromisoformat, help="YYYY-MM-DD")
    ns = p.parse_args(list(argv))
    ns.command = "day-file"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    written: list[Written] = []

    def work(day: date) -> int:
        written.append(write_day(day, oisst.data_dir()))
        return 1

    # One attempt: the input is on disk, so a second one fails the same way.
    job = runs.Job(name=JOB, dataset_id=oisst.DATASET_ID, work=work, max_attempts=1)
    try:
        ran = runs.run(job, [args.day])
    except LookupError as exc:
        log.error("%s", exc)
        return 1
    if ran is None:
        log.error("%s is held by another process", JOB)
        return 1
    done = written[0]
    print(
        json.dumps(
            {
                "day": args.day.isoformat(),
                "rev": done.rev,
                "bytes": done.bytes,
                "unchanged": done.unchanged,
            }
        )
    )
    return 0
