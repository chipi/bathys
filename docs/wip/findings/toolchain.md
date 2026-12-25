# The toolchain of the build

2026-12-25, later: what this note says of the content workflow, the Python checks and the secret scan is
superseded by [the toolchain, completed](toolchain-2.md).

2026-12-25, later still: the web build tools moved to their current major versions (D89, commit `cb2ba98`); the
versions and the Node range this note names are the earlier ones.

Step 1 of [the plan after the pilot](../2026-12-25-after-the-pilot.md), as
[RFC-016](../../rfc/RFC-016-development-and-operations.md) sections 2 and 3 specify it. Run on 2026-12-25 on a
development laptop with Node 25.3.0. **No workflow had run on GitHub when this was written;** later on 2026-12-25 the Docs, Web, Ocean
and Stack workflows passed on `73d79aa`.

## Targets

| Target | Runs | Result here |
|---|---|---|
| `web-check` | Prettier, ESLint, `svelte-check`, Vitest (10 tests), production build | Pass, 12 s |
| `content-check` | `scripts/content_check.py --no-source-check` | **Fails**, two references to `intl` (O98) |
| `ocean-check` | 50 tests on a throwaway Postgres 18.7 | Pass, 30 s |
| `stack-test` | Build, database, server in the public posture, Caddy, 3 browser checks | Pass, 16 s |
| `ci` | The four above and `docs-check` | Not run: `docs/` was being edited |

`lighthouse` is not built: the app has one plain page, and a target is added with the code it checks.

## Against RFC-016

- `ocean-check` covers tests and the migration check only. No formatter, linter or type checker for Python is
  in `ocean/.venv` (`ruff`, `black`, `flake8`, `mypy` are all absent), and installing one needs the owner's word.
- The content workflow (`content.yml`) is written, not committed, and held until O98 is settled (2026-12-25). As
  written, its job is allowed to fail while O98 is open; GitHub then reports the workflow as passed, so the failure
  would show on the job only. Each gate is its own workflow, so the flag can go without masking another.
- No secret scan runs in CI, though RFC-016 section 3 asks for one on every pull request.
- CI makes `ocean/.venv` with `pip` from the platform's public address at `PLATFORM_REF`. The commit is readable
  without credentials. It is on the platform's branch `batch-4/public` and not on its `main`. This install has
  not been run: locally the environment was made with `uv` from a checkout.
- The content job installs `jsonschema` 4.26.0 and `referencing` 0.37.0, which the check already needed.

## The web app

- The build now validates each data file with Ajv (`web/src/lib/server/schema.ts`).
- The three type errors went with `@types/node`; `svelte-check` reports none.
- ESLint found two things in the app. A list without a key has one now. The rule
  `svelte/no-navigation-without-resolve` is off, because `address.ts` builds the links.

## `npm audit` after the installs

10 findings: 3 critical, 1 high, 4 moderate, 2 low (7 and 1 critical before). The three added are in `vitest`
3.2.7 and what it brings (`@vitest/mocker`, `tinypool`). The fixed versions are Vitest 4, which needs a newer
Vite than the app's. All are tools of the build and the tests; the site is static files. `npm audit fix` was not
run.

## Not covered

No clean checkout. No run on Linux, so neither the server's address for the container nor Playwright's system
libraries are checked. `make ci` and `make docs-check` were not run.
