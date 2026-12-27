# UXS-005 — Pulse and an event's page

> **Status** · Draft v0.8 · 2026-12-27  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/pulse.html`, `event.html`, `mockup.js`,
> `base.css`, `flavors.css`)  
> **IA anchor** · IA §surfaces/pulse · IA §url-structure · IA §shell-regions · IA §state-persistence ·
> IA §shared-tokens  
> **Related PRD** · PRD-002  
> **Related ADRs** · ADR-002, ADR-011  
> **Related RFC** · RFC-001 (daily jobs and their run record), RFC-014 (sources and their freshness), RFC-015 (the web
> application)

## Why this UXS exists

A number about the ocean is only useful with its date, its source and its status beside it. This contract fixes where
those sit, so that no figure or event on Pulse is ever shown bare.

## Principles

- A calm instrument panel: large light figures, much room, no red banners and nothing that blinks.
- Every figure carries "as of" and a source directly under it.
- A status is a word in a badge. Colour repeats it and never replaces it.
- A retraction stays where the original stood, marked.
- How it was made is on the same page as what it says.

## Scope

In scope · the Pulse page (head, anomaly globe with up to four figures and a range control, events table with its
baseline switch, the strip "This month in the ocean", method block) and one event's page (head, day-by-day chart with
its baseline switch, method, verification, corrections, related), on desktop and phone.  
Non-goals · the top bar, phone bar and footer (UXS-003); the evidence drawer (the shell's, IA §shell-regions); the
Atlas entry panel (UXS-002); Home's "ocean today" (UXS-010); how anything is computed or detected.  
Boundary note · Behaviour rules belong in an RFC, not here. When figures refresh, how an event is detected, confirmed
and retracted, and what a range shows belong to RFC-001 and RFC-014.

Not drawn, so not specified: the layout with three figures (the mock-up draws four, and two at `pulse.html?state=fewer`;
one is not drawn either); what the range control shows for 30 days, a year and the whole record; an event page
for a confirmed or a retracted event, or for a bleaching alert or a cyclone; a filled corrections box; a list of past
or all events; an unavailable figure or strip card; a state mark on the anomaly globe's caption or on an event's
page; a strip card for a source with nothing new this month; an event that was already running when the days held
begin. The range control reaches back to 2020, where V1's record starts (D93). The mock-up draws "since 1981" in the
title line and "1981" on the last range pill; V1 says 2020 in the title line, and what the last pill reads, and whether
"1 y" still differs enough from it, is open (O110). The provider's error estimate is in the evidence panel only (D36, UXS-003), so no figure here shows it.

Science Lens · the head of the anomaly section, each of the four figures, the chart titles and the method block leave
room for one annotation of the Lens beside their text. UXS-003 draws it.

## Theme

Dark only. Only strong turquoise is ruled out; pale mint text and dark teal-leaning grounds stay (D46). Both pages
share one ground: `#061626` at the top through `#050b14` to `#030913`, fixed behind the page,
with a faint amber glow at the upper right and a faint green one at the lower left.

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--rule`, `--link`, `--gutter`, `--radius-ctl`, `--ok`, `--warn`, `--chart`,
`--chart-fill`, `--cool`, `--mid`, `--warm`, `--c-place`, `--c-exp`, and the display, text, name, label and mono
families of IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| label text | `#7fa2b2` | Upper-case labels over figures and panels |
| event figure | `#bdf6e6` | The key figures on an event's page (pale mint, D46) |
| strip ground | `rgba(10, 24, 38, 0.6)` | A card of the strip |
| strip line | `#cfe3ea` | A card's one line |
| row light | `linear-gradient(90deg, rgba(242, 184, 75, 0.1), transparent 80%)` | Under a pointed-at event row |
| panel light | amber radial glow at `rgba(242, 184, 75, 0.06)` | A side panel on the event page |
| scale stops | `--cool`, `#8fb8d8`, `--mid`, `#f0a47a`, `--warm` | The anomaly legend |

## Layout

