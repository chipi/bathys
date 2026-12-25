"""The daily map of one variable: picture tiles and value grids from a day's raw file (RFC-011), and
the command ``tiles-render``.

The files are ``maps/{variable}/{day}/{rev}/{z}/{x}/{y}.png``, ``value.i16`` and ``err.i16`` under
the data directory. A grid is little-endian int16 in hundredths, in the source's own order: rows
from the south, columns eastward from 0 degrees.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import logging
import shutil
import tempfile
import zlib
from dataclasses import dataclass
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Sequence

import numpy as np

from . import oisst, runs

JOB = "tiles.render"
VARIABLE = "sst"
UNIT = "°C"
TILE = 256
# Level 2 is 2048 x 1024 pixels, the first level finer than the 1440 x 720 grid; a level above adds
# no data.
MAX_ZOOM = 2
ROWS, COLS = 720, 1440
MISSING = -32768

# The water temperature ramp of prototype 01: a fraction of the range, then the colour.
PALETTE_VERSION = "sst-1"
RANGE = (0.0, 30.0)
STOPS = (
    (0.0, (52, 20, 110)),
    (0.133, (50, 70, 190)),
    (0.267, (40, 140, 215)),
    (0.4, (40, 190, 200)),
    (0.533, (90, 210, 130)),
    (0.667, (200, 225, 70)),
    (0.8, (250, 190, 50)),
    (0.9, (240, 110, 40)),
    (1.0, (190, 30, 40)),
)
# Index 0 is transparent; 1 to 255 run along the ramp.
STEPS = 254
COMPRESS_LEVEL = 9

# BA-03 §1.3, read and cleared there; only the operator command sets ``show`` (RFC-014).
PROVIDER = "NOAA NCEI"
TITLE = "NOAA 1/4 Degree Daily Optimum Interpolation Sea Surface Temperature (OISST) v2.1"
LICENCE = "NOAA CDR Program Use Agreement"
CREDIT = (
    "The OISST CDR used in this study was acquired from NOAA's National Climatic Data Center. "
    "Reynolds, Banzon and NOAA CDR Program (2008), doi:10.7289/V5SQ8XB5."
)


@dataclass(frozen=True)
class Rendered:
    rev: str
    path: Path
    files: int
    bytes: int
    unchanged: bool


def maps_dir(root: Path | None = None) -> Path:
    return (root or oisst.data_dir()) / "maps"


def scale() -> list[dict]:
    low, high = RANGE
    return [
        {"value": round(low + at * (high - low), 2), "colour": "#%02x%02x%02x" % rgb}
        for at, rgb in STOPS
    ]


def palette() -> bytes:
    at = [stop for stop, _ in STOPS]
    steps = np.linspace(0, 1, STEPS + 1)
    channels = [np.interp(steps, at, [rgb[i] for _, rgb in STOPS]) for i in range(3)]
    ramp = np.rint(np.stack(channels, axis=1)).astype(np.uint8)
    return bytes(3) + ramp.tobytes()


def revision(source_sha256: str, variable: str = VARIABLE) -> str:
    """The source file and everything that decides the bytes written from it. The libraries are part
    of it: another encoder writes other bytes, and a tile under one revision never changes."""
    import PIL

    params = {
        "source": source_sha256,
        "variable": variable,
        "palette": PALETTE_VERSION,
        "range": RANGE,
        "stops": STOPS,
        "tile": TILE,
        "max_zoom": MAX_ZOOM,
        "resampling": "nearest",
        "grid": "int16le-hundredths-v1",
        "png": [COMPRESS_LEVEL, PIL.__version__, zlib.ZLIB_RUNTIME_VERSION],
    }
    return hashlib.sha256(json.dumps(params, sort_keys=True).encode()).hexdigest()[:16]


def read_grids(nc_path: Path) -> tuple[np.ndarray, np.ndarray]:
    """``sst`` and its error as int16 hundredths, rows from the south."""
    import xarray as xr

    with xr.open_dataset(nc_path) as ds:
        lat, lon = np.asarray(ds["lat"].values), np.asarray(ds["lon"].values)
        if (lat.size, lon.size) != (ROWS, COLS) or not (
            np.isclose(lat[0], -89.875) and np.isclose(lon[0], 0.125)
        ):
            raise ValueError(f"unexpected OISST grid {lat.size}x{lon.size}")
        grids = []
        for name in ("sst", "err"):
            values = np.asarray(ds[name].isel(time=0, zlev=0).values, dtype="float64")
            out = np.full(values.shape, MISSING, dtype="<i2")
            held = np.isfinite(values)
            out[held] = np.rint(values[held] * 100).astype("<i2")
            grids.append(out)
    return grids[0], grids[1]


def colour_indexes(grid: np.ndarray) -> np.ndarray:
    low, high = RANGE
    fraction = np.clip((grid / 100.0 - low) / (high - low), 0, 1)
    return np.where(grid == MISSING, 0, 1 + np.rint(fraction * STEPS)).astype(np.uint8)


def level_image(indexes: np.ndarray, z: int) -> np.ndarray:
    """One level as a whole picture, north up, from 180 degrees west. Each pixel takes the cell its
    centre falls in; whole numbers keep the choice the same on every machine."""
    width, height = TILE * 2 ** (z + 1), TILE * 2**z
    cols = ((2 * np.arange(width) + 1) * COLS // (2 * width) - COLS // 2) % COLS
    rows = (2 * np.arange(height) + 1) * ROWS // (2 * height)
    return indexes[::-1][rows[:, None], cols]


def _write_tiles(indexes: np.ndarray, folder: Path) -> None:
    from PIL import Image

    colours = palette()
    for z in range(MAX_ZOOM + 1):
        picture = level_image(indexes, z)
        for x in range(2 ** (z + 1)):
            column = folder / str(z) / str(x)
            column.mkdir(parents=True, exist_ok=True)
            for y in range(2**z):
                tile = Image.fromarray(
                    picture[y * TILE : (y + 1) * TILE, x * TILE : (x + 1) * TILE]
                )
                tile.putpalette(colours)
                tile.save(column / f"{y}.png", "PNG", transparency=0, compress_level=COMPRESS_LEVEL)


def _listing(folder: Path) -> dict[str, bytes]:
    return {
        p.relative_to(folder).as_posix(): p.read_bytes() for p in folder.rglob("*") if p.is_file()
    }


def render_files(nc_path: Path, root: Path, day: date) -> Rendered:
    """Tiles and grids of one source file under ``root``. A revision that is already there is
    rendered again and compared, never overwritten."""
    rev = revision(hashlib.sha256(nc_path.read_bytes()).hexdigest())
    parent = root / VARIABLE / day.isoformat()
    parent.mkdir(parents=True, exist_ok=True)
    target = parent / rev
    work = Path(tempfile.mkdtemp(prefix=".tmp-", dir=parent))
    try:
        # mkdtemp is private to the writer; the public server reads as another user.
        work.chmod(0o755)
        sst, err = read_grids(nc_path)
        _write_tiles(colour_indexes(sst), work)
        (work / "value.i16").write_bytes(sst.tobytes())
        (work / "err.i16").write_bytes(err.tobytes())
        new = _listing(work)
        unchanged = target.exists()
        if not unchanged:
            work.rename(target)
        elif _listing(target) != new:
            raise RuntimeError(f"revision {rev} of {day} is on disk with other bytes")
    finally:
        shutil.rmtree(work, ignore_errors=True)
    return Rendered(rev, target, len(new), sum(map(len, new.values())), unchanged)


def _source(day: date, root: Path) -> tuple[int, str | None, Path]:
    """The evidence and raw file the day's rows come from: final before preliminary, then the
    newest."""
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import select

    from .tables import ocean_evidence as ev

    stmt = (
        select(ev.c.id, ev.c.product_state, ev.c.file_name, ev.c.sha256)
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
            return row.id, row.product_state, path
    raise LookupError(f"no raw file of {day} matches its evidence")


def render_day(day: date, root: Path) -> Rendered:
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy.dialects.postgresql import insert

    from .tables import ocean_dataset, ocean_map_day

    evidence_id, product_state, path = _source(day, root)
    done = render_files(path, maps_dir(root), day)
    row = {
        "variable": VARIABLE,
        "day": day,
        "rev": done.rev,
        "unit": UNIT,
        "climatology": None,
        "product_state": product_state,
        "palette_version": PALETTE_VERSION,
        "max_zoom": MAX_ZOOM,
        "rendered_at": datetime.now(timezone.utc),
        "evidence_id": evidence_id,
    }
    ins = insert(ocean_map_day).values(**row)
    with rw_engine().begin() as conn:
        conn.execute(
            insert(ocean_dataset)
            .values(
                provider=PROVIDER,
                dataset_id=oisst.DATASET_ID,
                title=TITLE,
                doi=oisst.DATASET_DOI,
                licence=LICENCE,
                credit_text=CREDIT,
                cadence="daily",
            )
            .on_conflict_do_nothing()
        )
        # An unchanged day keeps its row, rendering time included.
        conn.execute(
            ins.on_conflict_do_update(
                index_elements=["variable", "day"],
                set_={k: ins.excluded[k] for k in row if k not in ("variable", "day")},
                where=ocean_map_day.c.rev != ins.excluded.rev,
            )
        )
    return done


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper tiles-render")
    p.add_argument("--day", required=True, type=date.fromisoformat, help="YYYY-MM-DD")
    ns = p.parse_args(list(argv))
    ns.command = "tiles-render"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    rendered: list[Rendered] = []

    def work(day: date) -> int:
        rendered.append(render_day(day, oisst.data_dir()))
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
    done = rendered[0]
    print(
        json.dumps(
            {
                "day": args.day.isoformat(),
                "rev": done.rev,
                "files": done.files,
                "bytes": done.bytes,
                "unchanged": done.unchanged,
            }
        )
    )
    return 0
