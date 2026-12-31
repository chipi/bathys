"""A figure whose build is refused does not stop the day's refresh, which still fails at its end."""

import os
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
# Stands in for the venv's python: every command succeeds but the build of one figure.
PYTHON = """#!/bin/sh
case "$*" in *"interactive-build --id $REFUSE"*) echo "the claim does not hold" >&2; exit 1 ;; esac
"""


def refresh_end(tmp_path: Path, refuse: str) -> list[subprocess.CompletedProcess]:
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
    env.update(PATH=f"{tmp_path / 'bin'}:{env['PATH']}", REFUSE=refuse)
    return [
        subprocess.run(
            ["bash", str(root / "scripts/serve_local.sh"), *step],
            env=env,
            capture_output=True,
            text=True,
        )
        for step in (["interactive"], ["pulse"], ["site", "again"])
    ]


def test_a_refused_figure_leaves_the_later_steps_to_run(tmp_path: Path) -> None:
    figures, pulse, site = refresh_end(tmp_path, "sea-surface-years")
    assert figures.returncode == 0, figures.stderr
    assert "sea-surface-years" in figures.stderr and "nothing after it" not in figures.stderr
    assert pulse.returncode == 0, pulse.stderr
    assert site.returncode != 0
    assert "site built" in site.stdout and "sea-surface-years" in site.stderr


def test_a_refresh_with_no_figure_refused_ends_well(tmp_path: Path) -> None:
    figures, pulse, site = refresh_end(tmp_path, "none")
    assert [figures.returncode, pulse.returncode, site.returncode] == [0, 0, 0], site.stderr