```text
Pulse, 900px and up (page up to 1240px)
┌────────────────────────────────────────────────────────────┐
│ Pulse                                                      │
│ The ocean now, set in its record since 2020.               │
│ Sea surface anomaly              (Today 30 d 1 y All)      │
│   figure 1        ______________         figure 3          │
│                 /                \                         │
│                |  anomaly globe   |                        │
│   figure 2      \ ______________ /       figure 4          │
│                   legend · caption                         │
│ Events             12 open   AGAINST [1982–2011][1991–2020]│
│ EVENT       PLACE        SINCE   SEVERITY   STATUS         │
│ …                                                          │
│ This month in the ocean                                    │
│ one line                                                   │
│ [card]        [card]        [card]        [card]           │
│ ▸ How this is made                                         │
└────────────────────────────────────────────────────────────┘

An event, 960px and up
┌───────────────────────────────────────────┬────────────────┐
│ Pulse / Events / name                     │                │
│ Name                                      │                │
│ Event · day · category   [status]         │                │
│ SINCE   PEAK (i)   AREA   STATUS          │                │
│ stamp                                     │                │
├───────────────────────────────────────────┤ Verification   │
│ Day by day ─ chart ─                      │ Corrections    │
│ AGAINST [1982–2011][1991–2020]            │ Related        │
│ ▾ How it was detected                     │                │
└───────────────────────────────────────────┴────────────────┘
```

| Region | Rule |
|---|---|
| Head | Title in the display family, `clamp(2.3rem, 5vw, 3.6rem)`; one line in `--muted` under it. |
| Section head | Heading `clamp(1.35rem, 2.6vw, 1.9rem)` at the left; a control or a stamp at the right on the same baseline. |
| Range control | Four pills, 36px high, 0.8rem, hairline border and `--muted` text. The last reaches back to 2020 (D93); "All" in the sketch is a placeholder, not a decision (O110). |
| Orbit | From 900px: three columns, the globe in the middle (320 to 420px), 32px apart, vertically centred. The left pair of figures is right-aligned. The upper figure of each side rises and the lower drops by 30% of its height, so the four sit around the disc. Below 900px: the globe first, then the four figures two to a row. |
| A figure with no cleared source | It is absent: no greyed box, no dash, no empty place held for it (D19). |
| Two figures | From 900px both stand in the left column, right-aligned, one raised and one dropped as before; the globe keeps the middle column and the right column is empty. Below 900px the globe comes first, then the two figures in one row. |
| Figure | Label; the value at `clamp(2rem, 4vw, 2.8rem)`, in the display family at weight 300 with tabular numerals; the change in mono 0.82rem `--muted`; the stamp in mono 13px `--muted`: the state mark of UXS-003 (D35), then "as of date · source", the source the short name of the dataset, which opens the evidence drawer (UXS-003, D206). A figure that depends on the baseline ends its stamp "against 1982–2011" or "against 1991–2020" (D37). |
| Baseline switch | A label in mono capitals 0.7rem `--muted` ("Heatwaves against" on Pulse, "Measured against" on an event), then two pills like the range control's: 1982–2011 and 1991–2020. 1982–2011 is pressed when a page opens (D59). It wraps as a whole where there is no room. |
| Anomaly globe | The render clipped to a circle, warm and cool washes over it at 75% opacity with soft edges, an amber halo around it. Under it the legend (title naming the baseline, 8px bar, three ticks) and a caption with product, day, grid and the render's credit, each at most 320px wide and centred. |
| Events head | "Events", the count of open events in the stamp style, and the baseline switch. The count is the count against the chosen baseline. |
| Events table | Columns Event, Place, Since, Severity, Status. Headings in capitals 0.7rem `--muted` over a stronger rule; rows 0.9rem over hairlines. The event is a link; the place is a linked name in italic with its kind dot; date and severity in mono; status a badge. A retracted row keeps its place, its badge in `--muted` with the word struck through. |
| Events, below 641px | No column headings. Each event is a two-line block over a hairline with the badge at the right across both lines, fully visible; date and severity in `--muted` 0.85rem. |
| Month strip | Heading "This month in the ocean" at 1.4rem, one line in `--muted` at most 60 characters wide, then a row of cards, at least 200px wide, filling the width and wrapping, 12px apart, with 16px above and 12px below. One card per source (D34). Under them a stamp line saying that the sixth source, bleaching alerts, is in the figures and events above. |
| Strip card | Padding 14px by 16px, radius 12px, a `--rule` border on the strip ground, 4px between parts: the label; a count in the display family at weight 500, 1.3rem; one line at 0.88rem in the strip line colour; the stamp with its state mark, date and source; a link into the Atlas at 0.85rem in `--accent`. |
| Cards drawn | Expeditions at sea (to Missions), New species (to Species), Red List changes (to Species), Protected areas (to Places). A source whose terms are not read has no card, and no greyed one (D19). |
| Strip on a phone | At 390px the cards stand one to a row. |
| Method block | A rule, then a summary row at least 44px with a chevron and, on Pulse, a teaser in `--muted`. Open: term in bold, text in `--muted`, and on Pulse a ruled table of robustness with STRONG in `--ok`, MODERATE in `--warn`, WEAK in `--muted`, each as a word. Closed on Pulse, open on an event. |
| Badge | A pill in mono capitals 12px with a glow dot, tinted by its own colour: detected `--warn`, confirmed `--ok`, retracted `--muted`. |
| Event breadcrumb | 0.85rem `--muted`: Pulse / Events / the event. |
| Event head | Name `clamp(2.2rem, 5vw, 3.6rem)`; kind, day and category in `--muted` beside the badge; four key figures (since, peak anomaly, area, status) in a wrapping row, label over value at 1.35rem in the event figure colour, with an evidence marker under a sourced one; then the stamp. |
| Event body | From 960px two columns, 1.7 to 1, 56px apart; one column below. |
| Day by day | Heading 1.4rem, the 120px chart with the threshold as a dashed line across it, dates under it, the baseline switch, and a stamp that says what the dashed line is and against which years. |
| Verification | A ruled list, date then text, date in mono `--muted` in a column 4.5rem wide; a step not yet reached has a dash for a date. |
| Corrections | A sentence in the stamp style; "None for this event" when there is nothing. |
| Related | Linked names with kind dots, one per line: the place, all open events, the event on the Globe. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout. "Today" is the chosen range and 1982–2011 the chosen baseline; Pulse's method block is closed. |
| Hover | A link turns `--accent`. An events row takes the row light. A linked name's underline takes its kind's colour. An evidence marker fills with `--accent`. |
| Active | The chosen range pill and the chosen baseline have `--ink` text and border. An open method block's chevron points up. |
| Focus | A 2px outline in `--accent`, offset 3px, on links, pills, summaries and evidence markers. |
| Disabled | No control is drawn disabled. |
| Loading | Not drawn. |
| Empty | Corrections reads "None for this event. Corrections stay visible on the record." A verification step not yet reached reads "Awaiting an authoritative source". A day with no open events is not drawn. |
| Error | Not drawn: a missing figure, a failed globe or chart, an address that names no event. |

