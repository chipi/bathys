# Revision 13: D94 to D105 into the documents

**Date:** 2026-12-25. The documents brought to D94 to D105 of the [register](../2026-12-24-owner-decisions.md) and to
the code of the day. Order of authority: a D row, then the code and what ran, then
[TA](../../adr/BA_TA.md). No file outside `docs/` and `mkdocs.yml` was changed. Nothing is committed.

## New decision records

| ADR | Decides | Supersedes |
|---|---|---|
| [ADR-016](../../adr/ADR-016-day-file-and-static-ground-tiles.md) | A day's map is one data file; the ground and protected areas stay static tiles (D95, D96, D15) | ADR-010, whole; its ground decision is restated |
| [ADR-017](../../adr/ADR-017-twelve-stories-cousteau-as-feature-articles.md) | Twelve stories; Cousteau as feature articles (D90) | ADR-011, the number of stories only |
| [ADR-018](../../adr/ADR-018-independent-review-is-the-release-gate.md) | The independent review is the release gate (D102) | ADR-002, the owner's review only; disclosure unchanged |

## Per document

| Document | Version | Change |
|---|---|---|
| TA | 0.17 | Day file and route 25; picture-tile routes, table and Pillow gone; curated files as built; release check; `precision`; drafted-text, source and redistribution constraints; `map`, stack, open points |
| RFC-001, 002 | 0.9 | Tile job and routes removed; the day file is route 25; D94's reading confirmed (001) |
| RFC-003 | 0.5 | D94's reading confirmed; the day file |
| RFC-004 | 0.10 | Two families, `kinds.json`, years, converter gone, release check |
| RFC-008 | 0.6 | A drafted script waits for the independent review, not the owner's |
| RFC-010 | 0.9 | Floats off by default; ADR-016 |
| RFC-011 | 0.7 | The day file built; open: days held, evidence, ramps, ground formats. Not closed |
| RFC-014 | 0.8 | Day files, floats off by default, D94 confirmed |
| RFC-016 | 0.10 | Release check and release build; converter gone; Pillow approved and not declared |
| PA | 0.7 | Independent review; values reach a page only where terms allow |
| PRD-001, 003 | 0.5, 0.6 | Floats off, heatwave baseline, ADR-016; independent review, Cousteau row open |
| UXS-002, 004, 006, 009 | 0.5, 0.5, 0.5, 0.4 | Release build; floats off; ADR-017; independent review |
| BA-02, BA-04 | 0.11, 0.13 | Independent review; day file and ADR-016; D94 confirmed |
| Story and catalogue recipes | none | Three collections and twelve stories; entries are written in `content/` |
| After the pilot | none | Step statuses; open list after D105 |
| ADR and RFC, PRD indexes; ADR-002, 010, 011 status lines | | Mirror the headers |

No RFC closes: ADR-016 answers the delivery question of RFC-011, whose formats, evidence and days held stay open.

## Contradictions found and resolved

| Found | Resolution |
|---|---|
| TA and RFCs: "D94, unconfirmed reading" against D94's row, where the owner confirmed it | Text states it is confirmed |
| PRD-001: the Globe's heatwave baseline "not decided" against D59 | 1982-2011, following the address |
| ADR-010, TA, RFC-002: routes 18 to 20 "to be replaced" while the code has removed them and routes 3 and 20 | Removed everywhere current; route 25 added |
| TA: `pillow` a dependency; `ocean_map_day` a table; `tiles-render` a command | None exists; corrected |
| TA and RFC-004: converter and `external-ids.json` in the tree | Both removed |
| TA: written pieces with a boolean `reviewed`, `short` articles, one `verdict` | Rewritten to the schemas |
| TA, RFC-004: "a missing source fails the build" against D99 | A release build fails; the site build shows |
| TA rights constraint: "redistributes no provider data" against D95 | Values are passed on only where a dataset's terms allow it |

## Not resolved

| What | Why it stands |
|---|---|
| A value read from a day file is shown only with its evidence, and route 25 delivers none | Design not done |
| No route says which days are held | Design not done |
| `ocean_dataset` has `show` and no record that values may be passed on (D95) | Code |
| D99 asks a release build to fail; only the check exists, and no target or workflow runs it | Code |
| D101: unwritten titles are hidden in a release; the web build has no release mode | Code |
| D99 narrows ADR-011's "a missing source fails the build" and D11; no ADR records it | TA states it, citing D99 |
| ADR-011 says six Science words have an opener; D58 makes seven | Older than this pass; not in D94 to D105 |
| A float is a highlight that shows by default while the floats layer is off (D105, O50) | Not decided |
| Catalogue entries record no review of their drafted prose (ADR-018) | Not decided |
| BA-00, BA-01, BA-02, BA-03 and PRD-007 still say Bathys redistributes no provider data, though D95 passes values to the page where terms allow | Owner decision of 2026-12-23 in the concept package; TA and PA are corrected |
| O102 is listed open in the register, though all the kinds it names have moved (D101) | The register is not edited here |
| D98 speaks of 23 places; 22 files, the sample heatwave record not moved, against D11 | The move's decision, in `m2-migration.md` |
| Two graphics records of the mock-up are not in `graphics.json`, though the schema now takes their labels | Content |
| Three vent positions under CC BY-NC-SA 4.0 | Owner's to decide (`m2-migration.md`) |
| `web/mockup/tour.js` and `articles-data.js` name the owner's review; the mock-up draws a Cousteau row and eighteen | Mock-up |
| `web/src/routes/atlas/[kind]/[id]/+page.server.ts` says organizations have no folder | Code comment |
| The picking-pictures and house-graphics recipes still name the mock-up's record files | Not in this pass |

## Not covered

- Not read in this pass: IA, PRD-002, 004 to 007, UXS-001, 003, 005, 007, 008, 010, BA-00, 01, 03, 05, 06, RFC-006,
  007, 009, 012, 013, 017, 018, beyond pattern searches.
- The place and species files and `m2-migration.md` were written by another worker during the pass (the files are
  in commit `aafee2c`); their counts are cited from that note, and the release check was run once on them (455 faults).
- No test, build or import of the code was run, apart from `make content-check` and the release check.
- No independent reviewer has read these changes.
