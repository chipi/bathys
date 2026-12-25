"""Point in polygon on GeoJSON, the test of TA §contracts/data-dictionary: no spatial database
extension.

Longitude and latitude are read as plane coordinates, so an edge is straight in degrees. A polygon
that crosses the 180° meridian must be stored cut in two there (a MultiPolygon, RFC 7946 §3.1.9); an
uncut one is read the other way round the world and answers wrongly.
"""

from __future__ import annotations

from math import hypot
from typing import Any, Iterator, Sequence

Ring = Sequence[Sequence[float]]

# About a tenth of a millimetre: enough for the rounding of a point computed on an edge.
EDGE_DEGREES = 1e-9


def contains(geometry: dict[str, Any], lon: float, lat: float) -> bool:
    """Whether a Polygon or MultiPolygon holds the point. Its boundary, a hole's too, is part of
    it."""
    if geometry["type"] == "Polygon":
        polygons = [geometry["coordinates"]]
    elif geometry["type"] == "MultiPolygon":
        polygons = geometry["coordinates"]
    else:
        raise ValueError(f"no point-in-polygon test for a {geometry['type']}")
    return any(_in_polygon(rings, lon, lat) for rings in polygons)


def _in_polygon(rings: Sequence[Ring], lon: float, lat: float) -> bool:
    if any(_on_ring(ring, lon, lat) for ring in rings):
        return True
    outer, *holes = rings
    return _inside(outer, lon, lat) and not any(_inside(hole, lon, lat) for hole in holes)


def _edges(ring: Ring) -> Iterator[tuple[float, float, float, float]]:
    for a, b in zip(ring, [*ring[1:], ring[0]]):
        yield a[0], a[1], b[0], b[1]


def _on_ring(ring: Ring, lon: float, lat: float) -> bool:
    for ax, ay, bx, by in _edges(ring):
        off_line = abs((bx - ax) * (lat - ay) - (by - ay) * (lon - ax))
        if (
            off_line <= EDGE_DEGREES * hypot(bx - ax, by - ay)
            and min(ax, bx) - EDGE_DEGREES <= lon <= max(ax, bx) + EDGE_DEGREES
            and min(ay, by) - EDGE_DEGREES <= lat <= max(ay, by) + EDGE_DEGREES
        ):
            return True
    return False


def _inside(ring: Ring, lon: float, lat: float) -> bool:
    """Even-odd rule: a ray to the east crosses the ring an odd number of times."""
    inside = False
    for ax, ay, bx, by in _edges(ring):
        if (ay > lat) != (by > lat) and lon < ax + (lat - ay) / (by - ay) * (bx - ax):
            inside = not inside
    return inside