## Accessibility

- `--ink`, `--muted` and the label text are above 6:1 on the page ground.
- Status is a word in every badge; the retracted word is struck through as well as greyed. The state of a value is a
  word too (UXS-003).
- Each baseline switch is a named group with a pressed state.
- The table is a table with column headings; on a phone, where the headings are not shown, each value still says what
  it is to a screen reader.
- The anomaly globe and each chart have a text alternative that states what they show and their direction.
- The range pills are a group with a pressed state. Pills, the baseline's included, strip links, links in the table and evidence markers are at least 44px
  to touch on a phone.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] A figure is on the page only when its source is real and its terms are read; otherwise it is absent, not greyed,
  and leaves no empty box (D19).
- [ ] Every figure on the page has a value, a change, an "as of" date and a source, at every width.
- [ ] The page is whole with two figures and with four.
- [ ] Every dated value on both pages carries its state mark (UXS-003, D35).
- [ ] Both pages offer the two baselines, open on 1982–2011, and every figure and sentence that depends on the
  baseline follows the choice and names it (D37, D59).
- [ ] The strip has one card per source whose terms are read, each with a label, a count, a line, its state, date and
  source, and a link (D19, D34).
- [ ] A kind of event whose source's terms are not read has no row in the table (D19).
- [ ] The legend and every anomaly or threshold states its baseline years.
- [ ] A retracted event stays in the table with its badge.
- [ ] At 390px every badge is fully visible and the figures sit two to a row under the globe.
- [ ] The dashed line on the event chart is the threshold its stamp describes.
- [ ] The evidence marker on a figure opens claim, observation and source.
- [ ] No "sample" mark and no "Spot an error?" link is on either page (D9).
- [ ] No strong turquoise is used; pale mint text and dark teal-leaning grounds stay (D46).
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each of the eight states above that is drawn matches the mock-up.

## As built

