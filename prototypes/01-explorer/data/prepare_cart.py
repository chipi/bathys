"""Map-craft round (2026-12-23): Google-Maps-style seabed cartography, written next to the existing imagery, not over it.

  python prepare_cart.py swatch            writes screens/cart-ramp.png (old and new depth ramp side by side)
  python prepare_cart.py render [lo-hi]    tiles/imgc/{z}/{x}/{y}.webp for the focus boxes below (levels 0-8 everywhere)
  python prepare_cart.py count             how many tiles each level would write

Reuses compose2() of prepare_q10.py (land, OSM coast, Sentinel-2, edge-aligned pixels) and replaces only the sea:
  - multi-directional hillshade: six light azimuths (225 to 15 degrees, weighted toward the north-west) averaged, plus a slope
    tone (steep ground slightly darker) and a curvature tone (ridges lighter, hollows darker), so no single sun direction draws
    the relief;
  - per-zoom generalisation: the heights the shading is computed from are median filtered (3 x 3) and Gaussian smoothed with a
    width that shrinks as the zoom grows (SIGMA_CELLS), so survey-track lines and rectangular patches (about 1 to 3 source cells
    wide) are gone at low and mid zoom and only show once the pixels are small enough to resolve them. This only removes detail;
    nothing finer than the source is drawn (BA-05 5.3). The vertical stretch of the shading (ZF_DEPTH of prepare.py) is unchanged;
  - a hand-made depth ramp in OKLCH (aqua shallows, then blue, then indigo in the hadal zone), monotone in lightness.
Tiles are rendered only inside FOCUS (the evidence views of the 2026-12-23 experiments), plus levels 0-8 for the whole Earth; the app
adds the layers only inside those boxes (cesium/main.js, `craft`). Levels 9-13 outside the boxes are not rendered (about two more hours); below level 9 the style is the same everywhere.
"""
import json, math, sys, time
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, median_filter
from multiprocessing import Pool

import prepare as P
import prepare_q10 as Q
from prepare import OUT, CELL, ZF_DEPTH
import prepare_emodnet as EM

CART = OUT / "imgc"
# (name, region of regions.py, (west, east, south, north)): everything the evidence views of the experiments look at
FOCUS = [
    ("split", "adriatic", (15.7, 17.3, 42.95, 43.75)),
    ("azores", "azores", (-26.5, -24.5, 36.8, 38.2)),
]
AZ = np.radians([225, 255, 285, 315, 345, 15])
WT = np.maximum(np.cos(AZ - np.radians(315)), 0) + 0.2
WT /= WT.sum()
SUN_ALT_C = math.radians(42)
# Gaussian width, in source cells, of the heights the shading is computed from, per level (finer than that: the pixels resolve the data)
SIGMA_CELLS = {7: 1.4, 8: 1.4, 9: 1.3, 10: 1.1, 11: 0.9, 12: 0.7, 13: 0.5}
MEDIAN_MAX_LEVEL = 11
CONTRAST = 1.7

# depth (m), OKLCH lightness, chroma, hue (degrees): aqua shallows, blue shelf and slope, indigo abyss
RAMP = [(-11000, .22, .075, 292), (-8000, .27, .090, 284), (-6000, .32, .105, 277), (-4000, .38, .118, 270), (-2000, .45, .128, 264),
        (-1000, .50, .132, 259), (-500, .55, .132, 254), (-200, .60, .130, 247), (-100, .65, .127, 238), (-50, .71, .120, 227),
        (-35, .76, .113, 217), (-20, .81, .108, 206), (-10, .86, .098, 195), (-5, .90, .085, 186), (-1, .94, .060, 178)]


def oklch_to_srgb(L, C, H):
    h = np.radians(H); a, b = C * np.cos(h), C * np.sin(h)
    l_ = L + 0.3963377774 * a + 0.2158037573 * b; m_ = L - 0.1055613458 * a - 0.0638541728 * b; s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    lin = np.clip(np.stack([r, g, bl], -1), 0, 1)
    return 255 * np.where(lin <= 0.0031308, 12.92 * lin, 1.055 * lin ** (1 / 2.4) - 0.055)


