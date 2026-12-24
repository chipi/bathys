#!/bin/bash
# EMODnet DTM: fetch the chunks of every box in prepare_emodnet.BOXES that are not on disk yet, then rebuild the pyramid.
set -eu
cd "$(dirname "$0")"
.venv/bin/python prepare_emodnet.py fetch
.venv/bin/python prepare_emodnet.py pyramid
du -sh raw/emodnet
