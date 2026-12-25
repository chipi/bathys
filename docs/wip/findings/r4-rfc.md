# Fourth revision, RFCs and recipes: D29 to D57 written in

**Date:** 2026-12-25. From the [owner's decisions](../2026-12-24-owner-decisions.md). Cross-checked against TA v0.9
as it stood at the end of this pass.

## Changes

| File | Version | Section | What | From |
|---|---|---|---|---|
| RFC-004 | 0.3 | §1, §3, fault table, §6, §7, §8, alternatives, open questions, evidence | Every operator an organization entry, with the proposed sub-kinds; stories and articles in two forms; `checked` and its date; our address forever, `platform_id` as second key; no corrections on a page | D38, D39, D40, D41, D42 |
| RFC-007 | 0.7 | Goals, constraints, §1, §3, build gate, §6, §7, §9, open questions, evidence | Library by kind, Credits pictures and datasets; non-commercial and no-derivatives items and their removal; Colophon once per section, no brief served; finished renders committed | D42, D47, D48, D49, D56 |
| RFC-008 | 0.4, unchanged | none | Checked against D38: it already says V1's stories are written stories | D38 |
| RFC-009 | 0.4 | §2, §3, open questions, evidence | `search` event removed; no search word sent | D50 |
| RFC-010 | 0.6 | Question, constraints, §2, §5, §6, §7, open questions, evidence | Curated places only; tiers and models after V1; one button and "Show all"; six view buttons and sources on a phone | D29, D30, D32, D57 |
| RFC-012 | 0.4 | Goals, constraints, §1, §2, trade-offs, evidence | No search word leaves the browser; the scope beyond D27's words marked as proposal | D27, D50 |
| RFC-013 | 0.4 | Header, question, §1, §5, §7, open questions | Address form, "stable", names, unreviewed with a notice | D52, D53 |
| RFC-015 | 0.4 | §1, §3, §5, §7, §8, §11, open questions, evidence | Event shell and share picture; data state; no `/lab`; "101" openers; locale-ready routing; renders | D33, D35, D43, D44, D45, D52, D56 |
| RFC-016 | 0.4 | Constraints, layout, local environment, parts, open questions | The trigger process; renders; instruments in Science | D44, D54, D56 |
| RFC-017 | 0.4 | Step 7, step 13, step 14 (new), results | Platform job and platform-written run record; share-card check | D33, D54 |
| RFC-018 | 0.3 | Title, question, table, §1, tests | Instruments inside Science | D44 |
| Catalogue recipe and skill | none | Step 2, Globe, pictures | Operator entry; `checked`; "Show all"; photograph at 3 confirmed | D28, D40, D42, D57 |
| House graphics recipe and skill | none | Step 4, verification | Brief, check note and checker beside the recipe; Colophon's statement | D49 |

D37: the spike's data slice names no baseline, so RFC-017 is unchanged for it.

## Still disagrees

- **Tiers 1 and 2 on the Globe.** D29 names walk-around models and bulk layers, D30 the water column. RFC-010 §2 was
  marked after V1 as a whole, on the coordinator's instruction, and says that the decisions do not state it for a
  footprint or finer imagery without a model. RFC-010 open question 9; no register number.
- **"Show all" on the hammerhead cards.** D57 shows it where the layer is live. `web/mockup/heroes.js` shows it on the
  heatwave and float cards only, though TA keeps a sightings layer (route 11) in V1.
- **Sub-kind of a person and a partnership** (D40): RFC-004 proposes `net` and a new `individual`. TA's sub-kind list
  has no `individual`.
- **D53's wording.** The register says "where an official one exists"; the instruction to this pass said
  "established". The register's word is used. Whether organizations and programmes with official names are translated
  was not asked.
- **Credit of reused text.** D47 gives Credits pictures and datasets. RFC-007 open question 5.
- **The planned-simulator card** (D44): not stated whether V1 says it anywhere. RFC-018.
- **Search and the server log.** D50: words stay in the browser, but the names of the word files fetched show their
  first letters (RFC-012 §2). Whether that is within "never sent anywhere" is for the owner.
- **Green light**: 50 m or 100 m, as before (RFC-018).

## Now disagrees elsewhere

| File | Section | Sentence |
|---|---|---|
| `docs/adr/BA_TA.md` | map | versions of RFC-004, 007, 009, 010, 012, 013, 015 to 018; the title of RFC-018; RFC-007 and RFC-009 rows to check |
| `docs/adr/BA_TA.md` | contracts/curated-files, atlas-id | no `platform_id` field (RFC-004 §6); no `no_derivatives` mark is named (RFC-007 §3) |
| `docs/rfc/index.md` | version cells, RFC-018 title | to be wired by the coordinator |
| `web/mockup/science.html` | the word row and openers | "Currents, 101" stands where D45 says Sound; no Sound opener (the file was being edited during this pass) |
| `web/mockup/data/graphics.json` | all records | still holds `prompt`, `check`, `checked_by` (D49) |
| `web/mockup/prov.js` | library, "What we measure" | prints `tier` and the checker's answer (D47); says links copied and tours started are counted |
| `web/mockup/orgs-data.js` | `ORG_ITEMS` | seven operators still have no entry (D40) |

## Not read or checked

- No platform code was opened. Every `file:line` claim is carried from the documents, and the new platform needs
  (run record from an extension's job, share card for an event) are stated as not verified.
- No page was opened in a browser. The mock-up was read by search and excerpt while another writer was changing it.
- The other revisers' PRDs, IA, UXS and ADRs were not read for agreement.
- The seven operators without an entry were listed by a script over the two data files.
