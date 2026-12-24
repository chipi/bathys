# Findings, revision 1: the technical reference

> Working note · 2026-12-24 · Reviser of `docs/adr/BA_TA.md` (v0.5 to v0.6). "TA" is that file. D-numbers and
> O-numbers are rows of the [owner's decisions](../2026-12-24-owner-decisions.md). Nothing was run except the lint,
> the document checklist and the strict site build.

## What was done with each proposal

"Applied": follows from a decision or corrects an error or omission. "Proposed": written into TA marked with the RFC.
"Open": not written as fact; named in TA's open points. "Not applied": superseded or nothing to change.

### Findings of wave 2, RFC-001, 002, 017 (`w2-rfc-a.md`)

| Proposal | Source and number | What was done | Why |
|---|---|---|---|
| Run statuses and uniqueness of `ocean_run` | a, proposal 1; G1 | Applied | A missing status list (RFC-001) |
| `bbox`, `from`, `to` formats | a, 2; G5 | Applied | Parameter formats |
| `truncated` on record layers | a, 3 and 4 | Applied | D13; also on routes 4 and 16. Route 14 is now a point lookup, so it has none |
| `zoom` and `cells[]` on record layers | a, 3 | Proposed | RFC-002; no decision covers aggregation |
| Mission `places[]` | a, 5; G12 | Open | RFC-004 and RFC-017 use a relation; the two forms differ |
| One evidence record per raw file | a, 6 | Proposed | RFC-002 |
| Disallowed datasets never returned | a, 7 | Applied | `rights-never-inferred`, D13 |
| RFC-001 closes at RFC-017 | a, 8; D1 | Applied | The RFC's own header |
| No mission-keyed route | a, 9; G11 | Not applied | No change proposed |
| Counts without evidence | a, G8 | Open | No proposal, not in the register |
| Condition of a `conditional` source | a, G9 | Open | No proposal, not in the register |

### Findings of wave 2, RFC-004 and 012 (`w2-rfc-b.md`)

| Proposal | Source and number | What was done | Why |
|---|---|---|---|
| `sources`, facts with keys, `checked`, `aliases`, `corrections`, `relations` | b, 1 | Proposed | RFC-004; showing corrections stays open (O53) |
| Place position, `depth_m`, dropped fields | b, 2; G1 | Proposed | RFC-004 |
| Species `scientific_name` | b, 3; G5 | Proposed | RFC-004 |
| Asset fields dropped or derived | b, 4 | Proposed | RFC-004; whether every operator is an entry is O51 |
| Organization `colour`, `position` | b, 5 | Proposed | RFC-004, agrees with RFC-010 |
| Descriptor and vocabulary files | b, 6 | Proposed | RFC-004 |
| `external_id` | b, 7 | Proposed | RFC-004 |
| Relation `on`; `to_kind` `region` | b, 8; G6 | Proposed | RFC-004 |
| Source of `place_id` | b, 9; G4 | Proposed | A relation from a place to a region |
| Which plane holds the tables | b, 10; G8 | Open | The proposal names no answer; not in the register |
| Import as an extension command, canonical hash | b, 11 | Proposed | RFC-004 |
| Search `aliases`, one file per locale | b, 12; RFC-012 G1 | Proposed | RFC-012 |
| Platform search row narrowed | b, 12; RFC-012 D3, D4 | Applied | A reading with file and line, not run |

### Findings of wave 2, RFC-011, 014, 015 (`w2-rfc-c.md`)

| Proposal | Source and number | What was done | Why |
|---|---|---|---|
| Route 3 becomes `/maps/{variable}/{day}` | c, route 1 | Applied | D14; the number is kept |
| Route 18, picture tile | c, route 2 | Applied | D14 |
| Route 19, value | c, route 3 | Applied | D14 |
| Route 20, days held | c, route 4 | Applied | D14 |
| Route 14 becomes `/protected-areas/at` | c, route 5 | Applied | D15; the number is kept |
| A picture carries no evidence | c, route 6 | Applied | D14 |
| Close the open points of routes 3 and 14 | c, route 7 | Applied | D14, D15 |
| Routes 12 and 13 have no layer | c, route 8 | Applied | A fact of the mock-up; O23 |
| Drop "Spot an error?" | c, route 9 | Applied | D9 |
| Table `ocean_map_day` | c, dictionary 1; G1 | Applied | D14 |
| Job names | c, dictionary 2 | Proposed | RFC-014 |
| Readers of `ocean_protected_area` | c, dictionary 3 | Applied | D15 |
| OBIS licence per dataset | c, dictionary 4 | Proposed | Needed by D16; column or rows left to RFC-014 |
| Readers of `ocean_observation` | c, dictionary 5 | Applied | Follows route 3 |
| Texture route: static tiles and served map tiles | c, other 1 | Applied | D14, D15 |
| Tile manifest contract | c, other 2 | Proposed | RFC-011 |
| No change to curated files | c, other 3 | Not applied | Nothing to do |
| Tile set, rendered assets, shared directory | c, other 4 | Applied; directory and value grid Proposed | D14, D15; RFC-011 |
| Heightmap depth evidence | c, G3 | Proposed | RFC-011 §4 |
| 945,985 tile files | c, D2 | Applied | Added to the tile set, citing RFC-011 §9 (TA had no count) |

### Findings of wave 3, RFC-003, 006, 013, 016, 018 (`w3-rfc-d.md`)

| Proposal | Source and number | What was done | Why |
|---|---|---|---|
| `err_mean` columns | d, 1 | Proposed | RFC-003 stores it from the first load |
| Error value in routes | d, 2 | Open | O34 |
| Translatable fields and block ids | d, 3 | Proposed | RFC-013, RFC-004 |
| Translated unit contract | d, 4 | Proposed | RFC-013 |
| `datasets.json` is committed | d, 5; RFC-016 G2 | Proposed | RFC-016 |
| Sourced constants contract | d, 6 | Proposed | RFC-018 |
| Translation runs before the build | d, outside | Proposed | RFC-013; ADR-012 says "at build time" |
| English first | d, outside | Applied | D1 |
| OQ-13 is decided | d, outside; D2 | Applied | BA-04 §21; the map's Questions cell says so |
| MCP dependency row | d, outside; D1 | Applied | RFC-006's reading of the platform's RFC-140 |

### Findings of wave 3, RFC-007 to 010 (`w3-rfc-e.md`)

| Proposal | Source and number | What was done | Why |
|---|---|---|---|
| `licence_id`, `non_commercial`, `licence_url`; video and 3D model records | e, 1; G1, G2 | Applied | D16; `non_commercial` is derived or set by hand, as RFC-007 §3 |
| `model` and `job_id` never served | e, 2; D1, D2 | Applied | D12; the mock-up now holds them beside the runbook |
| Highlights file, map block, organization position, tour hero id | e, 3; G1 | Proposed | RFC-010; the card's contents follow D17, not RFC-010 |
| Route 14 point lookup | e, 4 | Applied | D15 |
| Daily maps as tiles and a value call | e, 5 | Applied | D14 |
| Caps and flag on record layers | e, 6 | Applied | D13 |
| Remove "Spot an error?" | e, 7 | Applied | D9 |
| Say which curated Globe layers are files | e, 7; G3 | Open | D8 names data layers; RFC-010 question 8; not in the register |
| A missing source fails the build | e, 8 | Applied | D11 |
| Analytics collector at the edge | e, 8; RFC-009 G1 | Proposed | RFC-009 |
| English-first sentence | e, 8 | Applied | D1 |
| `description` and `reason` fields | e, G3 | Applied | The mock-up's credit files have them |

### Other findings files

| Point | Source | What was done | Why |
|---|---|---|---|
| Card, side panel and Atlas panel are three paths | UXS a, G1, G2 | Applied | D17 |
| `#bdf6e6`, tokens, side buttons | UXS a, proposals | Not applied | IA's, not TA's |
| Places catalogue holds a heatwave, a float, an institute | PRD a, PRD-004 D1 | Open | O50 |
| A video player against own origin | ADR D2; PA-IA D5; concept D29 | Applied | The owner's words, in the register under "Already said" |
| No TA section for pictures, illustrations, editorial process | ADR, G1 | Not applied | No content proposed; the ADRs' anchors stand |
| Decompression simulator in V1 | PA-IA D2 | Applied | D4 |
| Science Lens | concept, questions | Applied | D5, one row in `web-app` |
| Person and event | PRD a; concept G3 | Applied | D6 |
| Mock-up's own local storage and `?id=` addresses | ADR-012 D2; concept D30 | Not applied | The mock-up's code is not carried into the build |

Also applied with no proposal behind it: D2 and D3 (addresses, `web-app`), D7 (search is Locked), D19 (absent until
sourced; routes 15 and 16), and stack rows for daily maps and protected areas. D18 is left as it was. D10 touches
nothing in TA.

## Contradictions between RFCs

1. **A mission's places.** [w2-rfc-a](w2-rfc-a.md) proposal 5 (for RFC-002 and RFC-017) has a `places[]` field on a
   mission. RFC-004 §4 has a relation `visited` with a date, in one `relations` list, and RFC-004 G3 says no data
   relates them. RFC-017 step 6 says "one hand-written relation". One builder writes a field, another a relation.
2. **The Globe's card.** RFC-010 §5 has a card with two facts, "Go deeper" and no photograph, then a 380 px side
   panel. D17 has a card with one line and one picture whose button opens the Atlas panel. RFC-010, PRD-001 and
   UXS-004 build the side panel; TA now does not.
3. **Route 3.** RFC-002 §5 and §6, and RFC-017 steps 6 and 9, treat route 3 as 5 degree cells as data. RFC-011 §3
   treats a map day as a frame and picture tiles. RFC-017's measurement is of a route that no longer exists.
4. **A whole series.** RFC-002 §3 has a call without `from` and `to` answer the whole series, and RFC-014 draws
   "since 1981" from it. D13 says every route is capped by window and count. Whether about 16,000 daily points pass
   the cap is not said.
5. **Events as places.** RFC-004 §1 says an event is never a curated place. RFC-010 §7 makes the marine heatwave a
   highlight keyed by an Atlas entry, and the mock-up's places catalogue holds it (O50).
6. **When translation runs.** RFC-013 §3 runs it on the author's machine and commits the output. ADR-012 says "at
   build time". RFC-015 and RFC-016 were not checked for which of the two they assume.

## Documents that now disagree with TA

| File | Section | The sentence |
|---|---|---|
| `rfc/RFC-002` | §5 | "Route 3 answers 5 degree cells, 2,028 for a full day" |
| `rfc/RFC-002` | §3 | "Without them a route answers its whole series." |
| `rfc/RFC-002` | §6 table | Rows "3, preliminary or younger than 30 days" and "3, otherwise": they now apply to the frame and value calls |
| `rfc/RFC-002` | §4 | "The record layers (routes 10 to 14, and 15)": 14 is no longer a record layer |
| `rfc/RFC-010` | §5 | "**Side panel**, for a place pinned on the Globe" and "It has no photograph." |
| `rfc/RFC-011` | §7 | "Route 14 as TA has it returns shapes and has to change." |
| `rfc/RFC-017` | Step 9 | "of route 3 for a full day" |
| `rfc/index.md` | RFCs | The RFC-010 title says "with the side panel"; the title is also in TA `map`, left unchanged |
| `prd/PRD-001` | Opening narrative | "Pressing a place opens a side panel with a short paragraph" |
| `prd/PRD-002` | Open threads | "How a report of an error is received (register O6)." |
| `prd/PRD-007` | "Spot an error?" and open threads | "A link stands in the footer and beside what it concerns." |
| `prd/BA_PA` | §promises | "An entry with an unverified fact is not shown": TA now fails the build |
| `uxs/BA_IA` | §surfaces | "Its address is open, because the Globe holds `/`." |
| `uxs/BA_IA` | §surfaces/globe | "opens a side panel that ends in a link to the Atlas entry" |
| `uxs/BA_IA` | §surfaces/data, §shell-regions, §surface-map | The "Spot an error?" form and link; the "Globe side panel" row |
| `uxs/UXS-004` | Layout table | "Where the side panel leads", and the highlight card with two facts and no picture |
| `adr/ADR-003` | Open | "Whether an embedded video player from another site is an exception to the one-origin rule." |
| `adr/ADR-006` | Not decided here | "The Globe's side panel for a place (RFC-010)." Append-only: a new ADR for D17 if wanted |
| `adr/ADR-010` | Consequences or Context | "about 100,000 small files", against 945,985 counted |
| `adr/ADR-011` | Alternatives considered | "nothing is left out", against D19's absent layers |
| `adr/ADR-012` | Decision | "translated at build time", if RFC-013's proposal holds |
| `recipes/house-graphics.md` | Records | Does not yet name `house-graphics-records.json` |

RFC-007 §1 ("exported from the platform at build time") reads differently from a committed export (RFC-016). The
wrong anchors in RFC-007 and RFC-010 that `w1-ta` D10 reports were not found by a search of `docs/`.

## Left open, with the register's number

O23, O24, O25, O30, O31, O32, O33, O34, O50, O51, O52, O53, O70, O71, O72, O73, O81, O82, O91.

Not in the register, and named in TA §contracts/open-points: how a mission names its places; which plane holds the
`ocean` tables; whether counts of Bathys's own runs and events need evidence; the condition of a `conditional`
source; whether curated pins, depth zones and dive sites come from files or routes.

Two more for the register, not in TA's open points: whether a whole series passes D13's cap (noted under the open
points of route 2), and whether heatwave and bleaching layers draw extents (noted under routes 4 and 5).

## Not read or checked

- No platform code was opened. Its file and line references are repeated from the RFCs and findings files.
- RFC-008, RFC-012, RFC-013, RFC-015, RFC-016, RFC-017, RFC-018, RFC-003, RFC-006 and RFC-009 were read in part, by
  section or search. RFC-001 was read from its use cases on. RFC-002, 004, 007, 010, 011 and 014 were read through.
- PRDs, UXS documents, ADRs, PA and IA were searched for the changed points, not read. BA-00 to BA-06 were searched
  only, so their disagreements with v0.6 are not listed beyond what wave 1 reported.
- The mock-up was read only for field names in its credit and graphics files and a few searches. It was not opened in
  a browser.
- The test RFC-002 §9 proposes, which reads TA's route tables, does not exist; the tables' parseability is not
  checked.
- No `docs-reviewer` has read the changed pages.
