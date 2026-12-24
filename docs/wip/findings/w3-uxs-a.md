# Findings, wave 3: UXS-004, UXS-005, UXS-006

**Date:** 2026-12-24. The mock-up was read as code (HTML, scripts, stylesheets). Nothing was opened in a browser, so
every statement about overlap, clipping or fit is worked out from the stylesheet values and is to be confirmed on a
screen.

## UXS-004 — Globe

### Gaps, Globe

- G1 · The Atlas entry panel over the Globe is not drawn. The side panel's button goes to `place.html`, which D3 folds
  away. To draw: what `/atlas/{kind}/{id}` looks like when reached from the Globe (over the Globe or over its
  catalogue), and on a phone.
- G2 · The side panel exists (`.g-panel`, for Lucky Strike only) but is reachable only after Highlights is switched
  off, because a highlight opens a card instead and `heroes.js` hides the panel at start. Card, side panel and RFC-010's
  "card, then More, then the catalogue panel" are three different paths. To draw: one.
- G3 · Loading: globe tiles arriving, a picture for a zoom step, the card's data.
- G4 · Errors: no three-dimensional graphics, tiles or layer data that fail, an address with an unknown `hero=`.
- G5 · Drawn layers: only a temperature slice. No anomaly, currents, heatwave, biodiversity, protected-area, depth-zone,
  dive-site or float drawing, and no click on an area (D15 gives name and category; nothing shows them).
- G6 · The anomaly legend is in the page but hidden and no script shows it. To draw: which switch shows it, and the
  legends of temperature, chlorophyll and the rest (the temperature scale is only a sentence in a caption).
- G7 · The value under the cursor (D14) has no drawing.
- G8 · The corridor is the only track; footprints, models, tier 2 and 3 entry buttons and the source card are absent.
- G9 · The time bar at dates other than today, while playing, and the three ranges. A layer with daily data only and a
  scrubber in years from 1981 do not yet meet.
- G10 · Disabled controls: zoom in at the closest step, zoom out at the farthest, layers unavailable below water.

### Drift, Globe

- D1 · Mock-up against PRD-001: the PRD names three side buttons (Atlantic, Americas, Indo-Pacific); the mock-up makes
  six from its data file (adds North Pacific, South Pacific, Africa).
- D2 · Mock-up against PRD-001: the PRD says each switch names its source; below 900px `.l-src` is hidden, so no source
  is named on a phone. The contract keeps the mock-up's rule; see C6.
- D3 · Mock-up against D1 to D8: several sources read "to verify" (bleaching alerts, currents, research vessels) and
  points carry "sample". Neither mark belongs in the product.
- D4 · Mock-up against its own state: the group counts ("1 on") are fixed text and do not follow the checkboxes. The
  Events, Places and Research vessels switches remove nothing.
- D5 · Controls that do nothing: North up, the relief scale link, the play button, the scrubber (its date does not
  change), the three range pills, and "Go deeper" (which only prints a note saying what the real Globe does).
- D6 · Mock-up against IA §shared-tokens/layout-tokens (44px tap target): view controls 40px, descent button 40px,
  segmented and range pills 36px, card close 34px, evidence marker 24px, highlight dot 14px when its name is hidden.
- D7 · The 1× link uses `all: unset`, declared after the global focus rule with the same weight, so it shows no focus
  outline.
- D8 · The stage height subtracts 41px for the mock-up's own comparison bar. The product subtracts the top bar only.
- D9 · IA §shell-regions lists the side panel and not the highlight card or the side buttons.

### Challenges, Globe

- C1 · The top row does not fit on common laptop widths. The altitude box holds a readout, two pills and gaps (roughly
  550px) from the left; the view controls (roughly 290px) end 412px from the right. By these estimates they overlap
  below about 1250px, down to 900px. The 412px offset also stays when no panel is open, which is the default.
- C2 · The highlight card (bottom left, 360px, above everything) lies on top of the layer panel (left, 270px). Opening
  a highlight hides the lower half of the controls. The card would sit better where the side panel sits, which also
  settles G2.
- C3 · Six side buttons do not fit 390px: the bar is set not to wrap, is positioned from the middle of the stage, and
  the stage clips below 700px. Expect cramped two-line labels or cut ends. Three buttons, or a row that scrolls, would
  hold.
- C4 · On a phone the card is absolute inside a stage about 400px high that clips its overflow, anchored 80px up. A card
  with its two buttons wrapped is about 300px or more, so its top can be cut off. A sheet in the page or over the page
  would hold.
