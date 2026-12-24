# Side-on profiles (depth against distance) of the Copernicus Marine fields in tiles/water, for the mockup's map use cases.
# Each profile is one PNG (the field; seafloor and land from the GEBCO 2026 grid of the area, which is finer than the model's) plus a JSON with its axes, so the page draws labels and callouts
# in HTML. Colours are the prototype's own ramps (shared/water.js LAYERS).
#   .venv/bin/python sections.py <out dir>
import json
import sys
from pathlib import Path

import numpy as np
import rasterio
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).parent
WATER = HERE / "tiles" / "water"
NODATA = -32768
RAMPS = {
    "temperature": dict(lo=0, hi=30, mode="lin", stops=[[0, [52, 20, 110]], [0.133, [50, 70, 190]], [0.267, [40, 140, 215]], [0.4, [40, 190, 200]],
                         [0.533, [90, 210, 130]], [0.667, [200, 225, 70]], [0.8, [250, 190, 50]], [0.9, [240, 110, 40]], [1, [190, 30, 40]]]),
    "salinity": dict(lo=34, hi=39, mode="lin", stops=[[0, [40, 30, 110]], [0.25, [30, 90, 170]], [0.5, [40, 170, 170]], [0.75, [160, 220, 110]], [1, [250, 250, 150]]]),
    "chlorophyll": dict(lo=0.01, hi=3, mode="log", stops=[[0, [20, 40, 90]], [0.3, [30, 110, 120]], [0.6, [90, 190, 80]], [1, [230, 240, 80]]]),
}
# name: layer, area, latitude of the west-east line, lon range, max depth (m)
SECTIONS = {
    "section-gibraltar-salinity": ("salinity", "gibraltar", 35.95, (-7.5, -4.5), 1000),
    "section-azores-temperature": ("temperature", "azores", 37.0, (-32.0, -26.0), 4500),
    "section-azores-chlorophyll": ("chlorophyll", "azores", 37.0, (-32.0, -26.0), 200),
}
W, H = 1600, 640


def field(man, layer, area):
    if layer == "temperature":
        g = man["areas"][area]
        n = len(g["depths"]) * g["nlat"] * g["nlon"]
        arr = np.fromfile(WATER / f"{area}.bin", dtype="<i2")[:n]
        return g, arr, 100.0, False
    L = man["layers"][layer]
    g = L["areas"][area]
    return g, np.fromfile(WATER / f"{area}_{L['suffix']}.bin", dtype="<i2"), float(L["scale"]), bool(L.get("log10"))


def colour(t, stops):
    out = np.zeros(t.shape + (3,), np.float32)
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        m = (t >= a) & (t <= b)
        f = ((t - a) / (b - a))[m][:, None]
        out[m] = np.array(ca) * (1 - f) + np.array(cb) * f
    return out


def main(out):
    out.mkdir(parents=True, exist_ok=True)
    man = json.loads((WATER / "manifest.json").read_text())
    for name, (layer, area, lat, (lon0, lon1), dmax) in SECTIONS.items():
        g, arr, scale, log10 = field(man, layer, area)
        nl, nj, ni = len(g["depths"]), g["nlat"], g["nlon"]
        a = arr.reshape(nl, nj, ni).astype(np.float32)
        valid = arr.reshape(nl, nj, ni) != NODATA
        depths = np.array(g["depths"])
        lons = np.linspace(lon0, lon1, W)
        fx = np.clip((lons - g["lon0"]) / g["dlon"], 0, ni - 1)
        fy = float(np.clip((lat - g["lat0"]) / g["dlat"], 0, nj - 1))
        j = int(round(fy))
        i0 = np.floor(fx).astype(int).clip(0, ni - 2)
        tx = fx - i0
        zs = np.linspace(0, dmax, H)
        li = np.searchsorted(depths, zs).clip(1, nl - 1)
        tz = ((zs - depths[li - 1]) / (depths[li] - depths[li - 1])).clip(0, 1)
        img = np.zeros((H, W, 3), np.float32)
        sea = np.zeros((H, W), bool)
        R = RAMPS[layer]
        for r in range(H):
            v = np.zeros(W, np.float32)
            w = np.zeros(W, np.float32)
            for dl, wz in ((li[r] - 1, 1 - tz[r]), (li[r], tz[r])):
                for di, wx in ((i0, 1 - tx), (i0 + 1, tx)):
                    ok = valid[dl, j, di]
                    ww = wz * wx * ok
                    v += a[dl, j, di] * ww
                    w += ww
            nearest_ok = valid[li[r] - 1 if tz[r] < 0.5 else li[r], j, np.rint(fx).astype(int)]
            m = (w > 0) & nearest_ok
            val = np.where(m, v / np.maximum(w, 1e-9) / scale, np.nan)
            if log10:
                val = 10 ** val
            t = (np.log(val) - np.log(R["lo"])) / (np.log(R["hi"]) - np.log(R["lo"])) if R["mode"] == "log" else (val - R["lo"]) / (R["hi"] - R["lo"])
            img[r] = colour(np.nan_to_num(np.clip(t, 0, 1)), R["stops"])
            sea[r] = m
        # The model's own seabed is 1/12 degree stairs: fill its gaps from the nearest value, then cut sea and land by GEBCO.
        tif = next((HERE / "raw" / area).glob("gebco_2026_n*.tif"))
        with rasterio.open(tif) as ds:
            elev = np.array([v[0] for v in ds.sample([(lo, lat) for lo in lons])], np.float32)
        near = ndimage.distance_transform_edt(~sea, return_distances=False, return_indices=True)
        img = img[near[0], near[1]]
        below = zs[:, None] > -elev[None, :]
        img[below] = (6, 12, 20)
        land = elev > 0
        img[:, land] = (6, 12, 20)
        meta_land = [round(float(x)) for x in elev[:: max(1, W // 400)]]
        Image.fromarray(img.astype(np.uint8)).save(out / f"{name}.png")
        meta = dict(layer=layer, area=area, lat=lat, lon=[lon0, lon1], dmax=dmax, km=round(111.32 * np.cos(np.radians(lat)) * (lon1 - lon0)),
                    date=man["date"], product=man["product"], doi=man["doi"], unit={"temperature": "°C", "salinity": "PSU", "chlorophyll": "mg/m³"}[layer],
                    ramp=R, gebco=meta_land, gebco_step=max(1, W // 400))
        (out / f"{name}.json").write_text(json.dumps(meta))
        print(name, "sea", round(float(sea.mean()), 3), "km", meta["km"])


if __name__ == "__main__":
    main(Path(sys.argv[1]))
