"""The relief under the Ice view: the pole stands where the page puts it, and the sea is where the
heights are below it."""

import importlib.util
from pathlib import Path

import numpy as np

_SOURCE = Path(__file__).resolve().parents[2] / "scripts" / "paint_polar_relief.py"
_spec = importlib.util.spec_from_file_location("paint_polar_relief", _SOURCE)
painter = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(painter)


def test_the_projection_is_true_at_the_pole():
    for pole, sign in (("north", 1), ("south", -1)):
        lat, _ = painter.latitude_longitude(np.array([0.0]), np.array([0.0]), pole)
        assert lat[0] == sign * 90


def test_the_sea_is_what_lies_below_it():
    lats, lons = np.arange(-90.0, 91, 2), np.arange(-180.0, 180, 2)
    height = np.where(np.abs(lats)[:, None] > 80, 500.0, -3000.0) * np.ones(lons.size)
    picture, sea = painter.paint(height.astype("f4"), lats, lons, "north", scale=1)
    x, y, _ = painter.POLES["north"]
    assert picture.shape == (680, 1440, 3)
    assert not sea[int(y), int(x)] and sea[int(y), 0]
