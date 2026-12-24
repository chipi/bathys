# Islands too small for GEBCO but marked land by EMODnet (Big Brother, Red Sea) must not take GEBCO's sea depth as their height:
# that drew them as craters in a ring of reef. Sea cells beside them keep their EMODnet depth. Their land has no Sentinel-2 tile
# (EOX answers "no data" that far offshore) and Blue Marble is sea there, so their imagery must not take a sea colour either.
#   .venv/bin/python check_islands.py      exit 0 when it passes
import sys

import numpy as np

import prepare as P
import prepare_emodnet as EM
import prepare_osm as OSM
import prepare_q10 as Q

land = (34.8453, 26.3127, 34.8484, 26.3117)      # Big Brother: a cell EMODnet marks land, and one at the island edge
sea = (34.8510, 26.3117)                          # just off its east side, EMODnet about -124 m
h = P.elev(np.array([[land[0], land[2], sea[0]]]), np.array([[land[1], land[3], sea[1]]]), EM.RES)[0]
print("island", round(float(h[0]), 1), "edge", round(float(h[1]), 1), "sea", round(float(h[2]), 1))
ok = h[0] >= -1 and h[1] >= -20 and -140 < h[2] < -100
L, x, y = 13, 9777, 2898                          # the level-13 image tile with Big Brother's land
rgb = Q.compose2(L, x, y).astype(float)
(LON, LAT), pix = Q.tile_points(L, x, y)
a = OSM.land_fraction(float(LON[1, 1]) - pix / 2, float(LAT[1, 1]) + pix / 2, pix, rgb.shape[0])
on_land = rgb[a > 0.9]
lum = float((on_land @ [0.299, 0.587, 0.114]).mean()) if len(on_land) else float("nan")
blue = float((on_land[:, 2] - on_land[:, 0]).mean()) if len(on_land) else float("nan")
print("island land px", len(on_land), "mean luminance", round(lum, 1), "blue minus red", round(blue, 1))
ok = ok and len(on_land) > 20 and lum > 80 and blue < 10
print("PASS" if ok else "FAIL")
sys.exit(0 if ok else 1)
