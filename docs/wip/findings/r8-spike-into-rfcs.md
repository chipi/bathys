# Revision 8: the spike's findings folded into six RFCs

**Date:** 2026-12-25. Sources: TA v0.12, the eight spike notes, [the list left by revision 7](r7-spike-into-ta.md), the
[register](../2026-12-24-owner-decisions.md) to D81 and the code in `ocean/`, `web/src/` and `stack/`. No code was
run or changed.

## What changed

| File | Version | Changes | D numbers, steps |
|---|---|---|---|
| RFC-001 | 0.5 | Nothing scheduled until the platform's data jobs land; what the platform builds; the trigger and wrapper on hold; what `ocean_run` keeps; step 7's two facts and the internals the trigger stands on; what is not built (range backfill, gap filling, replace-not-upsert, `state`); closing evidence is step 7 again | D54, D77, D80; step 7 |
| RFC-002 | 0.5 | New §10 on the public posture and the edge; errors and cache headers as served; the caps of routes 8 and 14; no committed schema or contract test; the prototype's path goes; route 24 replaces `/og/` | D79, D13; steps 6, 8, 9, 11 to 13 |
| RFC-011 | 0.4 | Scheme as run; rendering by hand; revision and old revisions; ramp, sampling, WebP; grids uncompressed and read-only mount not shown; rates multiplied to 16,552 days | D80, D31; step 9 |
| RFC-015 | 0.7 | New "What exists"; what the loader checks and that schema checks are the toolchain's; D79 in §3; what of the query, the data states and build time exists; audit findings and the tag route as open questions | D79, D81, O101; steps 3, 4, 6, 13, 14 |
| RFC-016 | 0.5 | Layout; `PLATFORM_REF`; how the first platform change went (issue 2836); local environment; approved dependencies; toolchain being built | D72, D77, D78, D80, D81; steps 0, 1 |
| RFC-017 | 0.6 | New "What the spike changed"; open questions 1 and 2 answered; the constraint on installs names D78. Not closed | D72, D77 to D80 |
| RFC index, TA `map`, one TA Changelog line | | The versions above | |
| BA-04 | 0.8 | §21: OQ-07 and OQ-49; status line | D77, D80; step 7 |

## Found in the RFCs, settled by neither TA nor the spike

- **RFC-001.** D54 asks for the platform's run record on every attempt. A hand run writes it only through the
  wrapper, which is deleted when the platform's worker exists. Nothing says how a hand run is recorded then, or what
  replaces the wrapper's lock between a hand run and the worker. What the platform's job record carries, and so which
  columns `ocean_run` keeps, is unread.
- **RFC-002.** Routes 8 and 14 cap with no mark. `stale-while-revalidate` is proposed and not sent.
- **RFC-011.** The compressed grid format, the product's colour ramp, sampling or averaging at levels 0 and 1, and the
  removal of old revisions. The bytes of an anomaly day are not measured.
- **RFC-015.** No Node version is pinned beyond 20. Which of the two ways adds the preview tags.
- **RFC-016.** D81 approves tools for the web app only, so the format, lint and type tools of the table's
  `ocean-check` have no approval. A release image for a pin that is not on the platform's main has no source.

## TA v0.12: proposed corrections, not made

| Section | What it says | What is believed wrong | Proposed |
|---|---|---|---|
| §contracts/route-table, "What the served routes share" and "Rules" | "a 422 carries no cache header, since the platform writes it" | Only a validation 422 is the platform's. Route 20 raises its own for a window over 366 days with `no-store` (`ocean/bathys_ocean/maps.py`, `days`). Read, not run | "A validation 422 carries no cache header; route 20's window error says `no-store`" |
| §stack, "Tooling" | ESLint, Prettier, Vitest, Playwright, svelte-check: Proposed | D81 approves ESLint, Prettier, svelte-check, Vitest and Ajv for the web app | Mark those approved, add Ajv, leave Playwright as it is |
| §components/platform | A change Bathys needs is "reviewed, then made by Bathys" | For issue 2836 the platform's owners build it (D77) | "made by Bathys, or by the platform's owners when they take it" |
| Header text | "D1 to D80 are the answered rows" | D81 is answered | D1 to D81 |

## Goes stale when the toolchain in the working tree is committed

Seen while writing, uncommitted and not this revision's: `Makefile` targets, a schema check with Ajv in
`web/src/lib/server/schema.ts`, unit tests, `stack/tests/`, `ocean/compose.test.yml` and `caddy:2.11.9` in
`stack/compose.yml`. When they land: TA §components/web-app and §contracts/open-points ("validates no file", "not
type-checked"), TA §stack (the web server's image), RFC-015 ("What exists", §1) and RFC-016 ("What exists", §2) need
one more pass.

## Now disagrees elsewhere

| File | Where | What it says |
|---|---|---|
| `adr/ADR-003` | line 42 | The platform draws a share picture per event (D79 amends D33) |
| `adr/ADR-005` | line 73 | A process of ours triggers the jobs (D80) |
| `concept/BA-04` | line 554 and lines 1054 to 1061 | The same two statements, outside §21 |
| `ocean/README.md` | "Jobs" | Describes running the trigger, with no word that it is on hold |

## Not read or checked

- No test, build, server or import was run. Every "run" is taken from the notes.
- The spike notes of steps 2 and 5 were read in their first part only.
- Platform line numbers were not re-read; the installed platform package was searched for its error handlers only.
- PRDs, UXS documents, the other RFCs, PA, IA and BA-00 to BA-03, BA-05 and BA-06 were not checked, beyond one search
  for the trigger and the share picture.
- No `docs-reviewer` has read the changed pages.
