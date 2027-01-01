# UXS-022 — The page of one question we watch

> **Status** · Draft v0.3 · 2027-01-01  
> **Visual fidelity** · Verified against prototype  
> **IA anchor** · IA §surfaces/data · IA §url-structure · IA §shared-tokens  
> **Related PRD** · PRD-009  
> **Related ADRs** · ADR-016  
> **Related RFC** · RFC-023 (the seven products and what a page reads)

## Why this UXS exists

A number that is quoted travels without its page. This contract fixes, in one order for all seven, where the
number, its day, its chart, its way onward, its making and its limits stand.

## Principles

- A page of a data catalogue: calm and exact. It leads into the surfaces and does not compete with them.
- One form for every question; only the chart, the small map and the words differ.
- The answer comes first, in a number and a sentence.
- What a number cannot say is written as plainly as what it says.
- No file of numbers is offered: the way to the numbers is the provider.

## Scope

In scope · `/data/watch/{id}` on desktop and phone. Built for ocean temperature, marine heatwaves, El Niño watch, the seas, our places today, reef heat and ocean floats.  
Non-goals · the list (UXS-021); the large maps (UXS-004, UXS-005); the bars and footer (UXS-003); the other
questions, which take this form when their product answers.  
Boundary note · Behaviour rules belong in an RFC, not here. Freshness, lateness and how values are made belong to
RFC-023 and RFC-001.

## Theme

Dark only, on the ground of the Data surface, register 3 (`#030913`).

## Tokens

### Inherited from IA

`--ink`, `--muted`, `--rule`, `--link`, `--accent`, the text, display and mono families. One accent: the line of
today, the chosen tab, the dots of the path, focus.

### Defined here

The map and class colours of UXS-021, and the error band `rgba(230, 244, 247, 0.12)`.

## Layout

The order, the same on every page:

| # | Part | Rule |
|---|---|---|
| 1 | Way back, name, question | "What we watch" as a link; the name at up to 2.4rem; the question in `--muted`. |
| 2 | Value, sentence, state | Value at up to 3.4rem with its unit; one to three sentences at 1.08rem, at most 36em; the state in `--muted`: the newest day, and preliminary where it is. |
| 3 | Small map | Only where a map is the product (heatwaves, reef heat, floats, places): 380px beside part 2, its key, and "See it large in Pulse" (or "Globe"). Below 900px it stands under the state at full width. Temperature, El Niño and the seas have none. |
| 4 | Through time | Underlined tabs for ranges at the left, a second set (measure or baseline) at the right; the day read, large, above the chart; the chart 340px high (270px on a phone) with room over its highest step, so that no number of the scale meets the words above; its key; four key figures in a row (two by two on a phone), each with its day. |
| 5 | What it cannot tell you | A ruled list: a short head and one or two sentences, with the source where a sentence rests on one. It stands right after the chart. |
| 6 | Where it appears on Bathys | A ruled list: a link and one line each; the line says where on the target the thing is. A link to a figure or an article stands only where the build has it. |
| 7 | How it is made | A drawn path of four steps on one line with a dot at each; upright on a phone. No pictures. |
| 8 | Quote it, keep it | The citation in mono behind a 1px accent rule, "Copy the citation", "Save as picture", the address, and the provider's own download. |
| 9 | Method and history | The method in words, the day the history starts, each change with its date, sources with links and licence, and the version small at the foot. |

One content edge, up to 1160px. From part 5 on, the heading stands in a column of 320px and the text beside it.
Sections are parted by a hairline.

Histories start at 1 January 2020. An earlier year is drawn or named only as a comparison, in those words. Reef
heat alone offers "Since 1986", the provider's own record.

The numbers of the chart's scale stand in their own margin, 40px wide, and never on the line. The saved picture
holds the chart as drawn with its time labels, its title, range and unit above, and below them the note on dotted
days, the page's address and the credit line.

What differs by question:

| Question | Second set of tabs | Ranges beyond the three | Said on the page |
|---|---|---|---|
| Ocean temperature | Temperature, above usual | Year over year | |
| Marine heatwaves | the two baselines | | |
| El Niño watch | off Peru, along the Equator | Beside 1997, off Peru, where the line of 1997 is held | "Off Peru" is a box; the strip along the coast in a science article is another measure |
| The seas | the five waters | Year over year | |
| Our places in heatwaves | | | A small map of the places; the large way is the Globe |
| Reef heat | the reefs, in a selector | Since 2020 and since 1986 only; a point a year | A small map with a dot a reef; "heat, not observed bleaching" with the state |
| Ocean floats | | | A small map of the floats; "counts can still rise" where others say preliminary |

A sentence with a number is said only where the product gives its fact.

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | The longest range from 2020 and the first of the second set chosen; the newest day read. |
| Hover | A link turns `--accent`. Over the chart, an upright line and a dot mark the day under the pointer and the reading above follows. |
| Active | The chosen tab is `--ink` with a 2px `--accent` rule under it. |
| Focus | A 2px outline in `--accent`, 3px off, on tabs, links, the chart and the selector. |
| Disabled | With no chart drawn, "Copy the citation" and "Save as picture" are `--muted` and not underlined. |
| Loading | Name and question stand. The answer reads "Loading the newest day."; the map and chart are a faint ground of their height with the same words. No number, key or range. The fixed words below stand. |
| Empty | "No day is held yet." in the same places. |
| Error | "The day's data could not be loaded." with "Try again", in the same places. |

## Accessibility

- `--ink` and `--muted` are above 7:1 on the ground.
- The chart is one slider moved by the arrows, Home and End; its reading is its value text.
- A drawing has a name that says what it shows, with its numbers in words beside it.
- Lines that differ also differ by dash or weight, and each is named in the key.
- Tabs, links and buttons are 44px high. No horizontal scroll at 390px.

## Acceptance criteria

- [ ] The nine parts stand in this order; a part with nothing to say is left out, never filled.
- [ ] No map spans the page; a small map has its key and its way to the large one.
- [ ] Every value and key figure has its day and comes from the product.
- [ ] No words in a chart are struck through by a line.
- [ ] A value that is late stands under its day, with no word about lateness.
- [ ] Nothing offers a file of numbers.
- [ ] Loading, empty and error hold the room and show no number.

## As verified

The prototype and then the built page are compared at 1440 and 390px: all seven with the products' answers. Loading,
empty and error are held by tests of the markup. The chart is the one of Pulse's Slow changes, moved by the arrows,
Home and End; its page keys step ten years and do not serve a daily series. Not tried: a finger on a real phone, a
saved picture on the built page, other widths, text at 200 per cent, a screen reader.

## Changelog

- v0.3 · 2027-01-01 · Headings over live data no longer say "today": the data is asked for once a week. The state
  line names the newest day and says nothing of lateness.
- v0.2 · 2026-12-30 · The limits stand after the chart; the scale has its own margin; the saved picture carries
  time labels and the address; the version stands at the foot.
- v0.1 · 2026-12-30 · Written from the prototype.
