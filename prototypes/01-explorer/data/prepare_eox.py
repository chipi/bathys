"""EOX Sentinel-2 cloudless 2016 (EOxCloudless, CC BY 4.0) land tiles for the regions in regions.py -> raw/eox/{L}/{x}/{y}.jpg.

  python prepare_eox.py plan     list the tiles to fetch (raw/eox/plan.json)
  python prepare_eox.py fetch    download them: 3 requests in flight, a pause after each, resumable, identifies itself

Layer s2cloudless, WGS84 tile matrix set (2x1 tiles at level 0, 256 px; the same scheme as Cesium's GeographicTilingScheme):
https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless/default/WGS84/{level}/{row}/{col}.jpg
Licence per the WMTS capabilities abstract and https://cloudless.eox.at/documentation/faq.html: "the 2016 vintage is published
under the CC BY 4.0 license ... Commercial apps may access the free 2016 endpoint under CC BY 4.0, provided traffic is reasonable."
Attribution: EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016).
Only tiles that touch land are fetched (the sea is drawn from bathymetry); the raw tiles stay in raw/ and are never served.
"""
import json, sys, time, urllib.request
from pathlib import Path
import numpy as np
import prepare_osm as osm
from regions import REGIONS

HERE = Path(__file__).parent
ED = HERE / "raw" / "eox"
URL = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless/default/WGS84/{L}/{y}/{x}.jpg"
UA = "bathys-prototype (derived self-hosted tiles; contact via repo owner)"


def tiles_for(r, L):
    import shapely
    from scipy.ndimage import binary_dilation
    w, e, s, n = r["box"]; span = 180 / 2 ** L
    x0, x1 = int((w + 180) / span), int((e + 180) / span); y0, y1 = int((90 - n) / span), int((90 - s) / span)
    x1 = min(x1, 2 ** (L + 1) - 1); y1 = min(y1, 2 ** L - 1)    # a box edge at 180 (Fiji) must not name a column past the grid
    H, W = y1 - y0 + 1, x1 - x0 + 1
    land = np.zeros((H, W), bool); coast = np.zeros((H, W), bool)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            b = (-180 + x * span, 90 - (y + 1) * span, -180 + (x + 1) * span, 90 - y * span)
            g = osm.geoms(*b)
            if len(g) == 0:
                continue
            land[y - y0, x - x0] = True
            if r["s2_band"] and L == r["s2_max"]:
                coast[y - y0, x - x0] = bool(shapely.intersects(shapely.boundary(g), shapely.box(*b)).any())
    if r["s2_band"] and L == r["s2_max"]:
        land &= binary_dilation(coast, iterations=r["s2_band"])
    if r.get("reef"):
        land |= shallow(x0, y0, W, H, span)
    return [(L, int(x0 + i), int(y0 + j)) for j, i in zip(*np.nonzero(land))]


def shallow(x0, y0, W, H, span, k=6):
    """Tiles (H x W, from x0, y0) with GEBCO seafloor shallower than REEF_DEPTH at any of k x k points inside: the reef tiles."""
    import prepare as P
    from regions import REEF_DEPTH
    out = np.zeros((H, W), bool)
    f = (np.arange(k) + 0.5) / k
    for j in range(H):
        lon = -180 + (x0 + np.arange(W)[:, None] + f[None, :]) * span
        lat = 90 - (y0 + j + f) * span
        LON, LAT = np.meshgrid(lon.ravel(), lat)
        h = P.sample(LON, LAT, span / k).reshape(k, W, k)
        out[j] = ((h < 0) & (h > -REEF_DEPTH)).any(axis=(0, 2))
    return out


def plan():
    out = {}
    for name, r in REGIONS.items():
        if r["s2_max"] is None:
            continue
        out[name] = {str(L): tiles_for(r, L) for L in range(6, r["s2_max"] + 1)}
        print(name, {L: len(v) for L, v in out[name].items()}, flush=True)
    ED.mkdir(parents=True, exist_ok=True)
    allt = sorted({tuple(t) for v in out.values() for l in v.values() for t in l})
    (ED / "plan.json").write_text(json.dumps(allt))
    (ED / "plan_by_region.json").write_text(json.dumps({n: sorted({tuple(t) for l in v.values() for t in l}) for n, v in out.items()}))
    print("unique tiles", len(allt))


def one(t):
    L, x, y = t
    p = ED / str(L) / str(x) / f"{y}.jpg"
    if p.exists() or p.with_suffix(".empty").exists():
        return 0, 0
    p.parent.mkdir(parents=True, exist_ok=True)
    for attempt in range(6):
        try:
            req = urllib.request.Request(URL.format(L=L, x=x, y=y), headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = resp.read()
            if data[:4] == b"\x89PNG":     # EOX answers a 1-bit PNG for a tile without data
                p.with_suffix(".empty").write_bytes(b""); time.sleep(0.12)
                return len(data), 1
            assert data[:2] == b"\xff\xd8", "not a JPEG"
            p.with_suffix(".tmp").write_bytes(data); p.with_suffix(".tmp").rename(p)
            time.sleep(0.12)
            return len(data), 1
        except Exception as ex:
            time.sleep(5 * (attempt + 1))
            err = ex
    print("FAILED", t, err, flush=True)
    return 0, 0


def fetch(only=None):
    """only: region names; fetch just their tiles (plan_by_region.json), so regions already on disk are not requested again."""
    from concurrent.futures import ThreadPoolExecutor
    if only is None:
        allt = [tuple(t) for t in json.loads((ED / "plan.json").read_text())]
    else:
        by = json.loads((ED / "plan_by_region.json").read_text())
        allt = sorted({tuple(t) for n in only for t in by[n]})
    allt.sort()
    tot = n = 0; t0 = time.time()
    with ThreadPoolExecutor(3) as ex:
        for b, k in ex.map(one, allt):
            tot += b; n += k
            if k and n % 500 == 0:
                print(f"{n} fetched, {tot / 1e6:.0f} MB, {n / (time.time() - t0):.1f} tiles/s", flush=True)
    print("done", n, "tiles", tot / 1e6, "MB")


if __name__ == "__main__":
    only = next((a.split("=", 1)[1].split(",") for a in sys.argv if a.startswith("--only=")), None)
    if only is not None and not set(only) <= set(REGIONS):
        sys.exit(f"--only: unknown region(s) {sorted(set(only) - set(REGIONS))}")
    if sys.argv[1] == "fetch":
        fetch(only)
    else:
        {"plan": plan}[sys.argv[1]]()
