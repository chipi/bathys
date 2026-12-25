# Revision 11: the consolidation

**Date:** 2026-12-25. One pass over the technical set, on the owner's instruction to consolidate the documents and
eliminate contradictions. Order of authority: a D row of the [register](../2026-12-24-owner-decisions.md), then the
code and what ran, then TA, then accepted ADRs, then RFCs, then notes. No code, schema, workflow or mock-up file was
changed. Nothing is committed.

## Contradictions found and what was changed

TA is [the technical reference](../../adr/BA_TA.md).

| One statement | The other | Wrong side, and the evidence | Change |
|---|---|---|---|
| TA §contracts/route-table, data dictionary and open points: `/oisst/{day}` is served | `ocean/bathys_ocean/routes.py` has no such route | TA; commit `52b7d36` | Removed from TA (components table too) and from RFC-002 |
| TA: only `oisst.daily` is a job | `tiles.py` writes `ocean_run` rows as `tiles.render` | TA; the code | Job named |
| TA: every job writes a run record | `curated-import` and `dataset-show` write no `ocean_run` row | Neither settled: are they jobs? | Fact stated; open in TA |
| TA §stack and open points; RFC-016: no Python format or lint, no secret scan, four workflows, content workflow held | `Makefile`, `.github/workflows/`, six green runs on `2aa760c` (read with `gh run list`) | The documents; D88 | TA §stack and new §components/gates; RFC-016 |
| TA and RFC-004: a mission names an operator (the schema as it was) | `mission.schema.json`: `run_by` or `no_operator` | The documents; D82, D85 | TA mission shape, RFC-004, catalogue recipe |
| TA, RFC-004: whether a source list per file meets D11 is open | D83 | The documents | Closed. Glossary and section 101 stay open |
| Plan: cut-over day "not set"; TA silent on where entries live | D84 | The documents | TA, RFC-004, RFC-015, plan, recipe, README |
| RFC-011: the fetched tiles are kept; prototype README: raw data in `data/raw/`; BA-04 OQ-61: the prototype keeps them | D86 | The documents | One statement in each |
| TA, RFC-004, scope note, plan, register O98: two missions need a body for `intl` | D82; `content/mission/go-ship.json`, `ocean-drilling.json` | The documents | `uaf` and `cameron` remain |
| Catalogue recipe: seven operator keys lack an entry | Five written (D40) | The recipe | Corrected |
| RFC-015 §4 and §11: the Science shapes are in RFC-004 | They are in TA since v0.14 | RFC-015 | Cites TA |
| "Chapter" for Science: UXS-003, RFC-010, 012, 013, 018, PRD-002, 003, BA-03, BA-04, definition set, path to build, build backlog | D60 | The documents | "Science article" or "science section" |
| RFC-007 §6: the served drawing record has no `modifications` | The house-graphics recipe and TA list it, optional | RFC-007 | Added, marked as in no served record |
| Definition set §4 and RFC-016 §7: part 1 has no Stories; scope note the same | The plan builds them in part 1; D84 has part 1 build "their pages", stories among them | The first three; D84 | Stories added to part 1 |
| TA: the article has no source list of its own | D83: a feature article carries one source list | Both hold: the mock-up's article shows one list, its place entry's (`feature.js`) | TA says that list is the one |
| BA-04 §14.2: the platform's worker triggers the jobs | ADR-014: what runs them on a schedule is not decided | BA-04; D80 | Reworded |
| BA-04 §21 OQ-26: the first backfill is 365 days | D31 | BA-04 | Corrected; OQ-31 gains D51, OQ-61 gains D86 |
| RFC-012: seven feature articles | `articles-data.js` has eight | The count was true when measured | Dated |
| `toolchain.md`: no Python checks, content workflow held | `toolchain-2.md` | `toolchain.md` | One dated line |
| Plan after the pilot: step 1 lacks its commit, installs open, O98 open | D81, D82, D88; commits `73d79aa`, `2aa760c` | The plan | Brought up to date |

## Counts read from `web/mockup/`

8 science articles, each `reviewed: true` with a `hero`; 6 stories, each `reviewed: true`; **8** feature articles
(the keys of `ARTICLES`). The task said nine; no ninth was found.

## Copies of TA replaced by citations

