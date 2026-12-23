#!/bin/bash
# OSM land polygons: unzip into raw/osm_land/shp/ and build the 5-degree lookup cells prepare_osm.py reads.
set -eu
cd "$(dirname "$0")"
mkdir -p raw/osm_land/shp
[ -n "$(find raw/osm_land/shp -name land_polygons.shp -print -quit)" ] || unzip -q -o raw/osm_land/land-polygons-split-4326.zip -d raw/osm_land/shp
.venv/bin/python prepare_osm.py build
ls raw/osm_land/chunks | wc -l
