"""The 10 km round (2026-12-23): imagery tiles that hold up when the camera is about 10 km above the sea.

  python prepare_q10.py luts            Sentinel-2 -> Blue Marble tone curves per region (raw/eox/lut_<region>.npy) and the edge statistics
  python prepare_q10.py render [lo-hi]  imagery levels lo..hi (default 0-13): every tile this round changes, edge-aligned
  python prepare_q10.py manifest        regions of regions.py -> tiles/manifest.json (imgMax)

What changes against compose() in prepare.py (which stays for the old stages):
  - Edge-aligned pixels: pixel i of a tile sits at west + i * span / 255, so the first pixel of a tile and the last pixel of its
    neighbour are the same point. Cesium samples every imagery tile with clamp-to-edge; with half-pixel-centred tiles the border
    pixel is shown flat for a pixel and then steps to the neighbour's border pixel, a hard line at every tile edge once the image is
    magnified (the "vertical seam" at Gibraltar). The content shifts by at most half a pixel.
  - Where a tile pixel is finer than the bathymetry (EMODnet 115 m, GEBCO 463 m), heights and the hillshade are computed on the
    source grid and then upsampled with a cubic spline: the relief is the source's, smooth, with no new detail.
  - Sentinel-2 is resampled bilinearly from the 3 x 3 neighbouring EOX tiles and passed through a per-region tone curve that maps its
    land-colour distribution onto Blue Marble's.
  - The GEBCO TID desaturation of interpolated seabed is faded out where EMODnet is the height source (its flag says nothing about
    EMODnet's cells): those grey parallelograms were the streaks in the Azores 50 km view.
"""
import json, math, os, sys, time
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, binary_dilation, distance_transform_edt

import prepare as P
from prepare import OUT, RAW, EOXDIR, OSM, EM, REGIONS, sample, sample_rgb, tint, ZF_DEPTH, SUN_AZ, SUN_ALT, CELL
from regions import REEF_DEPTH, S2_FEATHER, edge_distance

N = 256
STAMP = OUT / "q10_stamp"
LUTS = {}


def fresh(p):
    """Written by the current run; BATHYS_FORCE=1 (render_regions.sh with FORCE=1) rewrites the named regions after a fix."""
    return p.exists() and STAMP.exists() and p.stat().st_mtime > STAMP.stat().st_mtime and os.environ.get("BATHYS_FORCE") != "1"


def tile_points(L, x, y):
    """Padded (258 x 258) lon/lat grids; the 256 x 256 interior is edge-aligned. Returns (LON, LAT), pixel (degrees)."""
    span = 180 / 2 ** L; pix = span / (N - 1)
    i = np.arange(-1, N + 1)
    return np.meshgrid(-180 + x * span + i * pix, 90 - y * span - i * pix), pix


def lut_for(name):
    if name not in LUTS:
        p = EOXDIR / f"lut_{name}.npy"
        LUTS[name] = np.load(p) if p.exists() else None
    return LUTS[name]


def s2_resampled(L, x, y, LON, LAT):
    """(Sentinel-2 RGB float, presence 0..1) at the tile's pixel points, bilinear from the 3 x 3 neighbouring EOX tiles (wrapping at
    180 degrees); presence is 0 inside EOX's gap fill (gap_free). None without a tile."""
    own = EOXDIR / str(L) / str(x) / f"{y}.jpg"
    if not own.exists():
        return None
    img = np.asarray(Image.open(own).convert("RGB"), dtype="float32")
    mos = np.pad(img, ((N, N), (N, N), (0, 0)), mode="edge")   # a neighbour that was never fetched repeats the edge, as before
    absent = np.zeros(mos.shape[:2], bool)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx == 0 and dy == 0:
                continue
            q = EOXDIR / str(L) / str((x + dx) % 2 ** (L + 1)) / f"{y + dy}.jpg"   # wraps at 180 degrees, like eox_tile
            if q.exists():
                mos[(dy + 1) * N:(dy + 2) * N, (dx + 1) * N:(dx + 2) * N] = np.asarray(Image.open(q).convert("RGB"), dtype="float32")
            elif q.with_suffix(".empty").exists():
                absent[(dy + 1) * N:(dy + 2) * N, (dx + 1) * N:(dx + 2) * N] = True   # EOX answered "no data" here
    span = 180 / 2 ** L; ps = span / N
    u = (LON - (-180 + x * span)) / ps - 0.5 + N
    v = ((90 - y * span) - LAT) / ps - 0.5 + N
    rgb = np.stack([map_coordinates(mos[..., c], [v, u], order=1, mode="nearest") for c in range(3)], -1)
    have = gap_free(mos) * ~absent
    if have.min() < 1:   # fade Sentinel-2 out over GAP_FADE_PX before EOX's no-data, instead of a hard edge between it and Blue Marble
        have = np.clip(distance_transform_edt(have > 0.5) / GAP_FADE_PX, 0, 1).astype("float32")
    present = map_coordinates(have, [v, u], order=1, mode="nearest")
    return rgb, present


