# The water column under one point, from the Copernicus Marine model (tiles/water), as an SVG for the mockup's Globe page: a band
# coloured by temperature from the surface to the seabed (GEBCO 2026 of the area), depth ticks, and the viewer's depth marked.
#   .venv/bin/python water_column.py <lon> <lat> <viewer depth m> <out svg>
import json
import sys
from pathlib import Path

import numpy as np
import rasterio

HERE = Path(__file__).parent
WATER = HERE / "tiles" / "water"
NODATA = -32768
STOPS = [[0, [52, 20, 110]], [0.133, [50, 70, 190]], [0.267, [40, 140, 215]], [0.4, [40, 190, 200]], [0.533, [90, 210, 130]],
         [0.667, [200, 225, 70]], [0.8, [250, 190, 50]], [0.9, [240, 110, 40]], [1, [190, 30, 40]]]   # shared/water.js temperature
W, H, TOP, BOT, X0, BW = 1600, 1000, 80, 80, 560, 240


def colour(t):
    t = min(1.0, max(0.0, t / 30.0))
    for (a, ca), (b, cb) in zip(STOPS, STOPS[1:]):
        if t <= b:
            f = (t - a) / (b - a)
            return "rgb(%d,%d,%d)" % tuple(round(ca[i] * (1 - f) + cb[i] * f) for i in range(3))
    return "rgb(190,30,40)"


def main(lon, lat, viewer, out):
    man = json.loads((WATER / "manifest.json").read_text())
    g = man["areas"]["azores"]
    nl, nj, ni = len(g["depths"]), g["nlat"], g["nlon"]
    t = np.fromfile(WATER / "azores.bin", dtype="<i2")[: nl * nj * ni].reshape(nl, nj, ni)
    j = int(round((lat - g["lat0"]) / g["dlat"])); i = int(round((lon - g["lon0"]) / g["dlon"]))
    col = t[:, j, i]; ok = col != NODATA
    depths, temps = np.array(g["depths"])[ok], col[ok] / 100.0
    with rasterio.open(next((HERE / "raw" / "azores").glob("gebco_2026_n*.tif"))) as ds:
        floor = -float(next(ds.sample([(lon, lat)]))[0])
    y = lambda d: TOP + (H - TOP - BOT) * d / floor
    bands = []
    edges = np.concatenate([[0], (depths[1:] + depths[:-1]) / 2, [min(floor, depths[-1] + 100)]])
    for k, tk in enumerate(temps):
        a, b = edges[k], min(edges[k + 1], floor)
        if a < floor:
            bands.append(f'<rect x="{X0}" y="{y(a):.1f}" width="{BW}" height="{max(0.5, y(b) - y(a)):.1f}" fill="{colour(tk)}"/>')
    if edges[len(temps)] < floor:
        bands.append(f'<rect x="{X0}" y="{y(edges[len(temps)]):.1f}" width="{BW}" height="{y(floor) - y(edges[len(temps)]):.1f}" fill="#0b1626"/>'
                     f'<text x="{X0 + BW + 24}" y="{(y(edges[len(temps)]) + y(floor)) / 2 + 12:.1f}" fill="#9db3bf" font-size="30">no model value this deep</text>')
    ticks = "".join(f'<line x1="{X0 - 14}" y1="{y(d):.1f}" x2="{X0}" y2="{y(d):.1f}" stroke="#9db3bf"/>'
                    f'<text x="{X0 - 24}" y="{y(d) + 5:.1f}" fill="#9db3bf" font-size="34" text-anchor="end">{d:,} m</text>'
                    for d in range(0, int(floor), 500))
    labels = ""
    for d in (10, 200, 500, 1000, 2000):
        if d < depths[-1] and d < floor:
            labels += f'<text x="{X0 + BW + 24}" y="{y(d) + 7:.1f}" fill="#e6f4f7" font-size="36">{np.interp(d, depths, temps):.1f} °C</text>'
    here = f'<line x1="{X0 - 40}" y1="{y(viewer):.1f}" x2="{X0 + BW + 40}" y2="{y(viewer):.1f}" stroke="#ffffff" stroke-width="2" stroke-dasharray="8 6"/>' \
           f'<text x="{X0 + BW + 60}" y="{y(viewer) - 14:.1f}" fill="#ffffff" font-size="36" font-weight="600">You are here, {viewer:,.0f} m</text>'
    seabed = f'<path d="M{X0 - 120},{y(floor):.1f} L{X0 + BW + 120},{y(floor):.1f} L{X0 + BW + 120},{H} L{X0 - 120},{H} Z" fill="#2a3440"/>' \
             f'<text x="{X0 + BW + 24}" y="{y(floor) + 34:.1f}" fill="#9db3bf" font-size="34">Seabed, {floor:,.0f} m</text>'
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="Figtree, system-ui, sans-serif" role="img" aria-label="The water column under the viewer south-west of the Azores, coloured by temperature: about {temps[0]:.0f} degrees at the surface, cooling to about {np.interp(min(2000, depths[-1]), depths, temps):.0f} degrees at 2,000 m, the seabed at {floor:,.0f} m">
<rect width="{W}" height="{H}" fill="#050b14"/>{"".join(bands)}{seabed}{ticks}{labels}{here}
<text x="{X0 + BW / 2}" y="{TOP - 24}" fill="#9db3bf" font-size="34" text-anchor="middle">Surface</text>
</svg>'''
    Path(out).write_text(svg)
    print(f"floor {floor:.0f} m, surface {temps[0]:.1f} C, at viewer {np.interp(viewer, depths, temps):.1f} C, model levels {len(temps)}, date {man['date']}")


if __name__ == "__main__":
    main(float(sys.argv[1]), float(sys.argv[2]), float(sys.argv[3]), sys.argv[4])
