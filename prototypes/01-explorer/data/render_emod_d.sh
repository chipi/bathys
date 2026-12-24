#!/bin/bash
# Fix D on screen: re-render the four EMODnet regions' imagery (tone curves, levels 7-13, manifest). Terrain is not touched:
# D changes the sea shading only.
set -eu
cd "$(dirname "$0")"
.venv/bin/python prepare_q10.py luts --only=adriatic,azores,gibraltar
.venv/bin/python prepare_q10.py render 0-13 --only=adriatic,azores,gibraltar,dogger --new
.venv/bin/python prepare_q10.py manifest
