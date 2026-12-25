# RFC-016 — Development and operations: layout, gates, local environment and the platform pin

> **Status** · Draft v0.4  
> **TA anchor** · TA §components/stack-folder · TA §components/ocean-extension · TA §components/web-app · TA §constraints/public-only · TA §constraints/one-way-dependency · TA §stack  
> **Related** · [RFC-001](RFC-001-scheduled-jobs-and-run-record.md), [RFC-004](RFC-004-content-model.md), [RFC-017](RFC-017-the-spike.md), RFC-015 (the web application), ADR-003, [path to build](../wip/2026-12-24-path-to-build.md) §7.2  
> **Closes into** · ADR (pending)  
> **Closing slice** · The spike (RFC-017), then Part 1, the static site  
> **Why this is an RFC** · The owner has set how the work runs; the layout, the gates, the way the platform is pinned and what counts as done have real alternatives.

## The question

Today the repository builds documents and screenshots a mock-up. It will hold
a Python extension, a web app, content files and a stack, all against a
platform that lives elsewhere and moves.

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
D-numbers and O-numbers are rows of the
[owner's decisions](../wip/2026-12-24-owner-decisions.md).

Claims about the platform below are readings, not runs, at its commit
`d518d9317`. The sister product's player is not public; what is said of it here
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
- No new dependency without the owner's approval. D23 approves the web
  framework (SvelteKit with its static adapter) and what the extension needs
  to install into the platform. Anything beyond these needs approval, the
  tools of TA §stack marked Proposed among them.
- No provider data in the repository or in test fixtures. A finished picture
  Bathys rendered for a page is committed with its sources credited; tile sets
  and data grids never are (D56).
- The extension imports the platform, never the reverse.

## What exists

- `make docs-check` (lint, `scripts/docs_check.sh`, strict build),
  `docs-serve`, `mockup-install`, `mockup-shots` (`Makefile`).
- One workflow, `.github/workflows/docs.yml`, on a GitHub-hosted runner.
- `scripts/mockup_provenance.py` and `scripts/score_images.py`, with no make
  target and no CI step.
- A prototype extension with three offline tests that need a Postgres
  (`prototypes/02-platform-data`).

## Proposed approach

### 1. Layout

| Folder | Holds |
|---|---|
| `ocean/` | The extension: package, its own `pyproject.toml`, job definitions and the command that triggers them, migrations, tests |
| `web/` | The web app. `web/mockup/` stays as the reference, outside the app's build and lint |
| the content folder | The curated files (RFC-004 names it) |
| `stack/` | The platform lock file, the compose stack for local use and tests, the stack tests. No product code |
| `scripts/`, `docs/`, `prototypes/` | As today |

The names are those of BA-04 §13.1, where they are proposed.

The first scaffold is the spike's ([RFC-017](RFC-017-the-spike.md)): `web/` on
the stack of the sister project Orrery, SvelteKit with its static adapter, and
`ocean/`. Its code is kept and is the first commit of part 1 (D23).

`datasets.json` (TA §contracts/dataset-snapshot) is committed (proposed here),
so CI needs no running platform. D24 is about pictures and does not decide
this.

### 2. Make targets and what each gate covers

| Target | Covers | Needs |
|---|---|---|
| `docs-check` | Documents, as today | Nothing new |
| `ocean-check` | Format, lint, types and tests of the extension, including an upgrade from an empty database | A throwaway Postgres (`test-db-up`, `test-db-down`) |
| `web-check` | Lint, type check, unit tests including the two instruments' (RFC-018), production build | No platform |
| `content-check` | Schemas and cross-file checks, a missing source among them (RFC-004), provenance and credits (RFC-007); translation staleness (RFC-013) once a second language is built, after V1 | No platform |
| `stack-test` | The pinned platform with the extension, the built site and a browser | A container engine |
| `lighthouse` | The mobile performance gate on the production build | A browser |
| `ci` | All of the above | |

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

The player's test workflow splits Python tests, browser tests, unit tests,
Lighthouse, docs and lint into jobs, with a Postgres service. That split
carries over.

### 4. The local environment

1. The platform checked out beside this repository, on Bathys's branch, with a
   variable naming its path, as the player does.
2. A virtual environment with the platform and `ocean/` installed, so the
   extension loads through its entry point.
3. A Postgres 18 container of its own, then the platform's `db upgrade`
   (`src/podcast_scraper/db/cli_handlers.py:102`), as prototype 02 ran it.
4. The platform's server, and the web app's dev server forwarding `/api` to it,
   as the player's does.
5. The jobs are the platform's own job definitions and write its run records
   (D54). The platform does not schedule them in its public mode, since its
   scheduler needs a flag that a public deployment forces off (RFC-001). Until
   it does, a small process of ours triggers them: a subcommand of the `ocean`
   extension ([RFC-001](RFC-001-scheduled-jobs-and-run-record.md) §1),
   started by one command beside the server, and a service of its own in the
   compose stack under `stack/`. It opens no port and holds no job of its own.
   A single job still runs by command.

Prototype 02 could not install the platform from a `git+file` address and
copied its tree instead. The spike records what works.

### 5. Pinning the platform

A file in `stack/` holds the full commit id of the public platform. CI, the
stack test and a release build from that commit. Moving it is a commit of its
own that runs every gate. Local work may point at another checkout, and a gate
says which commit it ran against.

A release pin is a commit on the platform's main branch, since the platform
publishes its images from main only (not verified here). The player holds its
pin in a one-line file that its workflows read.

### 6. A change to the platform

1. An issue on the platform: what Bathys needs, in ocean-neutral words.
2. Review by the player's own working session.
3. Bathys makes it on its branch, under the platform's own rules, without
   naming Bathys (BA-04 §13.2).
4. Merged on the platform; then the pin moves.

Bathys carries no patch of its own on a release.

### 7. The parts of the build, and done

V1 is one release built in three parts (D20). The spike runs before them, and
its code is the first commit of part 1 (D23).

| Part | Holds | Platform needed |
|---|---|---|
| 1, the static site | Home, the Atlas with its five catalogues, feature articles, Science with the Lens and the two instruments (D44), Sources, search | No |
| 2, the data side | Jobs, tables, routes, Pulse and events | Yes |
| 3, the Globe | The real engine with its layers and its places | Yes, for the layers |

Which RFCs close at which part is proposed in the
[definition set](../wip/2026-12-24-definition-set.md) §4.

A part of the build is done when:

- its gates pass here and in CI on the pushed commit;
- the RFCs whose closing slice it is have their evidence;
- each behaviour has a test that failed without it;
- it has run against the real thing it touches, with the command and its
  output recorded;
- TA and the code agree, and an RFC it settles is closed;
- a page it adds matches the mock-up on a phone and a desktop;
- every picture, number and text it shows has its source, and what has no
  source yet is absent, never sample (D19).

A part that is done is not released on its own: there is one V1 release.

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

- Files and practice copied from the player drift from it, with nothing to
  report it.
- A file judged generic can still carry a name of the player, so each copied
  file is read before it is committed to this public repository.
- A platform change takes several steps before Bathys can use it.
- A full `ci` needs a container engine and a browser.
- Hosted runners are slower for heavy jobs; no time has been measured.

## Open questions

1. What the branches of the two repositories are called and how long they live.
2. May the pin name a commit that is not yet on the platform's main, during
   development? (no register number)
3. Which development dependencies beyond the framework and the extension's
   needs are approved (TA §stack, "Tooling"; D23).
4. What the sister project's experience changes here. It has not been asked.
5. Are stack tests run on every pull request or before a release only?
6. At which path `datasets.json` is committed (§1;
   TA §contracts/dataset-snapshot).

## Closing evidence

From the spike (steps 0, 1 and 7): the pinned commit; commands and time from a
clean checkout to a healthy server with the extension loaded; every manual
fix.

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
