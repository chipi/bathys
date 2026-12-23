"""Antimeridian seam check (the light line through Taveuni, 2026-12-23).

Renders the imagery tiles on both sides of 180 degrees with prepare_q10.compose2 and compares the edge column with the column two
pixels in. Exits 1 if the edge is brighter than the inside by more than LIMIT on average (the seam), 0 otherwise.

  .venv/bin/python check_seam.py            # levels 7 and 8 at Taveuni's latitude
"""
import sys
import numpy as np
import prepare_q10 as Q

LIMIT = 6.0     # mean brightness step (0-255) allowed between the edge column and two pixels in; seabed relief alone stays below it
LAT = -16.85    # Taveuni


def edge_step(L, x, y, east):
    a = Q.compose2(L, x, y).astype(float)
    edge, inner = (a[:, -1], a[:, -3]) if east else (a[:, 0], a[:, 2])
    return float((edge - inner).mean()), a


worst = 0.0
for L in (7, 8):
    span = 180 / 2 ** L
    y = int((90 - LAT) / span)
    for x, east in ((2 ** (L + 1) - 1, True), (0, False)):
        step, _ = edge_step(L, x, y, east)
        worst = max(worst, abs(step))
        print(f"L{L} x{x} y{y} {'east' if east else 'west'} edge minus 2-px-in, mean over the column: {step:+.1f}")
print(f"worst {worst:.1f} (limit {LIMIT})")
sys.exit(1 if worst > LIMIT else 0)
