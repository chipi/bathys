"""The newest month against its usual: put on the slices' depths, and named with its year when the
year turns."""

import json
from datetime import date

import numpy as np
import pytest
from tests.test_sea_month import Provider

from bathys_ocean import products, sea_this_month


@pytest.mark.parametrize("today", [date(2027, 1, 1), date(2027, 1, 2), date(2027, 1, 31)])
def test_in_january_the_newest_month_is_the_year_befores(tmp_path, today):
    (tmp_path / "theirs").mkdir()
    provider = Provider(tmp_path / "theirs", months=((2026, 11, 1.5), (2026, 12, 2.0)))
    stood = []

    changed = sea_this_month.publish(
        tmp_path / "ours",
        None,
        today=today,
        stand=lambda out, bundle, dataset, start, end: stood.append((bundle, start, end)),
        download=provider,
    )

    bundle, start, end = stood[0]
    said = json.loads((bundle.folder / "data.json").read_bytes())
    assert changed == 1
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
