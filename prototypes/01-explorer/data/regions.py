"""Detail regions shared by the data scripts and written into tiles/manifest.json for the Cesium app.

box = (west, east, south, north) degrees. sea_max: finest geographic level written for every tile in the box (imagery and terrain
heights); s2_max: finest level written for tiles that touch land (EOX Sentinel-2 cloudless 2016 is blended into the land colour in
the box, feathered at its edge); s2_band: at s2_max, only tiles within that many tiles of a coast tile (OSM land polygons) are
written. terrain_max: finest heightmap level on disk (the app upsamples beyond it with a cubic spline; sea_max 12 is the 10 km round: sea imagery over the whole box). emod: EMODnet DTM covers the box (otherwise GEBCO).
"""
REGIONS = {
    "adriatic":   dict(box=(12.5, 20.0, 40.0, 46.0), sea_max=12, s2_max=13, s2_band=3, terrain_max=11),
    "azores":     dict(box=(-32.0, -24.8, 36.0, 40.0), sea_max=12, s2_max=13, s2_band=3, terrain_max=11),
    "gibraltar":  dict(box=(-7.5, -4.4, 35.0, 37.2), sea_max=12, s2_max=13, s2_band=3, terrain_max=11),
    "dogger":     dict(box=(1.0, 5.0, 53.0, 56.0), sea_max=12, s2_max=None, s2_band=0, terrain_max=11),
    "mariana":    dict(box=(143.8, 146.4, 12.9, 20.7), sea_max=11, s2_max=13, s2_band=3, terrain_max=9),
    "challenger": dict(box=(141.0, 143.5, 10.5, 12.5), sea_max=11, s2_max=None, s2_band=0, terrain_max=9),
    # Owner's places (2026-12-23), GEBCO seabed like Mariana. Fiji is two boxes because a box cannot cross 180 degrees (Taveuni
    # straddles it); the Red Sea box is its north (Gulf of Suez mouth, Ras Mohammed, Hurghada, Gulf of Aqaba), not the whole sea.
    "raja_ampat": dict(box=(129.5, 131.6, -2.5, 0.6), sea_max=11, s2_max=13, s2_band=3, terrain_max=9),
    "galapagos":  dict(box=(-92.1, -89.1, -1.6, 0.8), sea_max=11, s2_max=13, s2_band=3, terrain_max=9),
    "cocos":      dict(box=(-87.3, -86.8, 5.3, 5.8), sea_max=11, s2_max=13, s2_band=3, terrain_max=9),
    "red_sea_n":  dict(box=(32.5, 36.2, 26.0, 30.0), sea_max=11, s2_max=13, s2_band=3, terrain_max=9),
    "fiji_w":     dict(box=(177.0, 180.0, -19.3, -16.0), sea_max=11, s2_max=13, s2_band=3, terrain_max=9),
    "fiji_e":     dict(box=(-180.0, -178.4, -19.3, -16.0), sea_max=11, s2_max=13, s2_band=3, terrain_max=9, lut="fiji_w"),
}
S2_MATCH_ZONE = 0.6   # degrees: the Sentinel-2 colour is matched to Blue Marble at the box edge and the correction fades out over this distance
S2_FEATHER = 0.2   # degrees: the Sentinel-2 weight ramps from 0 at the box edge to 1 this far inside


def edge_distance(LON, LAT, box):
    """Degrees from (LON, LAT) to the nearest edge of box. An edge on +-180 degrees is not an edge: the land goes on across the
    antimeridian (Fiji is two boxes that meet there), so it does not fade Sentinel-2 out or start a colour correction."""
    import numpy as np
    w, e, s_, n = box
    far = np.full(np.shape(LON), np.inf)
    dw = far if w <= -180 else LON - w
    de = far if e >= 180 else e - LON
    return np.minimum(np.minimum(dw, de), np.minimum(LAT - s_, n - LAT))
