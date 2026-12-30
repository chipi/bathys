"""Every area a number is worked out over, each defined once and under one name (RFC-023).

A box holds the cells whose centre lies in it. Its longitudes are degrees east, and it runs
eastwards from ``west`` to ``east``. Two measures of one place are two areas with two names.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Sequence

import numpy as np


@dataclass(frozen=True)
class Box:
    name: str
    south: float
    north: float
    west: float
    east: float

    def rows(self, lat: np.ndarray) -> np.ndarray:
        """Which of the latitudes lie in the box."""
        return (lat > self.south) & (lat < self.north)

    def cols(self, lon: np.ndarray) -> np.ndarray:
        """Which of the longitudes, in either count, lie in the box."""
        if self.east - self.west >= 360:
            return np.ones(np.shape(lon), bool)
        return (lon - self.west) % 360 <= (self.east - self.west) % 360

    def cells(self, lat: np.ndarray, lon: np.ndarray) -> np.ndarray:
        """The box on the grid of these cell centres, bool ``(latitudes, longitudes)``."""
        return self.rows(lat)[:, None] & self.cols(lon)[None, :]


@dataclass(frozen=True)
class Basin:
    """A sea that is the largest body of water within ``bounds``, outside the boxes ``without``."""

    name: str
    bounds: Box
    without: tuple[Box, ...]


@dataclass(frozen=True)
class Strip:
    """The sea within a distance of a coast, in a box of latitude and of the longitudes that keep
    out sea on the far side of the land."""

    south: float
    north: float
    west: float
    east: float
    within_km: float
    name: str = ""


#: The band of the global figures and of the share of the ocean in a marine heatwave.
BAND = Box("The ocean from 60° S to 60° N", south=-60, north=60, west=0, east=360)

PERU_SEA = Box("The sea off Peru", south=-15, north=-5, west=-82, east=-76)
CORAL_SEA = Box("The Coral Sea box", south=-24, north=-10, west=142, east=154)
NINO34 = Box("The Niño 3.4 box", south=-5, north=5, west=190, east=240)
CARIBBEAN = Box("The Caribbean box", south=9, north=22, west=-88, east=-60)
EQUATOR_PACIFIC = Box("The Pacific along the Equator", south=-2, north=2, west=120, east=282)
#: The box of the cut along the Equator through the floats' mapped months ("Under the surface" and
#: the month below the surface). It is not ``EQUATOR_PACIFIC``, which is the stretch of Pulse's
#: chart of the surface along the Equator: the two were drawn for two pictures, from two records,
#: and end a few degrees apart.
EQUATOR_CUT = Box("The cut along the Equator", south=-2, north=2, west=130, east=281)

MEDITERRANEAN = Basin(
    "The Mediterranean",
    bounds=Box("The Mediterranean", south=30, north=46, west=-5.6, east=37),
    without=(
        Box("The Bay of Biscay", south=40, north=46, west=-5.6, east=0),
        Box("The Sea of Marmara and the Black Sea", south=40, north=46, west=26.7, east=37),
    ),
)

CALIFORNIA_COAST = Strip(
    south=38,
    north=42,
    west=-130,
    east=-122.5,
    within_km=100,
    name="The coast of northern California",
)
PERU_COAST = Strip(
    south=-15, north=-10, west=-85, east=-74, within_km=200, name="The coast of central Peru"
)

#: The boxes that only name where the centre of a heatwave lies (``basins``), and part the ocean
#: into the five of the Pulse page: (name, south, north, west, east), longitudes from 180 W.
#: The first that holds a point wins. Its Mediterranean is not :data:`MEDITERRANEAN`.
NAMING_SEAS = (
    ("Black Sea", 41, 47, 27, 42),
    ("Mediterranean Sea", 30, 46, -5.5, 36),
    ("Baltic Sea", 53, 66.5, 10, 30),
    ("North Sea", 51, 61, -4, 10),
    ("Red Sea", 12.5, 30, 32, 43.5),
    ("Persian Gulf", 23.5, 30.5, 47.5, 56.5),
    ("Arabian Sea", 8, 26, 45, 77),
    ("Bay of Bengal", 5, 23, 80, 95),
    ("Gulf of Mexico", 18, 31, -98, -81),
    ("Caribbean Sea", CARIBBEAN.south, CARIBBEAN.north, CARIBBEAN.west, CARIBBEAN.east),
    ("Sea of Japan", 35, 48, 128, 142),
    ("Sea of Okhotsk", 44, 62, 142, 156),
    ("East China Sea", 23.5, 34, 118, 128),
    ("South China Sea", 2, 23.5, 105, 121),
    ("Philippine Sea", 5, 34, 122, 142),
    ("Coral Sea", -30, -10, 145, 165),
    ("Tasman Sea", -47, -30, 148, 173),
    ("Bering Sea", 52, 66.5, 163, 180),
    ("Bering Sea", 54, 66.5, -180, -158),
)

#: The areas by the keys the builders and their bundles use.
_KEYS = {
    "ocean": "BAND",
    "peru": "PERU_SEA",
    "coral": "CORAL_SEA",
    "med": "MEDITERRANEAN",
    "nino34": "NINO34",
    "carib": "CARIBBEAN",
    "equator-pacific": "EQUATOR_PACIFIC",
    "equator-cut": "EQUATOR_CUT",
}


def area(key: str) -> Box | Basin:
    if key not in _KEYS:
        raise ValueError(f"no area {key}")
    return globals()[_KEYS[key]]


def definitions(keys: Sequence[str]) -> dict[str, dict]:
    """What a manifest says of the areas its numbers were taken over."""
    return {key: asdict(area(key)) for key in keys}
