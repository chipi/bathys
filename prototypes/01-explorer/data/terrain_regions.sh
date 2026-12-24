#!/bin/bash
# Heightmaps only (levels 9..terrain_max inside the boxes) for detail regions whose Sentinel-2 imagery is not fetched yet.
# render_regions.sh does the imagery and the manifest later. FORCE=1 rewrites tiles newer than the stamp (after a fix to the
# heights). Usage: [FORCE=1] bash terrain_regions.sh region,region,...
set -eu
cd "$(dirname "$0")"
.venv/bin/python prepare.py region-terrain --only="$1" ${FORCE:+--force}
