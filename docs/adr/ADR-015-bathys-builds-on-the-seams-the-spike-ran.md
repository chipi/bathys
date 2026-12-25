# ADR-015 — Bathys builds on the platform's extension seams as the spike ran them

> **Status** · Accepted  
> **Date** · 2026-12-25  
> **TA anchor** · TA §components/ocean-extension · TA §components/web-app · TA §contracts/public-posture  
> **Related RFC** · [RFC-017](../rfc/RFC-017-the-spike.md), which this closes

## Context

The definition set rested on readings of the platform's code. The spike
carried curated files to a page that calls a route, and a provider file to
rows, tiles and routes. Its results table is its closing evidence, and by the
RFC's words a failed row is evidence too.

## Decision

Bathys builds on the public platform through the seams below, with no platform
code of its own, pinned to a commit in `PLATFORM_REF` (D72). Platform line
numbers are those of TA, read at `d518d9317`.

| Seam | Used for | Run at step |
|---|---|---|
| Extension entry point (`extensions.py:39`) | The `ocean` package is loaded | 1 |
| `DbModule` (`extensions.py:153`), plane `player` | The `ocean_` tables | 5, 12 |
| `RouterMount` (`extensions.py:83`), app plane | The routes under `/api/app/ocean` | 6, 8 |
| `cli_commands` (`extensions.py:220`) | Import, fetch, render | 5, 9 |

A public deployment sets `PODCAST_SERVE_APP_ONLY=1` and
`PODCAST_CORPUS_SERVED_FROM_ROWS=1`, and its web server forwards only the
`ocean` routes, strips cross-origin headers and compresses. What the platform
does not give is handled so:

| Missing | What follows |
|---|---|
| A scheduled job of an extension in a public deployment (step 7) | The platform builds its data jobs, issue 2836 (D77; [ADR-014](ADR-014-extension-owned-tables-and-platform-run-jobs.md)) |
| A share picture and preview tags for an event (step 14) | The extension makes both (D79; [ADR-013](ADR-013-prerendered-pages-own-origin-and-event-share-picture.md)); card kinds from an extension are a later convenience |
| An extension route outside the platform's files guard (step 12) | The setting above; a platform change is not proposed and stays open |

## Rationale

Each seam was run, not read. The two settings and the three gaps are what the
run found that the documents did not say.

## Results

Steps 1 to 7 ran at `e7f64d117a61`. The pin then moved to `096aa54ef223`: on
it the migration applied nothing new, the extension's tests passed and the
import verified, and steps 2 to 7 were not run again. The full rows and
measures are in the RFC.

| Step | What | Result |
|---|---|---|
| 0 | Commit pinned | Pass |
| 1 | Platform with the extension | Pass: six commands, no manual fix |
| 2 | 43 files, their links and sources | **Fail** on the first line: two references to the operator `intl` (open: O98). The rest pass; 164 of 164 facts have no source of their own |
| 3 | Prerender with the platform stopped | Pass |
| 4 | 43 and 2,000 pages | Pass (no pass mark): under 4 s for 2,000, on a loaded machine |
| 5 | Import, reconcile, verify | Pass: 43 rows, 79 relations |
| 6 | Routes 8 and 17 and the page | Pass, on test data |
| 7 | Scheduled job | Pass; the run record only because a wrapper of ours calls the platform. Run again on its worker (D77, D80) |
| 8 | Public posture behind a web server | Pass |
| 9 | 30 days, tiles, routes 3 and 18 to 20 | Pass, except that a read-only tile directory is **not shown** |
| 10 | Platform search | Not run: after V1 (D7) |
| 11 | Point lookup | Pass |
| 12 | Database plane | Pass, only with the served-from-rows setting |
| 13 | Event shell | Pass |
| 14 | Share picture and tags of one event | **Fail**; answered by D79, not built |

## Alternatives considered

- No spike, finding out during the build: a blocking fact on the data side
  would show only at Part 2 (D20).
- Extend prototype 02 without pages: leaves the import, the prerender and the
  page's call unrun.
- Keep the RFC open until steps 2, 7 and 9 pass whole: its closing evidence is
  the filled table and counts a failed row. The rerun of step 7 is
  [RFC-001](../rfc/RFC-001-scheduled-jobs-and-run-record.md)'s evidence.

## Consequences

Positive:

- Part 1 starts from code that ran (D23).

Negative:

- Bathys depends on a platform setting whose name states a cut-over that means
  nothing for Bathys.
- TA's platform line numbers are not all re-read at the pinned commit, though
  the spike's method asked for it.
- The shapes of files, tables, routes and tiles are not locked by this record:
  their RFCs stay open.

## Implementation notes

`ocean/`, `web/`, `content/`, `stack/` and `PLATFORM_REF`. What was run and
what is proposed is marked in TA §contracts.
