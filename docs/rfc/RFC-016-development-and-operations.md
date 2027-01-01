# RFC-016 — Development and operations: layout, gates, local environment and the platform pin

> **Status** · Draft v0.15  
> **TA anchor** · TA §components/stack-folder · TA §components/ocean-extension · TA §components/web-app · TA §constraints/public-only · TA §constraints/one-way-dependency · TA §stack  
> **Related** · [RFC-001](RFC-001-scheduled-jobs-and-run-record.md), [RFC-004](RFC-004-content-model.md), [RFC-017](RFC-017-the-spike.md), RFC-015 (the web application), ADR-013, ADR-015  
> **Closes into** · ADR (pending)  
> **Closing slice** · The spike (RFC-017), then Part 1, the static site  
> **Why this is an RFC** · The owner has set how the work runs; the layout, the gates, the way the platform is pinned and what counts as done have real alternatives.

## The question

The repository holds documents, a mock-up, a Python extension, a web app,
content files and a local stack, all against a platform that lives elsewhere
and moves.

The owner's rules (2026-12-24): local development is based on Bathys's own
branches of the two repositories it builds on, the platform and the sister
product's player (below, "the player"), which is the model for the back end
and brings the toolchain;
a change to the platform goes through a GitHub issue and a review by the
player's own working session, and Bathys then makes it; a sister project a few
steps ahead is asked for its experience.

The player is not a public dependency. TA §constraints/public-only allows none
on it, so the build, the tests and CI never need a checkout of it. Of its
toolchain, "Copy what is generic" (D25): a file with nothing product-specific,
such as lint and format configuration or a generic CI skeleton, is copied;
anything that names the player's services or infrastructure is rewritten.
D-numbers label the owner's decisions,
O-numbers the open questions.

Claims about the platform below are readings, not runs, at its commit
`d518d9317`, unless a step of the spike
([RFC-017](RFC-017-the-spike.md)) is named. The sister product's player is not public; what is said of it here
is its practice in general terms, with no file, line or commit.

## Use cases

- A new contributor, human or agent, goes from a clean checkout to a running
  site.
- A change to the extension is checked before it is pushed.
- The platform moves and Bathys chooses when to follow.
- Something Bathys needs is missing from the platform.

## Goals

1. One command says whether a change is good, and CI runs the same commands.
2. A commit names exactly what it was built and tested against.
3. Nothing needed to build or test is private.
4. A red gate is found before a push.

## Constraints

- Public repository: no host names, keys or deployment configuration.
- No new dependency without the owner's approval. Approved: the web
  framework (SvelteKit with its static adapter) and what the extension needs
  to install into the platform (D23); a local web server (Caddy, as a
  container) and an image library (Pillow) (D78), which no package declares since
  the picture-tile code was removed (D96); and, as development
  dependencies of the web app only, ESLint and Prettier with their Svelte
  plugins, svelte-check with Node's type definitions, Vitest and Ajv (D81);
  and black, isort and flake8 as development tools of the extension (D88).
  Anything beyond these needs approval.
- No provider data in the repository or in test fixtures. A finished picture
  Bathys rendered for a page is committed with its sources credited; tile sets
  and data grids never are (D56).
- The extension imports the platform, never the reverse.

## What exists

- `ocean/`, `web/`, `content/` and `stack/`, as section 1 lists them.
- The make targets of section 2, in the `Makefile` (there is no `lighthouse` target), with
  `docs-serve`, `mockup-install` and `mockup-shots` beside them.
- Six workflows on GitHub-hosted runners: Web, Content, Ocean, Stack, Docs and
  Secret scan. All six passed on commit `2aa760c` (2026-12-25). How the
  toolchain was first run is in the findings, [first](../research/findings/toolchain.md)
  and [second](../research/findings/toolchain-2.md).
- Format and lint of the Python code with black, isort and flake8 (D88;
  `ocean/requirements-lint.txt`), and a secret scan with gitleaks.
- `scripts/content_check.py`, `scripts/stack_test.sh`,
  `scripts/mockup_provenance.py` and `scripts/score_images.py`. The converter
  from the mock-up is removed, since the files are the only home of what has
  moved (D84, D101).

Not built:

