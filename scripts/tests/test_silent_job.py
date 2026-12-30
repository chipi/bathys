"""The job that checks the real content runs in public, so it must stay silent."""

from __future__ import annotations

import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
WORKFLOW = ROOT / ".github" / "workflows" / "real-content.yml"
SILENT = ROOT / "scripts" / "silent_run.py"


def run(*command: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, str(SILENT), "--label", "a step", "--", *command],
        capture_output=True,
        text=True,
        check=False,
    )


def test_a_passing_command_shows_none_of_what_it_printed() -> None:
    done = run(
        sys.executable, "-c", "import sys; print('A TITLE'); print('A PATH', file=sys.stderr)"
    )

    assert done.returncode == 0
    assert done.stdout == "a step: pass (2 lines kept back)\n"
    assert done.stderr == ""


def test_a_failing_command_keeps_its_exit_and_shows_none_of_what_it_printed() -> None:
    done = run(sys.executable, "-c", "print('A TITLE'); raise SystemExit(3)")

    assert done.returncode == 3
    assert done.stdout == "a step: FAIL, exit 3 (1 lines kept back)\n"
    assert "A TITLE" not in done.stdout + done.stderr


def test_the_job_never_runs_for_a_pull_request() -> None:
    text = WORKFLOW.read_text()

    assert "pull_request" not in text


def test_the_job_stores_no_artifact_and_no_cache() -> None:
    text = WORKFLOW.read_text()

    assert not re.search(r"upload-artifact|actions/cache|cache:", text)


def test_every_step_that_runs_after_the_content_arrives_is_silent() -> None:
    lines = WORKFLOW.read_text().splitlines()
    first = next(k for k, line in enumerate(lines) if "Bring the content" in line)
    runs = [line.strip() for line in lines[first:] if line.strip().startswith(("run:", "- run:"))]

    assert runs
    for line in runs:
        assert "scripts/silent_run.py --label" in line, line


def test_a_failed_test_is_shown_by_its_place_and_by_nothing_else(tmp_path) -> None:
    listed = tmp_path / "failed"
    real = "web/tests/silhouette.test.ts:9 timeout 5012 ms"
    listed.write_text(
        f"{real}\n"
        f"{real} A TITLE\n"
        "web/tests/A-TITLE.test.ts:1 other 0 ms\n"
        "web/../A TITLE.test.ts:1 other 0 ms\n"
        "A TITLE\n"
    )

    done = subprocess.run(
        [sys.executable, str(SILENT), "--label", "a step", "--places", str(listed), "--"]
        + [sys.executable, "-c", "raise SystemExit(2)"],
        capture_output=True,
        text=True,
        check=False,
    )

    assert done.stdout == f"a step: FAIL, exit 2 (0 lines kept back)\na step: failed at {real}\n"
