"""scripts/gates.py against a stub make, a stub serve_local.sh and a repository made here."""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

import pytest

SCRIPTS = Path(__file__).resolve().parents[1]
ORDER = [
    "format-check",
    "lint",
    "docs-check",
    "content-check",
    "release-check",
    "web-check-sample",
    "web-check",
    "stack-test-sample",
    "stack-test",
]
MAKE = """#!/usr/bin/env bash
echo "make $1 $2" >>calls
[ "$1" != serve-stop ] || echo "stopped stopped" >site
[ ! -f "fail-$1" ]
"""
SERVE = """#!/usr/bin/env bash
read -r api web <site
if [ "$1" = status ]; then
  [ ! -f fail-status ] || exit 1
  echo "serve: status api=$api web=$web"
  exit 0
fi
echo "serve $*" >>calls
[ ! -f "fail-start-$2" ] || exit 1
if [ "$2" = api ]; then echo "running $web" >site; else echo "$api running" >site; fi
"""


def git(repo: Path, *args: str) -> None:
    identity = ["-c", "user.name=t", "-c", "user.email=t@example.invalid"]
    subprocess.run(["git", "-C", str(repo), *identity, *args], check=True, capture_output=True)


@pytest.fixture
def repo(tmp_path: Path) -> Path:
    (tmp_path / "scripts").mkdir()
    (tmp_path / "scripts" / "serve_local.sh").write_text(SERVE)
    (tmp_path / "ocean").mkdir()
    (tmp_path / "ocean" / "a.py").write_text("a = 1\n")
    (tmp_path / "make").write_text(MAKE)
    (tmp_path / "make").chmod(0o755)
    (tmp_path / "site").write_text("running running\n")
    git(tmp_path, "init", "--quiet")
    git(tmp_path, "add", "ocean")
    git(tmp_path, "commit", "--quiet", "-m", "one")
    git(tmp_path, "update-ref", "refs/remotes/origin/main", "HEAD")
    return tmp_path


def gates(repo: Path, *extra: str) -> subprocess.CompletedProcess:
    command = [sys.executable, str(SCRIPTS / "gates.py"), "--repo", str(repo)]
    command += ["--make", str(repo / "make"), "--docker", "docker --context x", *extra]
    return subprocess.run(command, capture_output=True, text=True)


def calls(repo: Path) -> list[str]:
    path = repo / "calls"
    lines = path.read_text().splitlines() if path.is_file() else []
    return [line.replace(" DOCKER=docker --context x", "") for line in lines]


def made(*targets: str) -> list[str]:
    return [f"make {target}" for target in targets]


def test_every_gate_runs_in_order_with_the_site_stopped_for_the_stack_tests(repo: Path) -> None:
    done = gates(repo)
    assert done.returncode == 0, done.stdout + done.stderr
    assert calls(repo) == made(*ORDER[:7], "serve-stop", *ORDER[7:]) + [
        "serve start api",
        "serve start web",
    ]
    assert "gate ocean-check: SKIP: no file under ocean/ differs" in done.stdout
    assert done.stdout.rstrip().endswith("GATES: PASS")
    assert (repo / "site").read_text() == "running running\n"
    assert (repo / ".build" / "gates" / "lint.log").is_file()


def test_docker_is_passed_to_every_gate(repo: Path) -> None:
    gates(repo)
    lines = (repo / "calls").read_text().splitlines()
    assert all(
        line.endswith(" DOCKER=docker --context x") for line in lines if line.startswith("make")
    )


def test_the_first_failure_ends_the_run(repo: Path) -> None:
    (repo / "fail-docs-check").touch()
    done = gates(repo, "--log", "logs")
    assert done.returncode == 1
    assert calls(repo) == made(*ORDER[:3])
    assert "GATES: FAIL (docs-check)" in done.stdout
    assert f"log of docs-check: {repo.resolve() / 'logs' / 'docs-check.log'}" in done.stdout


@pytest.mark.parametrize("failing", ["serve-stop", "stack-test-sample", "stack-test"])
def test_the_site_is_started_again_when_a_stack_step_fails(repo: Path, failing: str) -> None:
    (repo / f"fail-{failing}").touch()
    done = gates(repo)
    assert done.returncode == 1
    assert calls(repo)[-2:] == ["serve start api", "serve start web"]
    assert f"({'site-stop' if failing == 'serve-stop' else failing})" in done.stdout
    if failing == "stack-test-sample":
        assert "make stack-test" not in calls(repo)


@pytest.mark.parametrize(
    "state, started",
    [
        ("stopped stopped", []),
        ("running stopped", ["serve start api"]),
        ("stopped running", ["serve start web"]),
    ],
)
def test_only_what_was_running_is_started_again(repo: Path, state: str, started: list) -> None:
    (repo / "site").write_text(f"{state}\n")
    done = gates(repo)
    assert done.returncode == 0, done.stdout
    assert [line for line in calls(repo) if line.startswith("serve ")] == started
    assert ("make serve-stop" in calls(repo)) == bool(started)
    assert (repo / "site").read_text() == f"{state}\n"


def test_a_site_that_does_not_start_again_fails_the_run(repo: Path) -> None:
    (repo / "fail-start-api").touch()
    done = gates(repo)
    assert done.returncode == 1 and "GATES: FAIL (site-start-api)" in done.stdout
    assert "serve start web" in calls(repo)


def test_an_unknown_site_state_stops_nothing_and_runs_no_stack_test(repo: Path) -> None:
    (repo / "fail-status").touch()
    done = gates(repo)
    assert done.returncode == 1 and "GATES: FAIL (site-status)" in done.stdout
    assert calls(repo) == made(*ORDER[:7])


@pytest.mark.parametrize("change", ["edited", "untracked", "forced", "no origin"])
def test_ocean_check_runs_when_ocean_differs_or_when_asked(repo: Path, change: str) -> None:
    extra = []
    if change == "edited":
        (repo / "ocean" / "a.py").write_text("a = 2\n")
    elif change == "untracked":
        (repo / "ocean" / "b.py").touch()
    elif change == "forced":
        extra = ["--ocean"]
    else:
        git(repo, "update-ref", "-d", "refs/remotes/origin/main")
    assert gates(repo, *extra).returncode == 0
    assert calls(repo)[7] == "make ocean-check"


def test_the_short_form_is_the_document_gates_alone(repo: Path) -> None:
    done = gates(repo, "--docs")
    assert done.returncode == 0 and calls(repo) == made(*ORDER[:3])


def test_a_dry_run_says_the_plan_and_the_site_and_runs_nothing(repo: Path) -> None:
    done = gates(repo, "--dry-run")
    assert done.returncode == 0
    assert calls(repo) == [] and not (repo / ".build").exists()
    assert "skip ocean-check" in done.stdout and "make stack-test-sample" in done.stdout
    assert "site now: API server running, web server running" in done.stdout
