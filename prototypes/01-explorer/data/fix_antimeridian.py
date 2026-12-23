"""Re-render the imagery and muted-land tiles in the two columns that touch 180 degrees, at the OSM levels (7-8), after the
prepare_osm.geoms() wrap fix. Only tiles that already exist are rewritten (the global pyramid decides which tiles exist).

  .venv/bin/python fix_antimeridian.py
"""
from multiprocessing import Pool
from PIL import Image
import prepare as P
import prepare_q10 as Q


def img(job):
    L, x, y = job
    p = P.OUT / "img" / str(L) / str(x) / f"{y}.webp"
    Image.fromarray(Q.compose2(L, x, y), "RGB").save(p, "WEBP", quality=82, method=4)
    return "img", L


def landrel(job):
    L, x, y = job
    p = P.OUT / "landrel" / str(L) / str(x) / f"{y}.webp"
    if p.exists():
        p.unlink()          # landrel_tile2 skips a tile it thinks is fresh; remove it so it is drawn again
    P.landrel_tile2(job)
    return "landrel", L


def jobs(kind):
    for L in (7, 8):
        for x in (0, 2 ** (L + 1) - 1):
            for y in range(2 ** L):
                if (P.OUT / kind / str(L) / str(x) / f"{y}.webp").exists():
                    yield L, x, y


if __name__ == "__main__":
    counts = {}
    with Pool(P.WORKERS) as pool:
        for fn, kind in ((img, "img"), (landrel, "landrel")):
            for k, L in pool.imap_unordered(fn, list(jobs(kind)), chunksize=4):
                counts[(k, L)] = counts.get((k, L), 0) + 1
    for k in sorted(counts):
        print(k, counts[k])
