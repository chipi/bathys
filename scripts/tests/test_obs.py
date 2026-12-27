"""What `make serve` and `make refresh` set for reporting, what they print about it, and that
neither a test run nor git can pick up a developer's settings file."""

import os
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
VENV_PYTHON = ROOT / "ocean" / ".venv" / "bin" / "python"
PREFIXES = ("PODCAST_", "OTEL_", "BATHYS_", "OCEAN_", "MAKE", "MFLAGS")


def clean_env(**extra):
    env = {k: v for k, v in os.environ.items() if not k.startswith(PREFIXES)}
    return env | extra


def ignored(path):
    return subprocess.run(["git", "check-ignore", "-q", path], cwd=ROOT).returncode == 0


@pytest.mark.parametrize("path", [".env", "ocean/.env.obs.dev", "web/.env.local", "a/b/.env.prod"])
def test_private_settings_files_are_ignored(path):
    assert ignored(path)


@pytest.mark.parametrize("path", [".env.example", "ocean/.env.obs.dev.example"])
def test_example_settings_files_are_not_ignored(path):
    assert not ignored(path)


def test_no_tracked_file_is_ignored():
    out = subprocess.run(
        ["git", "ls-files", "-ci", "--exclude-standard"],
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
    ).stdout
    assert [line for line in out.splitlines() if "/.env" in f"/{line}"] == []


def test_the_extension_tests_read_no_settings_file():
    # Read, never `make -n`: a recipe line that names $(MAKE) runs even then.
    makefile = (ROOT / "Makefile").read_text(encoding="utf-8").replace("\\\n", " ")
    lines = makefile.splitlines()
    (environment,) = [line for line in lines if line.startswith("OCEAN_TEST_ENV :=")]
    assert "PODCAST_DEV_OBS_ENV=0" in environment.split()
    (tests,) = [line for line in lines if "-m pytest ocean/tests" in line]
    assert tests.lstrip().startswith("$(OCEAN_TEST_ENV) ")


def test_the_stack_test_server_reads_no_settings_file():
    script = (ROOT / "scripts" / "stack_test.sh").read_text(encoding="utf-8")
    flag = script.index("\nexport PODCAST_DEV_OBS_ENV=0\n")
    assert flag < script.index("ocean/.venv/bin/python")


FAKE_PYTHON = """#!/bin/sh
case "$*" in
  *"bathys_ocean.report tracing"*) exit 1 ;;
  *"bathys_ocean.report step"*) name=step ;;
  *" serve "*) name=server ;;
  *) name=command ;;
esac
# A test can make the stand-in server slow to come up, as on a loaded runner.
[ "$name" != server ] || sleep "${FAKE_SERVER_DELAY:-0}"
env >"$FAKE_OUT/$name.tmp"
mv "$FAKE_OUT/$name.tmp" "$FAKE_OUT/$name.env"
"""

# The port answers only once the stand-in server has recorded itself, as a real one listens only
# when it runs: the script waits for that, so what the test then reads is there.
FAKE_CURL = """#!/bin/sh
[ -f "$FAKE_OUT/server.env" ] || exit 7
"""