| RFC | Replaced |
|---|---|
| 001 | The shape of the platform's job rows (§1); the `ocean_run` columns and status words (§3) |
| 002 | Box, day and limit formats (§3); which routes carry `state` and `baseline`; the capped routes; the map route roles (§5); the served headers (§6); the public posture (§10) |
| 004 | The entry's shared fields (§3); how the import meets its rules (§5) |
| 011 | What the revision is made of; old revisions; the tile directory's state; the scheme as run |
| 014 | The `ocean_dataset` and `show` rule |
| 015 | What is built; what the loader checks; the Science file fields; the baseline query; the Lens; the data state; the hermetic build and picture rules |

Kept, as argued or not in TA: RFC-002's cache classes and bounds table, RFC-004's relation table with its mock-up
sources, RFC-011's measured rates and file counts, RFC-014's source table and heatwave method, RFC-015's address
table. The test applied was a judgement; these RFCs were not compared with TA by a script.

## Open row added

**O102:** when organizations, places, species, the glossary and the graphics records move to files (D84 names only
the 43 entries and the three written kinds). O98 is narrowed to `uaf` and `cameron`.

## Versions

| Document | Version |
|---|---|
| TA | 0.15 |
| RFC-001, 002, 010, 012 | 0.7 |
| RFC-004, 016 | 0.8 |
| RFC-007, 015 | 0.9 |
| RFC-011, 013, 018 | 0.5 |
| RFC-014 | 0.6 |
| PRD-002, UXS-003 | 0.5 |
| PRD-003 | 0.4 |
| BA-00 | 0.9 |
| BA-03 | 0.6 |
| BA-04 | 0.11 |

With no version: ADR-013, ADR-014, ADR-015 (now 93, 99 and 100 lines; the checker warns above 100), the register, the
plan, the scope note, the definition set, the path to build, the backlog, the catalogue recipe, `README.md`, the
prototype README. The indexes of RFCs and PRDs and TA `map` show the new versions.

## Left standing

| Where | What | Why |
|---|---|---|
| ADR-011 | "chapters on light and pressure" | Accepted ADR |
| RFC-017, ADR-015 results, older Changelogs | `intl`, "chapter" | Records of what was so |
| `docs/wip/2026-12-22-scope-v0.4.md` | "Science chapters" | A superseded dated note |
| `scripts/content_from_mockup.mjs` | Still rewrites the 43 files, which D84 retires it from | Code; open in TA |
| `Makefile` help for `content-check` | Gives the mock-up's per-entry sources as the reason the source check is off | Code |
| `web/mockup/mockup.js` | "Read the chapter", "these chapters explain" | Mock-up; noted in UXS-003 |
| Register, "Written into" cells of D82 to D88 | Not revisited | Not part of this task |
| `web/package.json` and D81 | Four lint packages D81 does not name (revision 9) | Not settled by any row read |

## Not covered

- **Read in full:** the register, the definition set, TA, RFC-001, 002, 004, 011, 014, 015, 016, ADR-013, 014, 015,
  the catalogue recipe, the scope note, the plan after the pilot, `toolchain.md`, `toolchain-2.md`, the revision
  notes r8 to r10, and the index pages of ADRs, RFCs, PRDs, UXS and notes.
- **Not read in full**, searched for the listed patterns or read in part:
  `docs/index.md`, `docs/prototypes.md`; `docs/concept/` BA-00 to BA-06 and its index (of BA-04, §21 and a few
  passages); `docs/prd/` PA, PRD-001 to PRD-007 and the template; `docs/uxs/` IA, UXS-001 to UXS-010 and the
  template; ADR-001 to ADR-012 and the ADR template; RFC-003, 006, 007, 008, 009, 010, 012, 013, 017, 018 and the RFC
  template; `docs/recipes/` apart from the catalogue entry; all of `docs/research/`; the other notes of `docs/wip/`;
  the other findings notes; `ocean/README.md` (first 75 lines), `stack/README.md`, `web/README.md`.
- UXS documents were not compared with the mock-up, and IA and PA not with the decisions beyond the patterns.
- The patterns were text searches; a stale statement worded otherwise is not found by them.
- Platform line numbers were not re-read. No build of the app, test, server or import was run; `make content-check`
  and `make docs-check` were.
- The `docs-write` skill and its scanner were not found on this machine, and no `docs-reviewer` has read the pages.
