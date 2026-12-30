"""The steps of `make serve`, `make serve-stop` and `make refresh`, read from `make -n`."""

import os
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def steps(target):
    env = {k: v for k, v in os.environ.items() if not k.startswith(("MAKE", "MFLAGS"))}
    out = subprocess.run(
        ["make", "-n", target], cwd=ROOT, env=env, check=True, capture_output=True, text=True
    ).stdout
    return re.findall(r"bash scripts/serve_local\.sh (.+)$", out, re.MULTILINE)


def test_serve_runs_its_steps_in_order_and_loads_no_data():
    assert steps("serve") == [
        "ports",
        "database",
        "tables",
        "snapshot",
        "pictures",
        "site",
        "tiles",
        "start",
        "check",
    ]


def test_refresh_loads_in_order_and_then_rebuilds():
    assert steps("refresh") == [
        "database",
        "days",
        "series",
        "interactive",
        "heatwaves",
        "pulse",
        "sea-ice",
        "reefs",
        "sea-slices",
        "sea-this-month",
        "sea-under",
        "slow-records",
        "argo",
        "snapshot",
        "pictures",
        "site again",
    ]


def test_serve_stop_only_stops():
    assert steps("serve-stop") == ["stop"]
