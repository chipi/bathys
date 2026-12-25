# The toolchain, completed

Follows [the toolchain of the build](toolchain.md) and supersedes what it says about Python checks and the secret
scan. Run on 2026-12-25 on a development laptop, after the owner's word to complete the toolchain on the Player's
example. **No new or changed workflow had run on GitHub when this was written.**

## What was added

| Need (RFC-016) | Now |
|---|---|
| Python format and lint | `make format`, `format-check`, `lint` on `ocean/`, `scripts/`; in `ocean-check` |
| Secret scan in CI | `secret-scan.yml` and `make secret-scan`, gitleaks 8.30.1 |
| A quick gate | `make ci-fast` (no container); `make ci` adds `stack-test` and `ocean-check` |

Installed into `ocean/.venv` only, from `ocean/requirements-lint.txt`: black 26.12.0, isort 8.0.1, flake8 7.5.0,
with their own dependencies (`mccabe`, `mypy-extensions`, `pathspec`, `pycodestyle`, `pyflakes`, `pytokens`).
`mypy-extensions` is a small library black needs, not the type checker. The settings are in `pyproject.toml` and
`.flake8` at the root, at 100 columns.

`lighthouse` is not built: the app has one plain page, and a target is added with the code it checks.

## Formatting and lint

black and isort rewrote 17 files. flake8 then reported 62 findings, 61 long lines and one complexity. Long
comments, docstrings and strings were wrapped, which touched two more files. For all 19 files, the syntax tree
equals the one before, ignoring the order of imports and the line breaks inside docstrings.

Two findings are ignored in `.flake8`, each for one file:

- `scripts/score_images.py`, E501: the prompt's lines go to the model as written.
- `scripts/content_check.py`, C901: `main` has complexity 29 against 25. Splitting the content gate is its own
  change.

## Secret scan

The history (282 commits) held eight `generic-api-key` findings and no secret. All are fact keys made from
mission titles (`mission_` and a slug).

| File under the root | Lines | Why it is not a secret |
|---|---|---|
| `content/asset/falkor-too.json` | 53, 59 | Name of a fact, one per mission |
| `content/asset/nautilus.json` | 53, 65 | Name of a fact, one per mission |
| `content/asset/oceanxplorer.json` | 59, 65 | Name of a fact, one per mission |
| `content/asset/okeanos-explorer.json` | 75 | Name of a fact, one per mission |
| `docs/wip/findings/spike-step-2.md` | 251 | Quotes one of those keys |

`.gitleaks.toml` excuses a finding only when the rule, one of those five files and the shape of the value all
match. In a copy outside the repository, another key in an excused file and the same fact key in another file
were both still reported.

As on the platform, CI scans the new commits of a pull request or a push, not the whole history, and fails on a
tracked `.env`. Two differences: the report is redacted, and a run on `main` is not cancelled by the next push,
which would leave its commits unscanned. A manual run scans the whole history. The platform's second job, a
list of the operator's identifiers held in a repository secret, is not here.

`make secret-scan` scans the whole history and the uncommitted changes to tracked files. A new file is not read
until it is staged.

## Results

| Command | Exit |
|---|---|
| `make format-check`, `make lint`, `make secret-scan`, `make content-check` | 0 |
| `make ocean-check` (51 tests) | 0 |
| `make stack-test` (3 browser checks) | 0 |
| `make web-check` (10 tests) | 0 |
| `make ci-fast`, with `docs-check` | 0 |

All six workflow files load as YAML.

## Not covered

- No workflow run on GitHub: not the scan's download of gitleaks, nor the `pip` install of the lint tools.
- `make ci` as one command was not run; its parts were.
- No clean checkout, no run on Linux.
- `scripts/mockup_provenance.py` and `scripts/score_images.py` were not run after formatting.
- `prototypes/` is outside format and lint.
- No Python type checker.