GAP_MIN_PX = 1500    # EOX gap fill: bright connected areas at least this large on the 768 x 768 mosaic (small: at level 9 the gap is a few thousand pixels) ...
GAP_PURE = 0.75      # ... of which at least this share is exactly 255
GAP_FADE_PX = 24     # Sentinel-2 fades to Blue Marble over this many EOX pixels before a gap or a no-data neighbour


def gap_free(mos):
    """0/1 on the raw 3 x 3 EOX mosaic (float, 768 x 768): 0 inside EOX's gap fill. EOX fills places its 2016 mosaic does not cover
    with near-white JPEG instead of its no-data answer (a 10-13 km strip at 180 degrees through Taveuni; much of Cocos Island).
    The signature: a connected area of bright pixels (every channel 250 or more) of at least GAP_MIN_PX, of which at least
    GAP_PURE are exactly 255. Measured 2026-12-24: the gaps are 46,000-65,000 bright pixels, over 90 % of them 255 (JPEG noise
    turns the rest into 250-254, which is why exactly-255 alone split them); overexposed desert in the Red Sea box makes bright
    areas up to about 22,000 pixels with about 44 % at 255. The mask reaches 6 pixels past the area, so the JPEG-blurred fringe at
    its edge (a grey 182 at a tile edge) is not used either."""
    from scipy.ndimage import label, binary_dilation
    bright = (mos >= 249.5).all(axis=-1)
    lab, n = label(bright)
    if n == 0:
        return np.ones(mos.shape[:2], "float32")
    sizes = np.bincount(lab.ravel())
    pure = np.bincount(lab.ravel(), weights=(mos >= 254.5).all(axis=-1).ravel()) / np.maximum(sizes, 1)
    is_gap = (sizes >= GAP_MIN_PX) & (pure >= GAP_PURE); is_gap[0] = False
    return (~binary_dilation(is_gap[lab], iterations=6)).astype("float32")


def apply_lut(rgb, LON, LAT, L):
    out = rgb.copy()
    for name, r in REGIONS.items():
        if r["s2_max"] is None or L > r["s2_max"]:
            continue
        lut = lut_for(r.get("lut", name))
        if lut is None:
            continue
        w, e, s_, n = r["box"]
        m = (LON >= w) & (LON <= e) & (LAT >= s_) & (LAT <= n)
        if m.any():
            for c in range(3):
                out[..., c][m] = np.interp(rgb[..., c][m], np.arange(256), lut[c])
    return out


def source_pitch(LON, LAT, pix):
    """Cell size (degrees) of the height source for the tile, or None when the pixel is not finer than that source."""
    c = CELL
    if P._EMOD and pix <= 16 * EM.RES and EM.weight(LON[1:-1:8, 1:-1:8], LAT[1:-1:8, 1:-1:8]).max() > 0:
        c = EM.RES
    return c if pix < c * 0.99 else None


