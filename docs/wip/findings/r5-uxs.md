# Findings, revision 5: the visual contracts

> Working note · 2026-12-25 · Reviser of UXS-002 to UXS-010. D-numbers and O-numbers are rows of the
> [owner's decisions](../2026-12-24-owner-decisions.md). The mock-up was read as code and not opened in a browser.

## What changed

| File | Version | Sections | What | From |
|---|---|---|---|---|
| UXS-002 | 0.3 | Scope, Layout, states, acceptance | State mark on "Here today"; checked date (not drawn), no list of corrections; every operator has an entry; non-commercial and no-derivatives marked | D35, D40, D42, D46, D48 |
| UXS-003 | 0.4 | Scope, Layout, new "The state mark", states, accessibility, acceptance | Six labels, two-row sheet, no Lab; the state mark; Lens empty note as safety net; full-text search, snippet and error estimate not drawn | D10, D27, D35, D36, D43, D44, D46 |
| UXS-004 | 0.3 | Scope, Layout, states, acceptance | Card as a phone sheet, "Show all" on live layers only, sources on a phone, curated places, water column after V1, heatwave baseline not drawn | D29, D30, D32, D46, D57, D59 |
| UXS-005 | 0.3 | Scope, tokens, Layout, states, acceptance | State marks, baseline switch, the strip in place of the chart | D19, D31, D33 to D37, D46, D59 |
| UXS-006 | 0.3 | Scope, Theme, Layout, acceptance | Eighteen stories, six first, two forms | D38, D39, D46 |
| UXS-007 | 0.3 | Scope, Layout, states, acceptance | Seven words and openers, the two instruments, the stub as an Empty state | D44, D45, D46, D58 |
| UXS-008 | 0.3 | Whole contract | Retitled "The two instruments (the Lab after V1)" and reduced; all eight states kept | D4, D44, D46 |
| UXS-009 | 0.3 | Scope, Credits, Colophon, Library, acceptance | Library by kind without codes; datasets on Credits; Colophon as drawn | D46 to D49 |
| UXS-010 | 0.3 | Scope, Home, acceptance | State mark, heatwave baseline, phone figures | D35, D37, D46, D59 |

## Still disagrees

| # | One place | The other |
|---|---|---|
| 1 | D40 says "all seven" operators | By the data files, nine operators of assets and missions have no organization entry: `argo`, `cameron`, `coriolis`, `fiu`, `intl`, `navy`, `oceanx`, `rn`, `rs`. UXS-002 specifies "every operator" |
| 2 | D42: no list of corrections on an entry | UXS-005 and `event.html`: a "Corrections" box on an event's page, an entry of kind event. Kept as drawn |
| 3 | UXS-004 Layout: the card stands in front of the layer panel | UXS-004 acceptance: no floating box overlaps another |
| 4 | `flavors.css`: the phone card is at layer 149 | The Lens note is at 140, so an open card covers the note on a phone |
| 5 | UXS-002: exactly three tiles | Places named without a record have two or none |
| 6 | UXS-007 and `science.html`: light colours to 5, 15, 30, 50 and 100 m, "a red mask turns grey" | [The openers' source pack](../../research/2026-12-25-science-openers.md) finds the depths too shallow and "grey" unsupported. The slider also drops blue past 110 m and the picture says "past 100 m" |
| 7 | D51: protected areas are absent until the terms are read | `pulse.html` draws a "Protected areas" strip card, `catalog.js` a "Protected" row and `sources.html` a WDPA row. UXS-005 lists the card as drawn |
| 8 | UXS-009 reads D47's "codes of the link audit" as the tier, the answer code and "unclassified" | The register does not list the codes |
| 9 | D49: "one statement per section" | The Colophon section holds a second item, "Stand-in pictures", that says "generated" again |

## Acceptance items the mock-up fails today

Read from the code, not seen. The items stay in the contracts.

| Contract | Item | What the mock-up does |
|---|---|---|
| UXS-002 | Checked date on an entry | Not drawn |
| UXS-002 | Every operator chip leads to an entry | Chips of the nine operators above open the catalogue with no panel |
| UXS-002 | State, date and source under every dated value; no "sample" or "to verify" | The "Protected" row has no state and reads "to verify"; Lucky Strike's values and timeline carry "sample". "Surface anomaly" names no baseline |
| UXS-002 | Panel holds focus; sections labelled by tabs | No focus trap, no labels |
| UXS-003 | No language button | `mockup.js` still adds it and keeps the choice in localStorage |
| UXS-003 | A state word on every dated value | None on the event page or under Pulse's globe |
| UXS-003 | Marks move nothing; note changes announced; links keep the Lens | The number is added inside the element; no live region; links with a query or a hyphenated name, built after load, lose it |
| UXS-003 | Search lists no page the product lacks | It lists the mock-up's pages. Of the openers it lists only "Light, 101" |
| UXS-004 | Relief at every width | Hidden below 900px |
| UXS-004 | No switch without read terms; no "sample" | Bleaching, Currents and Research vessels read "to verify"; the credit line says "sample positions" |
| UXS-004 | No water column; heatwave baseline | The below-surface picture and the temperature slice are drawn; no baseline |
| UXS-004 | 44px controls | Card close button 34px; "Show all" has no minimum height |
| UXS-005 | Every baseline-dependent thing follows the switch | Events rows, the event's key figures and "How it was detected" (fixed at 1982-2011) do not |
| UXS-005 | Uncleared figures and kinds absent | Bleaching figure reads "source to verify"; bleaching and cyclone rows stay |
| UXS-005 | 44px pills; no "sample" | Range and baseline pills are 36px; "sample" on both pages |
| UXS-006 | Each named chapter exists; no "sample" | Five named, three exist. The featured story's collection, "Deep dives", is not one of the four |
| UXS-007 | No stub, no "sample", "to verify" or "to write" | Five openers are stubs and Pressure is one paragraph and a stub; the marks are present |
| UXS-007, 008 | Sliders 44px, each with its own name | 32px minimum; both labelled "Depth" |
| UXS-009 | Library by kind without codes; datasets on Credits | Grouped by source, with tier and answer code; no datasets |
| UXS-009 | "What we measure" has a pill | It has none, and counts "tours started" (D18) |
| UXS-009 | No "to verify" or "terms unclear" row | Sea Ice Index and IBTrACS |
| UXS-010 | Figures read without crowding at 390px | Three columns with state, date and source are cramped (noted when drawn) |
| UXS-010 | No "sample"; no people | "sample" on both pages; the Atlas line names "person"; "Expeditions over time" and the vessel pin are drawn without a source |

## To draw

- An entry's checked date; a late value in "Here today"; an unavailable figure or strip card.
- A state on the event page, Pulse's globe caption, the Globe and Home's chart.
- The Globe's heatwave layer at the reader's baseline, the current and chlorophyll layers, and the V1 view below the
  surface.
- The Library by kind; datasets on Credits; a non-commercial or no-derivatives credit line.
- A search result's snippet; the error estimate in the evidence drawer.
- The text of the openers.

## Now disagrees elsewhere

| File | Section | Sentence |
|---|---|---|
| `uxs/index.md`, `mkdocs.yml` | UXS-008 row and nav label | "lab", "UXS-008 Lab". New title: "The two instruments (the Lab after V1)" |
| `uxs/BA_IA.md` | §overview | "The mock-up does not draw the state mark." |
| `uxs/BA_IA.md` | §surfaces/pulse | "the mock-up draws a chart there instead"; "the switch is not in the mock-up" |
| `prd/BA_PA.md` | state promise | "the mock-up does not draw this" |
| `prd/PRD-001` | Open threads | "and no state mark for late data" (drawn elsewhere, not on the Globe) |
| `prd/PRD-002` | Open threads | the strip, state marks and baseline switch listed as not drawn |
| `mkdocs.yml` | nav | this findings file is not listed |

## Not read or checked

- Nothing was opened in a browser. Sizes, overlaps, clipping and the phone layout are computed from the stylesheets.
- Values in regions that no decision touched were not re-read one by one.
- `feature.js`, `feature.css`, `gallery.js`, `uses.html`, `ships.html`, `migration.html` and `place.html` were not read.
- No PRD, RFC or ADR was read; the rows about PRDs come from a text search.
- The terms of the strip's four sources were not checked.
- No `docs-reviewer` has read the changed pages: this agent had no way to start one.
