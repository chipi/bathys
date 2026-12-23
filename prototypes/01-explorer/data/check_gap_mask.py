"""EOX gap-fill mask check (2026-12-24 review).

EOX fills places its 2016 Sentinel-2 mosaic does not cover with pure white JPEG. Those pixels must fall back to Blue Marble, and
real bright land (overexposed desert in the Red Sea box) must keep its Sentinel-2. Measures the share of each tile that the mask
keeps (presence) on two desert tiles the review found wrongly masked, and on the gap at 180 degrees through Taveuni. With --old it
also prints what the colour-threshold rule of the first fix kept (it removed 13-36 % of the desert tiles).

  .venv/bin/python check_gap_mask.py [--old]
"""
import sys
import numpy as np
from PIL import Image
import prepare_q10 as Q

DESERT = ("12/4864/1366", "12/4841/1450")   # Red Sea box: overexposed desert with wadis and roads
GAP = ("12/8191/2433", "12/0/2432", "12/0/2433", "9/0/303")   # 180 degrees, Taveuni's latitude, both sides, and level 9: EOX gap fill
ok = True
for t in DESERT + GAP:
    L, x, y = (int(v) for v in t.split("/"))
    span = 180 / 2 ** L
    LON, LAT = np.meshgrid(-180 + x * span + (np.arange(256) + 0.5) / 256 * span, 90 - y * span - (np.arange(256) + 0.5) / 256 * span)
    rgb, present = Q.s2_resampled(L, x, y, LON, LAT)
    # a gap tile can be part gap and part EOX's flat sea colour: for those, measure only the white part
    keep = float(present.mean()) if t in DESERT else float(present[rgb.min(axis=-1) >= 250].mean())
    want = (keep >= 0.95) if t in DESERT else (keep <= 0.10)
    ok &= want
    line = f"{t} {'desert' if t in DESERT else 'gap   '}: Sentinel-2 kept {keep:.2f}{'' if t in DESERT else ' of its white part'} (need {'>= 0.95' if t in DESERT else '<= 0.10'})"
    if "--old" in sys.argv:
        old = np.clip((250.0 - rgb.min(axis=-1)) / 10.0, 0, 1).mean()
        line += f"; colour-threshold rule kept {old:.2f}"
    print(line, "OK" if want else "FAIL")
sys.exit(0 if ok else 1)
