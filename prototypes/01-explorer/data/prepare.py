"""Fetch GEBCO 2026 cuts for the three prototype areas (no account) and write
Terrarium PNG tiles for both engines.

  tiles/terrarium/{z}/{x}/{y}.png   web-mercator XYZ, 256 px  (MapLibre)
  tiles/geo/{z}/{x}/{y}.png         geographic scheme, 65x65  (CesiumJS heightmap)
  tiles/manifest.json               areas, zoom ranges, tile counts, bytes

GEBCO download app API (https://download.gebco.net/api/*) is public: POST a basket,
poll status, GET the zip. GEBCO Compilation Group (2026). GEBCO 2026 Grid.
doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa. Not for navigation.
"""
import io, json, math, sys, time, urllib.request, zipfile
from pathlib import Path
import numpy as np
import rasterio
from PIL import Image

HERE = Path(__file__).parent
RAW = HERE / "raw"
OUT = HERE / "tiles"
API = "https://download.gebco.net/api"
NODATA_M = -3000.0  # drawn where no cut exists, below the sea-surface plane

AREAS = {
    "azores": dict(west=-32.0, east=-26.0, south=36.0, north=40.0),
    "challenger": dict(west=141.0, east=143.5, south=10.5, north=12.5),
    "gibraltar": dict(west=-7.5, east=-4.5, south=35.0, north=37.0),
}
MERC_ZOOMS = range(0, 10)
GEO_LEVELS = range(0, 10)


def http(url, data=None):
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json", "User-Agent": "bathys-prototype"})
    return urllib.request.urlopen(req, timeout=120).read()


def fetch(name, a):
    d = RAW / name
    if list(d.glob("*.tif")):
        return d
    d.mkdir(parents=True, exist_ok=True)
    body = {"id": "0", "email": None, "submission_date": "2023-08-28T16:59:39.220334", "processing_status": "new",
            "items": [{"id": 0, "grid_id": 1, "data_source_ids": [1, 3], "formats": [2],
                       "left": a["west"], "right": a["east"], "top": a["north"], "bottom": a["south"]}]}
    bid = json.loads(http(f"{API}/queue", json.dumps(body).encode()))["basketId"]
    for _ in range(120):
        st = json.loads(http(f"{API}/queue/status/{bid}"))["status"]
        if st == "finished":
            break
        time.sleep(3)
    else:
        sys.exit(f"{name}: basket {bid} did not finish")
    z = zipfile.ZipFile(io.BytesIO(http(f"{API}/queue/download/{bid}")))
    z.extractall(d)
    (d / "basket.txt").write_text(bid)
    return d


class Cut:
    def __init__(self, tif):
        with rasterio.open(tif) as ds:
            self.z = ds.read(1).astype("float32")
            t = ds.transform
            self.x0, self.dx = t.c, t.a  # pixel-edge origin
            self.y0, self.dy = t.f, t.e  # dy negative
            self.h, self.w = self.z.shape
        self.west, self.east = self.x0, self.x0 + self.dx * self.w
        self.north, self.south = self.y0, self.y0 + self.dy * self.h

    def sample(self, lon, lat):
        """Bilinear on pixel centres; returns (values, inside mask)."""
        fx = (lon - self.x0) / self.dx - 0.5
        fy = (lat - self.y0) / self.dy - 0.5
        inside = (fx >= 0) & (fx <= self.w - 1) & (fy >= 0) & (fy <= self.h - 1)
        fxc = np.clip(fx, 0, self.w - 1.001)
        fyc = np.clip(fy, 0, self.h - 1.001)
        x0 = fxc.astype(int); y0 = fyc.astype(int)
        tx = fxc - x0; ty = fyc - y0
        z = self.z
        v = (z[y0, x0] * (1 - tx) * (1 - ty) + z[y0, x0 + 1] * tx * (1 - ty)
             + z[y0 + 1, x0] * (1 - tx) * ty + z[y0 + 1, x0 + 1] * tx * ty)
        return v, inside


def height(cuts, lon, lat):
    out = np.full(lon.shape, NODATA_M, dtype="float32")
    hit = np.zeros(lon.shape, bool)
    for c in cuts:
        v, ins = c.sample(lon, lat)
        m = ins & ~hit
        out[m] = v[m]; hit |= m
    return out, hit


