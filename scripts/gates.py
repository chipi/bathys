"""The gates in one run: `make gates` and `make gates-docs`.

    python3 scripts/gates.py [--docs] [--ocean] [--dry-run] [--docker CMD] [--log DIR]

Each gate is one make target. They run in order and the first failure ends the run. Each gate's
output goes to a log file. The stack tests need the local site stopped: what was running is stopped
before them and started again after them, pass or fail; no data is loaded and the database is left
as it is. Standard library only.
"""

from __future__ import annotations

import argparse
import os
import re
import signal
import subprocess
import sys
import time
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
DOCS_GATES = ("format-check", "lint", "docs-check")
ALL_GATES = (
    *DOCS_GATES,
    "content-check",
    "release-check",
    "web-check-sample",
    "web-check",
    "ocean-check",
    "stack-test-sample",
    "stack-test",
)
STACK_GATES = ("stack-test-sample", "stack-test")
STATUS = re.compile(r"status api=(running|stopped) web=(running|stopped)")


class Run:
    def __init__(self, repo: Path, make: str, docker: str, log: Path) -> None:
        self.repo, self.make, self.docker, self.log = repo, make, docker, log
        self.results: list[tuple[str, str, float]] = []

    def logged(self, name: str, command: list[str]) -> tuple[bool, float]:
        self.log.mkdir(parents=True, exist_ok=True)
        started = time.monotonic()
        with self.log_of(name).open("wb") as out:
            done = subprocess.run(
                command,
                cwd=self.repo,
                env={**os.environ, "DOCKER": self.docker},
                stdout=out,
                stderr=subprocess.STDOUT,
            )
        return done.returncode == 0, time.monotonic() - started

    def log_of(self, name: str) -> Path:
        return self.log / f"{name}.log"

    def target(self, name: str) -> list[str]:
        return [self.make, name, f"DOCKER={self.docker}"]

    def serve(self, *args: str) -> list[str]:
        return ["bash", "scripts/serve_local.sh", *args]

    def note(self, name: str, result: str, seconds: float, why: str = "") -> None:
        self.results.append((name, result, seconds))
        took = "" if result == "SKIP" else f" ({seconds:.1f} s)"
        print(f"gate {name}: {result}{took}{f': {why}' if why else ''}", flush=True)

    def gate(self, name: str, command: list[str] | None = None) -> bool:
        passed, seconds = self.logged(name, command or self.target(name))
        self.note(name, "PASS" if passed else "FAIL", seconds)
        return passed

    def site_state(self) -> tuple[bool, bool] | None:
        """Whether the API server and the web server of `make serve` run, or None if unknown."""
        done = subprocess.run(
            self.serve("status"),
            cwd=self.repo,
            env={**os.environ, "DOCKER": self.docker},
            capture_output=True,
            text=True,
        )
        found = STATUS.search(done.stdout)
        if done.returncode or not found:
            print((done.stdout + done.stderr).strip(), flush=True)
            return None
        return found[1] == "running", found[2] == "running"


def said(state: tuple[bool, bool] | None) -> str:
    if state is None:
        return "unknown"
    api, web = ("running" if part else "stopped" for part in state)
    return f"API server {api}, web server {web}"


def git_lines(repo: Path, *args: str) -> list[str] | None:
    done = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True)
    return None if done.returncode else done.stdout.splitlines()


def ocean_rule(repo: Path, forced: bool) -> tuple[bool, str]:
    """Whether ocean-check runs, and why. When git cannot say, it runs."""
    if forced:
        return True, "OCEAN=1"
    changed = git_lines(repo, "diff", "--name-only", "origin/main", "--", "ocean")
    new = git_lines(repo, "ls-files", "--others", "--exclude-standard", "--", "ocean")
    if changed is None or new is None:
        return True, "git cannot compare ocean/ with origin/main"
    if changed or new:
        return True, f"{len(changed) + len(new)} files under ocean/ differ from origin/main"
    return False, "no file under ocean/ differs from origin/main; OCEAN=1 runs it"


