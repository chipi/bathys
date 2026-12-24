"""Write Terrarium PNG tiles for both engines from the full GEBCO 2026 grid.

  1. raw/global/tif/*.tif (8 GeoTIFFs, from the 4 GB GEBCO zip) -> raw/global/pyr/: full-res int16
     mosaic plus area-mean pyramid (factors 2..64, float32).
  2. Global tiles at coarse zoom (mercator z0-6, geographic levels 0-6), sampled from the pyramid.
  3. The three detailed areas (Azores, Challenger Deep, Gibraltar) at z7-9 / levels 7-9, from the
     full-res grid, so there are no cliffs at their edges.
  The three small cuts fetched from the GEBCO download app (no account) are the same data;
  they are kept in raw/<area>/ for their TID (measured/interpolated) grids and as a cross-check.
  4. `python prepare.py landmask`: the global GEBCO TID grid (CEDA, gebco_2026_tid_geotiff.zip, 94 MB, unzipped into
     raw/global_tid/tif/) -> land mask pyramid (TID 0 = land). compose() uses it instead of h > 0. Inside the three areas the
     cuts' TID marks interpolated seabed (TID 40-47), which is desaturated (INTERP_DESAT).
  5. `python prepare.py imagery 8 9` (colour + hillshade WebP, geographic) and `python prepare.py landrel` (muted land overlay).

  tiles/terrarium/{z}/{x}/{y}.png   web-mercator XYZ, 256 px  (MapLibre)
  tiles/geo/{z}/{x}/{y}.png         geographic scheme, 65x65  (CesiumJS heightmap)
  tiles/manifest.json               areas, zoom ranges, tile counts, bytes

GEBCO download app API (https://download.gebco.net/api/*) is public: POST a basket,
poll status, GET the zip. GEBCO Compilation Group (2026). GEBCO 2026 Grid.
doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa. Not for navigation.
"""
import io, json, math, os, sys, time, urllib.request, zipfile
from pathlib import Path
import numpy as np
import rasterio
from PIL import Image

HERE = Path(__file__).parent
RAW = HERE / "raw"
OUT = HERE / "tiles"
API = "https://download.gebco.net/api"

AREAS = {
    "azores": dict(west=-32.0, east=-26.0, south=36.0, north=40.0),
    "challenger": dict(west=141.0, east=143.5, south=10.5, north=12.5),
    "gibraltar": dict(west=-7.5, east=-4.5, south=35.0, north=37.0),
}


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


WORKERS = 8            # shared machine: pool size for the long stages
GLOBAL_MAX = 6          # mercator zoom / geographic level covered everywhere
DETAIL_MAX = 9          # finest level, only inside the three areas
GDIR = RAW / "global"
TIDDIR = RAW / "global_tid"   # GEBCO type-identifier grid (TID); pyr/ holds the land fraction (TID 0), uint8 0..255
CELL = 15 / 3600        # degrees per GEBCO cell
FACTORS = [1, 2, 4, 8, 16, 32, 64]


def build_pyramid():
    pyr = GDIR / "pyr"
    pyr.mkdir(exist_ok=True)
    full = pyr / "f1.npy"
    if not full.exists():
        g = np.lib.format.open_memmap(full.with_suffix(".tmp.npy"), mode="w+", dtype="int16", shape=(43200, 86400))
        for t in sorted((GDIR / "tif").glob("*.tif")):
            n, s_, w, e = t.name.split("_")[2:6]
            row0 = int((90 - float(n[1:])) * 240); col0 = int((float(w[1:]) + 180) * 240)
            with rasterio.open(t) as ds:
                assert ds.shape == (21600, 21600), ds.shape
                for r in range(0, 21600, 2160):
                    g[row0 + r: row0 + r + 2160, col0: col0 + 21600] = ds.read(1, window=((r, r + 2160), (0, 21600)))
            print("mosaic", t.name, flush=True)
        g.flush(); del g
        full.with_suffix(".tmp.npy").rename(full)
    prev = np.load(full, mmap_mode="r")
    for f in FACTORS[1:]:
        out = pyr / f"f{f}.npy"
        if out.exists():
            prev = np.load(out, mmap_mode="r"); continue
        h, w = prev.shape[0] // 2, prev.shape[1] // 2
        m = np.lib.format.open_memmap(out.with_suffix(".tmp.npy"), mode="w+", dtype="float32", shape=(h, w))
        for r in range(0, h, 1024):
            blk = np.asarray(prev[r * 2: min(h, r + 1024) * 2], dtype="float32")
            m[r: r + blk.shape[0] // 2] = blk.reshape(blk.shape[0] // 2, 2, w, 2).mean(axis=(1, 3))
        m.flush(); del m
        out.with_suffix(".tmp.npy").rename(out)
        prev = np.load(out, mmap_mode="r")
        print("pyramid", f, flush=True)


def build_landmask():
    """GEBCO TID 0 = land. raw/global_tid/tif/*.tif (CEDA: .../gebco_2026/type_identifier_grid/geotiff/) -> raw/global_tid/pyr/f1.npy
    (uint8, 255 = land) plus area-mean pyramid f2..f64 (the land fraction of a coarser cell). Unlike h > 0 this keeps
    land below sea level (polders, Caspian shore, Dead Sea) land."""
    pyr = TIDDIR / "pyr"
    pyr.mkdir(exist_ok=True)
    full = pyr / "f1.npy"
    if not full.exists():
        g = np.lib.format.open_memmap(full.with_suffix(".tmp.npy"), mode="w+", dtype="uint8", shape=(43200, 86400))
        for t in sorted((TIDDIR / "tif").glob("*.tif")):
            n, s_, w, e = t.name.split("_")[3:7]
            row0 = int((90 - float(n[1:])) * 240); col0 = int((float(w[1:]) + 180) * 240)
            with rasterio.open(t) as ds:
                assert ds.shape == (21600, 21600), ds.shape
                for r in range(0, 21600, 2160):
                    g[row0 + r: row0 + r + 2160, col0: col0 + 21600] = (ds.read(1, window=((r, r + 2160), (0, 21600))) == 0) * 255
            print("landmask", t.name, flush=True)
        g.flush(); del g
        full.with_suffix(".tmp.npy").rename(full)
    prev = np.load(full, mmap_mode="r")
    for f in FACTORS[1:]:
        out = pyr / f"f{f}.npy"
        if out.exists():
            prev = np.load(out, mmap_mode="r"); continue
        h, w = prev.shape[0] // 2, prev.shape[1] // 2
        m = np.lib.format.open_memmap(out.with_suffix(".tmp.npy"), mode="w+", dtype="uint8", shape=(h, w))
        for r in range(0, h, 1024):
            blk = np.asarray(prev[r * 2: min(h, r + 1024) * 2], dtype="float32")
            m[r: r + blk.shape[0] // 2] = blk.reshape(blk.shape[0] // 2, 2, w, 2).mean(axis=(1, 3)).round().astype("uint8")
        m.flush(); del m
        out.with_suffix(".tmp.npy").rename(out)
        prev = np.load(out, mmap_mode="r")
        print("landmask pyramid", f, flush=True)


_G = {}


def grid(f, kind="elev"):
    if (kind, f) not in _G:
        _G[(kind, f)] = np.load((GDIR if kind == "elev" else TIDDIR) / "pyr" / f"f{f}.npy", mmap_mode="r")
    return _G[(kind, f)]


def sample(lon, lat, pix_deg, kind="elev"):
    """Bilinear sample of the area-mean pyramid; level chosen so a cell is not larger than a pixel.
    Longitude wraps, latitude clamps. Above the coarsest level, supersample."""
    f = 1
    for c in FACTORS:
        if CELL * c <= pix_deg:
            f = c
    ss = max(1, math.ceil(pix_deg / (CELL * f) / 1.5)) if f == FACTORS[-1] else 1
    g = grid(f, kind); h, w = g.shape; step = CELL * f
    acc = np.zeros(lon.shape, "float64")
    for i in range(ss):
        for j in range(ss):
            o = ((i + 0.5) / ss - 0.5) * pix_deg, ((j + 0.5) / ss - 0.5) * pix_deg
            fx = ((lon + o[0] + 180) / step - 0.5) % w
            fy = np.clip((90 - (lat + o[1])) / step - 0.5, 0, h - 1.001)
            x0 = np.minimum(fx.astype(int), w - 1); y0 = fy.astype(int); tx = fx - x0; ty = fy - y0; x1 = (x0 + 1) % w   # fx can round up to w at the antimeridian
            idx_y = np.unique(np.concatenate([y0.ravel(), (y0 + 1).ravel()]))
            lo, hi = idx_y.min(), idx_y.max() + 1
            blk = np.asarray(g[lo:hi], dtype="float32")
            y0r = y0 - lo
            acc += (blk[y0r, x0] * (1 - tx) * (1 - ty) + blk[y0r, x1] * tx * (1 - ty)
                    + blk[y0r + 1, x0] * (1 - tx) * ty + blk[y0r + 1, x1] * tx * ty)
    return (acc / (ss * ss)).astype("float32")


def terrarium(h, whole_metres):
    if whole_metres:
        h = np.round(h)
    v = np.clip(h + 32768.0, 0, 65535.99)
    r = np.floor(v / 256); g = np.floor(v % 256); b = np.floor((v - np.floor(v)) * 256)
    return Image.fromarray(np.stack([r, g, b], -1).astype("uint8"), "RGB")


def merc_lat(y_norm):
    return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y_norm))))