- C5 · Ten highlight colours carry kind with no legend. Two ambers, two greens and two blues are close, and only the
  card says which is which. With names hidden on a phone, the globe is a scatter of coloured dots.
- C6 · Source on every switch is the site's promise and the phone, the main device, drops it. A second line inside the
  chip, or a source line in the note, would keep it.
- C7 · On a phone the layer panel is last, below the time bar and any panel, so switching a layer on changes a globe
  that is off the screen.
- C8 · Borders of the segmented and range pills are `--rule` (12% ink), far under 3:1 against the ground; only the
  chosen one has a visible edge, and only hue and edge separate chosen from not.
- C9 · The zoomed picture reserves 412px at the right and 300px at the left whether or not panels are there; at 900px
  wide the picture gets under 200px.

## UXS-005 — Pulse

### Gaps, Pulse

- G1 · The range control: 30 days, a year and since 1981 have no drawing (map, figures or chart).
- G2 · Event pages for confirmed and retracted events, for bleaching and cyclone events, and a filled corrections box.
  All five table rows link to the one detected heatwave.
- G3 · Loading, error, a missing or late figure, a day with no open events, an unknown event address.
- G4 · "12 open" with five rows: how the rest are reached (more rows, paging, a filter).
- G5 · The evidence drawer's trigger exists on the event's peak only; the four figures on Pulse have no marker, though
  PA §promises/evidence-on-every-claim asks for the chain behind each.
- G6 · The month chart has no value axis, unit or legend.

### Drift, Pulse

- D1 · Mock-up against D9: "Spot an error?" is in the event page's side column and in the footer.
- D2 · PRD-002 against D9: the PRD says a reader can say at the foot of an event that something is wrong, and lists the
  report route as open (register O6). Both are stale.
- D3 · Mock-up against itself: the anomaly is stated against 1971–2000, the event threshold against 1982–2011 (register
  O12, still open).
- D4 · The event chart's dashed line is drawn at zero by the chart code, while its stamp calls it the 90th-percentile
  threshold.
- D5 · Owner (no turquoise) against the stylesheet: the event's key figures are `#bdf6e6`, a pale aqua.
- D6 · The verification list shares the class `timeline` with the Atlas expeditions chart. The later rule wins, so its
  date column renders at 40% of the panel instead of 4.5rem. The contract states 4.5rem.
- D7 · "Today" is the only range that is wired; the other three do nothing.
- D8 · IA §surfaces/pulse says the figures stand around the globe; it says nothing of the two-column phone form. No
  conflict; listed so IA can take it.

### Challenges, Pulse

- C1 · On a phone the events table is stacked into two columns, and below 700px every table wrapper still fades its
  right 36px. The status badge sits exactly there, so the word that matters most ("detected", "retracted") is faded.
  The contract requires it fully visible.
- C2 · The stacked rows drop the headings: "9 Dec" and "category 2" stand with nothing that says "since" or "severity".
- C3 · The retracted row is the least visible badge (muted, struck through) and its event link looks like a live one.
  A retraction that must stay on view is drawn as the quietest thing in the table.
- C4 · The legend's middle stop is a dark navy (`--mid`), close to the page ground: "no anomaly" reads as a hole in the
  scale, between a light blue and a light orange.
- C5 · The orbit's raised and dropped figures (30% of their height, by transform) take no layout space, so long labels
  or a third line can collide with the section head above or the legend below.
- C6 · The events table, the reason to come back, sits below a full-height globe and four figures; on a phone it is two
  screens down.
- C7 · The event's status is a sentence set at the size of a figure among three numbers, and repeats the badge.

## UXS-006 — Stories

### Gaps, Stories

- G1 · A collection's page or list. Every collection row links to the one story; counts of 6, 4, 5 and 3 stand for
  stories that have no list.
- G2 · The story's end: its sources (the head says 14), its authorship and drafting note, what to read next.
- G3 · The story player beyond rest: playing, paused, captions, transcript, stop, and whether it turns a globe.
- G4 · Chapters 4 and 5 are named in the chapter row and are not in the page.
- G5 · Loading and error states; a transcript page (RFC-008 §5); the speed control (RFC-008 §2); "take the controls"
  as a button rather than a sentence.
- G6 · The tour's entry point on a phone and on Home (PRD-003 open thread; RFC-008 use case 1).
- G7 · The Cousteau collection's look (IA §depth-register-tokens, open).

