# Fourth revision, the data side: D29 to D57

**Date:** 2026-12-25. The [owner's answers](../2026-12-24-owner-decisions.md) D29 to D57 where they touch the
technical reference and RFC-001, RFC-002, RFC-003, RFC-011 and RFC-014.

## Changes

| File | Version | Section | What | From |
|---|---|---|---|---|
| TA | 0.9 | components/ocean-extension, stack, external dependencies | Jobs are the platform's definitions and write its run records; our process triggers them for now | D54 |
| TA | 0.9 | components/web-app, contracts/event-share-picture (new), no-accounts | A share picture per event, proposed on the share-card seam, not verified | D33 |
| TA | 0.9 | route table, response shapes, data dictionary | `state` on dated values; `err` beside values; `baseline` on routes 1, 4, 5 and in the keys; route 23 and `ocean_month_item` | D34 to D37 |
| TA | 0.9 | route table, waiting list, rendered-assets | Routes 12, 13 after V1; `current` and `chl` on route 3; water column after V1; whole record | D29 to D31 |
| TA | 0.9 | science-lens, lab-engines, atlas-id, curated-files, records about pictures | Open points closed; platform id as a second key; drawing briefs leave the served record | D40 to D44, D48, D49 |
| TA | 0.9 | hermetic-build, no-provider-data-in-repo, translation-step, open-points, map | One statement about renders; locales and names; D51 on routes 7 and 14; five RFC version cells | D51 to D53, D56 |
| RFC-001 | 0.3 | Question, sections 1, 3, 5, 6, alternatives | Proposal restated to D54; backfill; current, late, unavailable with thresholds; new jobs | D30, D31, D34, D35, D54 |
| RFC-002 | 0.3 | Conventions, cache, edge, open questions | `state` and `baseline` conventions; route 23; the card at the edge | D33 to D37, D51 |
| RFC-003 | 0.3 | Question, sections 1 and 3, open questions | Display decided: evidence panel only, stored from the first day | D36 |
| RFC-011 | 0.3 | Kinds of tiles, daily maps, value grid, protected areas | Currents and chlorophyll tiles; error grid; 16,552 days by date arithmetic; bulk layers and models after V1 | D29 to D31, D36, D51, D55 |
| RFC-014 | 0.3 | Source table, baselines, method, strip, open questions | Two baselines and event identity proposed; six strip sources with what is read; layers and water column | D29 to D31, D34, D37, D51 |

## Still disagrees

- **The mock-up shows a source as unavailable where D19 makes it absent.** `web/mockup/pulse.html`, the strip:
  "Research vessels ... unavailable, no position source yet". TA §contracts/route-table and RFC-001 §6 say a source
  with no terms read is absent, not `unavailable`. D19 and D35 do not say which wins for this tile.
- **The run record D54 names may not be writable by an extension.** RFC-001 §3 keeps D54's words; a runner is handed
  no run record (`extensions.py:71`), and RFC-141's data-job record is not built. RFC-017 step 7 tests it.
- **The share picture and a static event page.** D33 has the platform draw the picture. Preview tags must be in the
  HTML the web server serves (TA §contracts/event-share-picture, RFC-015 §3); no way to do that is verified.
- **D31 and the other sources.** "The whole record since 1981" is read as OISST's (RFC-014 open question 9).

## Choices made here that no decision covers

All are marked Proposed where written.

- `1982-2011` as the default baseline, as the mock-up has it pressed.
- Event identity across baselines: separate events, the baseline's first year in the id, `counterpart_id`.
- Routes 6, 7 and 8 name events of the default baseline only.
- The thresholds for `late` (RFC-001 §6) and the column `ocean_run.newest_value_day`.
- Route 23's shape, `ocean_month_item` and the four new job names, before any provider record is read.
- The strip's protected-area item waits for the same full reading of the terms as the layer (D51 speaks of the layer).
- Hobday 2018's categories; the 2016 window and gap rules as the research note read them.
- `prompt`, `check` and `checked_by` move to the not-served drawing record (D49).

## Now disagrees elsewhere

| File | Section | Sentence |
|---|---|---|
| `docs/rfc/index.md` | version cells | RFC-001, 002, 003, 011 and 014 read v0.2; now v0.3 |
| `docs/adr/BA_TA.md` | map, the rows of RFCs others revised | RFC-015 and RFC-017 carry v0.4 in their headers; the map read v0.3 when last checked. Other revisers' bumps were not wired here |
| `docs/uxs/UXS-004-globe.md` | the scope paragraph | names O23, O24 and O25 as open |
| `docs/uxs/UXS-005-pulse.md` | the open list | names O25 and O30 to O34 as open |
| `docs/prd/PRD-002-pulse.md` | the "not drawn" line | "Not drawn in the mock-up: the six-source strip (it draws a chart), the state marks, the baseline switch": the mock-up draws all three now |
| `docs/concept/BA-04-technical-architecture.md` | §3.1, the Globe layers, §7, §14, the explorer | O30, O24, O31 and O23 named as open; "V1 offers this one baseline" |
| `web/mockup/data/graphics.json` | served drawing records | still holds `prompt` (39 matching lines), which D49 keeps off the site; not changed by this pass |

## Not read or checked

- No platform code was opened: every platform line cited was already in these documents or in the advisor review.
  The platform's run table and share cards were not read.
- No provider terms were opened. What "read" means in RFC-014's strip table is what this repository records.
- Hobday 2016 and 2018 were not opened; their rules are taken from the research note.
- The mock-up was searched in `pulse.html` and `event.html` only, as files with uncommitted changes, and not opened
  in a browser.
- Nothing was run or measured: no backfill, tile, grid or route.
- PRD, UXS, IA and concept documents were searched, not read.
- No `docs-reviewer` pass was run on these changes.
