# Findings: wave 3, visual contracts C (UXS-008, UXS-009)

**Date:** 2026-12-24. G: something is missing. D: two sources disagree. C: a challenge to the design as coded. The
pages were read as code and not opened in a browser; sizes and positions below are computed from the stylesheets.

## UXS-008 — Lab

### Gaps

- **G1.** Neither instrument names a source, and no look for one is drawn. PRD-006 and RFC-018 §1 require the citation
  on the page. To draw: where the citation sits on a card, and whether it is a link or an evidence marker.
- **G2.** No way from the Lab back to Science is drawn (PRD-006, open threads). To draw: one link per card or one on
  the page.
- **G3.** The light card does not say what "gone" means (share of surface light left). RFC-018 §2 needs that
  sentence; it has no place yet.
- **G4.** No look for "gone" other than opacity and greyness: no word, no strike, no mark.

### Drift

- **D1.** Mock-up against PRD-006 and ADR-011: the light card carries a "sample" mark.
- **D2.** Mock-up against IA §shared-tokens/layout-tokens (44px tap target): the slider's minimum height is 32px.
- **D3.** IA §topbar-patterns/mobile-bottom-bar and PRD-006 (open threads) against the mock-up and D10: both say a
  phone has no way to the Lab; "More" now opens a sheet with it.
- **D4.** RFC-018 reports that Science leaves some green at 100 m while the slider removes green below 50 m. Carried
  here because it decides what the swatches show; `science.html` was not re-read for it.
- **D5.** Mock-up against the decision's wording: the third card says the simulator comes "after its engine is
  validated"; D4 says after V1. Both can hold; the page does not say "after V1".

### Challenges

- **C1.** The light slider changes nothing over 0 to 4 m and opens at 10 m, where red is already gone. The reader
  never sees "all five colours" unless they drag to the far left, and never sees red go.
- **C2.** The pressure slider is linear from 0 to 11,000 m in 10 m steps. In a card about 310px wide on a phone that
  is about 37 m per pixel: every recreational depth lies in the first pixel, 2 bar cannot be found again once left,
  and PRD-006's "watching for where it doubles" cannot happen. A non-linear scale, step buttons or named depth chips
  are needed; RFC-018 owns the range.
- **C3.** A gone swatch is at 15% opacity: its name measures about 1.2:1 to 1.4:1 and the pill about the same against
  the card. The reader cannot read which colour left.
- **C4.** The swatch row is marked as a live region, but only classes change, so a screen reader hears nothing about
  the colours. The depth value sits inside the slider's label and is also a live output, so it is likely read twice.
  Both sliders are named "Depth …". Not tested with a screen reader.