def executable(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    path.chmod(0o755)


@pytest.fixture
def tree(tmp_path):
    """The script in a checkout of its own, with a stand-in for the venv, curl and docker."""
    root = tmp_path / "checkout"
    (root / "scripts").mkdir(parents=True)
    for name in ("scripts/serve_local.sh", "scripts/roots.py", "ocean/bathys_ocean/roots.py"):
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(ROOT / name, root / name)
    executable(root / "ocean" / ".venv" / "bin" / "python", FAKE_PYTHON)
    executable(tmp_path / "bin" / "curl", FAKE_CURL)
    executable(tmp_path / "bin" / "docker", "#!/bin/sh\n")
    git = ["git", "-C", str(root), "-c", "user.name=t", "-c", "user.email=t@example.invalid"]
    subprocess.run(git + ["init", "-q"], check=True)
    subprocess.run(git + ["commit", "-q", "--allow-empty", "-m", "t"], check=True)
    (tmp_path / "out").mkdir()

    def run(step, **env):
        done = subprocess.run(
            ["bash", str(root / "scripts" / "serve_local.sh"), step],
            env=clean_env(
                PATH=f"{tmp_path / 'bin'}:{os.environ['PATH']}",
                DOCKER=str(tmp_path / "bin" / "docker"),
                FAKE_OUT=str(tmp_path / "out"),
                **env,
            ),
            capture_output=True,
            text=True,
        )
        assert done.returncode == 0, f"serve_local.sh {step} failed:\n{done.stdout}{done.stderr}"

    def seen(name):
        text = (tmp_path / "out" / f"{name}.env").read_text(encoding="utf-8")
        return dict(line.split("=", 1) for line in text.splitlines() if "=" in line)

    run.seen = seen
    run.sha = subprocess.run(
        git + ["rev-parse", "--short=7", "HEAD"], check=True, capture_output=True, text=True
    ).stdout.strip()
    return run


def expected(sha, service):
    return {
        "PODCAST_ENV": "dev",
        "OTEL_SERVICE_NAME": service,
        "OTEL_RESOURCE_ATTRIBUTES": (
            f"deployment.environment=dev,service.namespace=bathys,service.version=sha-{sha}"
        ),
        "PODCAST_RELEASE": f"sha-{sha}",
        "PODCAST_METRICS_ENABLED": "1",
        "PODCAST_RUN_TRIGGER": "manual",
        "PODCAST_OBS_PORT": "18770",
    }


@pytest.mark.parametrize(
    "step, name, service",
    [
        ("start", "server", "bathys-api"),
        ("series", "command", "bathys-pipeline"),
        ("tables", "command", "bathys-pipeline"),
    ],
)
def test_the_server_and_the_commands_get_their_identity(tree, step, name, service):
    tree(step)
    want = expected(tree.sha, service)
    assert {k: tree.seen(name).get(k) for k in want} == want


def test_start_returns_only_once_the_server_is_up(tree):
    tree("start", FAKE_SERVER_DELAY="1")
    assert tree.seen("server")["OTEL_SERVICE_NAME"] == "bathys-api"


def test_the_caller_can_override_the_identity(tree):
    given = {
        "PODCAST_ENV": "drill",
        "OTEL_SERVICE_NAME": "mine",
        "PODCAST_RELEASE": "r1",
        "PODCAST_METRICS_ENABLED": "0",
        "PODCAST_RUN_TRIGGER": "backfill",
    }
    tree("start", **given)
    got = tree.seen("server")
    assert {k: got[k] for k in given} == given
    assert got["OTEL_RESOURCE_ATTRIBUTES"] == (
        "deployment.environment=drill,service.namespace=bathys,service.version=r1"
    )


def test_the_picture_and_site_steps_report(tree):
    tree("pictures")
    assert tree.seen("step")["OTEL_SERVICE_NAME"] == "bathys-pipeline"


FAKE_SETTINGS = """PODCAST_LOGS_PUSH_URL=http://fake-push.invalid/logs
PODCAST_METRICS_PUSH_URL=http://fake-push.invalid/metrics
PODCAST_SENTRY_DSN_API=http://fakekey@fake-errors.invalid/1
PODCAST_SENTRY_DSN_PIPELINE=http://fakekey@fake-errors.invalid/2
OTEL_TRACES_EXPORTER=otlp
OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=http://fake-traces.invalid/v1/traces
"""

# Points the platform's own loader of the settings file at a directory of the test's.
REPORT = """
import os, sys
from pathlib import Path
os.environ["PODCAST_DEV_OBS_ENV"] = "0"
from podcast_scraper import config
from podcast_scraper.cache import directories
directories._project_root = Path(sys.argv[1])
del os.environ["PODCAST_DEV_OBS_ENV"]
config._load_dev_obs_env()
from bathys_ocean import report
sys.exit(report.main(["lines", "--health", "http://127.0.0.1:9/api/health/ready"]))
"""


def report(directory):
    return subprocess.run(
        [str(VENV_PYTHON), "-c", REPORT, str(directory)],
        cwd=directory,
        env=clean_env(PODCAST_METRICS_ENABLED="1"),
        check=True,
        capture_output=True,
        text=True,
    ).stdout.splitlines()


needs_venv = pytest.mark.skipif(not VENV_PYTHON.exists(), reason="ocean/.venv is not made")


@needs_venv
def test_without_a_settings_file_every_signal_is_off(tmp_path):
    lines = report(tmp_path)
    assert [line.split(":")[1].strip() for line in lines] == [
        "logs",
        "run events",
        "errors",
        "traces",
        "metrics",
        "health",
    ]
    assert all(": off: " in line for line in lines), lines
    assert "PODCAST_LOGS_PUSH_URL has no value" in lines[1]


@needs_venv
def test_with_a_settings_file_the_signals_report_and_no_value_is_printed(tmp_path):
    (tmp_path / ".env.obs.dev").write_text(FAKE_SETTINGS, encoding="utf-8")
    lines = report(tmp_path)
    for line in lines[1:5]:
        assert ": reporting" in line, lines
    printed = "\n".join(lines)
    for value in ("fake-push", "fake-errors", "fake-traces", "fakekey", "://"):
        assert value not in printed
