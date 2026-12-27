"""The plain name of where a point lies, on points anyone can check on a globe."""

from __future__ import annotations

import pytest

from bathys_ocean.basins import region_name


@pytest.mark.parametrize(
    "lon, lat, name",
    [
        (-106.9, -11.6, "tropical Pacific Ocean, east"),
        (178.1, -32.6, "South Pacific Ocean, west"),
        (-173.6, 48.4, "North Pacific Ocean, central"),
        (-13.4, -14.6, "tropical Atlantic Ocean, central"),
        (-54.9, 28.6, "North Atlantic Ocean, central"),
        (2.6, -41.9, "South Atlantic Ocean, east"),
        (-4.1, 1.6, "tropical Atlantic Ocean, east"),
        (45.1, -7.1, "tropical Indian Ocean, west"),
        (72.0, -6.0, "tropical Indian Ocean, central"),
        (93.9, -18.4, "tropical Indian Ocean, east"),
        (127.6, -38.4, "South Indian Ocean, east"),
        (71.1, 8.4, "Arabian Sea"),
        (88.0, 15.0, "Bay of Bengal"),
        (111.1, 8.9, "South China Sea"),
        (-82.1, 16.9, "Caribbean Sea"),
        (-90.6, 21.9, "Gulf of Mexico"),
        (4.4, 38.1, "Mediterranean Sea"),
        (38.0, 20.0, "Red Sea"),
        (132.1, 38.1, "Sea of Japan"),
        (155.0, -18.0, "Coral Sea"),
        (160.0, -38.0, "Tasman Sea"),
        (-85.9, -69.9, "Southern Ocean"),
        (59.9, 74.1, "Arctic Ocean"),
        # Each side of Central America is its own ocean.
        (-92.0, 12.0, "tropical Pacific Ocean, east"),
        (-83.0, 12.0, "Caribbean Sea"),
        # The date line is inside the Pacific.
        (-180.0, 0.0, "tropical Pacific Ocean, central"),
        (180.0, 0.0, "tropical Pacific Ocean, central"),
    ],
)
def test_a_point_is_named_by_its_ocean_region(lon: float, lat: float, name: str) -> None:
    assert region_name(lon, lat) == name


def test_every_point_of_the_globe_has_a_name_and_none_without_a_position() -> None:
    assert all(region_name(lon, lat) for lon in range(-180, 181, 3) for lat in range(-90, 91, 3))
    assert region_name(None, 1.0) is None and region_name(1.0, None) is None
