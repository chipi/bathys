"""The day file the web tests read (web/tests/fixtures) is the encoder's output for a made-up field,
so the browser's reader and this writer cannot drift apart."""

from __future__ import annotations

import gzip
from datetime import date
from pathlib import Path

import numpy as np
import xarray as xr

from bathys_ocean import dayfile

FIXTURE = Path(__file__).parents[2] / "web" / "tests" / "fixtures" / "dayfile-synthetic.bin.gz"
DAY = date(1999, 3, 4)


def arrays() -> dict[str, np.ndarray]:
    """web/src/lib/dayfile/decode.test.ts names these cells and values."""
    shape = (dayfile.ROWS, dayfile.COLS)
    sst = np.full(shape, 10.0, dtype="float32")
    anom = np.full(shape, 0.5, dtype="float32")
    err = np.full(shape, 0.25, dtype="float32")
    ice = np.full(shape, np.nan, dtype="float32")
    # The corners, both sides of 0 degrees and of the antimeridian.
    marks = {
        (0, 0): 1.01,
        (0, 1439): 1.02,
        (719, 0): 1.03,
        (719, 1439): 1.04,
        (360, 719): 1.05,
        (360, 720): 1.06,
        (360, 0): -1.8,
        (360, 1439): 31.5,
    }
    for cell, value in marks.items():
        sst[cell] = value
    # Neighbours further apart than int16 holds: the residual wraps.
    anom[500, 100], anom[500, 101], anom[501, 100] = 200.0, -200.0, -200.0
    anom[360, 719], anom[360, 720] = -6.5, 7.0
    for plane in (sst, anom, err):
        plane[100:180, 200:300] = np.nan
        plane[200, 0:3] = np.nan
    err[400, 500] = np.nan
    anom[400, 501] = np.nan
    ice[700:] = 0.57
    return {"sst": sst, "anom": anom, "err": err, "ice": ice}


def source(path: Path) -> Path:
    lat = np.arange(-89.875, 90, 0.25, dtype="float32")
    lon = np.arange(0.125, 360, 0.25, dtype="float32")
    dims = ("time", "zlev", "lat", "lon")
    xr.Dataset(
        {name: (dims, values[None, None]) for name, values in arrays().items()},
        coords={"time": [np.datetime64("1999-03-04T12:00")], "zlev": [0.0], "lat": lat, "lon": lon},
    ).to_netcdf(path)
    return path


def test_the_web_fixture_is_what_the_encoder_writes(tmp_path: Path) -> None:
    written = dayfile.encode(source(tmp_path / "a.nc"), DAY)
    # The content, not the gzip stream: its header names the operating system and another zlib may
    # deflate the same bytes another way.
    assert gzip.decompress(FIXTURE.read_bytes()) == gzip.decompress(written)
