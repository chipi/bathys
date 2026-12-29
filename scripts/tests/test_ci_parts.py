"""The parts the host and `make check-touched` run cover what they say they cover."""

from __future__ import annotations

import sys
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))
import check_touched  # noqa: E402
import shard_tests  # noqa: E402


def commands(*files: str) -> list[list[str]]:
    return [command for _, command in check_touched.plan(list(files), exists=lambda f: True)]


def test_every_extension_test_file_is_in_exactly_one_shard() -> None:
    files = shard_tests.test_files()
    held = [file for shard in shard_tests.shards(files, 3) for file in shard]

    assert files and sorted(held) == files


def test_a_shard_leaves_out_every_file_of_the_others_and_none_of_its_own() -> None:
    files = shard_tests.test_files()
    kept = [set(files) - set(shard_tests.ignored(files, [f"{n}/3"])) for n in (1, 2, 3)]

    assert set().union(*kept) == set(files) and sum(map(len, kept)) == len(files)


def test_a_shard_that_holds_nothing_is_refused() -> None:
    with pytest.raises(SystemExit):
        shard_tests.ignored(shard_tests.test_files(), ["ocean/tests/test_none.py"])


def test_a_touched_web_file_runs_its_related_tests_and_the_types() -> None:
    found = commands("web/src/lib/a.ts")

    assert ["npm", "run", "check"] in found
    # `npm test` is `vitest run`, which reads "related" as part of a file's name.
    related = ["npx", "--no-install", "vitest", "related", "--run", "--passWithNoTests"]
    assert [*related, "src/lib/a.ts"] in found


def test_a_touched_script_runs_the_test_beside_it_and_a_document_its_check() -> None:
    found = commands("scripts/decide.py", "docs/a.md")

    assert ["ocean/.venv/bin/python", "-m", "pytest", "-q", "scripts/tests/test_decide.py"] in found
    assert found[-1] == ["make", "docs-check"]


def test_a_touched_workflow_runs_the_tests_that_read_it() -> None:
    (command,) = commands(".github/workflows/checks.yml")

    assert command[-len(check_touched.READERS) :] == check_touched.READERS


def test_nothing_touched_runs_nothing() -> None:
    assert commands() == []
