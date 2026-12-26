"""What ``scripts/serve_local.sh`` asks of Python about reporting: what is switched on, how the
server is launched, and the run events of the steps that are no command of their own.

Only the names of settings are ever printed, never a value."""

from __future__ import annotations

import importlib.util
import json
import os
import subprocess
import sys
import urllib.request
from pathlib import Path
from typing import Callable, Mapping, Optional, Sequence

from . import obs

_TRACE_MODULES = (
    "opentelemetry.sdk",
    "opentelemetry.exporter.otlp.proto.http",
    "opentelemetry.distro",
    "opentelemetry.instrumentation.fastapi",
    "opentelemetry.instrumentation.sqlalchemy",
    "opentelemetry.instrumentation.psycopg",
)
_TRACE_ENDPOINTS = ("OTEL_EXPORTER_OTLP_TRACES_ENDPOINT", "OTEL_EXPORTER_OTLP_ENDPOINT")
#: What the launcher would otherwise take from its distribution: metrics and logs over gRPC.
_LAUNCH_DEFAULTS = {
    "OTEL_METRICS_EXPORTER": "none",
    "OTEL_LOGS_EXPORTER": "none",
    "OTEL_EXPORTER_OTLP_TRACES_PROTOCOL": "http/protobuf",
    "OTEL_PYTHON_FASTAPI_EXCLUDED_URLS": "health,metrics",
    "OTEL_PYTHON_LOG_CORRELATION": "true",
}


def _installed(module: str) -> bool:
    try:
        return importlib.util.find_spec(module) is not None
    except ModuleNotFoundError:
        return False


def _set(env: Mapping[str, str], name: str) -> bool:
    return bool(env.get(name, "").strip())


def _missing(modules: Sequence[str], installed: Callable[[str], bool]) -> Optional[str]:
    for module in modules:
        if not installed(module):
            return f"off: the package {module} is not installed"
    return None


def _pushed(env: Mapping[str, str], name: str) -> str:
    return "reporting" if _set(env, name) else f"off: {name} has no value"


def _errors(env: Mapping[str, str], installed: Callable[[str], bool]) -> str:
    server, commands = "PODCAST_SENTRY_DSN_API", "PODCAST_SENTRY_DSN_PIPELINE"
    missing = _missing(("sentry_sdk",), installed)
    if missing:
        return missing
    if _set(env, server) and _set(env, commands):
        return "reporting"
    if _set(env, server):
        return f"reporting from the server; off for data commands: {commands} has no value"
    if _set(env, commands):
        return f"reporting from data commands; off for the server: {server} has no value"
    return f"off: {server} and {commands} have no value"


def _traces(env: Mapping[str, str], installed: Callable[[str], bool]) -> str:
    if env.get("OTEL_TRACES_EXPORTER", "").strip().lower() != "otlp":
        return "off: OTEL_TRACES_EXPORTER is not otlp"
    if not any(_set(env, name) for name in _TRACE_ENDPOINTS):
        return f"off: {_TRACE_ENDPOINTS[0]} has no value"
    return _missing(_TRACE_MODULES, installed) or "reporting"


def tracing(env: Mapping[str, str], installed: Callable[[str], bool] = _installed) -> bool:
    return _traces(env, installed) == "reporting"


def _metrics(env: Mapping[str, str], installed: Callable[[str], bool]) -> str:
    if env.get("PODCAST_METRICS_ENABLED", "").strip() not in ("1", "true", "yes", "on"):
        return "off: PODCAST_METRICS_ENABLED is not 1"
    return _missing(("prometheus_client",), installed) or _pushed(env, "PODCAST_METRICS_PUSH_URL")


def lines(
    env: Mapping[str, str], health: str, installed: Callable[[str], bool] = _installed
) -> list[str]:
    signals = {
        "logs": "off: no setting sends log lines from here; they stay in .build/serve/server.log",
        "run events": _pushed(env, "PODCAST_LOGS_PUSH_URL"),
        "errors": _errors(env, installed),
        "traces": _traces(env, installed),
        "metrics": _metrics(env, installed),
        "health": health,
    }
    return [f"serve: {name}: {state}" for name, state in signals.items()]


def _health(url: str) -> str:
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        with opener.open(url, timeout=10) as answer:
            body = json.load(answer)
        parts = [f"{c['name']} {c['status']}" for c in body["components"]]
        return "reporting: " + "; ".join([str(body["status"]), *parts])
    except (OSError, ValueError, KeyError) as exc:
        return f"off: the readiness route does not answer ({type(exc).__name__})"


def launch_command(
    env: Mapping[str, str], python: str, argv: Sequence[str]
) -> tuple[str, list[str], dict[str, str]]:
    """The program, its arguments and the variables to add: the platform's CLI, under the tracing
    launcher when traces have somewhere to go. Either way the process ends as ``python -m
    podcast_scraper.cli ...``, which is what ``make serve-stop`` looks for."""
    command = [python, "-m", "podcast_scraper.cli", *argv]
    if not tracing(env):
        return python, command, {}
    launcher = str(Path(python).parent / "opentelemetry-instrument")
    added = {name: value for name, value in _LAUNCH_DEFAULTS.items() if not env.get(name)}
    return launcher, [launcher, *command], added


def main(argv: Optional[Sequence[str]] = None) -> int:
    # Importing it loads the developer's settings file, as the server and the commands do.
    import podcast_scraper.config  # noqa: F401

    action, *rest = sys.argv[1:] if argv is None else argv
    if action == "lines":
        print("\n".join(lines(os.environ, health=_health(rest[1]))))
        return 0
    if action == "tracing":
        return 0 if tracing(os.environ) else 1
    if action == "launch":
        path, command, added = launch_command(os.environ, sys.executable, rest)
        os.environ.update(added)
        os.execv(path, command)
    if action == "step":
        name, _, *command = rest
        with obs.run(name) as this:
            this.exit_code = subprocess.run(command).returncode
        return this.exit_code
    print(f"unknown action {action}", file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main())