Marine heatwaves are shown in two sections under the figures and the chart (D175), in place of the events table. No
part of this has been verified against the mock-up, which draws neither.

- "Marine heatwaves": the share of the ocean a week back as one figure with its baseline and the link to the
  baselines article, beside the same chart as the temperature's, in per cent, over the range chosen above, with no
  switch of series. From 900px the figure stands left of the chart; below, the chart comes first.
- Above the share: the switch "Heatwaves against", two pills like the range control's, 1982–2011 pressed when a
  page opens without `baseline` in its address, and under the section head one sentence in the stamp style that says
  what a baseline is and why the share changes with it, with a link to the article on baselines where that article is
  written. The switch changes the share, its chart and the list of areas together.
- "Strong heatwave areas": a line saying that moderate heatwaves are not listed and why; a stamp with the state mark,
  the day, the baseline and the short name of the dataset, then the citation and licence in a disclosure (UXS-003);
  the count; then one row for each area, the largest first: the ocean region its centre lies in, and under it in the
  stamp style the centre in degrees, "Since date · days · peak area · category". A row is one link of at least 44px
  to the event's page. Ten rows show; the rest open from a summary.
- Its states: loading; none ("No strong heatwave area on" the day); late (the mark, and "Newer days are not in
  yet."); unavailable; failed, with "Try again". The room of ten rows is held while it is asked.
- An event's page names the area by the ocean region of its centre, then the place it was found at, then one ruled
  row each for status, since, last day or "Still going", days, peak area, category, peak warmth, peak day, centre,
  baseline and method.
- Under the rows, "Day by day": the size of the area as a line, in millions of km², and under it the strongest
  category of any sea square of the area as a bar for each day, taller for a stronger one, its height named on the
  axis; dates under both (the first and the last alone below 600px); a line saying what the two are; then the state
  mark, the last drawn day and the dataset's short name. An event still on is drawn to the day a week back, and says
  so. A day not held is a gap. Then the stamp and source of the page. No verification, corrections or related box.
- An event's page has the switch "Measured against" under "Day by day", or under the rows where no day is drawn,
  above the stamp: the same two pills as Pulse's, the chosen one pressed, 36px high and 44px on a phone, with no
  sentence under it. The chosen baseline is the one `baseline` names in the address, else the event's own. Every row,
  sentence, chart and the area's name are those of one event: the other pill leads to the counterpart under that
  baseline, a page of its own, and an address that names the other baseline goes there.
- With no counterpart, the other baseline's page is the breadcrumb, "Ocean event", one sentence ("No strong heatwave
  area in the" ocean region "matches this one against the" years "average.") and the switch: no figure, chart or
  stamp.
- A strong area's link on Pulse and the breadcrumb back keep the chosen baseline in the address; the default adds
  nothing to it.

## Changelog

- v0.8 · 2026-12-27 · "As built": the baseline switch on an event's page, the sentence where the other baseline has no
  counterpart, and the baseline kept in the links to and from it (D37, D59).
- v0.7 · 2026-12-27 · "As built": Pulse's baseline switch and its sentence, strong areas named by ocean region, and
  the day chart of an event.
- v0.6 · 2026-12-26 · A figure, a chart and the list of strong areas name the dataset by its short name; the citation and
  licence are one press away (D206).
- v0.5 · 2026-12-26 · "As built": the share, the list of strong heatwave areas and the event page (D175).
- v0.4 · 2026-12-25 · The title line and the range reach back to 2020, not 1981 (D93). Open: O110. An event already
  running when the days held begin is not drawn (D94).
- v0.3 · 2026-12-25 · The state mark on dated values (D35); the baseline switch on both pages, 1982–2011 by default
  (D37, D59); the strip in place of the month's chart (D34, D19); pale mint stays (D46). O25 and O30 to O34 are closed
  (D31, D33 to D37). The pages, scripts and stylesheets were read as code and not opened in a browser.
- v0.2 · 2026-12-25 · A figure without a cleared source is absent, with the layout for two and four figures as the
  mock-up draws them (D19); event kinds likewise; no report link on an event's page (D9); open points named (O25, O30
  to O34). The pages, scripts and stylesheets were read as code and not opened in a browser.
- v0.1 · 2026-12-24 · Written from the mock-up. The pages, scripts and stylesheets were read as code and not opened
  in a browser. Loading and error states are not drawn.