- A `lighthouse` target.
- A type check of the Python code: no tool for it is installed.

## Proposed approach

### 1. Layout

| Folder or file | Holds |
|---|---|
| `ocean/` | The extension: the package `bathys_ocean`, its own `pyproject.toml`, migrations, commands, tests, and the compose file of its development database |
| `web/` | The web app. `web/mockup/` stays as the reference, outside the app's build and lint |
| `content/` | The curated files, one folder per kind |
| `schema/` | Their schemas, the kinds and the relation vocabulary |
| `stack/` | The local stand-in for the public edge: a web server configuration, its compose file and the browser checks. No product code |
| `PLATFORM_REF` | The platform commit (section 5) |
| `scripts/`, `docs/`, `prototypes/` | Checks and converters, documents, prototypes |

The scaffold is the spike's ([RFC-017](RFC-017-the-spike.md)): `web/` on
the stack of the sister project Orrery, SvelteKit with its static adapter, and
`ocean/`. Its code is kept and is the first commit of part 1 (D23). The build
tools have since moved to their current major versions, so `web/` no longer
matches the sister project's versions (D89; TA §stack). BA-04 §13.1
proposes a lock file and stack tests in `stack/`. The browser checks are
there; a lock file is not.

`datasets.json` (TA §contracts/dataset-snapshot) is committed (proposed here),
so CI needs no running platform. D24 is about pictures and does not decide
this.

### 2. Make targets and what each gate covers

| Target | Covers as built | Needs |
|---|---|---|
| `docs-check` | Markdown lint, `scripts/docs_check.sh`, the strict build | Python 3 and `markdownlint` |
| `web-check` | Format check, lint, `svelte-check`, Vitest and the production build | Node 22.17 or later of the 22 line, 24, or 26 and later (`web/package.json`); no platform |
| `content-check` | `scripts/content_check.py` with the source check off (schemas and links by id), then the check's own tests | A Python with `jsonschema` and `pytest` |
| `release-check` | `scripts/content_check.py` with the source check on | A Python with `jsonschema` |
| `release-build` | `release-check`, then the site build with `BATHYS_RELEASE=1` | Both of the above |
| `ocean-check` | `format-check`, `lint` and the extension's tests, the migration check among them, on a database made for the run (`test-db-up`, `test-db-down`) | `ocean/.venv` and a container engine |
| `stack-test` | The built site, the server in the public posture and the web server of `stack/`, with three browser checks | `ocean/.venv`, a container engine and Playwright |
| `secret-scan` | gitleaks on the history and on changes to tracked files; fails on a tracked `.env` | `gitleaks` |
| `format`, `format-check`, `lint` | black, isort and flake8 on `ocean/` and `scripts/` | `ocean/.venv` |
| `ci-fast` | `secret-scan`, `content-check`, `format-check`, `lint`, `docs-check`, `web-check` | No container |
| `ci` | `ci-fast`, `stack-test` and `ocean-check` | All of the above |

Proposed and not built: a type check in `ocean-check`;
provenance and credits (RFC-007) in `content-check`; translation staleness
(RFC-013) once a second language is built, after V1; the unit tests of the two
instruments (RFC-018) with their code; a `lighthouse` target for the mobile
performance gate. `content-check` runs with the source check off, so that a
piece still to be reviewed does not turn CI red.

**The release check** is `content_check.py` with the source check on (TA
§contracts/curated-files, "What the checks ask";
[ADR-019](../adr/ADR-019-content-is-files-in-two-families.md)). While the site
is built, pages show unsourced entries and nothing is at a public address; a
release build fails on any unsourced fact (D99). `make release-build` runs the
check, brings the pictures into the web app and builds with `BATHYS_RELEASE=1`;
it refuses to start from the sample, or from a content clone with uncommitted
work or with commits that are not on the content repository's main (RFC-019). Neither is part of `ci-fast` or `ci`. The real-content workflow runs
`release-check` on every pushed branch; no workflow runs `release-build`.

The platform and the player give the pattern. The platform has `format-check`,
`lint`, `test-db-up`, `ci-fast` and `ci` (`Makefile:315`, `:319`, `:1553`,
`:2302`, `:2264`). The player has the same kinds of target and keeps its
application targets in a file of their own.

