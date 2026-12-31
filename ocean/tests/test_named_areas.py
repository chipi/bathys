"""The one file of named areas: the cells each takes, and that the builders read it."""

from __future__ import annotations

from dataclasses import replace

import numpy as np
import pytest

from bathys_ocean import (
    basins,
    interactive_build as built,
    method_params,
    named_areas as areas,
    pulse_build as pulse,
    regions,
    series,
)

LAT, LON = built.LAT[:, None], built.LON[None, :]
SIGNED = (LON + 180) % 360 - 180
SEA = np.ones((720, 1440), bool)


def _cells(box: np.ndarray) -> np.ndarray:
    return np.broadcast_to(box, SEA.shape)


def test_each_box_takes_the_cells_it_took_before_it_was_named() -> None:
    taken = built.areas(SEA, ("ocean", "coral", "peru"))
    taken.update(pulse.areas(SEA))

    expected = {
        "ocean": np.abs(LAT) <= 60,
        "coral": (LAT >= -24) & (LAT <= -10) & (LON >= 142) & (LON <= 154),
        "peru": (LAT >= -15) & (LAT <= -5) & (LON >= 278) & (LON <= 284),
        "nino34": (LAT > -5) & (LAT < 5) & (LON > 190) & (LON < 240),
        "carib": (LAT > 9) & (LAT < 22) & (LON > 272) & (LON < 300),
    }
    for name, box in expected.items():
        assert np.array_equal(np.broadcast_to(taken[name], SEA.shape), _cells(box)), name


def test_the_mediterranean_takes_the_cells_it_took_before_it_was_named() -> None:
    keep = SEA & (LAT > 30) & (LAT < 46) & (SIGNED > -5.6) & (SIGNED < 37)
    keep &= ~((SIGNED < 0) & (LAT > 40))
    keep &= ~((SIGNED > 26.7) & (LAT > 40))

    assert np.array_equal(built.areas(SEA, ("med",))["med"], keep)


def test_the_equator_section_and_the_band_are_the_boxes_they_were() -> None:
    lat, lon = built.LAT, built.LON
    assert np.array_equal(areas.EQUATOR_PACIFIC.rows(lat), np.abs(lat) < 2)
    assert np.array_equal(areas.EQUATOR_PACIFIC.cols(lon), (lon > 120) & (lon < 282))
    assert np.array_equal(areas.BAND.rows(lat), np.abs(lat) < 60)
    assert np.array_equal(pulse.BAND[:, 0], np.abs(lat) < 60)
    assert (series.SOUTH, series.NORTH) == (-60.0, 60.0)
    assert (method_params.CURRENT.share_south, method_params.CURRENT.share_north) == (-60.0, 60.0)


def test_the_sea_off_peru_and_the_coast_of_central_peru_are_two_measures() -> None:
    assert areas.PERU_SEA.name == "The sea off Peru"
    assert (areas.PERU_SEA.south, areas.PERU_SEA.north) == (-15, -5)
    assert (areas.PERU_SEA.west, areas.PERU_SEA.east) == (-82, -76)
    assert areas.PERU_COAST.name == "The coast of central Peru"
    assert (areas.PERU_COAST.south, areas.PERU_COAST.north) == (-15, -10)
    assert areas.PERU_COAST.within_km == 200
    assert regions.CENTRAL_PERU is areas.PERU_COAST
    assert regions.NORTHERN_CALIFORNIA is areas.CALIFORNIA_COAST


def test_the_naming_boxes_are_in_the_same_file() -> None:
    assert basins.SEAS is areas.NAMING_SEAS
    assert ("Caribbean Sea", 9, 22, -88, -60) in basins.SEAS


@pytest.mark.parametrize(
    "named, key, take",
    [
        ("PERU_SEA", "peru", lambda: built.areas(SEA, ("peru",))["peru"]),
        ("CORAL_SEA", "coral", lambda: built.areas(SEA, ("coral",))["coral"]),
        ("NINO34", "nino34", lambda: pulse.areas(SEA)["nino34"]),
        ("CARIBBEAN", "carib", lambda: pulse.areas(SEA)["carib"]),
    ],
)
def test_a_builder_takes_the_box_the_file_names(monkeypatch, named, key, take) -> None:
    before = take().sum()
    box = getattr(areas, named)
    monkeypatch.setattr(areas, named, replace(box, south=box.south + 2))

    assert take().sum() < before, key


def test_a_bundle_can_name_the_areas_it_read() -> None:
    assert areas.definitions(("ocean", "peru")) == {
        "ocean": {"name": "The ocean from 60° S to 60° N", "south": -60, "north": 60,
                  "west": 0, "east": 360},
        "peru": {"name": "The sea off Peru", "south": -15, "north": -5, "west": -82, "east": -76},
    }  # fmt: skip
    assert areas.definitions(("med",))["med"]["without"]