_RAMP_RGB = np.array([oklch_to_srgb(L, C, H) for _, L, C, H in RAMP])
_RAMP_X = np.array([r[0] for r in RAMP], dtype="float64")


def art_tint(h):
    return np.stack([np.interp(h, _RAMP_X, _RAMP_RGB[:, c]) for c in range(3)], -1)


def shade_multi(hsrc, hdepth, dx, dy, smooth_px=0.0):
    """Six-azimuth hillshade, slope tone and curvature tone from a padded height field; same stretch (ZF_DEPTH) as the single sun."""
    zf = np.interp(hdepth, *ZF_DEPTH)
    c = hsrc[1:-1, 1:-1]
    dzdx = (hsrc[1:-1, 2:] - hsrc[1:-1, :-2]) / (2 * dx)
    dzdy = (hsrc[:-2, 1:-1] - hsrc[2:, 1:-1]) / (2 * dy)
    nx, ny = -zf * dzdx, -zf * dzdy
    n = np.sqrt(nx * nx + ny * ny + 1)
    lz = math.sin(SUN_ALT_C)
    acc = 0.0
    for az, w in zip(AZ, WT):
        lx, ly = math.cos(SUN_ALT_C) * math.sin(az), math.cos(SUN_ALT_C) * math.cos(az)
        acc = acc + w * ((nx * lx + ny * ly + lz) / n) / lz
    lap = hsrc[1:-1, 2:] + hsrc[1:-1, :-2] + hsrc[:-2, 1:-1] + hsrc[2:, 1:-1] - 4 * c
    curv = np.clip(zf * lap / (0.5 * (dx + dy)) * -1.0, -0.4, 0.4)        # ridge (convex) positive
    slope = np.clip(np.sqrt(nx * nx + ny * ny) / 2.0, 0, 1)
    s = 1 + CONTRAST * (acc - 1) + 0.5 * curv - 0.10 * slope
    return np.clip(0.35 + 0.65 * s, 0.25, 1.6)


def generalise(h, sigma_cells, level):
    if level <= MEDIAN_MAX_LEVEL:
        h = median_filter(h, size=3, mode="nearest")
    return gaussian_filter(h, sigma_cells, mode="nearest") if sigma_cells > 0 else h


def cart_sea_fields(LON, LAT, pix):
    L = int(round(math.log2(180 / (pix * 255))))
    inner = (LON[1:-1, 1:-1], LAT[1:-1, 1:-1])
    c = Q.source_pitch(LON, LAT, pix)
    sig = SIGMA_CELLS.get(L, 0.5)
    if c is None:
        h = P.elev(LON, LAT, pix).astype("float64")
        cl = np.maximum(np.cos(np.radians(LAT[1:-1, 1:-1])), 0.05)
        dx = np.abs(LON[1:-1, 2:] - LON[1:-1, :-2]) / 2 * 111320.0 * cl
        dy = np.abs(LAT[:-2, 1:-1] - LAT[2:, 1:-1]) / 2 * 111320.0
        hi = h[1:-1, 1:-1]
        hs = np.minimum(h, 0.0)
        hs = gaussian_filter(hs, 0.8, mode="nearest") if L >= 5 else hs
        return np.minimum(hi, 0.0), shade_multi(hs, hi, dx, dy)[..., None]
    k0 = int(math.floor((LON.min() + 180) / c - 0.5)) - 6; k1 = int(math.ceil((LON.max() + 180) / c - 0.5)) + 6
    r0 = int(math.floor((90 - LAT.max()) / c - 0.5)) - 6; r1 = int(math.ceil((90 - LAT.min()) / c - 0.5)) + 6
    LC, TC = np.meshgrid(-180 + (np.arange(k0, k1 + 1) + 0.5) * c, 90 - (np.arange(r0, r1 + 1) + 0.5) * c)
    Hc = P.elev(LC, TC, c * 1.000001).astype("float64")
    Hs = generalise(np.minimum(Hc, 0.0), sig, L)
    cl = np.maximum(np.cos(np.radians(TC[1:-1, 1:-1])), 0.05)
    S = shade_multi(Hs, Hc[1:-1, 1:-1], c * 111320.0 * cl, c * 111320.0)
    fx = (inner[0] + 180) / c - 0.5 - k0; fy = (90 - inner[1]) / c - 0.5 - r0
    h = map_coordinates(np.minimum(Hc, 0.0), [fy, fx], order=3, mode="nearest")
    s = map_coordinates(S, [fy - 1, fx - 1], order=3, mode="nearest")
    return np.minimum(h, 0.0), s[..., None]


