# One Argo temperature profile drawn over the Copernicus Marine model's profile at the same place, as an SVG for the mockup's
# map use cases (web/mockup/img/uc, kept out of git). Pressure in dbar is taken as depth in metres (within about 1 % above 2,000 m).
#   .venv/bin/python argo_vs_model.py <argo json from Argovis> <out dir>
import json
import sys
from pathlib import Path

import numpy as np

WATER = Path(__file__).parent / "tiles" / "water"
NODATA = -32768
W, H, L, R, T, B = 720, 560, 64, 24, 28, 48
TMAX, DMAX = 22.0, 2000.0


def model_profile(lat, lon):
    man = json.loads((WATER / "manifest.json").read_text())
    g = man["areas"]["azores"]
    nl, nj, ni = len(g["depths"]), g["nlat"], g["nlon"]
    t = np.fromfile(WATER / "azores.bin", dtype="<i2")[: nl * nj * ni].reshape(nl, nj, ni)
    j = int(round((lat - g["lat0"]) / g["dlat"])); i = int(round((lon - g["lon0"]) / g["dlon"]))
    col = t[:, j, i]
    keep = col != NODATA
    return np.array(g["depths"])[keep], col[keep] / 100.0, man["date"], (g["lat0"] + j * g["dlat"], g["lon0"] + i * g["dlon"])


def path(d, t):
    pts = [(L + (W - L - R) * x / TMAX, T + (H - T - B) * y / DMAX) for x, y in zip(t, d) if y <= DMAX]
    return "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)


def main(argo_file, out):
    a = json.loads(Path(argo_file).read_text())
    p = a["profiles"][0]
    lv = np.array(p["levels"], dtype=float)
    ad, at = lv[:, 0], lv[:, 1]
    md, mt, mdate, (mlat, mlon) = model_profile(p["lat"], p["lon"])
    grid = "".join(f'<line x1="{L + (W - L - R) * x / TMAX:.1f}" y1="{T}" x2="{L + (W - L - R) * x / TMAX:.1f}" y2="{H - B}" stroke="#9db3bf" stroke-opacity=".18"/>'
                   f'<text x="{L + (W - L - R) * x / TMAX:.1f}" y="{H - B + 18}" fill="#9db3bf" font-size="12" text-anchor="middle">{x} °C</text>' for x in range(0, 21, 5))
    grid += "".join(f'<line x1="{L}" y1="{T + (H - T - B) * y / DMAX:.1f}" x2="{W - R}" y2="{T + (H - T - B) * y / DMAX:.1f}" stroke="#9db3bf" stroke-opacity=".18"/>'
                    f'<text x="{L - 8}" y="{T + (H - T - B) * y / DMAX + 4:.1f}" fill="#9db3bf" font-size="12" text-anchor="end">{y:,} m</text>' for y in range(0, 2001, 500))
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="Figtree, system-ui, sans-serif" role="img" aria-label="Temperature against depth: an Argo float's measurements and the model's profile at the same place lie almost on top of each other, warm at the surface and cooling quickly through the top 1,000 m">
<rect width="{W}" height="{H}" fill="#050b14"/>{grid}
<path d="{path(md, mt)}" fill="none" stroke="#3fd0e0" stroke-width="7" stroke-opacity=".35" stroke-linejoin="round"/>
<path d="{path(ad, at)}" fill="none" stroke="#ffb86b" stroke-width="2"/>
<g font-size="13"><rect x="{W - R - 250}" y="{T + 330}" width="12" height="3" fill="#ffb86b"/><text x="{W - R - 232}" y="{T + 335}" fill="#e6f4f7">Argo float {p["platform_number"]}, {p["time"][:10]}</text>
<rect x="{W - R - 250}" y="{T + 352}" width="12" height="6" fill="#3fd0e0" fill-opacity=".5"/><text x="{W - R - 232}" y="{T + 358}" fill="#e6f4f7">Model, {mdate}</text></g>
</svg>'''
    out = Path(out); out.mkdir(parents=True, exist_ok=True)
    (out / "argo-vs-model.svg").write_text(svg)
    at_m = {d: float(np.interp(d, ad, at)) for d in (10, 100, 500, 1000, 1500)}
    mt_m = {d: float(np.interp(d, md, mt)) for d in (10, 100, 500, 1000, 1500)}
    meta = dict(platform=p["platform_number"], cycle=p["cycle_number"], time=p["time"], lat=p["lat"], lon=p["lon"], data_mode="real-time",
                model_date=mdate, model_cell=[round(mlat, 3), round(mlon, 3)], argo_at=at_m, model_at=mt_m)
    (out / "argo-vs-model.json").write_text(json.dumps(meta))
    for d in at_m:
        print(f"{d:>5} m  Argo {at_m[d]:5.2f}  model {mt_m[d]:5.2f}  diff {at_m[d] - mt_m[d]:+.2f}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
