"""EMODnet Bathymetry DTM 2024 (1/16 arc-minute = 3.75 arc-seconds, ~115 m) -> raw/emodnet/.

  python prepare_emodnet.py fetch     download the boxes below from ERDDAP (griddap bathymetry_dtm_2024), 2,400 x 2,400 cell chunks
  python prepare_emodnet.py pyramid   area-mean pyramid f2..f16 and the coverage weight over the fetched chunks

EMODnet Bathymetry Consortium (2024): EMODnet Digital Bathymetry (DTM 2024). https://doi.org/10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1
Data product created by EMODnet (https://emodnet.ec.europa.eu/en/), owned by the EU, licensed CC BY 4.0. Not for navigation.

The grid has 72,000 x 75,840 cells (lat 15..90 N, lon -36..43 E). Its cell edges coincide with GEBCO's 15 arc-second edges (4 x 4
cells per GEBCO cell). The mosaic raw/emodnet/f1.npy is a sparse float32 memmap, north-up; only the fetched chunks are written.
Heights are metres, negative below the reference level (LAT in the DTM). Parallel requests: 2, politely.
"""
import json, sys, time, urllib.request
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
ED = HERE / "raw" / "emodnet"
URL = "https://erddap.emodnet.eu/erddap/griddap/bathymetry_dtm_2024.nc"
NLAT, NLON = 72000, 75840
RES = 15 / 14400            # degrees per cell (1/16 arc-minute)
LON0, LAT1 = -36.0, 90.0    # outer edges of the first column and first (northern) row
CH = 2400                   # cells per chunk side (2.5 degrees, a multiple of 16)
# (west, east, south, north) boxes: Mediterranean, North Sea + Channel + Celtic Sea, Iberia + Biscay, Azores and the ridge to the west,
# and the northern Red Sea (Sinai, the Gulf of Aqaba, Hurghada to the Brothers; the DTM has values there, checked 2026-12-24)
BOXES = [(-6.0, 36.5, 30.0, 46.5), (-12.0, 10.0, 48.0, 62.0), (-20.0, -5.5, 34.0, 48.0), (-32.0, -20.0, 36.0, 40.5), (32.5, 36.2, 26.0, 30.0)]


def chunks():
    seen = set()
    for w, e, s, n in BOXES:
        c0, c1 = int((w - LON0) / RES) // CH, int((e - LON0 - 1e-9) / RES) // CH
        r0, r1 = int((LAT1 - n) / RES) // CH, int((LAT1 - s - 1e-9) / RES) // CH
        for r in range(r0, r1 + 1):
            for c in range(c0, c1 + 1):
                if (r, c) not in seen:
                    seen.add((r, c)); yield r, c


def bounds(r, c):
    return r * CH, min(NLAT, (r + 1) * CH), c * CH, min(NLON, (c + 1) * CH)


def fetch_chunk(rc):
    import scipy.io
    r, c = rc
    r0, r1, c0, c1 = bounds(r, c)
    done = ED / "chunks" / f"{r}_{c}.done"
    if done.exists():
        return rc, 0
    # ERDDAP's latitude axis ascends: northern row index i (north-up) = NLAT-1-j
    j0, j1 = NLAT - r1, NLAT - 1 - r0
    q = f"elevation[{j0}:1:{j1}][{c0}:1:{c1 - 1}]"
    tmp = ED / "chunks" / f"{r}_{c}.nc"
    for attempt in range(5):
        try:
            req = urllib.request.Request(f"{URL}?{urllib.request.quote(q, safe='[]:')}", headers={"User-Agent": "bathys-prototype (self-hosted derived tiles)"})
            with urllib.request.urlopen(req, timeout=600) as resp, open(tmp, "wb") as f:
                n = 0
                while b := resp.read(1 << 20):
                    f.write(b); n += len(b)
            break
        except Exception as ex:
            print("retry", rc, attempt, ex, flush=True); time.sleep(20 * (attempt + 1))
    else:
        raise SystemExit(f"chunk {rc} failed")
    d = scipy.io.netcdf_file(str(tmp), mmap=False)
    arr = np.array(d.variables["elevation"][:], dtype="float32")[::-1]
    lat = np.array(d.variables["latitude"][:]); lon = np.array(d.variables["longitude"][:])
    assert arr.shape == (r1 - r0, c1 - c0), (arr.shape, rc)
    assert abs(lon[0] - (LON0 + (c0 + 0.5) * RES)) < 1e-6 and abs(lat[-1] - (LAT1 - (r0 + 0.5) * RES)) < 1e-6, (lon[0], lat[-1], rc)
    nan = int(np.isnan(arr).sum())
    arr = np.nan_to_num(arr, nan=0.0)
    g = np.load(ED / "f1.npy", mmap_mode="r+")
    g[r0:r1, c0:c1] = arr; g.flush()
    tmp.unlink()
    done.write_text(json.dumps(dict(rows=[r0, r1], cols=[c0, c1], nan_cells=nan, min=float(arr.min()), max=float(arr.max()))))
    return rc, n


def fetch():
    from concurrent.futures import ThreadPoolExecutor
    (ED / "chunks").mkdir(parents=True, exist_ok=True)
    if not (ED / "f1.npy").exists():
        np.lib.format.open_memmap(ED / "f1.npy", mode="w+", dtype="float32", shape=(NLAT, NLON)).flush()
    jobs = list(chunks()); total = 0
    print(len(jobs), "chunks", flush=True)
    with ThreadPoolExecutor(2) as ex:
        for rc, n in ex.map(fetch_chunk, jobs):
            total += n; print("chunk", rc, "bytes", n, "total MB", round(total / 1e6), flush=True)


