"""MapLibre-specific tiles, built with the composition code of prepare.py (imported, not edited).

  python prepare_mimg.py img512 [maxz]   512 px web-mercator imagery, z0..maxz (default 8) -> tiles/mimg512/{z}/{x}/{y}.webp
                                         z8 at 512 px is 0.00275 deg per pixel, the same as Cesium's level 8 (256 px, 180/256 deg).
  python prepare_mimg.py dem7            Terrarium DEM, global z7 (the areas already have z7-9 from prepare.py);
                                         0.011 deg per sample, the same as Cesium's heightmap level 8 (65 samples per 180/256 deg).
"""
import sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
import prepare as P

OUT = P.OUT
POOL = 8


def img512_tile(job):
    z, x, y = job
    n = 2 ** z
    q = (np.arange(514) - 0.5) / 512
    lon = (x + q) / n * 360 - 180
    lat = np.array([P.merc_lat((y + t) / n) for t in q])
    LON, LAT = np.meshgrid(lon, lat)
    p = OUT / "mimg512" / str(z) / str(x) / f"{y}.webp"
    if p.exists():  # restartable: tiles are written to a temp name and renamed, so an existing file is complete
        return z, 0
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix(".tmp")
    Image.fromarray(P.compose(LON, LAT), "RGB").save(tmp, "WEBP", quality=82, method=4)
    tmp.rename(p)
    return z, p.stat().st_size


def dem7_tile(job):
    z, x, y = job
    p = OUT / "terrarium" / str(z) / str(x) / f"{y}.png"
    if p.exists():
        return z, 0
    n = 2 ** z
    px = (np.arange(256) + 0.5) / 256
    lon = (x + px) / n * 360 - 180
    lat = np.array([P.merc_lat((y + t) / n) for t in px])
    LON, LAT = np.meshgrid(lon, lat)
    h = P.sample(LON, LAT, 360 / (256 * n))
    return z, P.write(P.terrarium(h, True), p)


def run(fn, jobs, name):
    stats = {}
    with Pool(POOL) as pool:
        for z, size in pool.imap_unordered(fn, jobs, chunksize=16):
            s = stats.setdefault(z, [0, 0]); s[0] += 1; s[1] += size
    for z in sorted(stats):
        print(name, "z", z, "tiles", stats[z][0], "MB", round(stats[z][1] / 1e6, 2), flush=True)


if __name__ == "__main__":
    what = sys.argv[1]
    if what == "img512":
        mz = int(sys.argv[2]) if len(sys.argv) > 2 else 8
        run(img512_tile, ((z, x, y) for z in range(mz + 1) for x in range(2 ** z) for y in range(2 ** z)), "img512")
    elif what == "dem7":
        run(dem7_tile, ((7, x, y) for x in range(128) for y in range(128)), "dem7")
    else:
        sys.exit(__doc__)