def hillshade(hsrc, hdepth, dx, dy):
    dzdx = (hsrc[1:-1, 2:] - hsrc[1:-1, :-2]) / (2 * dx)
    dzdy = (hsrc[:-2, 1:-1] - hsrc[2:, 1:-1]) / (2 * dy)
    zf = np.interp(hdepth, *ZF_DEPTH)
    nx, ny = -zf * dzdx, -zf * dzdy
    n = np.sqrt(nx * nx + ny * ny + 1)
    lx, ly, lz = math.cos(SUN_ALT) * math.sin(SUN_AZ), math.cos(SUN_ALT) * math.cos(SUN_AZ), math.sin(SUN_ALT)
    return np.clip(0.35 + 0.65 * ((nx * lx + ny * ly + lz) / n) / lz, 0.25, 1.6)


def sea_filled(H):
    """Sea shading only (owner's choice D, 2026-12-23; at every level and over GEBCO too, C4, 2026-12-24): EMODnet cells at or above 0 m take the depth of the nearest sea cell.
    EMODnet's 115 m land cells reach past the finer OSM coast, and shaded as flat 0 m squares they drew a ring of dark-and-light
    dimples just offshore (the Vis coast). Land itself is drawn from OSM, Blue Marble and Sentinel-2 over this, and the terrain
    heights (prepare.elev in geo_tile2) are not touched. The cost: within about one cell of the coast the sea depth is carried
    over from the nearest measured cell, not measured there."""
    land = H >= 0
    if not land.any() or land.all():
        return H
    _, (iy, ix) = distance_transform_edt(land, return_indices=True)
    return np.where(land, np.minimum(H[iy, ix], -0.5), H)


def sea_fields(LON, LAT, pix):
    """(depth, shade) at the 256 x 256 interior points. depth is h clipped at 0 (land does not enter the sea colour)."""
    inner = (LON[1:-1, 1:-1], LAT[1:-1, 1:-1])
    c = source_pitch(LON, LAT, pix)
    if c is None:
        h = sea_filled(P.elev(LON, LAT, pix).astype("float64"))   # D at every level (owner's C4, 2026-12-24)
        cl = np.maximum(np.cos(np.radians(LAT[1:-1, 1:-1])), 0.05)
        dx = np.abs(LON[1:-1, 2:] - LON[1:-1, :-2]) / 2 * 111320.0 * cl
        dy = np.abs(LAT[:-2, 1:-1] - LAT[2:, 1:-1]) / 2 * 111320.0
        hi = h[1:-1, 1:-1]
        return np.minimum(hi, 0.0), hillshade(np.minimum(h, 0.0), hi, dx, dy)[..., None]
    k0 = int(math.floor((LON.min() + 180) / c - 0.5)) - 3; k1 = int(math.ceil((LON.max() + 180) / c - 0.5)) + 3
    r0 = int(math.floor((90 - LAT.max()) / c - 0.5)) - 3; r1 = int(math.ceil((90 - LAT.min()) / c - 0.5)) + 3
    LC, TC = np.meshgrid(-180 + (np.arange(k0, k1 + 1) + 0.5) * c, 90 - (np.arange(r0, r1 + 1) + 0.5) * c)
    Hc = P.elev(LC, TC, c * 1.000001).astype("float64")
    Hc = sea_filled(Hc)     # EMODnet and GEBCO alike (owner's C4, 2026-12-24)
    Hs = np.minimum(Hc, 0.0)
    cl = np.maximum(np.cos(np.radians(TC[1:-1, 1:-1])), 0.05)
    S = hillshade(Hs, Hc[1:-1, 1:-1], c * 111320.0 * cl, c * 111320.0)
    fx = (inner[0] + 180) / c - 0.5 - k0; fy = (90 - inner[1]) / c - 0.5 - r0
    h = map_coordinates(Hs, [fy, fx], order=3, mode="nearest")
    s = map_coordinates(S, [fy - 1, fx - 1], order=3, mode="nearest")
    return np.minimum(h, 0.0), s[..., None]


BARE = np.array([150.0, 136.0, 112.0])   # a plain dry-land tone, for land with no land colour anywhere in its tile


