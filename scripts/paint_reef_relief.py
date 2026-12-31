"""The relief picture under the map of Pulse's Reefs view, and the mask of its sea.

    python scripts/paint_reef_relief.py ETOPO1.nc OUT_DIR

The sea floor and the land are shaded from NOAA ETOPO1 (public domain) in an equirectangular frame
with the Pacific in its middle, so that the page lays the day's heat straight over them. Nothing of
the heat's provider is read. The pictures are kept with the site's other pictures.
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np

# Width and height of the frame in the page's pixels; the relief is drawn at two of its own to one.
FRAME = (1440, 660)
# The longitude of the left edge, the latitude of the top edge, and the frame's pixels to a degree.
# The page's own constants are the same (web/src/lib/components/pulse/reefs/paint.ts).
WEST, NORTH, PER_DEGREE = 27.0, 77.0, 3.5


def places(scale: int = 2) -> tuple[np.ndarray, np.ndarray]:
    """``(latitudes, longitudes)`` of the picture's rows and columns, longitudes 0 to 360."""
    per = PER_DEGREE * scale
    lon = (WEST + (np.arange(FRAME[0] * scale) + 0.5) / per) % 360
    lat = NORTH - (np.arange(FRAME[1] * scale) + 0.5) / per
    return lat, lon


def paint(relief: np.ndarray, lats: np.ndarray, lons: np.ndarray, scale: int = 2):
    """``(picture, sea)``: the shaded relief as RGB bytes, and where it is sea. ``relief`` holds
    metres on rising ``lats`` and ``lons``."""
    from scipy import ndimage

    la, lo = places(scale)
    rows = (np.clip(la, -90, 90) - lats[0]) / (lats[1] - lats[0])
    cols = ((lo - lons[0]) % 360) / (lons[1] - lons[0])
    grid = np.meshgrid(rows, cols, indexing="ij")
    z = ndimage.map_coordinates(relief, grid, order=1, mode="nearest")

    smooth = ndimage.gaussian_filter(z, 0.5 * scale)
    gy, gx = np.gradient(smooth)
    k = 0.0042 * scale / 2
    shade = 1 / np.sqrt(1 + (k * gx) ** 2 + (k * gy) ** 2) * (0.62 - k * gx * 0.55 + k * gy * 0.55)
    shade = np.clip(shade / 0.62, 0.45, 1.7)
    sea = z < 0
    depth = np.clip(-z / 6200, 0, 1)[..., None]
    pale = (1 - depth) ** 1.5
    water = np.array([30, 132, 176.0]) * pale + np.array([12, 78, 128.0]) * (1 - pale)
    # The shallows are turquoise.
    shallows = np.clip(1 + z / 260, 0, 1)[..., None] * sea[..., None] * 0.85
    water = water * (1 - shallows) + np.array([112, 222, 218.0]) * shallows
    land = np.array([44, 70, 88.0]) + np.clip(z / 4500, 0, 1)[..., None] * 46
    picture = np.where(
        sea[..., None],
        water * np.clip(0.45 + 0.55 * shade, 0.7, 1.3)[..., None],
        land * np.clip(shade, 0.7, 1.4)[..., None],
    )
    steep = np.hypot(*np.gradient(z)) + 1e-3
    coast = np.clip(1.2 - np.abs(z) / steep, 0, 1)[..., None] * 0.5
    picture = picture * (1 - coast) + np.array([190, 240, 240.0]) * coast
    # Towards the poles the map sinks into the page's ground.
    dim = (np.clip((np.abs(la) - 38) / 40, 0, 1) ** 0.8 * 0.8)[:, None, None]
    picture = picture * (1 - dim) + np.array([8, 52, 88.0]) * dim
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
    picture, sea = paint(relief, lats, lons)
    Image.fromarray(picture).save(folder / "reef-relief.jpg", quality=82, optimize=True)
    # White where the sea is, clear over land: the page cuts the heat at this coast.
    alpha = Image.fromarray(sea.astype(np.uint8) * 255).resize(FRAME, Image.LANCZOS)
    mask = Image.new("LA", FRAME, (255, 0))
    mask.putalpha(alpha.point(lambda v: 255 if v >= 128 else 0))
    mask.save(folder / "reef-sea.png", optimize=True)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(*sys.argv[1:])
