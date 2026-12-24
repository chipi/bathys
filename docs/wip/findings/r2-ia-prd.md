# Findings, revision 2: IA, PA and the seven PRDs

> Working note · 2026-12-25 · Reviser of `docs/uxs/BA_IA.md` (v0.7 to v0.8), `docs/prd/BA_PA.md` (v0.3 to v0.4) and
> `docs/prd/PRD-001` to `PRD-007` (each v0.1 to v0.2). D-numbers and O-numbers are rows of the
> [owner's decisions](../2026-12-24-owner-decisions.md). "The review" is the
> [independent review](../../research/2026-12-24-advisor-review-definition-set.md). Run: the lint, the document
> checklist and the strict site build. No page was opened in a browser.

## The mock-up changed while this was written

The task said that the card and panel over the Globe (D17) were not drawn and named faults of the Science Lens. Both
were redrawn during this revision and committed as `96ba009` ("the Globe's card and Atlas panel (D17), no tour (D18),
three Lens faults fixed"). IA and the PRDs describe the mock-up as of that commit, so they do not say the panel is
undrawn, and PRD-005 does not list the two named faults it fixes (a marked link swallowed; no mark inside an entry
panel). What Bathys shows on a page with nothing to mark stays open (O60).

## What changed

| File | Section | What | From |
|---|---|---|---|
| IA | header, overview | D and O numbers explained; three parts; English first; the Lens as drawn | D1, D5, D20 |
| IA | surfaces | UXS numbers as written; absent until sourced; atlas register 1 | D19, D3; review 1.10 |
| IA | surfaces/home, globe, pulse, stories, atlas, science, lab, data | Home at `/`; card and panel; no tour, player or report form; one page per entry; no people or event catalogue; pillars after V1 | D2, D3, D4, D5, D6, D9, D17, D18, D19 |
| IA | topbar-patterns, navigation | Lens button; the "More" sheet; static search; how the Lens and the Globe card lead on | D5, D7, D10, D17 |
| IA | url-structure, state-persistence, entry-points | Root is Home; `lens=on`; tour queries removed; event address; panel over the Globe has no address | D2, D3, D5, D18; review 1.4 |
| IA | shell-regions, surface-map, depth-register-tokens | More sheet, Lens note, Globe card; side panel, players and report links removed | D9, D10, D17, D18 |
| PA | intro, audiences | One release in three parts, English, no tours | D1, D4, D18, D20 |
| PA | promises | One source, nothing dropped, absent until sourced; corrections without a report link; people without a catalogue; routes limited and not offered; English first | D1, D6, D9, D11, D13, D19; O53 |
| PA | principles | Non-commercial shown, marked, recorded; absent layer against an empty switch | D16, D19; O70 |
| PRD-001 | narrative, experience, open threads | Card and panel; layers absent until sourced; maps, layers and protected areas; no tour; new open threads | D2, D8, D14, D15, D17, D18, D19, D20; O23 to O26, O73 |
| PRD-002 | narrative, experience, threat, open threads | Two figures at the heart, two that wait; no report link; register numbers in place of O6 and O12 | D9, D19; O25, O30 to O34 |
| PRD-003 | title and whole | Titled "Stories"; written stories only | D18; O40, O42 |
| PRD-004 | index, panel, open threads | Place blocks in the panel, drawing in progress; one source; non-commercial pictures; expeditions chart waits | D3, D11, D16, D17, D19; O50 to O53, O70 |
| PRD-005 | experience, threat, open threads | The Lens as drawn; the phone's way in | D5, D10; O30, O60, O62; review 1.4 |
| PRD-006 | experience, open threads | "More" on a phone; the Lab's place in the bar | D10; O61 |
| PRD-007 | experience, out of scope, open threads | No report form; one source; drawing record without the model; non-commercial; unread sources absent | D9, D11, D12, D13, D16, D19; O64, O70, O71, O73 |

The PRDs had no Changelog; each now has one. Anchor names are unchanged. PA has no principle named "not an API hub";
the added sentence on D13 stands in §promises/open-data-with-terms.

## Still disagrees

1. **A place's live blocks.** PRD-004 and IA §surfaces/atlas put "Here today", the timeline and the record count in the
   entry panel; `web/mockup/catalog.js` does not draw them, and `place.html` still does (review 1.5). The same page's
   seafloor profile and "Life at the vents" have no decided home.
2. **The panel over the Globe has no address** (IA §url-structure). Not in the register; RFC-015 asks it.
3. **The Lens over the Globe.** `heroes.js` (at `96ba009`) frames the catalogue page without `lens=on`, so the opened panel has no
   Lens, against D5 and IA §state-persistence.
4. **The story player.** D18 names the tour player. PRD-003 and IA also put the story page's player after V1, because
   `96ba009` removes it and D18 says stories in V1 are the written stories.
5. **"Show all" on the Globe's card** turns on a layer. D17 names one button; the mock-up adds this second, quieter
   control. IA §shell-regions records it; PRD-001 does not mention it.

## Now disagrees elsewhere

Other revisers were editing while this was written; these were found by search and may already be fixed.

| File | Section | The sentence |
|---|---|---|
| `uxs/UXS-004-globe.md` | Layout, Acceptance | "Side panel", "Take the tour", "The side panel's button leads to `/atlas/{kind}/{id}`" |
| `uxs/UXS-006-stories.md` | Title, Scope, Layout | "Stories: index, story and tour player"; the story player |
| `uxs/UXS-003-shell.md` | Acceptance | "A V1 page shows no language button" (open: O80); "annotation of the Lens inside a panel" as not drawn |
| `prd/index.md` | PRDs table | "Draft v0.1" for each PRD: now v0.2 |

## Not read or checked

- The UXS documents were searched, apart from UXS-003, UXS-004 and UXS-010, which were read only in part. The RFCs and
  ADRs were searched, not read. BA-00 to BA-06 were not opened.
- The mock-up was read as code: `mockup.js`, `explore.html`, `place.html`, `pulse.html`, `sources.html` and the diff of
  the redraw. No page was opened in a browser.
- No `docs-reviewer` has read the changed pages, and the `docs-write` skill named for this role is not on this machine,
  so its standard, templates and self-check were not applied.