def stack_gates(run: Run) -> str | None:
    """The stack tests with the site stopped around them; the failed step's name, or None."""
    before = run.site_state()
    if before is None:
        run.note("site-status", "FAIL", 0.0, "the state of the local site is not known")
        return "site-status"
    failed = None
    stopped = False
    try:
        if any(before):
            print(f"site: {said(before)}; stopping it for the stack tests", flush=True)
            stopped = True
            if not run.gate("site-stop", run.target("serve-stop")):
                failed = "site-stop"
        for name in STACK_GATES:
            if failed is None and not run.gate(name):
                failed = name
    finally:
        if stopped:
            failed = restore(run, before) or failed
    return failed


def restore(run: Run, before: tuple[bool, bool]) -> str | None:
    failed = None
    signals = (signal.SIGINT, signal.SIGTERM, signal.SIGHUP)
    held = {number: signal.signal(number, signal.SIG_IGN) for number in signals}
    try:
        for part, was_running in zip(("api", "web"), before):
            if was_running and not run.gate(f"site-start-{part}", run.serve("start", part)):
                failed = f"site-start-{part}"
        after = run.site_state()
        print(f"site: {said(after)} (before: {said(before)})", flush=True)
        if after != before:
            failed = failed or "site-state"
    finally:
        for number, handler in held.items():
            signal.signal(number, handler)
    return failed


def plan(run: Run, gates: tuple[str, ...], ocean: tuple[bool, str]) -> None:
    print("dry run: nothing is run")
    for name in gates:
        if name == "ocean-check" and not ocean[0]:
            print(f"  skip ocean-check: {ocean[1]}")
        elif name == "ocean-check":
            print(f"  make {name} ({ocean[1]})")
        elif name == STACK_GATES[0]:
            print("  stop the site if it is running (make serve-stop)")
            print(f"  make {name}")
        else:
            print(f"  make {name}")
    if set(STACK_GATES) & set(gates):
        print("  start again what was running")
        print(f"site now: {said(run.site_state())}")
    print(f"logs: {run.log}")


def table(run: Run, failed: str | None) -> None:
    print()
    for name, result, seconds in run.results:
        print(f"  {name:<20} {result:<5} {seconds:8.1f} s")
    print()
    if failed is None:
        print("GATES: PASS")
        return
    log = run.log_of(failed)
    if log.is_file():
        print(f"log of {failed}: {log}")
    print(f"GATES: FAIL ({failed})")


def interrupt(number, frame):
    raise KeyboardInterrupt


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--docs", action="store_true", help="only the gates of a document change")
    parser.add_argument("--ocean", action="store_true", help="run ocean-check, changed or not")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--docker", default=os.environ.get("DOCKER") or "docker")
    parser.add_argument("--log", type=Path, help="default: .build/gates")
    parser.add_argument("--repo", type=Path, default=REPO)
    parser.add_argument("--make", default="make")
    args = parser.parse_args(argv)
    repo = args.repo.resolve()
    log = repo / (args.log or Path(".build") / "gates")
    run = Run(repo, args.make, args.docker, log)
    gates = DOCS_GATES if args.docs else ALL_GATES
    ocean = ocean_rule(repo, args.ocean) if "ocean-check" in gates else (False, "")
    if args.dry_run:
        plan(run, gates, ocean)
        return 0

    signal.signal(signal.SIGTERM, interrupt)
    signal.signal(signal.SIGHUP, interrupt)
    failed = None
    name = ""
    try:
        for name in gates:
            if name == "ocean-check" and not ocean[0]:
                run.note(name, "SKIP", 0.0, ocean[1])
            elif name == STACK_GATES[0]:
                failed = stack_gates(run)
            elif name not in STACK_GATES and not run.gate(name):
                failed = name
            if failed:
                break
    except KeyboardInterrupt:
        failed = f"interrupted at {name}"
    table(run, failed)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
