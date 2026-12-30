"""The relief pictures under the map of Pulse's Ice view, one for each pole, and the mask of the sea
that goes with each.

    python scripts/paint_polar_relief.py ETOPO1.nc OUT_DIR

The sea floor and the land are shaded from NOAA ETOPO1 (public domain) in the polar stereographic
projection of the sea ice maps, so that the page lays the day's ice straight over them. Nothing of
the sea ice provider's is read. The pictures are kept with the site's other pictures.
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np

# Width and height of the frame in the page's pixels; the relief is drawn at two of its own to one.
FRAME = (1440, 680)
# Where the pole stands in the frame, and how many km one pixel of it covers. The page's own
# constants are the same (web/src/lib/components/pulse/ice/paint.ts).
POLES = {"north": (575.0, 305.0, 8.2), "south": (575.0, 332.5, 8.5)}
A, E2 = 6378.273, 0.006693883


def latitude_longitude(x: np.ndarray, y: np.ndarray, pole: str):
    """Degrees of points of the projection, in km from the pole: Hughes ellipsoid, true at 70."""
    e = np.sqrt(E2)

    def t_of(p):
        return np.tan(np.pi / 4 - p / 2) / ((1 - e * np.sin(p)) / (1 + e * np.sin(p))) ** (e / 2)

    true = np.radians(70)
    scale = A * np.cos(true) / np.sqrt(1 - E2 * np.sin(true) ** 2) / t_of(true)
    t = np.hypot(x, y) / scale
    p = np.pi / 2 - 2 * np.arctan(t)
    for _ in range(5):
        p = np.pi / 2 - 2 * np.arctan(t * ((1 - e * np.sin(p)) / (1 + e * np.sin(p))) ** (e / 2))
    if pole == "north":
        return np.degrees(p), np.degrees(np.arctan2(x, -y)) - 45
    return -np.degrees(p), np.degrees(np.arctan2(x, y))


def paint(relief: np.ndarray, lats: np.ndarray, lons: np.ndarray, pole: str, scale: int = 2):
    """``(picture, sea)``: the shaded relief as RGB bytes, and where it is sea. ``relief`` holds
    metres on rising ``lats`` and ``lons``."""
    from scipy import ndimage

    cx, cy, km = POLES[pole]
    width, height = FRAME[0] * scale, FRAME[1] * scale
    px = (np.arange(width) + 0.5 - cx * scale) * km / scale
    py = -(np.arange(height) + 0.5 - cy * scale) * km / scale
    la, lo = latitude_longitude(*np.meshgrid(px, py), pole)
    rows = (la - lats[0]) / (lats[1] - lats[0])
    cols = ((lo - lons[0]) % 360) / (lons[1] - lons[0])
    z = ndimage.map_coordinates(relief, [rows, cols], order=1, mode="nearest")

    smooth = ndimage.gaussian_filter(z, 0.8 * scale)
    gy, gx = np.gradient(smooth)
    k = 0.0034 * scale / 2
    shade = 1 / np.sqrt(1 + (k * gx) ** 2 + (k * gy) ** 2) * (0.62 - k * gx * 0.55 + k * gy * 0.55)
    shade = np.clip(shade / 0.62, 0.45, 1.7)
    sea = z < 0
    depth = np.clip(-z / 5200, 0, 1)[..., None]
    shallow, deep = np.array([24, 66, 90.0]), np.array([5, 20, 34.0])
    water = shallow * (1 - depth) ** 1.4 + deep * (1 - (1 - depth) ** 1.4)
    land = np.array([27, 36, 43.0]) + np.clip(np.maximum(z, 0) / 3200, 0, 1)[..., None] * np.array(
        [54, 60, 66.0]
    )
    picture = np.where(
        sea[..., None], water * shade[..., None], land * np.clip(shade, 0.55, 1.6)[..., None]
    )
    steep = np.hypot(*np.gradient(z)) + 1e-3
    coast = np.clip(1.15 - np.abs(z) / steep, 0, 1)[..., None] * 0.34
    picture = picture * (1 - coast) + np.array([120, 160, 178.0]) * coast
    # Away from the pole the map fades into the page's ground.
    edge = 47 if pole == "north" else 40
    far = 0.3 + 0.7 * np.clip((np.abs(la) - edge) / 16, 0, 1) ** 0.8
    picture = picture * far[..., None] + np.array([5, 11, 20.0]) * (1 - far[..., None])
    return np.clip(picture, 0, 255).astype(np.uint8), sea


def main(source: str, out: str) -> None:
    import netCDF4
    from PIL import Image

    with netCDF4.Dataset(source) as ds:
        relief = np.ma.filled(ds["altitude"][:], 0).astype("f4")
        lats, lons = np.asarray(ds["latitude"][:]), np.asarray(ds["longitude"][:])
    if lats[0] > lats[-1]:
        relief, lats = relief[::-1], lats[::-1]
    folder = Path(out)
    folder.mkdir(parents=True, exist_ok=True)
    for pole in POLES:
        picture, sea = paint(relief, lats, lons, pole)
        Image.fromarray(picture).save(folder / f"ice-relief-{pole}.jpg", quality=80, optimize=True)
        # White where the sea is, clear over land: the page cuts the ice at this coast.
        alpha = Image.fromarray(sea.astype(np.uint8) * 255).resize(FRAME, Image.LANCZOS)
        mask = Image.new("LA", FRAME, (255, 0))
        mask.putalpha(alpha.point(lambda v: 255 if v >= 128 else 0))
        mask.save(folder / f"ice-sea-{pole}.png", optimize=True)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(*sys.argv[1:])
