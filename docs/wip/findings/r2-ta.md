# Findings, revision 2: the technical reference and the sources RFC

> Working note · 2026-12-25 · Reviser of `docs/adr/BA_TA.md` (v0.6 to v0.7, "TA") and
> `docs/rfc/RFC-014-sources.md` (v0.1 to v0.2). D-numbers and O-numbers are rows of the
> [owner's decisions](../2026-12-24-owner-decisions.md). "Review" is the
> [independent review](../../research/2026-12-24-advisor-review-definition-set.md). Other revisers were working while
> this was written, so a row under "Now disagrees elsewhere" may already be repaired.

## What changed

### TA

| Section | What | D number or review finding |
|---|---|---|
| Header, `map` intro | One release in three parts; D1 to D22 | D20 |
| `components/ocean-extension` | A climatology job; the export is read by the build, not made by it | 1.2, 1.3 |
| `components/web-app` | The Globe's card for an event; tours after V1, said once | D17, D6, D18 |
| `components/science-lens` | New: `lens=on`, glossary notes, vocabulary file | D5; 1.4 |
| `components/rendered-assets` | Pulse's and Home's globe pictures; the heatwave grid files | 2.1, 1.2 |
| `contracts/route-table` | Routes 21 and 22 new; 1, 2, 4, 5, 6, 7, 9, 20 changed; 7, 8, 9 called from the entry panel | 2.2, 2.1, 1.5, 1.9 |
| `contracts/route-table`, "Waiting for a source" | Routes 12, 13, 15, 16 keep their numbers, without shapes, tables or jobs | 2.3; D19 |
| `contracts/evidence-record` | A `bbox` field, for the box the event page shows | 2.1 |
| `contracts/data-dictionary` | `ocean_climatology`, `ocean_detection_day`, `ocean_place_record` new; event key without region; `step`, `dataset_id`, bounds columns; geometry; the database plane | 1.2, 2.2, 2.4 |
| `contracts/curated-import`, `curated-files` | Region list file; Lens vocabulary file; the tour row removed | 1.8, 1.4, D18 |
| `contracts/dataset-snapshot` | Exported by its own command; freshness from route 21 | 1.3, 2.2 item 8 |
| `constraints/hermetic-build` | New | 1.3 |
| `map` | Each RFC's part; RFC-010's title; RFC-014 at Draft v0.2 | D20, D17 |

### RFC-014

| Section | What | D number or review finding |
|---|---|---|
| Header, Changelog | v0.2; closing slice "Part 2, the data side" | D20 |
| Goals, Constraints | The method is a goal; unsourced is absent | 1.2; D19 |
| "The sources" | Tables and routes cited from TA; absent rows; waiting rows | D16, D19 |
| "The heatwave method" | New: grid, threshold, areas, identity, figures, naming | 1.2 |
| Alternatives, Trade-offs, Open questions, Closing evidence | The method's alternatives and open numbers | 1.2 |

## Choices made as proposals, for the coordinator to see

None is a decision; each is marked "Proposed" or open in the text.

- Heatwaves are detected per 0.25° cell, areas are connected by edge or corner, the older event keeps its id on a
  merge, the id is `mhw`, start day, sequence number, and the name is the region with the largest share on the first
  day.
- Geometry is GeoJSON with bounds, tested in code, with no spatial database extension.
- Route 7 reads the value grid of route 19.
- Route 2's window and monthly step, route 20's 366-day window and route 9's cap are taken from RFC-002 as revised.
- A route gives an event a `place_id` only when exactly one place entry relates to its region.

## Still disagrees

1. The baseline: the event page and RFC-014 use 1982 to 2011; BA-00 §7, BA-02 §3, BA-04 §3.1 and the mock-up's
   glossary say 1971 to 2000 (O30).
2. TA `components/science-lens`: no RFC owns the Lens. RFC-004's relation `explained_by` and the Lens vocabulary file
   are two ways from a thing to its chapter, and nothing joins them.
3. RFC-014's category: `web/mockup/pulse.html` prints "category 2" and no document states the scale. The
   definition's window, smoothing and gap rules were not read from the paper.
4. TA `map`: RFC-001's and RFC-004's cells read "Part …; first evidence at the spike"; their headers read "The spike
   (RFC-017), then Part …". Same meaning, two wordings.

## Now disagrees elsewhere

| File | Section | What |
|---|---|---|
| `rfc/RFC-015` | §1 table, and §3 | `/data` needs no route: "Files and `datasets.json` \| None". TA route 21 serves freshness there |
| `rfc/RFC-002` | §6 table | "9, 11 to 14" and "15, 16" list routes that now wait; routes 21 and 22 have no cache row |
| `rfc/RFC-002` | §4 | "The step, the stored monthly values and the window of route 20 are not in TA §contracts": they are now |
| `rfc/RFC-007` | Constraints | "that are provider data are fetched at build time, not committed", against TA `constraints/hermetic-build` |
| `rfc/RFC-007` | §1 | The snapshot "is exported from the platform at build time", against the same |
| `rfc/RFC-007` | header, gate paragraph | Closing slice "not yet named"; TA says Part 1 |
| `rfc/RFC-011` | header | Closing slice "not yet named"; TA says Part 2 and Part 3 |
| `rfc/RFC-013` | header | "not yet named"; TA says After V1 |
| `rfc/RFC-004` | §3, the check | A relation to a `region` needs the committed region list of TA `contracts/curated-import` to pass |
| `uxs/UXS-005` | Acceptance | "All four figures have a value": a figure with no cleared source is left out (D19) |
| `uxs/UXS-009` | Source table | Freshness comes from route 21, with the snapshot's date when it does not answer |
| `concept/BA-04` | §3.1, §14.3.1 | Heatwaves on 1971 to 2000; daily textures served as static files, against D14 |
| `concept/BA-00`, `BA-02` | §7, §3 | Heatwaves on 1971 to 2000 (O30) |
| `rfc/index.md` | RFCs | RFC-010's title; the versions below |
| TA `map` | RFC table | Versions the other revisers set and the coordinator wires: RFC-001, 002, 003, 004, 006, 012, 015, 016, 018 at v0.2; RFC-008 v0.4; RFC-009 v0.3; RFC-010 v0.5 |

Hermeticity: at the last search, RFC-015 and RFC-016 agree with TA. RFC-007 (two places above) says otherwise.
ADR-003's "prerendered at build time from authored files and a snapshot exported from the platform" does not say
when the export runs and can be read either way. RFC-013 runs translation before the build and agrees.

## Not read or checked

- No platform code was opened. `db/engines.py:181-195` is repeated from the review, at its later commit.
- Hobday et al. (2016) was not read. Whether "Sargasso Sea" is a Marine Regions IHO sea area was not checked.
- The size of the threshold grids is arithmetic on BA-04's assumed count of ocean cells; nothing is measured.
- The mock-up was read as code while it was being redrawn, not opened in a browser. The "Timeline" tab was not in it.
- PRDs, UXS documents, IA, PA and the ADRs were searched for the changed points, not read. RFC-001, 003, 006, 008,
  009, 010, 012, 016 and 018 were searched only, as revised by others.
- No `docs-reviewer` has read the changed pages.
