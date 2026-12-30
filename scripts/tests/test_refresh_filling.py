"""The day's refresh fills a new server in the order the products need (RFC-023): the comparison
record before what reads it."""

import os
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
# Stands in for the venv's python: every command is noted and succeeds.
PYTHON = """#!/bin/sh
echo "$*" >> "$NOTED"
"""


def commands(tmp_path: Path) -> list[str]:
    root = tmp_path / "checkout"
    for name in ("scripts/serve_local.sh", "scripts/roots.py", "ocean/bathys_ocean/roots.py"):
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(ROOT / name, root / name)
    for path, text in ((root / "ocean/.venv/bin/python", PYTHON), (tmp_path / "bin/rsync", "")):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text or "#!/bin/sh\n", encoding="utf-8")
        path.chmod(0o755)
    env = {
        k: v for k, v in os.environ.items() if not k.startswith(("BATHYS_", "PODCAST_", "OTEL_"))
    }
    noted = tmp_path / "noted"
    env.update(PATH=f"{tmp_path / 'bin'}:{env['PATH']}", NOTED=str(noted))
    for step in ("series", "interactive"):
        ran = subprocess.run(
            ["bash", str(root / "scripts/serve_local.sh"), step],
            env=env,
            capture_output=True,
            text=True,
        )
        assert ran.returncode == 0, ran.stderr
    lines = noted.read_text(encoding="utf-8").splitlines()
    return [line.split("podcast_scraper.cli ", 1)[1] for line in lines if "cli " in line]


def test_the_comparison_record_is_built_before_what_reads_it(tmp_path: Path) -> None:
    ran = [line.split(" --claims")[0] for line in commands(tmp_path)]

    assert ran == [
        "series-build",
        "comparison-record",
        "ocean-temperature",
        "el-nino",
        "seas",
        "interactive-build --id el-nino-peru",
        "interactive-build --id sea-surface-years",
    ]