A target is added with the code it checks, not before. The player's lint and
format configuration is copied where it names nothing of the player (D25).

### 3. CI

One workflow per gate, filtered by path, on GitHub-hosted runners: a public
repository does not put a contributor's code on self-hosted machines. A generic
CI skeleton of the player is copied, and what names its services or
infrastructure is rewritten (D25). Each
workflow calls the make target and nothing else. Tool versions are pinned. A
secret scan runs on every pull request (the platform has one,
`.github/workflows/secret-scan.yml`).

As built, the Checks workflow (`.github/workflows/checks.yml`) runs on every push of every branch, on a pull
request to `main` and by hand, with no path filter. Its jobs run side by side: `make format-check lint`;
`make ocean-test` in three shards; `make content-check`; `make web-static`; `make web-test` in three shards;
`make web-build`, once, whose site the browser jobs take; `make stack-test` in four parts; and the three steps of
`docs-check`, not the target. A last job, `all checks`, fails if any of them did not succeed. `ocean/.venv` is made
from the platform's public address at `PLATFORM_REF` and kept for a week at most, and Playwright's browser is kept
by the lock file. The Real content workflow runs in parts that share nothing, since it stores no artifact and no
cache. The Docs workflow publishes the documents from `main`. The secret scan reads the new commits of every
branch. The Python packages of the two environments are given as ranges, so not every tool version is pinned.

The player's test workflow splits Python tests, browser tests, unit tests,
Lighthouse, docs and lint into jobs, with a Postgres service. That split
carries over.

### 4. The local environment

What the spike used, written out in `ocean/README.md` and `stack/README.md`:

1. A checkout of the platform at the pinned commit, its path given to the
   install.
2. A virtual environment in `ocean/` with the platform and the extension
   installed, so the extension loads through its entry point.
3. A Postgres 18 container of its own (`ocean/compose.yml`), then the
   platform's `db upgrade` for the plane `player`. The gates use another, made
   and removed for each run (`ocean/compose.test.yml`).
4. The platform's server, run on the host. The web app's dev server has no way
   to it: `vite.config.ts` forwards nothing. The built site and the routes are
   seen together behind the web server of `stack/`, which serves `web/build`
   and forwards the `ocean` routes to the server.
5. The schedule is `ocean/bathys_ocean/feeds.yaml`, run by the platform's jobs worker (ADR-033;
   `ocean/README.md`, "Jobs"). Without a worker a job is run by hand with its one-shot command. The compose stack
   holds no server and no worker.

Step 1 of the spike went from environment to a healthy server with the
extension loaded in six commands and no manual fix, with a warm package cache;
a cold one was not timed.

Proposed: the web app's dev server forwards `/api` to the platform's server.

### 5. Pinning the platform

`PLATFORM_REF`, one line at the repository root, holds the full commit id of
the public platform: the tip of the platform's `batch-4/public` branch, the
branch the owner named to build on (D72). CI, the stack test and a release
build from that commit. Moving it is a commit of its own that runs every gate;
as built, a change to the file starts the Ocean and Stack workflows only.
Local work may point at another checkout, and a gate says which commit it ran
against.

The pin has moved once, during the spike, from the tip of the next batch's
branch to this one: the migrations applied nothing new, the extension's tests
passed and the import verified with no difference. Steps 2 to 7 were not run
again on it.

The pinned commit is on a batch branch and not on the platform's main. The
platform publishes its images from main only (not verified here), so where a
release image comes from is open (question 2).

### 6. A change to the platform

The owner's rule:

1. An issue on the platform: what Bathys needs, in ocean-neutral words.
2. Review by the player's own working session.
3. Bathys makes it on its branch, under the platform's own rules, without
   naming Bathys (BA-04 §13.2).
4. Merged on the platform; then the pin moves.

Bathys carries no patch of its own on a release.

**How the first one went**, scheduled data jobs for an extension. The spike
wrote down the missing seams. The session that works on the player was asked
for its opinion, which it gave as an opinion and not a decision: no new design,
since the platform already holds an accepted one. One issue followed, written
as a review of that design by its first outside user (platform issue 2836).
The platform's owners then decided: they build the first phase in their own
batch (D77). Step 3 of the rule is therefore the platform's when its owners
take the work.

