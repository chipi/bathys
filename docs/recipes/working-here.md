# Working here: code in this repository, content beside it

## Why this exists

This repository holds code, schemas, design documents and a made-up sample. The site's content does not live
here: its texts and records, its pictures and their masters are in three private repositories
([ADR-020](../adr/ADR-020-content-lives-in-private-repositories.md)). A person or an agent who starts work here
meets that split in the first minute: the checks say which content they ran on, a folder named in an old note is
gone, a release build refuses. This page is the whole way of working, for someone with access to the content
and for someone without.

## Quick reference

| I want to | Command | Where |
|---|---|---|
| See which content a build uses | `make body` | here |
| Get or update the content and pictures | `make content-pull` | here |
| See the site | `make serve` | here |
| See every part of a craft model as a list, and the craft coloured by confidence, while writing it | `BATHYS_MODEL_PARTS=1 make serve` (never in a release) | here |
| Check the Model view in a browser, with no server or container | `make web-check && npx playwright test -c stack/model.config.mjs` | here |
| Check content | `make content-check`, `make release-check` | here |
| Check what a branch changed | `make check-touched` | here |
| Check everything | push the branch and read the run | on the host |
| Make the sizes of a new picture | `make pictures-sizes` | here |
| Send content | `make content-push` | here, after committing in the clones |
| Prove what the stores hold | `make content-verify` | here |
| Build a release | `make release-build` | here |
| Check a deployed site in a browser | `node scripts/validate-deploy.mjs --url <address>` | here, or after a deploy |

Every build and check prints, as its first line, the content it runs on:

- `content: the content repository at <folder>`: the real content, from the clone beside this repository.
- `content: the sample`: the made-up content in `sample/`. Nothing real is being checked.

## Without access: the sample

A clone of this repository alone builds and passes every check on the sample. That is the whole experience of an
outside contributor, and of public CI.

1. `make ci-fast` runs the code checks on the sample.
2. A change to a schema needs the sample to follow: the coverage test fails when a kind, a property or a listed
   value is missing from it, or an optional property is never absent. Add the case to `sample/`.
3. A change that fixes a fault the real content showed adds a made-up case of the same shape to the sample, so the
   fault stays caught in public.
4. A release build refuses the sample. That is intended.

Tests hold for any valid content: they pick a record by what it is, never by a real name. A fact about the real
content (a count, a pinned title) is a rule of the content check, declared in the content's `checks.json`.

## With access: the clones

The store's addresses are in an untracked file, `.content-store.env`; `.content-store.env.example` names the
settings. The owner gives the values. Then:

1. `make content-pull` clones the content and the pictures repositories beside this one, and checks every served
   picture against its record. The masters repository is not cloned by this: no build reads it.
2. `make body` now names the content repository. `make serve` builds from the clones as they stand and prints the
   pair, the code's commit and the content's. It never pulls.

The session stays in this repository: the recipes, the skills, the checks and the commands are here. The clones
are ordinary git working copies; write there and commit there.

## Writing or changing a piece

1. Follow the piece's recipe (story, science article, feature article, catalogue entry, glossary term). In a
   recipe, `{content}`, `{research}`, `{pictures}` and `{mockup}` are folders of the clones.
2. Text and records go in the content clone. The source pack and the review go in its research folder.
3. A picture goes in the pictures clone, at the path its record names. Then `make pictures-sizes` makes its
   smaller sizes, once; a build encodes nothing. Its record gets the file's `sha256` and `bytes`, and a `master`
   or a `no_master` reason. `make content-check` names what is missing.
4. A master (the largest file to hand, before any crop) goes in the masters clone, at the served file's path
   under `masters/`.
5. `make content-check` and `make release-check` here. Fix until both say `faults: 0`.
6. Commit in each clone that changed.
7. `make content-push` here. It runs the checks again, pushes masters first and asks the host that each is
   present, then pictures, then records the pictures' tree in the content and pushes the content. It refuses on
   any fault; there is no way round the checks.

## Changing code that reads content

A code change is checked in public on the sample only. After it lands, the Real content job checks it against the
real content and shows only pass or fail, and for a failed web test its file, line, kind and time. When that job
fails, run the same pair here: `make content-pull`, then the failing check; the log on the host holds nothing the
check said, by design.

A change that needs both sides goes branch first: push the code on a branch, check the content against it here,
land the code unchanged, then push the content.

## Before you push

`make check-touched`, and a look at the page; then push the branch. The host runs everything, and its result is
the verdict (`AGENTS.md`, "Checks"). Where code and content need each other, the real-content run that
`make content-push` starts is the one that counts; for a branch, start it with
`gh workflow run real-content.yml --ref <branch>`.

- `make gates` runs every gate here in order with a log each, stopping and restarting the local site around the
  stack tests; `DRY_RUN=1` prints the plan. It is for work without the host.
- `LOOK_OUT=<folder> make look PAGES="/ /data" WIDTHS="1440 390"` screenshots pages from a dev server of its own.
- `make decide TEXT="..." WHERE="..."` adds a numbered row to the owner's decisions register, with the content.
- `make drawing-place RAW=... ID=... TO=... FIELDS=...` places a drawing and its records
  ([house graphics](house-graphics.md)).

## A release

