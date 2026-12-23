"""OSM land polygons (osmdata.openstreetmap.de, land-polygons-split-4326) as an anti-aliased land fraction per tile pixel.

  python prepare_osm.py build    raw/osm_land/shp/*.shp -> raw/osm_land/chunks/{r}_{c}.pkl (WKB, 5 degree cells)

Data (c) OpenStreetMap contributors, ODbL 1.0. The polygons are read only here, to rasterize imagery tiles; no coastline
vector data is written into the repo or the tiles. land_fraction() is what prepare.py compose() uses.
"""
import pickle, sys
from functools import lru_cache
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
OD = HERE / "raw" / "osm_land"
CELL = 5.0
SS = 4   # supersampling per pixel side: 16 samples, 17 coverage levels


def build():
    import pyogrio, shapely
    shp = next(OD.glob("shp/**/land_polygons.shp"))
    n = pyogrio.read_info(shp)["features"]
    cells = {}
    for i in range(0, n, 40000):
        _, _, geoms, _ = pyogrio.raw.read(shp, columns=[], skip_features=i, max_features=40000)
        g = shapely.from_wkb(geoms)
        b = shapely.bounds(g)
        for k in range(len(g)):
            c0, c1 = int(np.floor((b[k, 0] + 180) / CELL)), int(np.floor((b[k, 2] + 180) / CELL))
            r0, r1 = int(np.floor((90 - b[k, 3]) / CELL)), int(np.floor((90 - b[k, 1]) / CELL))
            for r in range(r0, r1 + 1):
                for c in range(c0, c1 + 1):
                    cells.setdefault((r, c), []).append(geoms[k])
        print("read", i + len(g), "of", n, flush=True)
    (OD / "chunks").mkdir(exist_ok=True)
    for (r, c), v in cells.items():
        with open(OD / "chunks" / f"{r}_{c}.pkl", "wb") as f:
            pickle.dump(v, f, protocol=4)
    print("cells", len(cells))


@lru_cache(maxsize=24)
def _cell(r, c):
    import shapely
    p = OD / "chunks" / f"{r}_{c}.pkl"
    if not p.exists():
        return None
    g = shapely.from_wkb(np.array(pickle.load(open(p, "rb")), dtype=object))
    return g, shapely.STRtree(g)


def geoms(west, south, east, north):
    """polygons intersecting the box (list, may contain duplicates from neighbouring cells). Longitude wraps: a box that reaches
    past +-180 degrees gets the polygons from the other side, shifted by 360, so a pixel straddling the antimeridian counts all
    of its land (before, it counted only its own side's: the light line through Taveuni)."""
    import shapely
    out = []
    nc = int(360 / CELL)
    for r in range(int(np.floor((90 - north) / CELL)), int(np.floor((90 - south) / CELL)) + 1):
        if not 0 <= r < int(180 / CELL):
            continue
        for c in range(int(np.floor((west + 180) / CELL)), int(np.floor((east + 180) / CELL)) + 1):
            shift = 360.0 * (c // nc)
            t = _cell(r, c % nc)
            if t is not None:
                hit = t[0][t[1].query(shapely.box(west - shift, south, east - shift, north), predicate="intersects")]
                out.append(shapely.transform(hit, lambda xy: xy + (shift, 0.0)) if shift else hit)
    return np.concatenate(out) if out else np.empty(0, dtype=object)


def land_fraction(west, north, pix, n=256):
    """Land coverage (float32, 0..1, shape (n, n)) of the n x n pixel tile whose north-west corner is (west, north), pixel size
    `pix` degrees (geographic scheme, the pixel centre is west + (i + 0.5) * pix). None if no polygon touches the tile."""
    import shapely
    from rasterio import features, transform
    g = geoms(west, north - n * pix, west + n * pix, north)
    if len(g) == 0:
        return None
    g = shapely.clip_by_rect(g, west, north - n * pix, west + n * pix, north)
    g = g[~shapely.is_empty(g)]
    if len(g) == 0:
        return None
    m = features.rasterize(((x, 1) for x in g), out_shape=(n * SS, n * SS), transform=transform.from_origin(west, north, pix / SS, pix / SS),
                           fill=0, dtype="uint8", all_touched=False)
    return m.reshape(n, SS, n, SS).mean(axis=(1, 3)).astype("float32")


if __name__ == "__main__":
    {"build": build}[sys.argv[1]]()
