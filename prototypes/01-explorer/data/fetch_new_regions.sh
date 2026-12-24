#!/bin/bash
# Plan Sentinel-2 tiles for every region (writes raw/eox/plan.json and plan_by_region.json), then fetch only the named regions.
# Usage: bash fetch_new_regions.sh region,region,...
set -eu
cd "$(dirname "$0")"
.venv/bin/python prepare_eox.py plan
.venv/bin/python prepare_eox.py fetch --only="$1"