def no_water(bm):
    """Blue Marble colour for OSM land, without its water. Blue Marble's 500 m pixels miss small islands and the edge of every
    coast, so OSM land there took the sea's dark blue: Big Brother (Red Sea), which Sentinel-2 does not cover, drew black.
    Water pixels (blue above red, or near black: the deep sea there is almost black) take the colour of the nearest Blue Marble
    land pixel in the tile, or BARE if there is none."""
    tot = bm.sum(-1)
    water = ((bm[..., 2] > bm[..., 0] + 4) & (tot < 360)) | (tot < 60)     # tot < 360 keeps snow and ice, also bluish, as land
    if not water.any():
        return bm
    if water.all():
        return np.broadcast_to(BARE, bm.shape).copy()
    _, (iy, ix) = distance_transform_edt(water, return_indices=True)
    return bm[iy, ix]


def reef_weight(LON, LAT, L):
    """0..1: Sentinel-2 over shallow sea, in the reef regions only (regions.REEFS), feathered at the box edge like s2_weight."""
    wgt = np.zeros(LON.shape, "float32")
    for r in REGIONS.values():
        if not r.get("reef") or r["s2_max"] is None or L > r["s2_max"]:
            continue
        t = np.clip(edge_distance(LON, LAT, r["box"]) / S2_FEATHER, 0, 1)
        wgt = np.maximum(wgt, t * t * (3 - 2 * t))
    return wgt


def compose2(L, x, y):
    (LON, LAT), pix = tile_points(L, x, y)
    LI, TI = LON[1:-1, 1:-1], LAT[1:-1, 1:-1]
    depth, shade = sea_fields(LON, LAT, pix)
    ocean = tint(np.minimum(depth, -1.0)) * shade
    if pix <= P.INTERP_MAX_PIX:
        fr = P.interp_frac(LI, TI)
        if P._EMOD:
            fr = fr * (1 - EM.weight(LI, TI))
        fr = fr[..., None]
        if fr.max() > 0:
            grey = ocean @ np.array([0.299, 0.587, 0.114])
            ocean = ocean + (grey[..., None] - ocean) * (P.INTERP_DESAT * fr)
    got = None
    rw = reef_weight(LI, TI, L)
    if rw.max() > 0:
        got = s2_resampled(L, x, y, LI, TI)
        if got is not None:
            # Reefs: Sentinel-2 over shallow sea, full at 5 m and gone at REEF_DEPTH, as photographed (no land tone curve). Only
            # where Sentinel-2 itself looks shallow (bright): where GEBCO's coarse cells see a shoal that the image shows as deep
            # water, the dark image would paint a blot, so the bathymetry colour stays.
            fade = np.clip((depth + REEF_DEPTH) / (REEF_DEPTH - 5.0), 0, 1)
            lum = got[0] @ np.array([0.299, 0.587, 0.114])
            bright = np.clip((lum - 45.0) / 45.0, 0, 1)
            w = (rw * got[1] * fade * bright)[..., None]
            ocean = ocean * (1 - w) + got[0] * w
    if pix <= P.OSM_MAX_PIX:
        a = OSM.land_fraction(float(LI[0, 0]) - pix / 2, float(TI[0, 0]) + pix / 2, pix, N)
        a = (np.zeros((N, N), "float32") if a is None else a)[..., None]
    else:
        a = (sample(LI, TI, pix, "tid") / 255.0)[..., None]
    if a.max() > 0:
        land = no_water(sample_rgb(LI, TI, pix))
        wgt = P.s2_weight(LI, TI, L)
        if wgt.max() > 0:
            got = got or s2_resampled(L, x, y, LI, TI)
            if got is not None:
                s2, present = got
                wgt = wgt * present
                s2 = apply_lut(s2, LI, TI, L)
                land = land * (1 - wgt[..., None]) + s2 * wgt[..., None]
        ocean = ocean * (1 - a) + land * a
    return np.clip(ocean, 0, 255).astype("uint8")