### 7. The parts of the build, and done

V1 is one release built in three parts (D20). The spike runs before them, and
its code is the first commit of part 1 (D23).

| Part | Holds | Platform needed |
|---|---|---|
| 1, the static site | Home, the Atlas with its five catalogues, feature articles, Science with the Lens and the two instruments (D44), Stories (D84), Sources, search | No |
| 2, the data side | Jobs, tables, routes, Pulse and events | Yes |
| 3, the Globe | The real engine with its layers and its places | Yes, for the layers |

Which RFCs close at which part is a proposal,
stated as each RFC's closing slice.

A part of the build is done when:

- its gates pass here and in CI on the pushed commit;
- the RFCs whose closing slice it is have their evidence;
- each behaviour has a test that failed without it;
- it has run against the real thing it touches, with the command and its
  output recorded;
- TA and the code agree, and an RFC it settles is closed;
- a page it adds matches the mock-up on a phone and a desktop;
- every picture, number and text it shows has its source, and what has no
  source yet is absent, never sample (D19);
- for part 1, the release build passes (D99).

A part that is done is not released on its own: there is one V1 release.

**Part 1 against this definition, 2026-12-26.** Part 1 is not done.

| Line | State and evidence |
|---|---|
| Gates pass here and in CI on the pushed commit | In part: the commit message of `102ef95` states `make ci` with exit 0. All six workflows succeeded on `6393039` (`gh run list`); their result on `102ef95` is not recorded here |
| The RFCs whose closing slice it is have their evidence | Not yet: RFC-004, RFC-007, RFC-009, RFC-012, RFC-015, RFC-016 and RFC-018 are open. No phone was tried (RFC-012) and analytics is not built (RFC-009) |
| Each behaviour has a test that failed without it | Not verified. Tests exist beside the loaders, the search, the manifests and the routes; no record states that each failed first |
| Run against the real thing it touches, with command and output recorded | In part: the builds and `make` results in the commit messages. The built site was not tried on a phone |
| TA and the code agree, and a settled RFC is closed | In part: TA §contracts/open-points lists where they differ. ADR-019 records the content layout and release |
| A page it adds matches the mock-up on a phone and a desktop | Not yet. No comparison is recorded, and the commits list differences (the UXS documents, "As built") |
| Every picture, number and text shown has its source, or is absent | In part: the release check finds no unsourced fact; a source that names a fact is checked by review, not by a command. Our drawings are shown as CC BY 4.0 from the footer's statement, which their records do not hold |
| The release build passes (D99) | Not on that day: seven feature articles had no recorded review. On 30 December 2026 `make release-check` reports no fault and `make release-build` builds the site |

The Science Lens, the last surface of Part 1, is built (commit `102ef95`), and D43 is not met: 32 pages have no
note and 21 entry pages have one only behind the panel.

### 8. Where deployment begins

This repository ends at what is built and tested: the source, the lock file,
a local stack and its tests, and what the site requires of a server and an
edge. Configuration of any real deployment lives outside this repository.

## Alternatives considered

- **Build on the player as a base or a dependency.** Set aside: Bathys depends
  on the public platform only, and a public repository cannot build from what
  its readers cannot fetch.
- **Track the platform's main branch.** Set aside because a red gate then has
  two causes and a commit cannot be rebuilt.
- **A git submodule, or a copy of the platform in the tree.** A submodule pins
  as well as a file does, but ties every checkout to the platform's history; a
  copy invites local edits that skip the review the owner requires.
- **Pin a released version number.** Set aside for now: the platform's version
  at `d518d9317` is a development one (`pyproject.toml:7`), and what Bathys
  needs may not be in a release.
- **One `ci` target and no parts.** Set aside because a document change would
  wait on browsers and a database.
- **Run CI on self-hosted machines.** Set aside for a public repository, where
  a pull request runs code from anyone.

## Trade-offs

- A pin on a batch branch follows a branch that is rewritten or merged by
  others.
- Files and practice copied from the player drift from it, with nothing to
  report it.
- A file judged generic can still carry a name of the player, so each copied
  file is read before it is committed to this public repository.
