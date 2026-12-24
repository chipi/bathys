# Findings, revision 2: the visual contracts

> Working note · 2026-12-25 · Reviser of UXS-002 to UXS-010, all now v0.2. D-numbers and O-numbers are rows of the
> [owner's decisions](../2026-12-24-owner-decisions.md). The mock-up was read as code and not opened in a browser.

## What changed

| File | Section | What | From |
|---|---|---|---|
| UXS-002 | Scope, Layout | "Here today", the Timeline tab, the panel over the Globe, the Lens inside an open panel; no report link | Mock-up; D5, D9, D17, D19 |
| UXS-002 | Component states, rules | Loading and Error states of the run-time block; a source for every fact in place of "not shown" | Mock-up; D11 |
| UXS-003 | Scope, Lens, states, accessibility, acceptance | Outline and separate number control; marks inside a panel; `lens=on` | Mock-up; D5 |
| UXS-003 | Scope, Layout, acceptance | The language button's place in V1 is open in place of "after V1" | O80, D1 |
| UXS-004 | Scope, Layout, states, acceptance | The card and the panel over the Globe; side panel, hint and tour removed; cards with no picture and for events | Mock-up; D6, D17, D18, D19 |
| UXS-005 | Layout, scope, acceptance | An uncleared figure or event kind is absent; two and four figures drawn, three not; open points named | Mock-up; D19, O25, O30 to O34 |
| UXS-006 | Whole contract | Retitled "the index and the written story"; both players removed | Mock-up; D18 |
| UXS-007 | Scope | D5 cited, O62 named | Decisions |
| UXS-008 | Theme of the Lab | D4 and D10 cited, O61 named | Decisions |
| UXS-009 | Scope, Colophon, acceptance | "Generated illustrations" as drawn; the printed brief is open, not settled | D9, D11, D16, O64, O71 |
| UXS-010 | Scope, Home, Atlas index | Vessel pin and "Expeditions over time" absent until sourced; D6 cited | D6, D19 |

## Acceptance items the mock-up fails today

Read from the code, not seen. The items stay in the contracts.

| Contract | Item | What the mock-up does |
|---|---|---|
| UXS-002 | Three tiles in the first row | Places named without a record have two or none |
| UXS-002 | No "sample" or "to verify"; a source under every value | Lucky Strike's "Here today" and timeline carry both; the "Protected" row's stamp is "to verify" and should be absent |
| UXS-002 | Everything the panel opens can be seen over the Globe | The embedded page hides all but the panel, so the large picture, the evidence drawer and the Lens note do not appear |
| UXS-002 | An open panel's notes can be read | The note (layer 140) is behind the scrim and the panel (1000, 1001) |
| UXS-002 | The panel holds focus; each section is labelled by its tab | No focus trap; sections carry no label |
| UXS-003 | A mark changes no element's position | The number is added inside the element with a 6px margin; it also sits inside buttons and links, and its 44px touch area overlaps their neighbours |
| UXS-003 | A change of note is announced | The note has no live region |
| UXS-003 | A followed link keeps the Lens on | Links built after load, and links with a query or a hyphenated page name, lose it |
| UXS-003 | With a panel open, marks and note can be used | As for UXS-002 |
| UXS-003 | Search lists no page the product lacks | It lists the mock-up's own pages |
| UXS-004 | No floating box overlaps another with a card open | The card stands in front of the layer panel |
| UXS-004 | At 390px a card is visible from its picture to its buttons | By the stylesheet's sizes the card (about 380px high) has about 320px above its anchor in a stage that hides overflow. Check in a browser |
| UXS-004 | Relief and each layer's source at every width | Both are hidden on a phone (the sources: O26) |
| UXS-004 | An unsourced layer has no switch | Bleaching, Currents and Research vessels have switches marked "to verify" |
| UXS-004 | No "sample" mark | The credit line says "sample positions"; a plain vessel point carries the mark |
| UXS-004 | 44px controls | The card's close button is 34px; "Show all" has no minimum height |
| UXS-005 | Uncleared figures and event kinds absent | Only `?state=fewer` removes the two figures; bleaching and cyclone rows stay in both |
| UXS-005 | No "sample" mark | Present on both pages |
| UXS-006 | Each named chapter exists | Five are named, three exist |
| UXS-006 | No "sample" mark | The index and the story carry it |
| UXS-009 | "Generated" said once on the Colophon | Every illustration item says it, naming "an image model" |
| UXS-009 | "What we measure" has a contents pill | It has none; its paragraph also counts "tours started" (D18) |
| UXS-010 | No catalogue of people or events | `atlas.html` lists "People" and "Events" pills, and its sub-line names "person" (D6) |
| UXS-010 | No "sample" mark | Home and the Atlas index carry it |

The items of v0.1 that UXS-007, UXS-008 and UXS-009 already marked against the mock-up (sample marks, unread sources
in the table) were not rechecked one by one.

## Gaps: in the mock-up and not in a contract, or the reverse

- "Where it has been", a globe with a sample track in the panel: left out until it has a source (D19).
- Not drawn: a loading or failed timeline; three figures on Pulse; the note while a panel is open; "Show all" with its
  layer on; a non-commercial credit line (no record has such a licence).
- With two figures, both stand in the left column of Pulse and the right is empty. It is specified as drawn; whether
  that is wanted is a question for the owner.
- The Globe's hint "Choose a point on the globe to open it" is still in `explore.html` and is never shown; the styles
  of the side panel and the tour player are still in the stylesheet. The view controls and the zoomed picture still
  leave 412px on the right for the panel that is gone.
- The story page still keeps 120px of foot room for the removed player.

## Still disagrees

- UXS-004: the Layout row puts the card in front of the layer panel, and the acceptance line says no floating box
  overlaps another with a card open. One of the two has to change.
- UXS-002: the Overview's "exactly three tiles" against places that have fewer than three facts (register: none).

## Now disagrees elsewhere

| File | Section | Sentence |
|---|---|---|
| `uxs/index.md` | UXS documents | UXS-006 "stories: the index and the tour player" |
| `uxs/BA_IA.md` | §surfaces/atlas | "the panel's drawing of them is not in the mock-up yet" |
| `prd/PRD-002` | Open threads | "How the page is laid out with two or three figures is not drawn." Two is drawn |
| `prd/PRD-003` | Open threads | "UXS-006 is the visual contract of the index" (it covers the written story too) |
| `rfc/RFC-010` | §5, "To draw first" | The card, the panel and the live blocks are now drawn; presses on other layers are not |

## Not read or checked

- Nothing was opened in a browser. Sizes, overlaps and clipping are computed from the stylesheets.
- UXS-007 to UXS-010 had the lighter check asked for: decisions and the changed parts of the mock-up, not every value.
- `feature.js`, `uses.html`, `ships.html` and `migration.html` were not read; UXS-001 is not mine.
- No RFC, ADR or PRD was read whole. D23 to D25, committed while this ran, touch none of these contracts.
- No `docs-reviewer` has read the changed pages: this agent had no way to start one.