def terrarium(h):
    v = np.clip(h + 32768.0, 0, 65535.99)
    r = np.floor(v / 256); g = np.floor(v % 256); b = np.floor((v - np.floor(v)) * 256)
    return Image.fromarray(np.stack([r, g, b], -1).astype("uint8"), "RGB")


def merc_lat(y_norm):
    return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y_norm))))


def write(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, optimize=True)
    return path.stat().st_size


def main():
    skip = "--skip-fetch" in sys.argv
    RAW.mkdir(exist_ok=True)
    cuts, info = [], {}
    for n, a in AREAS.items():
        d = fetch(n, a) if not skip or not list((RAW / n).glob("*.tif")) else RAW / n
        tif = next(p for p in d.glob("*.tif") if "tid" not in p.name.lower())
        c = Cut(tif); cuts.append(c)
        info[n] = dict(bounds=[a["west"], a["south"], a["east"], a["north"]], file=str(tif.relative_to(HERE)),
                       shape=[c.h, c.w], min_m=float(c.z.min()), max_m=float(c.z.max()),
                       raw_bytes=sum(p.stat().st_size for p in d.glob("*.tif")))
    stats = {"terrarium": {}, "geo": {}}
    # web-mercator XYZ
    for z in MERC_ZOOMS:
        n = 2 ** z; cnt = 0; size = 0
        for a in AREAS.values():
            x0 = int((a["west"] + 180) / 360 * n); x1 = int((a["east"] + 180) / 360 * n)
            def ty(lat):
                s = math.sin(math.radians(lat)); return int((0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n)
            for x in range(max(x0, 0), min(x1, n - 1) + 1):
                for y in range(max(ty(a["north"]), 0), min(ty(a["south"]), n - 1) + 1):
                    p = OUT / "terrarium" / str(z) / str(x) / f"{y}.png"
                    if p.exists():
                        continue
                    px = (np.arange(256) + 0.5) / 256
                    lon = (x + px) / n * 360 - 180
                    lat = np.array([merc_lat((y + q) / n) for q in px])
                    LON, LAT = np.meshgrid(lon, lat)
                    h, hit = height(cuts, LON, LAT)
                    if not hit.any():
                        continue
                    size += write(terrarium(h), p); cnt += 1
        stats["terrarium"][z] = dict(tiles=cnt, bytes=size)
    # geographic (Cesium GeographicTilingScheme: 2x1 at level 0, x from west, y from north)
    for L in GEO_LEVELS:
        nx, ny = 2 ** (L + 1), 2 ** L; span = 180 / ny; cnt = 0; size = 0
        for a in AREAS.values():
            for x in range(int((a["west"] + 180) / span), int((a["east"] + 180) / span) + 1):
                for y in range(int((90 - a["north"]) / span), int((90 - a["south"]) / span) + 1):
                    if x >= nx or y >= ny:
                        continue
                    p = OUT / "geo" / str(L) / str(x) / f"{y}.png"
                    if p.exists():
                        continue
                    west = -180 + x * span; north = 90 - y * span
                    lon = west + np.arange(65) / 64 * span
                    lat = north - np.arange(65) / 64 * span
                    LON, LAT = np.meshgrid(lon, lat)
                    h, hit = height(cuts, LON, LAT)
                    if not hit.any():
                        continue
                    size += write(terrarium(h), p); cnt += 1
        stats["geo"][L] = dict(tiles=cnt, bytes=size)
    (OUT / "manifest.json").write_text(json.dumps(dict(
        areas=info, nodata_m=NODATA_M, merc_maxzoom=max(MERC_ZOOMS), geo_maxlevel=max(GEO_LEVELS), stats=stats,
        credit="GEBCO Compilation Group (2026) GEBCO 2026 Grid (doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa). Not for navigation."), indent=1))
    for k, v in stats.items():
        print(k, "tiles", sum(s["tiles"] for s in v.values()), "MB", round(sum(s["bytes"] for s in v.values()) / 1e6, 2))


if __name__ == "__main__":
    main()