`make release-build` builds only from a content clone that is committed and pushed, and writes the pair into
`release.json`. It refuses the sample, a folder inside this repository, and a clone with uncommitted or unpushed
work. The message says which. With the site's address set (`PUBLIC_BATHYS_SITE_URL`), the build also draws the
share cards and needs Pillow, in `ocean/.venv` or the system's Python.

## After a deploy

`scripts/validate-deploy.mjs` checks a deployed site from outside, in a real browser, and ends on
`VALIDATE PASS` or `VALIDATE FAIL`. The quick tier runs after every deploy, as its smoke test; the full tier runs
by hand. The deployment's own workflow, which lives outside this repository, gives it the address and the two
commits it expects.

```bash
npm ci && npx playwright install chromium        # once, at the repository root
node scripts/validate-deploy.mjs --url <address> --expect-code <sha> --expect-content <sha>
node scripts/validate-deploy.mjs --url <address> --tier full --json report.json
```

- `quick`, the default, takes about a minute. It reads `release.json` against the expected commits, the
  `noindex` header and the closed paths (the admin API, `/docs`, `/metrics`), the API's figures of today, and the
  first pages a visitor reaches. Each page is scrolled through, so that a map drawn on sight is drawn, and fails
  on a failed request, a page error, or a map or figure that never finished. It also checks that the globe loads
  its tiles, a model draws, search finds an entry, and an Atlas card opens its entry and closes on Escape.
- `full` adds every page reached by links from the home page, three of the event pages that stand for all, and
  every internal link those pages hold. These pages fail on their status, a failed request or a page error; the
  check for unfinished maps and figures stays with the first pages, where a missing value is always a fault. It
  crawls in `VALIDATE_WORKERS` browsers at once, three by default: a browser draws its WebGL through one process,
  on one core where there is no graphics card. On 1.1.0, 576 pages took about seven minutes.
- `links` reads every page of the sitemap without a browser, or where there is none every page reached from
  the home page, and asks for every outside link once. A link that is gone (404 or 410) fails; a refusal, a
  server's error or no answer only warns, as many sites refuse a datacenter. The weekly workflow
  `link-check.yml` runs it against the public site that the repository variable `BATHYS_PUBLIC_URL` names.
- `--public` is for the public site: it must not carry `noindex`, and `robots.txt` must name `sitemap.xml`,
  which must list the pages. Without it the site is a stage, and `noindex` is required. Either way the first
  page must carry the security headers (`X-Content-Type-Options: nosniff` among them).
- A `WARN` never fails the run. Apart from the links tier's, the one warning is a newest figure more than three
  days old: stale data, not a broken site.
- `VALIDATE_CHROMIUM` names a Chromium the host already has, in place of Playwright's own.

## The platform pin

`PLATFORM_REF` names the one platform commit that the release's API image is built from. A database that a newer
platform migrated still serves under the pinned code, with a warning, but a dump of it carries a revision the
image does not know, and `db upgrade` on the stage fails (v1.0.0: `0004_plans`, installed from a stale `build/`
folder of a checkout that was at the pinned commit). Two checks refuse that before anything is built from such a
database:

- `make serve`, `make refresh` and every target that needs `ocean/.venv` run `scripts/platform_pin.py venv`. It
  refuses a venv whose platform was installed from another commit, or from a checkout whose `HEAD` has moved. For
  an install from a checkout it also compares every installed file of the platform's packages with the pinned
  commit, so a file that a stale `build/` folder packed in is refused too.
- The database step of `make serve` and `make refresh` runs `scripts/platform_pin.py database`. It refuses a
  database with any history ahead of the pinned code.

To recover, remove `build/` from the platform checkout and reinstall `ocean/.venv` from it at the pinned commit
(`ocean/README.md`). Then bring the database back to that code's head: restore a dump taken before the extra
revisions were applied, or undo them with the code that applied them (each migration has a `downgrade`). Take the
release's dump only after both checks pass.

## Verification

- `make body` names the content you meant.
- `make content-verify` passes: a fresh clone of the pictures matches the recorded tree and every record's
  checksum, and every master a record names is present on the host.
- After a push of code, the Real content job is green.

## Troubleshooting

| What you see | What it means | What to do |
|---|---|---|
| `content: the sample` when you expected real content | no store is configured, or the clones are absent | fill `.content-store.env`, then `make content-pull` |
| A folder `content/` or `web/mockup/` named in a note is not here | they left this repository on 2026-12-27 | they are in the content clone |
| `content-pull` refuses | the clone holds uncommitted or unpushed work | commit or push there first |
| `content-push` refuses a picture | it has no record, or its sizes are missing or stale | add the record; run `make pictures-sizes` |
| `content-push` stops at the masters | a master a record names is not on the host | push the master; never drop the check |
| `release-build` refuses | the content is the sample, or the clone has unpushed work | commit, `make content-push`, build again |
| `platform-pin:` refuses the venv or the database | `ocean/.venv` or the database is not on the platform in `PLATFORM_REF` | see "The platform pin" |
| The Real content job is red and its log says nothing of why | it is silent on purpose; a failed web test shows its file and line | run the pair locally |
| A pictures repository grows heavy | every re-made picture stays in its history | `make pictures-remake`, which replaces that history |

## What never goes in this repository

No content file, no picture that is not our own made-up placeholder, no source pack, no name or address of a
private repository. A secret never goes in any of the four.