CONTEXT_MAX = 11   # up to this level the whole region box is rendered, so the style edge of the focus box is not in the picture


def in_focus(L, x, y):
    span = 180 / 2 ** L
    w, n = -180 + x * span, 90 - y * span
    for _, region, (a, e, s, nn) in FOCUS:
        if L <= CONTEXT_MAX:
            a, e, s, nn = P.REGIONS[region]["box"][0], P.REGIONS[region]["box"][1], P.REGIONS[region]["box"][2], P.REGIONS[region]["box"][3]
        if w < e and w + span > a and n > s and n - span < nn:
            return True
    return False


def render(job):
    L, x, y = job
    p = CART / str(L) / str(x) / f"{y}.webp"
    if p.exists():
        return L, p.stat().st_size
    p.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(Q.compose2(L, x, y), "RGB").save(p, "WEBP", quality=82, method=4)
    return L, p.stat().st_size


GLOBAL_MAX = 8   # every tile of levels 0-8 is rendered (the old global imagery also ends at 8), so the style is the same everywhere up to a 600 m pixel


def jobs(lo, hi):
    for L in range(lo, min(hi, GLOBAL_MAX) + 1):
        for x in range(2 ** (L + 1)):
            for y in range(2 ** L):
                yield L, x, y
    for L, x, y, _ in Q.jobs(max(lo, GLOBAL_MAX + 1), hi):
        if in_focus(L, x, y):
            yield L, x, y


def swatch():
    from prepare import STOPS
    d = -(np.linspace(1, 105, 1100) ** 2)
    old = np.stack([np.interp(d, [s[0] for s in STOPS], [s[1][c] for s in STOPS]) for c in range(3)], -1)
    new = art_tint(d)
    img = np.zeros((60, 1100, 3), "uint8"); img[:30] = old[None]; img[30:] = new[None]
    out = OUT.parent.parent / "screens"; out.mkdir(exist_ok=True)
    Image.fromarray(img).resize((1100, 120), Image.NEAREST).save(out / "cart-ramp.png")


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "swatch":
        swatch()
    else:
        lo, hi = (int(v) for v in (sys.argv[2] if len(sys.argv) > 2 else "0-13").split("-"))
        Q.sea_fields = cart_sea_fields
        Q.tint = art_tint
        if cmd == "count":
            from collections import Counter
            print(sorted(Counter(L for L, _, _ in jobs(lo, hi)).items()))
        else:
            t0 = time.time(); stats = {}
            with Pool(P.WORKERS) as pool:
                for L, size in pool.imap_unordered(render, jobs(lo, hi), chunksize=16):
                    s = stats.setdefault(L, [0, 0]); s[0] += 1; s[1] += size
            for L in sorted(stats):
                print("cart level", L, "tiles", stats[L][0], "MB", round(stats[L][1] / 1e6, 2), flush=True)
            CART.mkdir(parents=True, exist_ok=True)
            (CART / "cart.json").write_text(json.dumps({"focus": [dict(name=n, region=r, box=list(b)) for n, r, b in FOCUS], "globalMax": GLOBAL_MAX, "contextMax": CONTEXT_MAX,
                                                         "stats": {str(k): v for k, v in stats.items()}}, indent=1))
            print("seconds", round(time.time() - t0))
