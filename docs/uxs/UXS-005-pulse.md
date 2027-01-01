# UXS-005 — Pulse and an event's page

> **Status** · Draft v0.11 · 2026-12-30  
> **Visual fidelity** · Verified against prototype (Pulse: the owner's drawings of the whole page, compared with the
> built page at 1440 and 390 px; an event's page: the mock-up's `event.html`, `mockup.js`, `base.css`, `flavors.css`,
> read as code)  
> **IA anchor** · IA §surfaces/pulse · IA §url-structure · IA §shell-regions · IA §state-persistence ·
> IA §shared-tokens  
> **Related PRD** · PRD-002  
> **Related ADRs** · ADR-002, ADR-011  
> **Related RFC** · RFC-001 (daily jobs and their run record), RFC-014 (sources and their freshness), RFC-015 (the web
> application), RFC-022 (the bundle the page reads)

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

In scope · the Pulse page, from its map to its closing columns, and one event's page (head, day-by-day chart with its
baseline switch, method, verification, corrections, related), on desktop and phone.  
Non-goals · the top bar, phone bar and footer (UXS-003); the evidence drawer (the shell's, IA §shell-regions); the
Atlas entry panel (UXS-002); Home's "ocean today" (UXS-010); how anything is computed or detected (RFC-022).  
Boundary note · Behaviour rules belong in an RFC, not here. When figures refresh, how an event is detected, confirmed
and retracted, and what a range shows belong to RFC-001 and RFC-014.

Not drawn, so not specified: an event page for a confirmed or a retracted event, or for a bleaching alert or a
cyclone; a filled corrections box; a list of past or all events. The provider's error estimate is in the evidence panel
only (D36, UXS-003).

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
Pulse, 900px and up
┌────────────────────────────────────────────────────────────┐
│ map of the day's heatwaves, full width, headline  [display]│
│ three figures                                              │
│ every year since 1982                                      │
│ one stripe a year                                          │
│ El Niño's year          Sea by sea | Across the Pacific    │
│ Today's strong heatwaves   As they grew | All of them      │
│ Where they are          two columns, down the first first  │
│ Look closer             one chart, its pickers             │
│ The data          The method          To take along        │
│ ▸ Every figure as a table, with its source and citation    │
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
| Edge | The maps and bands run the full width; every word stands on the site's one content edge, up to 1240px. |
| Map | Sea-floor relief round the globe from 75° E; the day's heatwaves from 60° N to 60° S in four strengths (tan, orange, red, crimson), edges interpolated and cut at a half, a fine light line round strong and above; degrees in the frame; a key of the strengths at the lower left; the largest two named where they are. From 900px to 1,439px the map keeps its shape and is cut at the sides, mostly at the west; the names stand in the part that is seen, clear of the display. |
| Headline | The share in words, computed: "Nearly half the ocean is in a marine heatwave." |
| Display | A plate on the map with the picker Strength, Seasons, Latitude, Oceans, El Niño, over "Each year's average share". It opens on El Niño while one is under way, else on Strength. Below 900px it stands under the map. |
| Three figures | The share in a heatwave with its day; degrees above the 1971 to 2000 average; degrees off Peru. Under them one line: to which days temperatures and heatwaves run, that the newest weeks are preliminary, and that the data is late where it is. |
| Years | A line a year, older darker, the newest amber, with a key of the shade and two degree marks; a panel with today's temperature to two decimals and the four warmest years on this day. While the newest year holds fewer than 30 days, the year before stays amber and named beside it, and the newest is marked by its dot and number. |
| Stripes | One thin stripe a year, its colour the year's average to today's day of the year. While the newest year holds fewer than 30 days it has no stripe, each colour is the whole year's average, and the line under the band says so. |
| El Niño's year | Five seas on one scale with month names under the last; or the Equator across the Pacific, the twelve months from top to bottom, a fine line at each degree. Both run through the twelve months to the newest day; the year stands under the first month named and under January. |
| Under the surface | A third view of El Niño's year, there only while the section has that title and the cut's data is served. The Pacific cut open along the Equator from Indonesia and New Guinea to Ecuador, 131° E to 80° W, 0 to 400 m, one month large: degrees from the same month of the baseline in colour, the 20 °C depth as a solid line and its usual as a dashed one, the warmest point named with value and depth (under the picture below 600px), the month's name and the word surface at the top. Fine contours at −4, 4 and 7 °C and a bold one at 10 °C, so that the core reads without colour vision. Under it a key with those values and both lines, a text button that plays the months, absent with reduced motion, one small picture for each of the last twelve months (four to a row below 600px; the first and January with their year), the source and the citation the provider asks for, linked to its DOI. The three views stay on one row; below 600px, where the screen is 600px high or more, the large picture stays in view while the small ones are used. The last twelve months, not the calendar year, so that January shows a year. |
| Today's strong heatwaves | A river of the fourteen largest over the same twelve months, each from its "since" day or from their start, names only where they fit whole (the three largest as a key on a phone); or every area as a circle on a straight scale of days, with a reference circle of 1 million km². The day stands beside the picker. |
| Where they are | Rows of a circle to scale, name, strength and start, days, and sea covered at its peak; twelve, then the rest from a summary. |
| Look closer | One chart: Warmer than average, Temperature or Share in a heatwave; 30 days, 1 year, Since 2020; for the share the two baselines as a picker of the same kind. Its values' names stand left of the plot; the day read, the highest day and the preliminary end are marked. The line at the day read breaks off above that word. Under the share the note speaks of 1991 to 2020, and says so while 1982 to 2011 is chosen. |
| Closing columns | The data, the method (and that ours is a draft), citation and licence; then a disclosure with every figure as a table, its source, its evidence and its citation. |
| Type | No text under 12px. A picker is words with an amber rule under the chosen one, 44px high. Amber is for the current year and for what can be pressed. |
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
| Default | As in Layout; 1 year and Warmer than average chosen in Look closer; the tables closed. |
| Hover | A link turns `--accent`; a row of an event is underlined; a stream or circle gives its name under the drawing. |
| Active | The chosen picker word is light with an amber rule under it. |
| Focus | A 2px outline in `--accent` on links, pickers, summaries, the chart and each stream and circle. |
| Disabled | No control is drawn disabled. |
| Loading | The stored still of the map with its sentence until the day is known, then the sea floor alone until that day's map is there; the room of the day is held, so that nothing below jumps. |
| Empty | "No strong heatwave area on" the day. Corrections reads "None for this event. Corrections stay visible on the record." |
| Error | "The day's data could not be loaded." under the still, or under the sea floor alone where the day is known and its map is not; each block below says so for itself, with "Try again". |

## Reading the drawings

A finger, the pointer or the arrow keys set one upright line on a drawing and say what stands there, aloud too; at
rest nothing is added. A finger moving up or down scrolls the page, and lifting it puts the reading away. Escape does
the same. Read so: off Peru, the ring of the seasons (by the angle, with a dot), each year's share, the lines of
every year (with a year of the reader's choosing set against them), the five seas at one day, and Look closer.

Under the figures one line says how far the data reaches, that the newest values are preliminary, what usual means and
whether the data is late. Above the last row one quiet line leads to the pages of these numbers under What we watch (UXS-022): ocean
temperature, marine heatwaves, El Niño watch and the seas. The last row leads to a science article and a story.

What is read never covers words. A small drawing keeps a line of its own above it; on a large one the box stands
beside the upright line where there are no words. The upright line breaks off where it would cross one. On
the five seas each sea's own figure shows the day that is read.

## Accessibility

- `--ink`, `--muted` and the label text are above 6:1 on the page ground.
- Status is a word; the state of a value is a word too (UXS-003).
- Every drawing has a text alternative; the stripes, the five seas and the chart have tables for a screen reader.
- The pickers of views are tab lists moved by the arrows; the chart is one slider moved by the arrows, page up and
  down, home and end.
- Targets of pickers and rows are at least 44px.
- No horizontal page scroll at 390px. Without scripts the page shows the still, its sentence and the closing columns.

## Acceptance criteria

- [ ] Every number on the page comes from the day's bundle or the pages' routes; none is typed.
- [ ] Today's share, this year's average so far and the highest day are each named as what they are.
- [ ] Every "warmer than usual" names the years it is measured against.
- [ ] With no El Niño under way the page says nothing of one, and the display opens on Strength.
- [ ] No console errors, no horizontal scroll at 390px, and a first load on a phone within 700 KB.
- [ ] Both pages offer the two baselines and open on 1982–2011 (D37, D59).
- [ ] No strong turquoise is used (D46).

## As built

Pulse reads one bundle a day (RFC-022) for everything down to the river and circles, and the pages' routes for
"Where they are", "Look closer" and the tables. Rules that write its words:

- An El Niño keeps the year in which it began until it ends: the year of the first day of the unbroken run, taken
  week by week back from the newest day, on which the mean of the last thirteen weeks in its box is 0.5 °C or more.
  Off Peru, the two years from that year stand beside 1997 and 1998; with none under way, last year and this one do.
- The amber ring of the seasons is the year before while the newest holds fewer than 30 shown days. A year has its
  share in "Each year's average share" from 30 shown days, and "so far" only while it is the shown day's year.
- A date that stands beside one of another year is written with its year.
- The share in words: within 1.5 points of a named fraction "About", up to 5 short "Nearly", else "More than" the
  fraction below.
- An El Niño is under way where the mean of its box over the last thirteen weeks is 0.5 °C or more above the 1971 to
  2000 average. The sentence that it showed off Peru first is said only of a year in which one is under way and the sea
  off Peru passed +2 °C before the Equator did.

- Under the surface asks for its months only when the view is first opened, and nothing moves until the reader presses
  to play. It reads the bundle `sea-under` (RFC-023), served only once its dataset
  is cleared; until then there is no tab. The server says in the day's Pulse bundle whether it is, so no request is
  added. A line under the lead says the data is late from the nineteenth day after the end of the month that should
  follow. Its words are worked out from the newest month. The slope of the 20 °C line is its mean
  depth from 140° E to 180° less that from 130° W to 90° W, taken as a share of the usual slope: within a quarter of
  level it has "nearly gone" where an earlier month held three quarters, and else lies "nearly level"; further the
  other way it "slopes the other way"; under three quarters "less than usual", up to five quarters "much as usual",
  above that "more steeply". Warmth is said to have built up from west to east only
  where the newest warmest point is 6 °C or more above usual, 50 m or deeper, and at least 40° east of an earlier one of
  4 °C or more; after it, that it has eased in the middle of the ocean since the month before, where the mean of 0 to
  300 m from 180° to 100° W, above usual then, has fallen by 0.3 °C or more. A month names its coolest water in place
  of its warmest where that lies further from usual. The source line says that the pictures are smooth monthly maps of
  scattered floats and that depth is exaggerated against distance. What an El Niño does there is
  [NOAA's account](https://www.pmel.noaa.gov/elnino/what-is-el-nino).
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

- v0.11 · 2026-12-30 · One quiet line to the pages of What we watch.
- v0.10 · 2026-12-30 · Across a new year: twelve months to the newest day in El Niño's year and the river, the El Niño's
  year of beginning, the year before beside a new one with few days, stripes and shares from 30 days. From 900px to
  1,439px the map is cut at the sides and no longer widens the page. The still never stands under the words of
  another day. A third view of El Niño's year, Under the surface, with the numbers of Slow changes. Look closer's note names the baseline it speaks of.
- v0.9 · 2026-12-30 · Pulse drawn anew: the map and its display, the years, El Niño's year, the heatwaves as a river
  and circles, the list, one chart to look closer and three closing columns. The anomaly globe, the month's strip and
  the method block of the mock-up are gone from it.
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
