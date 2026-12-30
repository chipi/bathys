"""Values outside the range NOAA's file declares valid are left out, by every reader alike."""

from __future__ import annotations

import re
from datetime import date
from pathlib import Path

import netCDF4
import numpy as np
import synthetic

from bathys_ocean import dayfile, interactive_build as built, series

DAY = date(2026, 2, 9)
#: As the provider's files declare them, in hundredths.
DECLARED = {"sst": (-300, 4500), "anom": (-1200, 1200), "err": (0, 1000)}
COLD = (slice(360, 364), slice(0, 40))


def source(folder: Path) -> Path:
    """A day with 160 cells of the anomaly at -14 degrees, outside the declared range."""
    rng = np.random.default_rng(0)
    sst = np.round(rng.uniform(0, 30, (720, 1440)), 2)
    anom = np.round(rng.uniform(-3, 3, (720, 1440)), 2)
    anom[COLD] = -14.0
    path = synthetic.source_file(folder / synthetic.source_name(DAY), DAY, sst, anom=anom)
    with netCDF4.Dataset(path, "a") as ds:
        for name, (low, high) in DECLARED.items():
            ds[name].valid_min, ds[name].valid_max = np.int16(low), np.int16(high)
            # The provider's files scale in single precision.
            ds[name].scale_factor = np.float32(0.01)
    return path


def test_the_day_file_reader_leaves_them_out_and_the_file_keeps_them(tmp_path: Path) -> None:
    content = dayfile.encode(source(tmp_path), DAY)

    held = dayfile.read_valid(content)

    assert (held.anom[COLD] == dayfile.MISSING).all()
    assert (held.sst[COLD] != dayfile.MISSING).all()
    # The file itself, which the Globe draws, is as the source.
    assert (dayfile.decode(content).anom[COLD] == -1400).all()


def test_the_global_mean_is_the_figures_own(tmp_path: Path) -> None:
    path = source(tmp_path)

    figures = series.band_figures(dayfile.read_valid(dayfile.encode(path, DAY)))

    assert figures["anom"].min >= -3
    band = built.areas(np.ones((720, 1440), bool), ["ocean"])["ocean"]
    weights = np.broadcast_to(np.cos(np.radians(built.LAT))[:, None], band.shape)
    for name in ("sst", "anom"):
        field = built.read_field(path, name)
        held = band & np.isfinite(field)
        # The very number, before any rounding: one reading, not two close ones.
        assert figures[name].mean == float(np.average(field[held], weights=weights[held])), name


def test_the_browser_reads_a_day_by_the_same_range() -> None:
    web = Path(__file__).parents[2] / "web/src/lib/dayfile/valid.ts"
    said = re.search(r"export const VALID = \{(.*?)\} as const;", web.read_text(), re.S).group(1)

    found = {
        name: (int(low), int(high))
        for name, low, high in re.findall(r"(\w+): \[(-?\d+), (-?\d+)\]", said)
    }

    assert found == dayfile.VALID