def needs(L, x, y):
    """Global levels 7-8: re-render only tiles with shelf or slope seabed (the ramp changed above 4,000 m), coast, EMODnet or Sentinel-2."""
    span = 180 / 2 ** L
    LON, LAT = np.meshgrid(-180 + x * span + (np.arange(24) + 0.5) / 24 * span, 90 - y * span - (np.arange(24) + 0.5) / 24 * span)
    h = sample(LON, LAT, span / 24)
    if ((h > -4000) & (h <= 1)).any():
        return True
    if P._EMOD and EM.weight(LON, LAT).max() > 0:
        return True
    return P.s2_weight(LON, LAT, L).max() > 0


def render(job):
    L, x, y, force = job
    p = OUT / "img" / str(L) / str(x) / f"{y}.webp"
    if fresh(p):
        return L, p.stat().st_size
    if not force and not needs(L, x, y):
        return L, 0
    p.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(compose2(L, x, y), "RGB").save(p, "WEBP", quality=82, method=4)
    return L, p.stat().st_size


def box_tiles(L, box):
    w, e, s_, n = box; span = 180 / 2 ** L
    for x in range(int((w + 180) / span), min(int((e + 180) / span), 2 ** (L + 1) - 1) + 1):
        for y in range(int((90 - n) / span), min(int((90 - s_) / span), 2 ** L - 1) + 1):
            yield x, y


def sea_band13(name, r):
    """Level-13 tiles without any land within 3 tiles of the Sentinel-2 level-13 tiles: the sea next to the coast."""
    plan = {(t[1], t[2]) for t in json.loads((EOXDIR / "plan.json").read_text()) if t[0] == 13}
    w, e, s_, n = r["box"]; span = 180 / 2 ** 13
    x0, x1 = int((w + 180) / span), int((e + 180) / span); y0, y1 = int((90 - n) / span), int((90 - s_) / span)
    g = np.zeros((y1 - y0 + 1, x1 - x0 + 1), bool)
    for x, y in plan:
        if x0 <= x <= x1 and y0 <= y <= y1:
            g[y - y0, x - x0] = True
    d = binary_dilation(g, iterations=3) & ~g
    for j, i in zip(*np.nonzero(d)):
        x, y = int(x0 + i), int(y0 + j)
        b = (-180 + x * span, 90 - (y + 1) * span, -180 + (x + 1) * span, 90 - y * span)
        if len(OSM.geoms(*b)) == 0:
            yield x, y


def jobs(lo, hi, only=None):
    """only: region names; when given, the global levels and every other region are left as they are on disk."""
    seen = set()
    def emit(L, x, y, force):
        if lo <= L <= hi and (L, x, y) not in seen:
            seen.add((L, x, y)); return (L, x, y, force)
    for L in range(0, 9) if only is None else ():
        glob_force = L <= 6
        for x in range(2 ** (L + 1)):
            for y in range(2 ** L):
                j = emit(L, x, y, glob_force)
                if j: yield j
    plan = {tuple(t) for t in json.loads((EOXDIR / "plan.json").read_text())}
    for name, r in REGIONS.items():
        if only is not None and name not in only:
            continue
        for L in range(7, r["sea_max"] + 1):
            for x, y in box_tiles(L, r["box"]):
                j = emit(L, x, y, True)
                if j: yield j
        if r["s2_max"] is not None:
            for L in range(r["sea_max"] + 1, r["s2_max"] + 1):
                for x, y in box_tiles(L, r["box"]):
                    if (L, x, y) in plan:
                        j = emit(L, x, y, True)
                        if j: yield j
            if r["s2_max"] == 13:
                for x, y in sea_band13(name, r):
                    j = emit(13, x, y, True)
                    if j: yield j