def write(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, compress_level=6)
    return path.stat().st_size


def merc_tile(job):
    z, x, y = job
    p = OUT / "terrarium" / str(z) / str(x) / f"{y}.png"
    n = 2 ** z
    px = (np.arange(256) + 0.5) / 256
    lon = (x + px) / n * 360 - 180
    lat = np.array([merc_lat((y + q) / n) for q in px])
    LON, LAT = np.meshgrid(lon, lat)
    h = sample(LON, LAT, 360 / (256 * n))
    return z, write(terrarium(h, z <= GLOBAL_MAX), p)


def geo_tile(job):
    L, x, y = job
    p = OUT / "geo" / str(L) / str(x) / f"{y}.png"
    span = 180 / 2 ** L
    lon = -180 + x * span + np.arange(65) / 64 * span
    lat = 90 - y * span - np.arange(65) / 64 * span
    LON, LAT = np.meshgrid(lon, lat)
    h = sample(LON, LAT, span / 64)
    return L, write(terrarium(h, L <= GLOBAL_MAX), p)


def merc_jobs():
    for z in range(0, DETAIL_MAX + 1):
        n = 2 ** z
        if z <= GLOBAL_MAX:
            for x in range(n):
                for y in range(n):
                    yield z, x, y
            continue
        seen = set()
        for a in AREAS.values():
            def ty(lat):
                s = math.sin(math.radians(lat)); return int((0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n)
            for x in range(int((a["west"] + 180) / 360 * n), int((a["east"] + 180) / 360 * n) + 1):
                for y in range(ty(a["north"]), ty(a["south"]) + 1):
                    if (x, y) not in seen:
                        seen.add((x, y)); yield z, x, y


def geo_jobs():
    for L in range(0, DETAIL_MAX + 1):
        nx, ny = 2 ** (L + 1), 2 ** L; span = 180 / ny
        if L <= GLOBAL_MAX:
            for x in range(nx):
                for y in range(ny):
                    yield L, x, y
            continue
        seen = set()
        for a in AREAS.values():
            for x in range(int((a["west"] + 180) / span), int((a["east"] + 180) / span) + 1):
                for y in range(int((90 - a["north"]) / span), int((90 - a["south"]) / span) + 1):
                    if (x, y) not in seen and x < nx and y < ny:
                        seen.add((x, y)); yield L, x, y


def main():
    from multiprocessing import Pool
    RAW.mkdir(exist_ok=True)
    info = {}
    for n, a in AREAS.items():
        d = RAW / n
        if not list(d.glob("*.tif")):
            d = fetch(n, a)
        tif = next(p for p in d.glob("*.tif") if "tid" not in p.name.lower())
        with rasterio.open(tif) as ds:
            z = ds.read(1)
        info[n] = dict(bounds=[a["west"], a["south"], a["east"], a["north"]], file=str(tif.relative_to(HERE)),
                       shape=list(z.shape), min_m=float(z.min()), max_m=float(z.max()),
                       raw_bytes=sum(p.stat().st_size for p in d.glob("*.tif")))
    build_pyramid()
    # cross-check: a cut and the global grid are the same release
    with rasterio.open(next(p for p in (RAW / "challenger").glob("*.tif") if "tid" not in p.name.lower())) as ds:
        cut = ds.read(1)
    g = grid(1)
    sub = np.asarray(g[int((90 - 12.5) * 240): int((90 - 12.5) * 240) + cut.shape[0], int((141 + 180) * 240): int((141 + 180) * 240) + cut.shape[1]])
    print("cut vs global, challenger: max abs diff", int(np.abs(sub.astype("int32") - cut).max()))
    if OUT.exists():
        import shutil; shutil.rmtree(OUT)
    stats = {"terrarium": {}, "geo": {}}
    with Pool(WORKERS) as pool:
        for key, fn, jobs in (("terrarium", merc_tile, merc_jobs()), ("geo", geo_tile, geo_jobs())):
            for z, size in pool.imap_unordered(fn, jobs, chunksize=16):
                s = stats[key].setdefault(z, dict(tiles=0, bytes=0)); s["tiles"] += 1; s["bytes"] += size
            print(key, "done", flush=True)
    (OUT / "manifest.json").write_text(json.dumps(dict(
        areas=info, global_max=GLOBAL_MAX, detail_max=DETAIL_MAX, merc_maxzoom=DETAIL_MAX, geo_maxlevel=DETAIL_MAX, stats=stats,
        credit="GEBCO Compilation Group (2026) GEBCO 2026 Grid (doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa). Not for navigation."), indent=1))
    for k, v in stats.items():
        print(k, "tiles", sum(s["tiles"] for s in v.values()), "MB", round(sum(s["bytes"] for s in v.values()) / 1e6, 2))


# Ocean depth tint, metres (negative = below sea level). The shelf gets three distinct tones, not one cyan: 0-20 m pale aqua
# to cyan, 20-50 m cyan to azure, 50-200 m azure to cobalt; below 200 m a slow darkening (the stops from -1,000 m down are monotone
# so the slope never reads lighter than the shelf). Shallow relief is carried by the hillshade (ZF_DEPTH).
STOPS = [(-11000, (8, 16, 50)), (-8000, (14, 34, 90)), (-6000, (20, 52, 120)), (-4000, (28, 76, 150)), (-2500, (36, 100, 172)),
         (-1000, (36, 104, 180)), (-500, (38, 110, 186)), (-200, (40, 118, 194)), (-100, (46, 138, 204)), (-50, (54, 158, 210)),
         (-35, (64, 176, 210)), (-20, (86, 198, 206)), (-10, (122, 212, 200)), (-5, (150, 222, 200)), (-1, (184, 230, 204))]
# Hillshade vertical scale per depth band: shallow seabed has gentle slopes, so it gets a larger factor.
ZF_DEPTH = ([-11000, -3000, -1000, -200, -20, 0], [2.0, 2.0, 4.0, 8.0, 12.0, 12.0])
LAND_HS = 0.0  # how much of the GEBCO hillshade is applied to the NASA land colour (0 = none; the topography version of the NASA image already has baked relief, a test at 0.8 added little)
SUN_AZ, SUN_ALT, ZF = math.radians(315), math.radians(45), 2.0


def tint(h):
    xs = [p[0] for p in STOPS]
    return np.stack([np.interp(h, xs, [p[1][c] for p in STOPS]) for c in range(3)], -1)


BMNG = RAW / "bmng"
BM_TILES = {"A1": (0, 0), "B1": (0, 21600), "C1": (0, 43200), "D1": (0, 64800),
            "A2": (21600, 0), "B2": (21600, 21600), "C2": (21600, 43200), "D2": (21600, 64800)}  # (row0, col0), 90x90 degrees each
_B = {}


def build_bmng():
    """NASA Blue Marble Next Generation, topography, July 2004: 8 JPEGs (21600 px = 90 degrees each, 15 arc-seconds,
    the same grid as GEBCO) -> uint8 RGB mosaic raw/bmng/pyr/f1.npy plus area-mean pyramid f2..f64."""
    pyr = BMNG / "pyr"; pyr.mkdir(exist_ok=True)
    full = pyr / "f1.npy"
    if not full.exists():
        Image.MAX_IMAGE_PIXELS = None
        g = np.lib.format.open_memmap(pyr / "f1.tmp.npy", mode="w+", dtype="uint8", shape=(43200, 86400, 3))
        for name, (r0, c0) in BM_TILES.items():
            g[r0: r0 + 21600, c0: c0 + 21600] = np.asarray(Image.open(BMNG / f"world.topo.200407.{name}.jpg").convert("RGB"))
            print("bmng mosaic", name, flush=True)
        g.flush(); del g
        (pyr / "f1.tmp.npy").rename(full)
    prev = np.load(full, mmap_mode="r")
    for f in FACTORS[1:]:
        out = pyr / f"f{f}.npy"
        if not out.exists():
            h, w = prev.shape[0] // 2, prev.shape[1] // 2
            m = np.lib.format.open_memmap(pyr / "tmp.npy", mode="w+", dtype="uint8", shape=(h, w, 3))
            for r in range(0, h, 512):
                blk = np.asarray(prev[r * 2: min(h, r + 512) * 2], dtype="float32")
                m[r: r + blk.shape[0] // 2] = blk.reshape(blk.shape[0] // 2, 2, w, 2, 3).mean(axis=(1, 3)).round().astype("uint8")
            m.flush(); del m
            (pyr / "tmp.npy").rename(out); print("bmng pyramid", f, flush=True)
        prev = np.load(out, mmap_mode="r")


def sample_rgb(lon, lat, pix_deg):
    f = 1
    for c in FACTORS:
        if CELL * c <= pix_deg:
            f = c
    if f not in _B:
        _B[f] = np.load(BMNG / "pyr" / f"f{f}.npy", mmap_mode="r")
    g = _B[f]; h, w = g.shape[:2]; step = CELL * f
    ss = max(1, math.ceil(pix_deg / (CELL * f) / 1.5)) if f == FACTORS[-1] else 1
    acc = np.zeros(lon.shape + (3,), "float64")
    for i in range(ss):
        for j in range(ss):
            o = ((i + 0.5) / ss - 0.5) * pix_deg, ((j + 0.5) / ss - 0.5) * pix_deg
            fx = ((lon + o[0] + 180) / step - 0.5) % w
            fy = np.clip((90 - (lat + o[1])) / step - 0.5, 0, h - 1.001)
            x0 = fx.astype(int); y0 = fy.astype(int); tx = (fx - x0)[..., None]; ty = (fy - y0)[..., None]; x1 = (x0 + 1) % w
            lo = y0.min(); hi = y0.max() + 2
            blk = np.asarray(g[lo:hi], dtype="float32"); y0r = y0 - lo
            acc += (blk[y0r, x0] * (1 - tx) * (1 - ty) + blk[y0r, x1] * tx * (1 - ty) + blk[y0r + 1, x0] * (1 - tx) * ty + blk[y0r + 1, x1] * tx * ty)
    return acc / (ss * ss)


INTERP_DESAT = 0.6   # how much colour the seabed loses where GEBCO has no sounding (TID 40-47, interpolated)
INTERP_MAX_PIX = 0.0056  # degrees: the flag is only meaningful at the detailed area levels (7-9), and only inside the areas
_T = {}


def interp_frac(LON, LAT):
    """Fraction (0..1) of interpolated (TID 40-47) seabed at each point, inside the three detailed areas; 0 elsewhere.
    From the per-area GEBCO cuts (raw/<area>/*tid*.tif, same 15 arc-second grid), bilinear."""
    out = np.zeros(LON.shape, "float32")
    for n, a in AREAS.items():
        if n not in _T:
            f = next(p for p in (RAW / n).glob("*tid*.tif"))
            with rasterio.open(f) as ds:
                _T[n] = ((ds.read(1) >= 40) & (ds.read(1) <= 47)).astype("float32")
        t = _T[n]; h, w = t.shape
        inside = (LON >= a["west"]) & (LON <= a["east"]) & (LAT >= a["south"]) & (LAT <= a["north"])
        if not inside.any():
            continue
        fx = np.clip((LON - a["west"]) / CELL - 0.5, 0, w - 1.001); fy = np.clip((a["north"] - LAT) / CELL - 0.5, 0, h - 1.001)
        x0 = fx.astype(int); y0 = fy.astype(int); tx = fx - x0; ty = fy - y0
        v = t[y0, x0] * (1 - tx) * (1 - ty) + t[y0, x0 + 1] * tx * (1 - ty) + t[y0 + 1, x0] * (1 - tx) * ty + t[y0 + 1, x0 + 1] * tx * ty
        out = np.where(inside, v, out)
    return out


# ---- sharper sources (EMODnet DTM, OSM land polygons, EOX Sentinel-2 cloudless 2016) ------------------------------------------------
import prepare_osm as OSM
import prepare_emodnet as EM
from regions import REGIONS, S2_FEATHER, S2_MATCH_ZONE, edge_distance

OSM_MAX_PIX = 0.0057            # degrees per pixel: the OSM land mask is used from geographic level 7 (0.0055) up
EOXDIR = RAW / "eox"
_EMOD = (EM.ED / "w16.npy").exists()


def elev(LON, LAT, pix):
    """GEBCO heights, blended into the EMODnet DTM 2024 where it is fetched (weight 0 at the coverage edge, 1 about 16 km inside).
    Where the DTM has no value it is land, and GEBCO stays in charge there, but not below sea level: an island smaller than a
    GEBCO cell (Big Brother, Red Sea) is sea in GEBCO, and its depth drew the island as a crater inside its reef."""
    h = sample(LON, LAT, pix)
    if _EMOD and pix <= 16 * EM.RES:
        w = EM.weight(LON, LAT)
        if w.max() > 0:
            he, v = EM.sample(LON, LAT, pix)
            v = np.minimum(v, 1.0)
            h = h * (1 - w) + w * (he * v + np.maximum(h, 0.0) * (1 - v))
    return h


SMOOTH_FROM = 0.75      # heights are interpolated bicubically when a pixel is smaller than this fraction of the source cell
SMOOTH_MIN_PIX = 0.0020  # ... and only at the detail levels (9 and finer), so the coarse global tiles do not change


def elev_s(LON, LAT, pix):
    """elev(), but where the pixels are much smaller than the source cells (EMODnet 115 m cells, GEBCO 460 m cells) the heights are
    a cubic B-spline through the source cell values, not bilinear. Bilinear gives a constant slope inside each cell, so the
    hillshade shows the cell grid as facets; the spline keeps the shading smooth, and it is still computed from the real
    source resolution: the lattice is the source's own cell centres, and no detail finer than a cell is added.
    The lattice is anchored at absolute cell centres, so neighbouring tiles agree."""
    em = _EMOD and EM.weight(LON, LAT).max() > 0
    s_ = EM.RES if em else CELL
    if pix > SMOOTH_FROM * s_ or pix > SMOOTH_MIN_PIX:
        return elev(LON, LAT, pix)
    from scipy.ndimage import map_coordinates
    pad = 3
    k0 = math.floor((LON.min() + 180) / s_) - pad; k1 = math.ceil((LON.max() + 180) / s_) + pad
    j0 = math.floor((90 - LAT.max()) / s_) - pad; j1 = math.ceil((90 - LAT.min()) / s_) + pad
    lon = -180 + (np.arange(k0, k1 + 1) + 0.5) * s_
    lat = 90 - (np.arange(j0, j1 + 1) + 0.5) * s_
    LL, TT = np.meshgrid(lon, lat)
    hl = elev(LL, TT, s_).astype("float64")
    fx = (LON + 180) / s_ - 0.5 - k0; fy = (90 - LAT) / s_ - 0.5 - j0
    return map_coordinates(hl, [fy, fx], order=3, mode="nearest").astype("float32")


def s2_weight(LON, LAT, level):
    """0..1: how much of the Sentinel-2 colour to use, from 0 at the edge of a region with s2_max to 1 S2_FEATHER degrees inside."""
    wgt = np.zeros(LON.shape, "float32")
    for r in REGIONS.values():
        if r["s2_max"] is None or level > r["s2_max"]:
            continue
        d = edge_distance(LON, LAT, r["box"]) / S2_FEATHER
        t = np.clip(d, 0, 1)
        wgt = np.maximum(wgt, t * t * (3 - 2 * t))
    return wgt


def _smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def eox_tile(L, x, y, pad=0):
    """EOX Sentinel-2 tile as float RGB (256 + 2 pad square), the pad ring taken from the neighbouring EOX tiles (edge-replicated
    where one is missing), so a tile that is rendered with a one pixel ring sees the same colours its neighbour sees."""
    def load(xx, yy):
        p = EOXDIR / str(L) / str((xx) % (2 ** (L + 1))) / f"{yy}.jpg"
        return np.asarray(Image.open(p).convert("RGB"), dtype="float32") if p.exists() and 0 <= yy < 2 ** L else None
    c = load(x, y)
    if c is None or pad == 0:
        return c
    out = np.pad(c, ((pad, pad), (pad, pad), (0, 0)), mode="edge")
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            if dx == 0 and dy == 0:
                continue
            n = load(x + dx, y + dy)
            if n is None:
                continue
            ys = slice(0, pad) if dy < 0 else slice(pad + 256, 256 + 2 * pad) if dy > 0 else slice(pad, pad + 256)
            xs = slice(0, pad) if dx < 0 else slice(pad + 256, 256 + 2 * pad) if dx > 0 else slice(pad, pad + 256)
            ny = slice(256 - pad, 256) if dy < 0 else slice(0, pad) if dy > 0 else slice(0, 256)
            nx = slice(256 - pad, 256) if dx < 0 else slice(0, pad) if dx > 0 else slice(0, 256)
            out[ys, xs] = n[ny, nx]
    return out


S2MATCH = RAW / "s2match.json"
_M = {}


def s2_lut(name):
    """per channel (S2 quantiles, Blue Marble quantiles) of a region, from `prepare.py s2match`; None if not built."""
    if not _M:
        _M["all"] = json.loads(S2MATCH.read_text()) if S2MATCH.exists() else {}
    return _M["all"].get(name)


def s2_colour(tile, LON, LAT):
    """(rgb float (n, n, 3), weight (n, n)) for a geographic tile with a fetched EOX tile (same grid, same level), else None.
    Near a region's box edge the Sentinel-2 colour is histogram-matched (per channel, quantile mapping) to Blue Marble, the
    correction fading out over S2_MATCH_ZONE degrees, so the feathered join to the NASA image does not show as a tone change."""
    L, x, y = tile
    n = LON.shape[1]
    pad = (n - 256) // 2
    rgb = eox_tile(L, x, y, pad)
    if rgb is None:
        return None
    out = rgb.copy(); wgt = np.zeros(LON.shape, "float32")
    for name, r in REGIONS.items():
        if r["s2_max"] is None or L > r["s2_max"]:
            continue
        d = edge_distance(LON, LAT, r["box"])
        wr = _smooth(d / S2_FEATHER).astype("float32")
        if wr.max() <= 0:
            continue
        lut = s2_lut(name)
        adj = rgb
        if lut is not None:
            k = (1 - _smooth(d / S2_MATCH_ZONE))[..., None]
            matched = np.stack([np.interp(rgb[..., c], lut["s2"][c], lut["bm"][c]) for c in range(3)], -1)
            adj = rgb * (1 - k) + matched * k
        sel = (wr > wgt)[..., None]
        out = np.where(sel, adj, out); wgt = np.maximum(wgt, wr)
    if wgt.max() <= 0:
        return None
    return out, wgt


def compose(LON, LAT, tile=None):
    """RGB (uint8, shape (n-2, n-2, 3)) for padded (n x n) lon/lat grids: ocean = depth tint + hillshade, land = NASA colour,
    one pixel feather. Spacing in metres comes from the grids, so geographic and web-mercator tiles share this code.
    tile=(level, x, y) (geographic scheme only) switches on the sharper sources: EMODnet depths blended into the GEBCO ones, the
    OpenStreetMap land polygons as the land mask from level 7 up, and EOX Sentinel-2 cloudless 2016 in the land colour inside the
    regions of regions.py."""
    pix = abs(float(LON[1, 2] - LON[1, 0])) / 2
    h = (sample(LON, LAT, pix) if tile is None else elev_s(LON, LAT, pix)).astype("float64")
    hsrc = h if tile is None else np.minimum(h, 0.0)   # the coast shades as a beach, not as the land slope behind it
    cl = np.maximum(np.cos(np.radians(LAT[1:-1, 1:-1])), 0.05)
    dx = np.abs(LON[1:-1, 2:] - LON[1:-1, :-2]) / 2 * 111320.0 * cl
    dy = np.abs(LAT[:-2, 1:-1] - LAT[2:, 1:-1]) / 2 * 111320.0
    dzdx = (hsrc[1:-1, 2:] - hsrc[1:-1, :-2]) / (2 * dx)
    dzdy = (hsrc[:-2, 1:-1] - hsrc[2:, 1:-1]) / (2 * dy)
    zf = np.interp(h[1:-1, 1:-1], *ZF_DEPTH)
    nx, ny = -zf * dzdx, -zf * dzdy
    n = np.sqrt(nx * nx + ny * ny + 1)
    lx, ly, lz = math.cos(SUN_ALT) * math.sin(SUN_AZ), math.cos(SUN_ALT) * math.cos(SUN_AZ), math.sin(SUN_ALT)
    hs = (nx * lx + ny * ly + lz) / n
    shade = np.clip(0.35 + 0.65 * hs / lz, 0.25, 1.6)[..., None]
    ocean = tint(np.minimum(h[1:-1, 1:-1], -1.0)) * shade
    if pix <= INTERP_MAX_PIX:
        fr = interp_frac(LON[1:-1, 1:-1], LAT[1:-1, 1:-1])[..., None]
        if tile is not None and _EMOD and fr.max() > 0:
            # the GEBCO flag describes GEBCO's gaps between survey swaths; where the EMODnet DTM is the height source it does not
            fr = fr * (1 - EM.weight(LON[1:-1, 1:-1], LAT[1:-1, 1:-1])[..., None])
        if fr.max() > 0:
            grey = ocean @ np.array([0.299, 0.587, 0.114])
            ocean = ocean + (grey[..., None] - ocean) * (INTERP_DESAT * fr)
    # land = GEBCO TID 0 (land fraction of the cell, so the coast feathers by itself), not h > 0: polders, the Caspian shore
    # and the Dead Sea are land below sea level
    if tile is not None and pix <= OSM_MAX_PIX:
        n = LON.shape[1] - 2
        a = OSM.land_fraction(float(LON[1, 1]) - pix / 2, float(LAT[1, 1]) + pix / 2, pix, n)
        a = (np.zeros((n, n), "float32") if a is None else a)[..., None]
    else:
        a = (sample(LON[1:-1, 1:-1], LAT[1:-1, 1:-1], pix, "tid") / 255.0)[..., None]
    if a.max() > 0:
        land = sample_rgb(LON[1:-1, 1:-1], LAT[1:-1, 1:-1], pix) * (1 + LAND_HS * (shade - 1))
        if tile is not None:
            sentinel = s2_colour(tile, LON[1:-1, 1:-1], LAT[1:-1, 1:-1])
            if sentinel is not None:
                land = land * (1 - sentinel[1][..., None]) + sentinel[0] * sentinel[1][..., None]
        ocean = ocean * (1 - a) + land * a
    return np.clip(ocean, 0, 255).astype("uint8")


LAND_FLAT = np.array([128.0, 130.0, 118.0])   # muted land colour for close views (see landrel_tile)
LAND_REL_MIN, LAND_REL_MAX = 6, 8             # geographic levels written for the muted-land overlay


def landrel_tile(job):
    """RGBA 256 px tile, geographic scheme: a flat muted land colour with GEBCO hillshade, alpha = land fraction (GEBCO TID 0).
    CesiumJS fades this layer in below about 30 km altitude, so close to land the 500 m NASA image gives way to a flat colour
    plus relief instead of a blurry photo. Tiles without land are not written."""
    L, x, y = job
    p = OUT / "landrel" / str(L) / str(x) / f"{y}.webp"
    span = 180 / 2 ** L; pix = span / 256
    i = np.arange(258) - 0.5
    LON, LAT = np.meshgrid(-180 + x * span + i * pix, 90 - y * span - i * pix)
    a = sample(LON[1:-1, 1:-1], LAT[1:-1, 1:-1], pix, "tid") / 255.0
    if a.max() <= 0:
        return L, 0
    h = sample(LON, LAT, pix).astype("float64")
    cl = np.maximum(np.cos(np.radians(LAT[1:-1, 1:-1])), 0.05)
    dx = np.abs(LON[1:-1, 2:] - LON[1:-1, :-2]) / 2 * 111320.0 * cl
    dy = np.abs(LAT[:-2, 1:-1] - LAT[2:, 1:-1]) / 2 * 111320.0
    nx = -2.0 * (h[1:-1, 2:] - h[1:-1, :-2]) / (2 * dx); ny = -2.0 * (h[:-2, 1:-1] - h[2:, 1:-1]) / (2 * dy)
    n = np.sqrt(nx * nx + ny * ny + 1)
    lx, ly, lz = math.cos(SUN_ALT) * math.sin(SUN_AZ), math.cos(SUN_ALT) * math.cos(SUN_AZ), math.sin(SUN_ALT)
    shade = np.clip(0.35 + 0.65 * ((nx * lx + ny * ly + lz) / n) / lz, 0.4, 1.4)[..., None]
    rgba = np.concatenate([np.clip(LAND_FLAT * shade, 0, 255), a[..., None] * 255], -1).round().astype("uint8")
    p.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(rgba, "RGBA").save(p, "WEBP", quality=82, method=4)
    return L, p.stat().st_size


def landrel_tile2(job):
    """landrel_tile with the OSM land polygons as the alpha (levels 7-8) and the EMODnet-blended heights for the relief."""
    L, x, y = job
    p = OUT / "landrel" / str(L) / str(x) / f"{y}.webp"
    if _fresh(p):
        return L, p.stat().st_size
    (LON, LAT), pix = _tile_grid(L, x, y)
    a = OSM.land_fraction(float(LON[1, 1]) - pix / 2, float(LAT[1, 1]) + pix / 2, pix)
    if a is None:
        if p.exists():
            p.unlink()
        return L, 0
    h = elev(LON, LAT, pix).astype("float64")
    cl = np.maximum(np.cos(np.radians(LAT[1:-1, 1:-1])), 0.05)
    dx = np.abs(LON[1:-1, 2:] - LON[1:-1, :-2]) / 2 * 111320.0 * cl
    dy = np.abs(LAT[:-2, 1:-1] - LAT[2:, 1:-1]) / 2 * 111320.0
    nx = -2.0 * (h[1:-1, 2:] - h[1:-1, :-2]) / (2 * dx); ny = -2.0 * (h[:-2, 1:-1] - h[2:, 1:-1]) / (2 * dy)
    n = np.sqrt(nx * nx + ny * ny + 1)
    lx, ly, lz = math.cos(SUN_ALT) * math.sin(SUN_AZ), math.cos(SUN_ALT) * math.cos(SUN_AZ), math.sin(SUN_ALT)
    shade = np.clip(0.35 + 0.65 * ((nx * lx + ny * ly + lz) / n) / lz, 0.4, 1.4)[..., None]
    rgba = np.concatenate([np.clip(LAND_FLAT * shade, 0, 255), a[..., None] * 255], -1).round().astype("uint8")
    p.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(rgba, "RGBA").save(p, "WEBP", quality=82, method=4)
    return L, p.stat().st_size


def landrel_jobs(lo, hi):
    """tiles whose area has any land, from the coarsest land-fraction level (a 0.13 degree cell)"""
    g = grid(32, "tid")
    for L in range(lo, hi + 1):
        span = 180 / 2 ** L
        for x in range(2 ** (L + 1)):
            for y in range(2 ** L):
                c0 = int((x * span) / (CELL * 32)); c1 = int(((x + 1) * span) / (CELL * 32)) + 1
                r0 = int((y * span) / (CELL * 32)); r1 = int(((y + 1) * span) / (CELL * 32)) + 1
                if g[r0: min(r1, g.shape[0]), c0: min(c1, g.shape[1])].max() > 0:
                    yield L, x, y


def img_tile(job):
    """256 px tile, geographic scheme (2x1 tiles at level 0, y from north)."""
    L, x, y = job
    p = OUT / "img" / str(L) / str(x) / f"{y}.webp"
    if p.exists() and p.stat().st_mtime > (TIDDIR / "pyr" / "f64.npy").stat().st_mtime:  # already rendered with the TID mask
        return L, p.stat().st_size
    span = 180 / 2 ** L; pix = span / 256
    i = np.arange(258) - 0.5
    LON, LAT = np.meshgrid(-180 + x * span + i * pix, 90 - y * span - i * pix)
    p.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(compose(LON, LAT), "RGB").save(p, "WEBP", quality=82, method=4)
    return L, p.stat().st_size


def mimg_tile(job):
    """256 px web-mercator tile for MapLibre, same composition as the Cesium tiles."""
    z, x, y = job
    n = 2 ** z
    q = (np.arange(258) - 0.5) / 256
    lon = (x + q) / n * 360 - 180
    lat = np.array([merc_lat((y + t) / n) for t in q])
    LON, LAT = np.meshgrid(lon, lat)
    p = OUT / "mimg" / str(z) / str(x) / f"{y}.webp"
    p.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(compose(LON, LAT), "RGB").save(p, "WEBP", quality=82, method=4)
    return z, p.stat().st_size


# ---- the upgrade render: levels 6-8 where a source changes the tile, regional levels up to the finest of regions.py ----
STAMP = OUT / "upg_stamp"      # tiles newer than this were written by the current run (resume)


def _fresh(p):
    return p.exists() and STAMP.exists() and p.stat().st_mtime > STAMP.stat().st_mtime


def _tile_grid(L, x, y):
    span = 180 / 2 ** L; pix = span / 256
    i = np.arange(258) - 0.5
    return np.meshgrid(-180 + x * span + i * pix, 90 - y * span - i * pix), pix


def img_tile2(job):
    """Geographic imagery tile with the new sources. At levels 7-8 outside the regions a tile is only rewritten when the OSM coast
    crosses it or EMODnet covers it; an all-sea or all-land tile without EMODnet keeps its existing file."""
    L, x, y, force = job
    p = OUT / "img" / str(L) / str(x) / f"{y}.webp"
    if _fresh(p):
        return L, p.stat().st_size
    (LON, LAT), pix = _tile_grid(L, x, y)
    if not force:
        inner = (LON[1:-1, 1:-1], LAT[1:-1, 1:-1])
        w = EM.weight(*inner) if _EMOD else None
        needs = (w is not None and w.max() > 0) or s2_weight(*inner, L).max() > 0
        if not needs:
            a = OSM.land_fraction(float(LON[1, 1]) - pix / 2, float(LAT[1, 1]) + pix / 2, pix)
            if a is None or a.min() >= 1:
                return L, (p.stat().st_size if p.exists() else 0)
    p.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(compose_tile(L, x, y), "RGB").save(p, "WEBP", quality=82, method=4)
    return L, p.stat().st_size


def geo_tile2(job):
    L, x, y = job
    p = OUT / "geo" / str(L) / str(x) / f"{y}.png"
    if _fresh(p) and os.environ.get("BATHYS_FORCE") != "1":
        return L, p.stat().st_size
    span = 180 / 2 ** L
    lon = -180 + x * span + np.arange(65) / 64 * span
    lat = 90 - y * span - np.arange(65) / 64 * span
    LON, LAT = np.meshgrid(lon, lat)
    return L, write(terrarium(elev_s(LON, LAT, span / 64), False), p)


def _box_tiles(L, box):
    w, e, s_, n = box; span = 180 / 2 ** L
    for x in range(int((w + 180) / span), min(int((e + 180) / span), 2 ** (L + 1) - 1) + 1):
        for y in range(int((90 - n) / span), min(int((90 - s_) / span), 2 ** L - 1) + 1):
            yield x, y


def upg_img_jobs():
    import json as _j
    plan = {tuple(t) for t in _j.loads((EOXDIR / "plan.json").read_text())}
    seen = set()
    def emit(L, x, y, force):
        if (L, x, y) not in seen:
            seen.add((L, x, y)); return (L, x, y, force)
    for L in (7, 8):                        # global, filtered inside img_tile2
        for x in range(2 ** (L + 1)):
            for y in range(2 ** L):
                yield emit(L, x, y, False)
    for r in REGIONS.values():
        if r["s2_max"] is not None:
            for x, y in _box_tiles(6, r["box"]):
                j = emit(6, x, y, True)
                if j: yield j
        for L in range(7, r["sea_max"] + 1):
            for x, y in _box_tiles(L, r["box"]):
                j = emit(L, x, y, True)
                if j: yield j
        if r["s2_max"] is not None:
            for L in range(r["sea_max"] + 1, r["s2_max"] + 1):
                for x, y in _box_tiles(L, r["box"]):
                    if (L, x, y) in plan:
                        j = emit(L, x, y, True)
                        if j: yield j


def upg_geo_jobs():
    w16 = np.load(EM.ED / "w16.npy", mmap_mode="r")
    L = 8; span = 180 / 2 ** L
    for x in range(2 ** (L + 1)):
        for y in range(2 ** L):
            c0 = int((-180 + x * span + 36) / (16 * EM.RES)); c1 = int((-180 + (x + 1) * span + 36) / (16 * EM.RES)) + 1
            r0 = int(y * span / (16 * EM.RES)); r1 = int((y + 1) * span / (16 * EM.RES)) + 1
            if c1 > 0 and c0 < w16.shape[1] and r0 < w16.shape[0] and np.asarray(w16[r0: min(r1, w16.shape[0]), max(c0, 0): min(c1, w16.shape[1])]).max() > 0:
                yield L, x, y
    seen = set()
    for r in REGIONS.values():
        for L in range(9, r["terrain_max"] + 1):
            for x, y in _box_tiles(L, r["box"]):
                if (L, x, y) not in seen:
                    seen.add((L, x, y)); yield L, x, y


def img_jobs(gmax, dmax):
    for L in range(0, dmax + 1):
        nx, ny = 2 ** (L + 1), 2 ** L; span = 180 / ny
        if L <= gmax:
            for x in range(nx):
                for y in range(ny):
                    yield L, x, y
            continue
        seen = set()
        for a in AREAS.values():
            for x in range(int((a["west"] + 180) / span), int((a["east"] + 180) / span) + 1):
                for y in range(int((90 - a["north"]) / span), int((90 - a["south"]) / span) + 1):
                    if (x, y) not in seen and x < nx and y < ny:
                        seen.add((x, y)); yield L, x, y


def geo_global_jobs(lo, hi):
    for L in range(lo, hi + 1):
        for x in range(2 ** (L + 1)):
            for y in range(2 ** L):
                if not (OUT / "geo" / str(L) / str(x) / f"{y}.png").exists():
                    yield L, x, y


def geo_tile_rounded(job):
    L, x, y = job
    span = 180 / 2 ** L
    lon = -180 + x * span + np.arange(65) / 64 * span
    lat = 90 - y * span - np.arange(65) / 64 * span
    LON, LAT = np.meshgrid(lon, lat)
    return L, write(terrarium(sample(LON, LAT, span / 64), True), OUT / "geo" / str(L) / str(x) / f"{y}.png")


def compose_tile(L, x, y):
    """RGB tile (256, 256, 3 uint8), geographic scheme, composed on a grid with a one pixel ring around the tile. Cesium samples
    each imagery tile on its own with the texture clamped at the edge, so two neighbouring tiles that end in different texels show a
    step at the shared edge (magnified, or mip-mapped when minified). Both tiles set their edge texel to the mean of the two texels
    either side of the edge (a corner texel to the mean of four): neighbours agree on the edge, the step is gone."""
    span = 180 / 2 ** L; pix = span / 256
    i = np.arange(260) - 1.5
    LON, LAT = np.meshgrid(-180 + x * span + i * pix, 90 - y * span - i * pix)
    f = compose(LON, LAT, (L, x, y)).astype("float32")      # (258, 258, 3); index 0 and 257 are the ring
    o = f[1:-1, 1:-1].copy()
    o[1:-1, 0] = 0.5 * (f[2:-2, 1] + f[2:-2, 0]); o[1:-1, -1] = 0.5 * (f[2:-2, -2] + f[2:-2, -1])
    o[0, 1:-1] = 0.5 * (f[1, 2:-2] + f[0, 2:-2]); o[-1, 1:-1] = 0.5 * (f[-2, 2:-2] + f[-1, 2:-2])
    o[0, 0] = f[:2, :2].mean((0, 1)); o[0, -1] = f[:2, -2:].mean((0, 1)); o[-1, 0] = f[-2:, :2].mean((0, 1)); o[-1, -1] = f[-2:, -2:].mean((0, 1))
    return np.clip(o.round(), 0, 255).astype("uint8")


def shelf(L, x, y):
    """True if the tile may hold seabed shallower than about 2.8 km (the stops of the depth tint that changed), from the 16-cell pyramid."""
    span = 180 / 2 ** L; step = CELL * 16; g = grid(16)
    c0 = int(x * span / step); c1 = int((x + 1) * span / step); r0 = int(y * span / step); r1 = int((y + 1) * span / step)
    w = np.asarray(g[r0: min(r1 + 1, g.shape[0]), c0: min(c1 + 1, g.shape[1])])
    return bool(w.min() < 0 and w.max() > -2800)


def q_img_jobs():
    """Every imagery tile whose look changed in the 10 km round: levels 0-6 (the depth tint), levels 7-8 where there is shelf or
    slope (the tint) or the old rules say so, and the regions' levels 7 to their finest (smooth heights, the edge texels, the
    Sentinel-2 match, the new sea levels)."""
    seen = set()
    for L in range(0, 7):
        for x in range(2 ** (L + 1)):
            for y in range(2 ** L):
                seen.add((L, x, y)); yield L, x, y, True
    for j in upg_img_jobs():
        if j is None or (j[0], j[1], j[2]) in seen:
            continue
        L, x, y, force = j
        if not force and shelf(L, x, y):
            force = True
        seen.add((L, x, y)); yield L, x, y, force


def q_geo_jobs():
    """Heightmap tiles that change or are new: the finest region level (bicubic heights)."""
    seen = set()
    for r in REGIONS.values():
        em = r["box"] and _EMOD and (r["box"][0] > -36 and r["box"][1] < 43 and r["box"][2] > 15)
        for L in ((r["terrain_max"],) if em else (r["terrain_max"] - 1, r["terrain_max"])):
            if L < 9:
                continue
            for x, y in _box_tiles(L, r["box"]):
                if (L, x, y) not in seen:
                    seen.add((L, x, y)); yield L, x, y


def build_s2match():
    """Per region: quantiles (0..100 %) of the Sentinel-2 and Blue Marble land colour at level 7 over the region's land
    (pixels at least 0.05 degrees inside the box, OSM land fraction >= 0.99). s2_colour() maps S2 onto the Blue Marble histogram."""
    out = {}
    for name, r in REGIONS.items():
        if r["s2_max"] is None:
            continue
        w, e, s_, n = r["box"]; S = []; B = []
        for x, y in _box_tiles(7, r["box"]):
            p = EOXDIR / "7" / str(x) / f"{y}.jpg"
            if not p.exists():
                continue
            (LON, LAT), pix = _tile_grid(7, x, y)
            lo, la = LON[1:-1, 1:-1], LAT[1:-1, 1:-1]
            a = OSM.land_fraction(float(LON[1, 1]) - pix / 2, float(LAT[1, 1]) + pix / 2, pix)
            if a is None:
                continue
            m = (lo >= w + 0.05) & (lo <= e - 0.05) & (la >= s_ + 0.05) & (la <= n - 0.05) & (a >= 0.99)
            if not m.any():
                continue
            S.append(np.asarray(Image.open(p).convert("RGB"), dtype="float32")[m]); B.append(sample_rgb(lo, la, pix)[m])
        S = np.concatenate(S); B = np.concatenate(B); qs = np.linspace(0, 100, 101)
        out[name] = dict(n=int(len(S)), s2=[np.percentile(S[:, c], qs).tolist() for c in range(3)], bm=[np.percentile(B[:, c], qs).tolist() for c in range(3)],
                         mean_s2=S.mean(0).round(1).tolist(), mean_bm=B.mean(0).round(1).tolist())
        print(name, "land px", len(S), "mean S2", out[name]["mean_s2"], "mean Blue Marble", out[name]["mean_bm"], flush=True)
    S2MATCH.write_text(json.dumps(out))


def stage(name, fn, jobs):
    from multiprocessing import Pool
    stats = {}
    with Pool(WORKERS) as pool:
        for L, size in pool.imap_unordered(fn, jobs, chunksize=32):
            s = stats.setdefault(L, dict(tiles=0, bytes=0)); s["tiles"] += 1; s["bytes"] += size
    mf = OUT / "manifest.json"; m = json.loads(mf.read_text())
    m.setdefault("extra_stats", {}).setdefault(name, {}).update({str(k): v for k, v in stats.items()})
    mf.write_text(json.dumps(m, indent=1))
    for L in sorted(stats):
        print(name, "level", L, "tiles", stats[L]["tiles"], "MB", round(stats[L]["bytes"] / 1e6, 2), flush=True)


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "bmng":
        build_bmng()
    elif len(sys.argv) > 1 and sys.argv[1] == "landmask":
        build_landmask()
    elif len(sys.argv) > 1 and sys.argv[1] == "imagery":
        g, d = int(sys.argv[2]), int(sys.argv[3])
        stage("img", img_tile, img_jobs(g, d))
    elif len(sys.argv) > 1 and sys.argv[1] == "upg-imagery":
        if not STAMP.exists() or "--new" in sys.argv:
            STAMP.write_text(str(time.time()))
        lo, hi = (int(v) for v in next((a for a in sys.argv[2:] if a[0].isdigit()), "0-99").split("-"))
        stage("img_upg", img_tile2, (j for j in upg_img_jobs() if j and lo <= j[0] <= hi))
    elif len(sys.argv) > 1 and sys.argv[1] == "s2match":
        build_s2match()
    elif len(sys.argv) > 1 and sys.argv[1] == "q-imagery":
        if not STAMP.exists() or "--new" in sys.argv:
            STAMP.write_text(str(time.time()))
        lo, hi = (int(v) for v in next((a for a in sys.argv[2:] if a[0].isdigit()), "0-99").split("-"))
        stage("img_q", img_tile2, (j for j in q_img_jobs() if lo <= j[0] <= hi))
    elif len(sys.argv) > 1 and sys.argv[1] == "q-terrain":
        if not STAMP.exists() or "--new" in sys.argv:
            STAMP.write_text(str(time.time()))
        stage("geo_q", geo_tile2, q_geo_jobs())
    elif len(sys.argv) > 1 and sys.argv[1] == "upg-terrain":
        stage("geo_upg", geo_tile2, upg_geo_jobs())
    elif len(sys.argv) > 1 and sys.argv[1] == "region-terrain":
        # Heightmap levels 9..terrain_max inside the named regions only; the global levels and the other regions stay as they are.
        only = next((a.split("=", 1)[1].split(",") for a in sys.argv if a.startswith("--only=")), None)
        if not only or not set(only) <= set(REGIONS):
            sys.exit(f"region-terrain needs --only=<region,...> from {sorted(REGIONS)}")
        if "--force" in sys.argv:     # rewrite these regions' heightmaps even when newer than the stamp (a fix to elev())
            os.environ["BATHYS_FORCE"] = "1"
        stage("geo_region", geo_tile2, ((L, x, y) for n in only for L in range(9, REGIONS[n]["terrain_max"] + 1)
                                        for x, y in _box_tiles(L, REGIONS[n]["box"])))
    elif len(sys.argv) > 1 and sys.argv[1] == "upg-landrel":
        stage("landrel_upg", landrel_tile2, landrel_jobs(7, 8))
    elif len(sys.argv) > 1 and sys.argv[1] == "manifest":
        mf = OUT / "manifest.json"; m = json.loads(mf.read_text())
        m["regions"] = [dict(name=n, box=list(r["box"]), imgMax=r["s2_max"] or r["sea_max"], terrainMax=r["terrain_max"], s2=r["s2_max"] is not None)
                        for n, r in REGIONS.items()]
        m["geo_global_max"] = 8; m["img_global_max"] = 8
        mf.write_text(json.dumps(m, indent=1))
    elif len(sys.argv) > 1 and sys.argv[1] == "landrel":
        stage("landrel", landrel_tile, landrel_jobs(LAND_REL_MIN, LAND_REL_MAX))
    elif len(sys.argv) > 1 and sys.argv[1] == "mimg":
        stage("mimg", mimg_tile, ((z, x, y) for z in range(int(sys.argv[2]) + 1) for x in range(2 ** z) for y in range(2 ** z)))
    elif len(sys.argv) > 1 and sys.argv[1] == "geo":
        stage("geo_global", geo_tile_rounded, geo_global_jobs(int(sys.argv[2]), int(sys.argv[3])))
    else:
        main()
