#!/bin/bash
# Downloads the raw sources the README's "How to run" expects, into raw/ (gitignored). Resumable: curl -C - continues a
# partial file, and a file whose size already matches the server's is skipped. Sizes are the servers' Content-Length.
set -u
cd "$(dirname "$0")"
fail=0

get() {  # get <url> <dest>
  local url="$1" dest="$2" want have
  mkdir -p "$(dirname "$dest")"
  want=$(curl -sIL --max-time 30 "$url" | tr -d '\r' | awk 'tolower($1)=="content-length:"{n=$2} END{print n}')
  have=$(stat -f %z "$dest" 2>/dev/null || echo 0)
  if [ -n "$want" ] && [ "$have" = "$want" ]; then echo "have  $dest ($have bytes)"; return; fi
  echo "fetch $dest ($want bytes)"
  if curl -fsSL --retry 5 --retry-delay 10 -C - -o "$dest" "$url"; then
    echo "done  $dest ($(stat -f %z "$dest") bytes)"
  else
    echo "FAIL  $dest"; fail=1
  fi
}

get https://dap.ceda.ac.uk/bodc/gebco/global/gebco_2026/type_identifier_grid/geotiff/gebco_2026_tid_geotiff.zip raw/global_tid/gebco_2026_tid_geotiff.zip
for t in A1 B1 C1 D1 A2 B2 C2 D2; do
  get "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography/july/world.topo.200407.3x21600x21600.$t.jpg" "raw/bmng/world.topo.200407.$t.jpg"
done
get https://osmdata.openstreetmap.de/download/land-polygons-split-4326.zip raw/osm_land/land-polygons-split-4326.zip
get https://dap.ceda.ac.uk/bodc/gebco/global/gebco_2026/ice_surface_elevation/geotiff/gebco_2026_geotiff.zip raw/global/gebco_2026_geotiff.zip
echo "FETCH_RESULT=$fail"
exit $fail
