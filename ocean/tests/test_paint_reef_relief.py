"""The relief under the Reefs view: the frame stands where the page puts it, and the sea is where
the heights are below it."""

import importlib.util
from pathlib import Path

import numpy as np

_SOURCE = Path(__file__).resolve().parents[2] / "scripts" / "paint_reef_relief.py"
_spec = importlib.util.spec_from_file_location("paint_reef_relief", _SOURCE)
painter = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(painter)


def test_the_frame_starts_east_of_africa_and_goes_past_a_whole_turn():
    lat, lon = painter.places(scale=1)
    assert lat[0] < painter.NORTH and lat.size == 660
    assert lon[0] > painter.WEST and lon.size == 1440
    assert painter.FRAME[0] / painter.PER_DEGREE > 360


def test_the_sea_is_what_lies_below_it():
    lats, lons = np.arange(-90.0, 91, 2), np.arange(-180.0, 180, 2)
    height = np.where(lats[:, None] > 20, 500.0, -3000.0) * np.ones(lons.size)
    picture, sea = painter.paint(height.astype("f4"), lats, lons, scale=1)
    assert picture.shape == (660, 1440, 3)
    assert not sea[0, 0] and sea[-1, 0]
