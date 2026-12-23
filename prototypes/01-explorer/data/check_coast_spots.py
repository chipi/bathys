"""Coast-dimple check (the Vis spots, 2026-12-23).

Renders the Vis west-coast tile and measures the speckle in the sea within about 300 m of the OSM coast: the mean absolute
Laplacian of the brightness, which a ring of dark-and-light dimples raises and a smooth shelf keeps low. Compares it with the X3
tile (raw/tiles-x3, before fix D) and exits 1 unless the new render cuts it by at least CUT.

  .venv/bin/python check_coast_spots.py
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import laplace, distance_transform_edt
import prepare_osm as OSM
import prepare_q10 as Q

L, X, Y = 12, 4461, 1068
CUT = 0.30          # the band's speckle must drop by at least 30 %


def band_speckle(rgb, sea_band):
    g = rgb.astype(float) @ np.array([0.299, 0.587, 0.114])
    return float(np.abs(laplace(g))[sea_band].mean())


(LON, LAT), pix = Q.tile_points(L, X, Y)
a = OSM.land_fraction(float(LON[1, 1]) - pix / 2, float(LAT[1, 1]) + pix / 2, pix, Q.N)
sea = a < 0.01
band = sea & (distance_transform_edt(sea) * pix * 111320 * np.cos(np.radians(43)) < 300)
old = band_speckle(np.asarray(Image.open(f"raw/tiles-x3/img/{L}/{X}/{Y}.webp").convert("RGB")), band)
new = band_speckle(Q.compose2(L, X, Y), band)
print(f"coast band pixels {int(band.sum())}; speckle X3 {old:.2f}, now {new:.2f}, change {100 * (new - old) / old:+.0f} % (need <= -{100 * CUT:.0f} %)")
sys.exit(0 if new <= old * (1 - CUT) else 1)