### Drift, Stories

- D1 · Mock-up against PRD-003: the featured story is labelled "Deep dives", none of the four collections.
- D2 · Mock-up against IA §surfaces/stories and §depth-register-tokens: the index carries register 2 but is painted
  with the Atlas pages' gradient, because the stylesheet keys that on `main.atlas`. The story page is register 2.
- D3 · Mock-up against IA §shell-regions: the story player is listed as "under a story"; it is fixed to the bottom of
  the screen over the text.
- D4 · Mock-up against RFC-008: captions are read by the browser's voice rather than a rendered file; no speed control;
  the small player shows no title or time.
- D5 · RFC-008 against ADR-002: its constraints and alternatives still rule out machine-drafted scripts, which its own
  v0.2 note and ADR-002 allow. For RFC-008's writer.
- D6 · The tour's footer says "The tour is moving the globe; press pause" also when it is paused.
- D7 · The story player's play button does nothing; the current chapter is fixed on the first.
- D8 · Stamps "sample", "sample story" and "rights to verify" are on the index and the story. None belongs in V1.

### Challenges, Stories

- C1 · The fixed story player lies over the footer's last lines and over the text at the end of the page; only the
  story's own bottom padding is reserved. A player that leaves at the article's end, or docks there, would hold.
- C2 · The story player is drawn as the most persistent thing on the page while it offers the least: no captions, no
  transcript, no way to close it. A reader who does not want audio cannot remove it.
- C3 · The current chapter differs only in text colour (`--ink` against `--muted`), in a row that does not stick, so it
  is off screen for all but the first moment of reading.
- C4 · The depth bar carries meaning (how deep) with no scale and no words, and is hidden from screen readers.
- C5 · The opening photo is capped at 300px at every width, smaller than the text column it introduces; PRD-003
  describes a photograph that opens the story.
- C6 · On a phone the tour sheet takes up to 46% of the height, fixed over a stage that is itself about half the
  screen, and highlight cards are hidden while the tour runs. The tour then talks about a place the reader cannot
  open and may not see.
- C7 · The tour's buttons are 32 to 36px high and six in a row; below the 44px minimum on the device where the tour is
  meant to be used one-handed.
- C8 · "Stories" and feature articles look like two long-read systems with different type (sans against serif),
  different grounds and different heads. PRD-003 names this as its sharpest threat; the drawings make it visible.

## Proposed changes to IA §shared-tokens

- Add `--panel-ground` `#071322`: the catalogue panel (UXS-002), the highlight card and the tour player use it.
- Add the page gradient of the Atlas, Pulse and event pages (`#061626`, `#050b14` at 60%, `#030913`, with an amber and a
  green glow), or remove it from the mock-up. IA says a register changes the ground and nothing else; the drawing is a
  gradient, not the flat register colour.
- Add the label colour `#7fa2b2`, used for every upper-case label, or set labels to `--muted`.
- Add `--radius-panel` 18px and `--radius-img` 14px.
- Decide `#bdf6e6` (event figures, scientific names, Lab): remove it, or name it.
- Give `--mid` a lighter value for legends, and name the two inner stops of the anomaly scale.

## Questions for the owner

1. On the Globe, what opens when a thing is pressed: the small card, the side panel, or the Atlas panel itself? Three
   are in play (G2, G1).
2. Which side buttons: the mock-up's six or the PRD's three?
3. Does the pale aqua of the event figures count as the turquoise you ruled out?
4. May the phone drop the source under each layer switch, or must it stay?
5. Does the story player stay in V1 with only a play button and a track, or is the story read without audio until
   captions and transcript are drawn?
6. Should a story look like a feature article (serif, one head), or stay a different thing?

## Not read or checked

- Nothing opened in a browser; no screenshot, contrast tool or device. Contrast figures are computed from the token
  values against the flat grounds, not against the gradients, glows or the globe's imagery.
- `data/heroes-views.json` was read for its views and point names only; positions and the renders themselves were not
  looked at.
- The other two flavours' rules in `flavors.css` were skipped. Rules for surfaces outside these three were not read
  except where a class name is shared.
- The shell (bar, search, language menu, drawer) was not reviewed; it is UXS-003's.
- `index.html`'s globe, `uses.html` and `place.html` were not read for this contract.
- ADRs, TA, RFC-007, BA-02 and BA-05 were not opened; what is said of them comes from IA, the PRDs, RFC-008 and
  RFC-010.