def build_luts(only=None):
    """Per Sentinel-2 region: quantile map of EOX land colours onto Blue Marble's, from level-8 land pixels (about BM's 500 m).
    Prints mean |S2 - BM| per channel over the whole region and over the 0-0.25 degree band inside the box edge, before and after."""
    plan8 = [t for t in json.loads((EOXDIR / "plan.json").read_text()) if t[0] == 8]
    for name, r in REGIONS.items():
        if r["s2_max"] is None or (only is not None and name not in only) or "lut" in r:   # a region with "lut" borrows another's
            continue
        w, e, s_, n = r["box"]
        S, B, D = [], [], []
        for L, x, y in plan8:
            span = 180 / 2 ** L
            if not (-180 + x * span < e and -180 + (x + 1) * span > w and 90 - y * span > s_ and 90 - (y + 1) * span < n):
                continue
            (LON, LAT), pix = tile_points(L, x, y)
            LI, TI = LON[1:-1, 1:-1], LAT[1:-1, 1:-1]
            a = OSM.land_fraction(float(LI[0, 0]) - pix / 2, float(TI[0, 0]) + pix / 2, pix, N)
            got = s2_resampled(L, x, y, LI, TI)
            if a is None or got is None:
                continue
            s2, present = got
            m = (a > 0.99) & (LI >= w) & (LI <= e) & (TI >= s_) & (TI <= n) & (present > 0.99)
            if not m.any():
                continue
            S.append(s2[m]); B.append(sample_rgb(LI, TI, pix)[m])
            D.append(np.minimum(np.minimum(LI - w, e - LI), np.minimum(TI - s_, n - TI))[m])
        if not S:     # an atoll (Tubbataha): no level-8 pixel is all land, so there is nothing to match; colours stay as fetched
            print(f"{name}: no level-8 land with Sentinel-2; no tone curve, colours as fetched", flush=True)
            continue
        S, B, D = np.concatenate(S), np.concatenate(B), np.concatenate(D)
        q = np.linspace(0, 100, 201)
        lut = np.zeros((3, 256), "float32")
        for c in range(3):
            sq = np.percentile(S[:, c], q); bq = np.percentile(B[:, c], q)
            sq = np.maximum.accumulate(sq + np.arange(len(sq)) * 1e-6)
            lut[c] = np.interp(np.arange(256), sq, bq)
        np.save(EOXDIR / f"lut_{name}.npy", lut)
        band = D < 0.25
        mapped = np.stack([np.interp(S[:, c], np.arange(256), lut[c]) for c in range(3)], -1)
        def rep(tag, Sx):
            print(f"{name} {tag}: land px {len(S)}  mean S2 {np.round(Sx.mean(0), 1)}  mean BM {np.round(B.mean(0), 1)}  "
                  f"sd S2 {np.round(Sx.std(0), 1)} sd BM {np.round(B.std(0), 1)}  band signed bias (S2-BM) {np.round((Sx[band] - B[band]).mean(0), 1)} "
                  f"band mean|S2-BM| {np.round(np.abs(Sx[band] - B[band]).mean(), 1)} band px {int(band.sum())}", flush=True)
        rep("before", S); rep("after ", mapped)


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "luts":
        build_luts(next((a.split("=", 1)[1].split(",") for a in sys.argv if a.startswith("--only=")), None))
    elif cmd == "render":
        lo, hi = (int(v) for v in (sys.argv[2] if len(sys.argv) > 2 and sys.argv[2][0].isdigit() else "0-13").split("-"))
        only = next((a.split("=", 1)[1].split(",") for a in sys.argv if a.startswith("--only=")), None)
        if only is not None and not set(only) <= set(REGIONS):
            sys.exit(f"--only: unknown region(s) {sorted(set(only) - set(REGIONS))}")
        if not STAMP.exists() or "--new" in sys.argv:
            STAMP.write_text(str(time.time()))
        P.stage("img_q10", render, jobs(lo, hi, only))
    elif cmd == "manifest":
        mf = OUT / "manifest.json"; m = json.loads(mf.read_text())
        m["regions"] = [dict(name=n, box=list(r["box"]), imgMax=r["s2_max"] or r["sea_max"], terrainMax=r["terrain_max"], s2=r["s2_max"] is not None)
                        for n, r in REGIONS.items()]
        mf.write_text(json.dumps(m, indent=1))