- A platform change takes several steps before Bathys can use it.
- A full `ci` needs a container engine and a browser.
- Hosted runners are slower for heavy jobs; no time has been measured.

## Open questions

1. What Bathys's own branches of the two repositories are called and how long
   they live.
2. Where does a release image of the platform come from while the pin names a
   commit that is not on its main? (no register number)
3. Which tool checks the types of the Python code? Format and lint are decided
   (D88).
4. What the sister project's experience changes here. It has not been asked.
5. Are stack tests run on every pull request or before a release only?
6. At which path `datasets.json` is committed (§1;
   TA §contracts/dataset-snapshot).
7. Closed by D89: the build tools moved to their current major versions, and
   `npm audit` reported no findings (commit `cb2ba98`).

## Closing evidence

Produced by the spike (steps 0 and 1): the pinned commit; commands and time to
a healthy server with the extension loaded; every manual fix. The layout of
section 1 is in the tree.

Then, at the gate of part 1, the static site: the `web` and content targets
green locally and in CI on one commit, with their run times; a deliberately
broken test turning its workflow red; a pin moved by one commit. The targets
that need the platform are shown green on real code at part 2.

## How this closes

- ADR: the layout, the gates and CI.
- ADR: the platform pin and how a platform change is made.

## Links

- [TA §components/stack-folder](../adr/BA_TA.md)
- [BA-04 §8 and §13](../concept/BA-04-technical-architecture.md)

## Changelog

- v0.15 · 2027-01-01 · §4: the feeds' schedule, in place of "nothing is scheduled" (ADR-033).
- v0.14 · 2026-12-30 · §3 and §7: what the release check and the release build do today.
- v0.13 · 2026-12-29 · §3: one workflow on every branch, its jobs side by side; this machine runs what a change
  touches (owner).
- v0.12 · 2026-12-26 · §1: the schemas move from `content/_schema/` to `schema/` (RFC-019, slice 2).
- v0.11 · 2026-12-26 · `release-check` and `release-build` exist and no workflow runs them (D99, ADR-019); Part 1
  against the definition of done, line by line. Not closed.
- v0.10 · 2026-12-25 · A release build refuses unsourced facts while the build shows them; part 1 is done when it passes
  (D99). The converter is removed (D101); Pillow is approved and not declared (D96).
- v0.9 · 2026-12-25 · The build tools at their current major versions and the Node versions they need (D89).
- v0.8 · 2026-12-25 · Consolidation (D82 to D84, D88): six workflows, the content
  gate and the secret scan among them; Python format and lint, `ci-fast` and `ci`
  as built; Part 1 builds the story pages; the converter is retired for the 43
  entries.
- v0.7 · 2026-12-25 · The content workflow's file is written, not committed, and held until O98 is settled.
- v0.6 · 2026-12-25 · The toolchain as built (D81): the make targets and four workflows, which passed on GitHub; not
  built are the content workflow (O98), a secret scan, a `lighthouse` target and Python format, lint and type checks.
- v0.5 · 2026-12-25 · From spike steps 0, 1, 8 and 9: the layout as it is; the pin in `PLATFORM_REF` on the platform's
  `batch-4/public` branch (D72); how the first platform change went, through issue 2836 to the platform's own batch
  (D77); the local environment with nothing scheduled (D80); Caddy and Pillow approved (D78) and the web app's tools
  (D81), with the toolchain being built and not built.
- v0.4 · 2026-12-25 · The jobs are the platform's job definitions, triggered
  by a small process of ours until the platform schedules them in its public
  mode, with its place in the layout and the local environment (D54, closes
  O91); finished renders committed, tiles and grids never (D56); the two
  instruments in Science (D44).
- v0.3 · 2026-12-25 · The first scaffold is the spike's, on Orrery's stack,
  and is kept; the framework and the extension's needs are approved (D23,
  closes O92 for them). The player's generic toolchain files are copied and
  the rest rewritten (D25, closes O90). Committing `datasets.json` is stated
  as this RFC's proposal, apart from D24's pictures.
- v0.2 · 2026-12-24 · The three parts of the build and what done means for a part (D20); unsourced things absent (D19), a missing source fails the content check (D11); closing slices named; O90 to O92 cited.
- v0.1 · 2026-12-24 · First draft, in the definition pass.
