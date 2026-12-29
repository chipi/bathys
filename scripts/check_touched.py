"""`make check-touched`: the checks of what this branch changed against origin/main, run here.

Tests beside the touched code, format and lint of the touched files, the types of the web app, and
the documents' check when a document changed. The host runs everything else (AGENTS.md, "Checks").
Standard library only.
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
CODE = (".ts", ".js", ".mjs", ".svelte")
STYLED = (*CODE, ".css", ".json", ".html")
# The tests that read the Makefile and the workflows.
READERS = [f"scripts/tests/test_{name}.py" for name in ("ci_parts", "gates", "obs", "silent_job")]
DOCUMENTS = ("docs/", "mkdocs.yml", "README.md", "AGENTS.md", ".markdownlint.json")


def changed(repo: Path = REPO) -> list[str]:
    def git(*args: str) -> list[str]:
        done = subprocess.run(["git", *args], cwd=repo, capture_output=True, text=True, check=True)
        return done.stdout.split("\n")

    base = git("merge-base", "origin/main", "HEAD")[0]
    files = git("diff", "--name-only", base) + git("ls-files", "--others", "--exclude-standard")
    return sorted({f for f in files if f})


def plan(files: list[str], exists=lambda f: (REPO / f).is_file()) -> list[tuple[str, list[str]]]:
    """The folder and command of each check, in order, for these changed files."""
    there = [f for f in files if exists(f)]
    web = [f[4:] for f in there if f.startswith("web/")]
    code = [f for f in web if f.endswith(CODE)]
    styled = [f for f in web if f.endswith(STYLED) and not f.endswith("package-lock.json")]
    python = [f for f in there if f.endswith(".py") and f.startswith(("scripts/", "ocean/"))]

    commands: list[tuple[str, list[str]]] = []
    if styled:
        commands.append(("web", ["npx", "--no-install", "prettier", "--check", *styled]))
    if code:
        commands.append(("web", ["npx", "--no-install", "eslint", *code]))
        commands.append(("web", ["npm", "run", "check"]))
        related = ["npx", "--no-install", "vitest", "related", "--run", "--passWithNoTests"]
        commands.append(("web", [*related, *code]))

    if python:
        for tool in (["black", "--check"], ["isort", "--check-only"], ["flake8"]):
            commands.append((".", ["ocean/.venv/bin/python", "-m", *tool, *python]))
    scripts: list[str] = []
    ocean: list[str] = []
    for file in python:
        name = Path(file).name
        test = name if name.startswith("test_") else f"test_{name}"
        folder, found = (
            ("scripts/tests", scripts) if file.startswith("scripts/") else ("ocean/tests", ocean)
        )
        beside = f"{folder}/{test}"
        if exists(beside) and beside not in found:
            found.append(beside)
    if any(f == "Makefile" or f.startswith(".github/") for f in files):
        scripts += [test for test in READERS if test not in scripts and exists(test)]
    if scripts:
        commands.append((".", ["ocean/.venv/bin/python", "-m", "pytest", "-q", *scripts]))
    if ocean:
        commands.append((".", ["make", "ocean-test", f"OCEAN_ONLY={' '.join(ocean)}"]))

    if any(f.startswith(("schema/", "sample/")) for f in files):
        commands.append((".", ["make", "content-check-sample"]))
    if any(f.startswith(DOCUMENTS) for f in files):
        commands.append((".", ["make", "docs-check"]))
    return commands


def main() -> int:
    commands = plan(changed())
    for folder, command in commands:
        print("check-touched:", " ".join(command), flush=True)
        done = subprocess.run(command, cwd=REPO / folder)
        if done.returncode:
            print("check-touched: FAIL")
            return done.returncode
    print(f"check-touched: pass ({len(commands)} checks). The host runs everything on push.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
