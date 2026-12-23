"""Antimeridian join check (the soft band through Taveuni, 2026-12-24).

At 180 degrees the last pixel column of the easternmost tile and the first column of the westernmost tile are the same points
(edge-aligned tiles). Renders both at Taveuni's latitude at levels 11-13 and exits 1 if the two columns differ by more than LIMIT
on average, or if the Sentinel-2 weight is below 1 at 180 degrees on Taveuni (a box edge there faded the land to the blurrier
NASA image, the soft band). With --old it uses the box-edge handling from before the fix, to show the check fails on it.

  .venv/bin/python check_antimeridian_join.py [--old]
"""
import sys
import numpy as np
import prepare as P
import prepare_q10 as Q

LIMIT = 4.0
LAT = -16.85

if "--old" in sys.argv:
    def old_edge(LON, LAT_, box):
        w, e, s_, n = box
        return np.minimum(np.minimum(LON - w, e - LON), np.minimum(LAT_ - s_, n - LAT_))
    P.edge_distance = old_edge
    Q.REGIONS["fiji_e"] = {k: v for k, v in Q.REGIONS["fiji_e"].items() if k != "lut"}

worst = 0.0
for L in (11, 12, 13):
    span = 180 / 2 ** L
    y = int((90 - LAT) / span)
    east = Q.compose2(L, 2 ** (L + 1) - 1, y).astype(float)[:, -1]
    west = Q.compose2(L, 0, y).astype(float)[:, 0]
    d = float(np.abs(east - west).mean())
    worst = max(worst, d)
    print(f"L{L} y{y}: mean |east edge - west edge| {d:.1f}")
w180 = float(P.s2_weight(np.array([[179.999, -179.999]]), np.array([[LAT, LAT]]), 12).min())
print(f"worst {worst:.1f} (limit {LIMIT}); Sentinel-2 weight at 180 degrees on Taveuni {w180:.2f} (need 1.00)")
sys.exit(1 if worst > LIMIT or w180 < 0.999 else 0)
