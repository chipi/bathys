#!/bin/bash
# Raw pyramids from the downloads (README "How to run"), writing only under raw/. The GEBCO pyramid is built by calling
# build_pyramid() directly: a bare `prepare.py` would also delete and rewrite tiles/.
set -eu
cd "$(dirname "$0")"
mkdir -p raw/global/tif raw/global_tid/tif
[ -n "$(ls raw/global/tif/*.tif 2>/dev/null)" ] || unzip -q -o -j raw/global/gebco_2026_geotiff.zip '*.tif' -d raw/global/tif
[ -n "$(ls raw/global_tid/tif/*.tif 2>/dev/null)" ] || unzip -q -o -j raw/global_tid/gebco_2026_tid_geotiff.zip '*.tif' -d raw/global_tid/tif
echo "tifs: $(ls raw/global/tif/*.tif | wc -l) gebco, $(ls raw/global_tid/tif/*.tif | wc -l) tid"
.venv/bin/python -c 'import prepare; prepare.build_pyramid()'
echo "gebco pyramid done"
.venv/bin/python prepare.py landmask
echo "landmask done"
.venv/bin/python prepare.py bmng
echo "bmng done"
du -sh raw/global/pyr raw/global_tid/pyr raw/bmng/pyr
