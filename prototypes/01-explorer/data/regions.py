"""Detail regions shared by the data scripts and written into tiles/manifest.json for the Cesium app.

box = (west, east, south, north) degrees. sea_max: finest geographic level written for every tile in the box (imagery and terrain
heights); s2_max: finest level written for tiles that touch land (EOX Sentinel-2 cloudless 2016 is blended into the land colour in
the box, feathered at its edge); s2_band: at s2_max, only tiles within that many tiles of a coast tile (OSM land polygons) are
written. terrain_max: finest heightmap level. emod: EMODnet DTM covers the box (otherwise GEBCO).
"""
REGIONS = {
    "adriatic":   dict(box=(12.5, 20.0, 40.0, 46.0), sea_max=11, s2_max=13, s2_band=3, terrain_max=11),
    "azores":     dict(box=(-32.0, -24.8, 36.0, 40.0), sea_max=11, s2_max=13, s2_band=3, terrain_max=11),
    "gibraltar":  dict(box=(-7.5, -4.4, 35.0, 37.2), sea_max=11, s2_max=13, s2_band=3, terrain_max=11),
    "dogger":     dict(box=(1.0, 5.0, 53.0, 56.0), sea_max=11, s2_max=None, s2_band=0, terrain_max=11),
    "mariana":    dict(box=(143.8, 146.4, 12.9, 20.7), sea_max=9, s2_max=13, s2_band=3, terrain_max=9),
    "challenger": dict(box=(141.0, 143.5, 10.5, 12.5), sea_max=9, s2_max=None, s2_band=0, terrain_max=9),
}
S2_FEATHER = 0.2   # degrees: the Sentinel-2 weight ramps from 0 at the box edge to 1 this far inside
