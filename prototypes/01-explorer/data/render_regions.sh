#!/bin/bash
# Render detail regions only: Sentinel-2 tone curves, imagery (levels 7-13 inside the boxes), heightmaps (levels 9..terrain_max),
# then the manifest the app reads. FORCE=1 rewrites the regions' tiles even when newer than the stamps (after a fix).
# Usage: [FORCE=1] [NEW=1] bash render_regions.sh region,region,...
set -eu
cd "$(dirname "$0")"
R="$1"
[ -n "${FORCE:-}" ] && export BATHYS_FORCE=1
.venv/bin/python prepare_q10.py luts --only="$R"
.venv/bin/python prepare_q10.py render 0-13 --only="$R" ${NEW:+--new}
.venv/bin/python prepare.py region-terrain --only="$R"
.venv/bin/python prepare_q10.py manifest
.venv/bin/python -c 'import json; m = json.load(open("tiles/manifest.json")); print("manifest regions:", [r["name"] for r in m["regions"]])'
