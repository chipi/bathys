"""The plain name of the ocean region a point lies in.

The seas and the three oceans carry the standard names of the International Hydrographic
Organization's Limits of Oceans and Seas (S-23), and "tropical" is the band between the tropics. The
boxes are Bathys's own: rectangles drawn to name the centre of a heatwave area, not S-23's limits,
and no dataset or file of outlines is behind them.
"""

from __future__ import annotations

TROPIC = 23.5
POLAR = 66.5
SOUTHERN = -60.0

# (name, south, north, west, east), the first that holds the point wins.
SEAS = (
    ("Black Sea", 41, 47, 27, 42),
    ("Mediterranean Sea", 30, 46, -5.5, 36),
    ("Baltic Sea", 53, 66.5, 10, 30),
    ("North Sea", 51, 61, -4, 10),
    ("Red Sea", 12.5, 30, 32, 43.5),
    ("Persian Gulf", 23.5, 30.5, 47.5, 56.5),
    ("Arabian Sea", 8, 26, 45, 77),
    ("Bay of Bengal", 5, 23, 80, 95),
    ("Gulf of Mexico", 18, 31, -98, -81),
    ("Caribbean Sea", 9, 22, -88, -60),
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


def _americas(lat: float) -> float:
    """The longitude that parts the Pacific from the Atlantic at a latitude."""
    if lat > 18:
        return -98.0
    if lat > 14:
        return -90.0
    if lat > 9:
        return -84.0
    return -70.0


def _indian_east(lat: float) -> float:
    """Where the Indian Ocean ends: at Malaya, Indonesia, Australia, then Tasmania."""
    if lat > 0:
        return 100.0
    if lat > -10:
        return 105.0
    if lat > -32:
        return 130.0
    return 147.0


def _third(lon: float, west: float, east: float) -> str:
    part = (lon - west) / (east - west)
    return "west" if part < 1 / 3 else "east" if part >= 2 / 3 else "central"


def region_name(lon: float | None, lat: float | None) -> str | None:
    """ "tropical Atlantic Ocean, east", or a sea's name; None for no position."""
    if lon is None or lat is None:
        return None
    lon = (lon + 180) % 360 - 180
    if lat >= POLAR:
        return "Arctic Ocean"
    if lat <= SOUTHERN:
        return "Southern Ocean"
    for name, south, north, west, east in SEAS:
        if south <= lat <= north and west <= lon <= east:
            return name
    band = "tropical " if abs(lat) <= TROPIC else "North " if lat > 0 else "South "
    americas, indian_east = _americas(lat), _indian_east(lat)
    if americas <= lon < 20:
        ocean, west, east = "Atlantic", americas, 20.0
    elif 20 <= lon < indian_east:
        ocean, west, east = "Indian", 20.0, indian_east
    else:
        ocean, west, east = "Pacific", indian_east, americas + 360
        lon = lon if lon >= indian_east else lon + 360
    return f"{band}{ocean} Ocean, {_third(lon, west, east)}"