- **C5.** One third of a wide screen, and the same height as each instrument, goes to a card that does nothing
  (PRD-006's sharpest threat). At 85% opacity it looks almost as live as the others.
- **C6.** From 900px to 959px the shell is already the desktop one while the cards are still one column about 850px
  wide, with a slider and five small pills adrift in it.
- **C7.** The answer to the light instrument is five small pills; the depth itself is never drawn. A column that
  darkens with depth would carry the lesson, and is not in the mock-up.

## UXS-009 — Sources, Credits, Colophon, Library

### Gaps, sources and credits

- **G5.** Credits lists images only. PRD-007 and RFC-007 §6 also name texts; RFC-007 names models and audio. To draw:
  their items.
- **G6.** No source masthead or logo and no licence summary per source beyond one line of terms (RFC-007 §6, §10).
- **G7.** Colophon sections that RFC-007 §6 names and the mock-up lacks: maps and the owner's photographs. The
  Colophon also shows no thumbnail, so a reader cannot tell which drawing an item is.
- **G8.** No corrections list and no reading room (PRD-007, open threads).
- **G9.** No search, filter or collapse on pages of 60, 60 and 196 items.
- **G10.** RFC-007 §9 orders the Library newest checked first; the mock-up keeps the records' order and draws no
  ordering.
- **G11.** The source table has no credit-line column; RFC-007 §6 says each dataset carries "its licence, credit and a
  link". Only the one chart in the kit has a credit.
- **G12.** Loading is a blank space; an error is a bare sentence ending in the browser's technical message; a page with
  no records is not drawn.
- **G13.** Nothing draws the look of a non-commercial record beyond the licence name. No record in the mock-up's image
  list has a non-commercial licence, so the case has never been seen on the page.
- **G14.** Credits, Colophon and Library link to the mock-up's file names (`vessels.html?id=…`) with titles such as
  "Research assets: argo-float". The product addresses and readable link titles are not drawn.

### Drift, sources and credits

- **D6.** Mock-up against ADR-008 and D12: the Colophon prints, for 39 of the 40 generated drawings, "Generated with an
  image model", a check note and the whole written brief (up to about 1,800 characters each), under a heading that
  also says "Generated". The contract has one sentence for the section and no brief. O71 in the owner's register is
  still open; the contract follows the decision's "by section".
- **D7.** The fortieth illustration record says the tool "was not recorded" and that the pictures are stand-ins: a
  mock-up note on a public page.
- **D8.** Mock-up footer against D9: it still carries "Spot an error?" to `sources.html#report`, and that section no
  longer exists. UXS-003's to remove.
- **D9.** IA §surfaces/data and §shell-regions, and PRD-007 (its "Spot an error?" paragraph and success criterion),
  against D9: they still describe the form and the footer link.
- **D10.** PRD-007 open threads against D9, D12 and D16: all three are listed as undecided.
- **D11.** Mock-up against D19: the table shows the Sea Ice Index "to verify" and storm tracks "terms unclear" with
  freshness dates, and every freshness date is marked "sample".
- **D12.** IA §surfaces/data ("there are no downloads") against the same section and PRD-007 (a reuse kit with the
  chart image) and the mock-up (PNG and SVG links). The contract reads "no downloads" as no data.
- **D13.** IA §depth-register-tokens puts Sources and credits in register 3 (`#030913`); the page's gradient starts at
  register 2's `#040e1b`. Credits, Colophon and Library, which IA says belong to Sources and credits, use register 1.
- **D14.** Visitor-facing text cites internal documents and files: "(ADR-002)", "(RFC-009)", "(data/water_column.py)",
  "harness/usecases.cjs", "BA-06 §4.1", "owner, 2026-12-24", and "The mockup measures nothing". The product says these
  in plain words.
- **D15.** The mock-up marks "Data" in the top bar only on `sources.html`; Credits, Colophon and Library have no
  current item there, while the phone's "More" is marked on all four. IA says they belong to Sources and credits.

### Challenges, sources and credits

- **C8.** On Credits, Colophon and Library the title has no top margin or padding and sits against the top bar, at 2rem
  where Sources and credits has up to 3.6rem. Four sibling pages look like two sites.
- **C9.** The source table at 390px: six columns, the first one unwrappable, so the licence, the point of the page, is
  off screen. The fade hides the last 36px even at the end of the scroll. Stacked rows would fit.
- **C10.** Every "Get it" link reads "provider", and in the mock-up points to the page itself. Eight identical small
  links are hard to tell apart and to hit; the PNG and SVG links are the same.
- **C11.** The Library's largest section is "Other", with 147 of 196 links, stamped "unclassified". The grouping by
  source does not group. The stamps also show "core", "intro" and "answered 403", which mean nothing to a reader, and
  143 links read "not checked yet".
- **C12.** Credits shows authors up to about 190 characters ("Unknown authorUnknown author / Retrieved from …") and
  titles that are file names ("File:… .jpg"). The record needs a display title and author.
- **C13.** Two sources make Credits one list of 56 and one of 4; contents pills save little and the reader scrolls
  through 56 thumbnails to find one picture.
- **C14.** Contents pills are about 35px high; the links in stamps and "Used on" lines are smaller still. The contract
  sets 44px for pills.
- **C15.** A thumbnail cropped to 3:2 at 96 by 64px can cut off what identifies a tall picture, which is what a rights
  holder looks for.

## Proposed changes to IA §shared-tokens

- Add the stamp style (mono, 13px, `--muted`): Pulse, the Lab, Sources and the provenance pages use it.
- Add the data table: heading style, the row hairline `rgba(230, 244, 247, 0.08)`, the head rule
  `rgba(230, 244, 247, 0.3)` and the row light. Sources and Pulse share them.
- Add the panel light (amber radial glow at 0.06 to 0.08): the Lab, Sources and an event's page use it.
- Name the light ink `#cfe3ea` once (Atlas and the provenance pages) and, if it stands (O63), the aqua `#bdf6e6`
  (Pulse events and the Lab).
- Say which ground the three footer pages take (D13).

## Questions for the owner

1. **The Colophon's drawings (O71).** Is one sentence for the section, with no brief per drawing, what you want? The
   contract says so; the mock-up prints 39 briefs.
2. **Chart image downloads.** Does "no downloads" allow saving a chart as PNG or SVG, as the reuse kit draws it?
3. **The pressure slider.** May it stop being a linear 0 to 11,000 m, so that diving depths can be chosen on a phone?
4. **The dive profile card.** Keep a third card that does nothing, or one line under the two instruments?
5. **The Library.** Show readers only label, host, language and date checked, and hide tier and status codes? And must
   the 147 "Other" links be sorted into real sources before V1?
6. **The turquoise rule (O63).** Does `#bdf6e6` on the pressure figure count? Does the mint green light swatch?

## Not read or checked

- Nothing was opened in a browser: no screenshots, no measured sizes, no screen reader, no keyboard pass.
- `science.html` was searched, not read; RFC-007 was read in §§3 to 6 and §9 and its open questions, not in full.
- The records in `data/` were summarised by script, not read item by item; `heroes-views.json` and `route-maps.json`
  were not read.
- ADR-011, TA, PA, BA-02, BA-05 and BA-06 were not opened.
- Contrast figures were computed against flat colours, not against the page gradients and glows.
- The mock-up's two other flavours were not read; only "lumen" is specified.