def pyramid():
    """f2..f16 (mean over the valid cells of each block) with v2..v16 (the valid fraction), and w16, the blend weight: 1 inside the
    fetched chunks, feathered (box blur of the coverage, 17 cells = 17 arc-minutes wide, so the weight is 0 at the coverage edge
    and 1 about 8 cells inside it). The DTM has no value on land (NaN in the download); those cells were stored as exactly 0.0
    and count as missing here, so GEBCO stays in charge there."""
    from scipy.ndimage import uniform_filter
    done = sorted(ED.glob("chunks/*.done"))
    f1 = np.load(ED / "f1.npy", mmap_mode="r")
    outs = {}
    for f in (2, 4, 8, 16):
        for k in ("f", "v"):
            p = ED / f"{k}{f}.npy"
            outs[k, f] = np.lib.format.open_memmap(p, mode="r+" if p.exists() else "w+", dtype="float32", shape=(NLAT // f, NLON // f))
    cover = np.zeros((NLAT // 16, NLON // 16), "float32")
    for d in done:
        m = json.loads(d.read_text()); r0, r1 = m["rows"]; c0, c1 = m["cols"]
        val = np.asarray(f1[r0:r1, c0:c1]); V = (val != 0).astype("float32")
        cover[r0 // 16: r1 // 16, c0 // 16: c1 // 16] = 1
        M = val * V
        for f in (2, 4, 8, 16):
            sh = (M.shape[0] // 2, 2, M.shape[1] // 2, 2)
            sv = V.reshape(sh).sum(axis=(1, 3)); sm = (M * V).reshape(sh).sum(axis=(1, 3))
            M = np.where(sv > 0, sm / np.maximum(sv, 1e-9), 0).astype("float32"); V = (sv / 4).astype("float32")
            outs["f", f][r0 // f: r1 // f, c0 // f: c1 // f] = M
            outs["v", f][r0 // f: r1 // f, c0 // f: c1 // f] = V
        print("pyramid", d.name, flush=True)
    for f in outs.values():
        f.flush()
    b = uniform_filter(cover, size=17, mode="constant", cval=0.0)
    np.save(ED / "w16.npy", np.clip(2 * b - 1, 0, 1).astype("float32"))
    print("chunks", len(done), "covered deg2", float(cover.sum() * 16 * 16 * RES * RES))


FACT = [1, 2, 4, 8, 16]
_G = {}


def _grid(f, kind="f"):
    if (kind, f) not in _G:
        _G[kind, f] = np.load(ED / ("f1.npy" if f == 1 else f"{kind}{f}.npy"), mmap_mode="r")
    return _G[kind, f]


def weight(lon, lat):
    """EMODnet blend weight 0..1 (bilinear on w16); 0 outside the coverage and outside -36..43 E, 15..90 N."""
    if "w" not in _G:
        _G["w"] = np.load(ED / "w16.npy", mmap_mode="r")
    w = _G["w"]; h, wd = w.shape; step = 16 * RES
    fx = (lon - LON0) / step - 0.5; fy = (LAT1 - lat) / step - 0.5
    ok = (fx >= 0) & (fx < wd - 1) & (fy >= 0) & (fy < h - 1)
    if not ok.any():
        return np.zeros(lon.shape, "float32")
    x0 = np.clip(fx.astype(int), 0, wd - 2); y0 = np.clip(fy.astype(int), 0, h - 2); tx = fx - x0; ty = fy - y0
    lo, hi = y0.min(), y0.max() + 2
    blk = np.asarray(w[lo:hi]); y0r = y0 - lo
    v = blk[y0r, x0] * (1 - tx) * (1 - ty) + blk[y0r, x0 + 1] * tx * (1 - ty) + blk[y0r + 1, x0] * (1 - tx) * ty + blk[y0r + 1, x0 + 1] * tx * ty
    return np.where(ok, v, 0).astype("float32")


def sample(lon, lat, pix_deg):
    """(height, valid) from the EMODnet pyramid: bilinear, level chosen so a cell is not larger than a pixel (at most 16 cells).
    height is the valid-weighted mean of the four neighbours, valid (0..1) their valid-fraction mean."""
    f = 1
    for c in FACT:
        if RES * c <= pix_deg:
            f = c
    g = _grid(f); h, w = g.shape; step = RES * f
    fx = np.clip((lon - LON0) / step - 0.5, 0, w - 1.001); fy = np.clip((LAT1 - lat) / step - 0.5, 0, h - 1.001)
    x0 = fx.astype(int); y0 = fy.astype(int); tx = fx - x0; ty = fy - y0
    lo, hi = y0.min(), y0.max() + 2
    blk = np.asarray(g[lo:hi], dtype="float32"); y0r = y0 - lo
    if f == 1:
        vb = (blk != 0).astype("float32")
    else:
        vb = np.asarray(_grid(f, "v")[lo:hi], dtype="float32")
    k = ((1 - tx) * (1 - ty), tx * (1 - ty), (1 - tx) * ty, tx * ty)
    idx = ((y0r, x0), (y0r, x0 + 1), (y0r + 1, x0), (y0r + 1, x0 + 1))
    num = sum(kk * blk[i] * vb[i] for kk, i in zip(k, idx)); den = sum(kk * vb[i] for kk, i in zip(k, idx))
    return np.where(den > 1e-6, num / np.maximum(den, 1e-6), 0).astype("float32"), den.astype("float32")


if __name__ == "__main__":
    {"fetch": fetch, "pyramid": pyramid}[sys.argv[1]]()
