"""The newest month against its usual: put on the slices' depths, and named with its year when the
year turns."""

import json
from datetime import date

import numpy as np
import pytest
from test_sea_month import Provider

from bathys_ocean import products, sea_month, sea_this_month


@pytest.mark.parametrize("today", [date(2027, 1, 1), date(2027, 1, 2), date(2027, 1, 31)])
def test_in_january_the_newest_month_is_the_year_befores(tmp_path, today):
    (tmp_path / "theirs").mkdir()
    provider = Provider(tmp_path / "theirs", months=((2026, 11, 1.5), (2026, 12, 2.0)))
    stood, kept = [], []

    changed = sea_this_month.publish(
        tmp_path / "ours",
        None,
        today=today,
        stand=lambda out, bundle, dataset, start, end: stood.append((bundle, start, end)),
        download=provider,
        keep=lambda numbers, period: kept.append((period, sorted(numbers))),
    )

    bundle, start, end = stood[0]
    said = json.loads((bundle.folder / "data.json").read_bytes())
    assert changed == 1
    spots = ["equator-coolest", "equator-coolest-depth"]
    spots += ["equator-warmest", "equator-warmest-depth"]
    assert kept == [("2026-12", spots)]
    assert (said["year"], said["month"]) == (2026, 12)
    assert (start, end) == (date(2026, 12, 1), date(2026, 12, 31))


def test_the_depths_are_the_slices_and_stop_where_the_floats_do():
    pressure = np.array([2.5, 100.0, 1975.0])
    field = np.array([1.0, 2.0, 3.0])[:, None, None] * np.ones((3, 2, 4))

    out = sea_this_month.on_levels(field, pressure, np.array([-0.5, 0.5]))

    levels = list(sea_this_month.LEVELS)
    assert out.shape == (len(levels), 180, 4)
    assert out[levels.index(0), 89, 0] == 1
    assert out[levels.index(100), 90, 0] == 2
    assert out[levels.index(2000), 89, 0] == 3
    assert np.isnan(out[levels.index(2500)]).all()
    assert np.isnan(out[0, 0]).all()


def test_a_month_that_reads_no_sea_is_not_published():
    class Month:
        temperature = np.full((1, 2, 2), 60.0)
        usual = np.zeros((1, 2, 2))

    with pytest.raises(products.CheckFailed):
        sea_this_month.check(Month())


def made_month():
    """A month on the floats' grid with a warm patch below the eastern Equator, high only north
    of it, so that the line on the Equator and the mean across it differ."""
    pressure = np.array([2.5, 100.0, 120.0, 400.0, 500.0])
    lat, lon = np.arange(-4.5, 5.0), np.arange(-179.5, 180.0)
    usual = np.full((5, lat.size, lon.size), 15.0, "f4")
    temperature = usual + 0.5
    at = np.ix_([2], np.flatnonzero(np.abs(lat) < 2), np.flatnonzero(lon == -113.5))
    temperature[at] = 15 + 13.3
    temperature[2, np.flatnonzero(lat == 0.5)[0], np.flatnonzero(lon == -114.5)[0]] = 30.0
    temperature[4] = 45.0
    return sea_month.Month(2026, 11, pressure, lat, lon, temperature, usual, [], 0)


def test_the_equator_is_the_mean_across_it_and_stops_at_400_m():
    found = sea_this_month.equator(made_month())

    assert found["warm"] == {"lon": -113.5, "depth": 120.0, "value": 13.3, "temperature": 28.3}


def test_the_equator_agrees_with_under_the_surface():
    """Runs where both views are on the branch: one month, one number."""
    sea_under = pytest.importorskip("bathys_ocean.sea_under")
    month = made_month()

    said, _, _ = sea_under.cut_month(month)
    warm = sea_this_month.equator(month)["warm"]

    lon, depth, value = said["peak"]
    assert (lon, depth, value) == (warm["lon"] % 360, warm["depth"], warm["value"])
