# UXS-010 — Home and the Atlas index

> **Status** · Draft v0.19 · 2027-01-01  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/index.html`, `atlas.html`, `mockup.js`,
> `base.css`, `flavors.css`; `/atlas/articles` is not in it and is drafted from textual descriptions)  
> **IA anchor** · IA §surfaces/home · IA §surfaces/atlas · IA §url-structure · IA §shared-tokens  
> **Related PRD** · PRD-001, PRD-004  
> **Related ADRs** · ADR-011  
> **Related RFC** · RFC-012 (search), RFC-015 (the web application), RFC-001 (daily jobs and their run record)

## Why this UXS exists

Two pages exist to send a reader somewhere else: Home, at `/`, into the whole of Bathys, and the Atlas index, at
`/atlas`, into its entries. This contract fixes what each shows first and how each way onward looks.

## Principles

- One invitation per screen: the planet on Home, the kinds in the Atlas.
- Depth is drawn as depth: zones and places go down the page.
- A figure about today carries its state, its date and its source.
- A photograph or a globe does the inviting; text only names it.

## Scope

In scope · Home (globe with three pins, headline, search field, the ocean lately, the four zones, what changed in the
data, entries to continue with) and the Atlas index (head, kind row, journeys, filters, the view by depth and the
table, expeditions over time), on desktop and phone.  
Non-goals · the top bar, bottom bar, footer, search dialog, evidence drawer and Science Lens (UXS-003); the Globe at
`/globe` (UXS-004); the five catalogues and the entry panel (UXS-002).  
Boundary note · Behaviour rules belong in an RFC, not here. What the Home field does with its words belongs to
RFC-012; when figures refresh, to RFC-001; how the filters and views work and how sections appear on scrolling, to
RFC-015.

Not drawn, so not specified: the Atlas index filtered to an ocean or a depth, or with no place matching; a late or
missing figure on Home; a state or date on the chart under the figures; a catalogue of people or of events, which V1
does not have (D6).

A figure, pin, chart or column with no real source yet is absent until it has one (D19). The mock-up's "sample" marks
are not part of the product.

## Theme

Dark only. Only strong turquoise is ruled out; pale mint text and dark teal-leaning grounds stay (D46). Home's ground
is `--bg`, with a ground of its own behind each block. The Atlas index uses the fixed ground
of the Atlas: `#061626` through `#050b14` to `#030913`, with a faint amber glow at the upper right and a faint green
one at the lower left.

## Tokens

### Inherited from IA

`--bg`, `--accent`, `--ink`, `--muted`, `--rule`, `--link`, `--field`, `--btn-bg`, `--btn-ink`, `--gutter`,
`--radius-ctl`, `--ok`, `--warn`, `--chart`, `--chart-fill`, `--c-place`, `--c-species`, `--c-vessel`, `--c-exp`,
`--iucn-cr`, the register grounds, and the display, text, name, label and mono families of IA §shared-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| hero ground | `radial-gradient(70% 80% at 72% 50%, #0d3248, #061626 55%, #050b14)` | Behind Home's first block |
| globe halo | amber radial glow, 22% fading to none | Around Home's globe |
| label text | `#7fa2b2` | Upper-case labels over figures |
| zone washes | amber 16%, blue 12%, green 7%, violet 7%, each fading to the right | Over the four Home zones |
| depth bands | `#0d4a66` through `#0b3550`, `#08213a`, `#040f1f`, `#020812` to `#000` | The five bands of the view by depth |
| depth line | amber, 45%, 1px | The line beside the places of a band |
| plate ground | `rgba(230, 244, 247, 0.04)` | A kind that is not current |
| plate current | amber radial wash, 28% to 8% | The current kind |

## Layout

```text
Home, 960px and up
┌──────────────────────────────┬─────────────────────────────┐
│ headline                     │        (globe, 3 pins)      │
│ one or two lines             │                             │
│ [⌕ a place, a species … (Open the globe)]                  │
│ Try  · · ·                   │        render credit        │
├──────────────────────────────┴─────────────────────────────┤
│ The ocean lately                                 Open Pulse │
│ figure        figure        figure                         │
│ ───── daily anomaly since 2020 ─────                       │
│ Go down       Sunlit / Twilight / Midnight / Abyss         │
│ Changed in the data     time · what · status               │
│ Continue                kind · title · meta                │
└────────────────────────────────────────────────────────────┘

Home, 640px and below          Atlas index
┌──────────────────────┐       ┌──────────────────────────────┐
│ one line on Bathys   │       │ Atlas + one line             │
│ The ocean lately      │       │ one long read, large         │
│ fig   fig   fig      │       │ index of six                 │
│ chart                │       │ Follow an animal  [▣][▣]     │
│ headline, search     │       │ Dives and wrecks  [▣][▣]     │
│ (globe, 260px)       │       │ (All oceans …) (Any depth …) │
│ Go down …            │       │ (By depth)(Table)            │
└──────────────────────┘       │ ┌ bands with places ───────┐ │
                               │ └──────────────────────────┘ │
                               │ Expeditions over time ─chart─│
```

### Home

| Region | Rule |
|---|---|
| Blocks | Each the full width, padding `clamp(44px, 7vw, 88px)` by `--gutter`, content centred up to 1240px. |
| First block | At least `min(86vh, 860px)` high on the hero ground. From 960px two columns, text left and globe right (1 to 1.05); below, one column with the text first and the globe under it, so that the reading order is the order on screen. At 640px and below the block is as high as its content. Where no picture of the globe is held, the text stands alone across the block. |
| Globe | A still picture of our own Globe (D207): the engine's render of the Atlantic side with the sea surface temperature of one stated day, clipped to a circle, square, inside the halo, and the whole of it a link to the Globe. Up to 620px beside the text, 420px under it, 260px wide at 640px and below. Its place is held before it arrives. Under it, centred, 0.75rem: that it is our render, the day it shows, and the names the Globe credits: GEBCO, NASA Earth Observatory, EOX's credit, EMODnet and © OpenStreetMap contributors, each leading to its wording, then the day's dataset, leading to its citation on Sources and credits, or to that page where a build has no citations (UXS-009), and CesiumJS. EOX's credit is its full wording at every width, “EOxCloudless <https://cloudless.eox.at> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)”, and wraps inside the picture's column; the other names do not break (D234). |
| Pins | Up to three: a place, a vessel, an event; the vessel pin is absent until vessel positions have a source (D19). A glowing dot of 26px, white at the heart and the kind's colour around it, swelling slowly, with its name always shown beside it in the name family, 0.95rem; a pin near the left of the disc carries its name to its left. |
| Headline | Display family, weight 300, `clamp(2.6rem, 6.4vw, 5rem)`, at most 14 characters wide. |
| Line | `--muted`, `clamp(1.05rem, 1.6vw, 1.25rem)`, at most 46 characters wide. |
| Search field | A plate up to 560px on `--field` with a hairline border: a magnifier, a borderless field at least 44px high with a placeholder, and the primary button "Open the globe". At 520px and below it wraps, radius 18px, the button full width. |
| "Try" row | "Try" in `--muted` 0.9rem, then three linked names with kind dots, wrapping. |
| Ocean today | On register 1, less tall than the other blocks: padding `clamp(22px, 3.5vw, 40px)`. Heading `clamp(1.15rem, 2vw, 1.4rem)` with "Open Pulse" at the right. Up to three figures in columns at least 220px wide: label, value in the mono family at weight 200, `clamp(1.5rem, 2.6vw, 2rem)`, an evidence marker where there is a claim, and the stamp: "as of date · source", the source the short name of the dataset, which opens the evidence drawer (UXS-003, D206). The heatwave figure's stamp ends "against 1982–2011", the default baseline (D37, D59). Under them a chart 56px high (line in `--chart`, fill, dashed zero line, a dot today) with years in mono 12px. |
| Ocean today, 640px and below | The first block of the page. One line in `--ink` 1.05rem above the heading; the figures three to a row, labels 11px, values 1.25rem, each still with its state, date and source in 0.68rem. |
| Go down | Heading `clamp(1.35rem, 2.6vw, 1.9rem)`. Four rows with 16px corners, 6px apart, padding 18px, each on its register ground under its wash: zone name in the display family at 1.35rem, depth, one line. From 760px columns of 13rem, 11rem and the rest; below, the line under the other two. |
| Changed in the data | Rows over hairlines: time in `--muted` mono 0.85rem (7rem column), what happened with its links, a status badge. Below 760px the badge sits under the text. |
| Continue | Rows over hairlines: the kind as a label (8rem), the title in the display family at 1.2rem, a `--muted` 0.9rem note. Below 760px the three stack. |

### Atlas index

| Region | Rule |
|---|---|
| Page | Up to 1240px, padding by `--gutter`, 72px below. |
| Head | "Atlas" in the display family, `clamp(2.3rem, 5vw, 3.6rem)`; one line in `--muted`, at most 60 characters wide, naming what the Atlas holds; 16px under it the opening. |
| Opening | From 701px two columns, 1.35 to 1, 14px apart: one long read large (at least 470px high, radius 16px, the article's opening picture under a dark foot; over it "Long read · animal · where" 0.86rem, the title in the display family 2.3rem at weight 300, one line), and beside it the index of six; one column below. |
| Index of six | Places, Species, Ships and machines, Expeditions, Organizations, Long reads: rows of equal height over hairlines, each a link with a picture 92 by 58px (radius 8px), the plain name 1.2rem, one line 0.86rem and the count in tabular figures at the right. No pills. |
| Rows of long reads | "Follow an animal": heading 1.9rem at weight 300 with a line under it and "All ten" at the right in `--accent`, with no line under it until pointed at or focused; four cards, each the article's opening picture at 3:2 with radius 12px, "animal · where" 0.86rem and the title 1.14rem; a drawing of ours says so under it. "Dives and wrecks": the same with three cards, the article's kicker above each title, and "All long reads". 52px above each row and above the view switch. Two cards to a row at 700px and below, the links under their headings. |
| Filters | Two groups of small plates, 36px high, 0.8rem, hairline border, `--muted`: All oceans, Atlantic, Pacific, Indian, Southern, Arctic; and Any depth, Sunlit, Twilight, Midnight, Abyss. |
| View switch | "By depth" and "Table", the same plates, 44px high below 960px. |
| By depth | A block with 18px corners holding the places in order of depth, not to scale. Each of the bands Sunlit, Twilight, Midnight, Abyss and Trenches is a section on its own ground, its name and range in mono 12px at the left (200px; 84px at 640px and below) and a 1px amber line beside its places. A place stands in the band of the first depth its entry gives: a chip with its one dot, the linked name, the depth in `--muted` mono. Within a section the places run down columns of at least 380px, two where the width holds them. One stamp says that the spacing is not to scale. |
| Table | Columns Place, Kind, Ocean, Depth, Records: capital headings over a stronger rule, rows 0.9rem over hairlines, figures in mono. A table wider than a phone scrolls inside itself and fades at its right edge. |
| Under both views | A stamp saying what "Records" counts. |
| Expeditions over time | Heading 1.4rem, a chart 120px high across the page, years in mono 12px. Absent until it has a source (D19). |

### Every feature article

One further page that sends a reader somewhere else. It is not in the mock-up; it uses the head, headings
and links of the pages around it and adds no token.

| Page | Rule |
|---|---|
| `/atlas/articles` | Under the Atlas index's ground: a breadcrumb to the Atlas, the head with one line, a row of jump links to the parts, then one part per kind of place, in the order of the kind tiles. Each part is a grid of the feature tiles of UXS-006: picture and credit, kicker, title as a link, one line, reading time and, after "About", the subject as a link to the place's entry. One column below 640px, two from 640px, three from 960px. |
| The link to it | On the Atlas index "All long reads" and the index row "Long reads"; "All ten" leads to its first part, "Follow an animal", which holds the articles about one animal; at the foot of every feature article, under "Cite this page". |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout. "All oceans", "Any depth" and "By depth" are chosen. |
| Hover | A link turns `--accent`. A Home zone takes a faint green ground. A table row takes an amber light from the left. A linked name's underline takes its kind's colour. The main action's amber fill deepens. |
| Active | A chosen plate has `--ink` text and border. The current kind has the plate current wash. |
| Focus | A 2px `--accent` outline, offset 3px, on pins, links, plates and cards. The Home field shows focus by an `--accent` border on its plate. |
| Disabled | No control is drawn disabled. |
| Loading | A card's picture holds its 3:2 place in the row until it arrives. Nothing else is drawn. |
| Empty | Not drawn. |
| Error | Not drawn. |

## Accessibility

- `--ink`, `--muted` and the label text are above 5:1 on every ground of both pages, except `--muted` on the top of the
  first depth band, which is 4.4:1; text there takes `#d3e7ee`.
- Home has one first-level heading, and at every width the reading order is the order on screen.
- Each pin is a link whose name says what it is; the globe and the chart have a text alternative. The globe's
  says what is seen and that it opens the Globe.
- The pictures of the opening and the rows are decoration beside their titles.
- The filters and the view switch are groups with a pressed state.
- Pins, plates, the evidence marker and every row are at least 44px to touch on a phone, though the mock-up draws the
  filter plates at 36px and the marker at 24px.
- The view by depth is a list of places with their depths to a screen reader, and the table holds the same places.
- Under reduced motion the pins do not swell and every block is shown from the start.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] Home answers `/` and every figure on it has an "as of" date and a source, at every width (D35).
- [ ] The heatwave figure names its baseline, 1982–2011 (D59).
- [ ] At 390px the three figures and their stamps are read without crowding.
- [ ] On a phone the ocean lately is the first block.
- [ ] No "sample" mark is on either page, and no figure or chart without a source.
- [ ] The picture of the Globe leads to the Globe and stands over its credits, at every width.
- [ ] The Atlas index offers no catalogue of people or of events.
- [ ] Every feature article is on `/atlas/articles`, one click from the Atlas index.
- [ ] Every piece with a page is on the list of its section.
- [ ] Every row of the index leads to its kind, and its count is the number of entries behind it.
- [ ] The stamp under the view by depth is visible.
- [ ] Each place in the view by depth has one dot.
- [ ] The zones on Home and on Science carry the same names and depths.
- [ ] No strong turquoise is used; pale mint text and dark teal-leaning grounds stay (D46).
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each drawn state above matches the mock-up.

## As built

The pages Part 1 builds differ from this contract as listed. The list is what the builders reported (commit messages
of 2026-12-25) and the code shows; the document has not been verified against the built pages.

- Home has the picture of the globe where its record and file are held, with no pins on it; the sample holds none,
  and its Home has the text alone. The record is `globe-still` of `pictures.json`, made by
  `web/scripts/globe-still.mjs`; `/credits` lists it apart from our drawings, under its providers' terms, and the
  Colophon lists it as a render.
- Home has no sample figure: "The ocean lately" reads the
  temperature, its anomaly and the share of the ocean in a marine heatwave from route 1 in the browser. The share's
  row is last: its label, the share with one decimal and a per cent sign, the change on a week earlier in points, the
  stamp ending "against 1982–2011", the band "Ocean area, 60°S to 60°N" and the link "How it is counted: Baselines".
  Its evidence panel names the definition and baseline and says that the figure can change once (D163).
- Home features a piece of each kind by a stated rule, the most linked entry, and shows real counts.
- The Atlas index has no ocean or depth filter; "The sea here", record counts, the full-screen gallery and videos are
  not built on the entry pages.

## Changelog

- v0.19 · 2027-01-01 · Headings over live data no longer say "today": the data is asked for once a week. A figure's
  stamp carries no mark of being current or late.
  Filters, switches, the search field and the ways in are plates (IA §shared-tokens/the-control).
- v0.18 · 2026-12-30 · The Atlas index opens with one long read beside an index of six, then two rows of long reads
  (owner), where v0.17 had a row of pills and a row of journeys.
- v0.17 · 2026-12-29 · The view by depth is one section for each band at every width, where v0.16 kept a scale on a
  wide screen on which crowded places stood in the wrong band.
- v0.16 · 2026-12-29 · On a phone the view by depth is a column in order of depth, not a scale, where v0.15 had a
  taller scale on which long names and their depths covered each other.
- v0.15 · 2026-12-28 · On a phone the view by depth is taller and its line further right, so that names, depths and
  band names no longer cover each other; the view switch is 44px high below 960px.
- v0.14 · 2026-12-27 · The contents page is removed.
- v0.13 · 2026-12-27 · `/atlas/articles` is a grid of picture tiles with jump links, where v0.12 had rows of text.
- v0.12 · 2026-12-27 · The list of every feature article (`/atlas/articles`) with its links, and the contents page
  (`/contents`).
- v0.11 · 2026-12-27 · The picture's credit holds EOX's full wording, wrapping inside the picture's column, where v0.10
  held the short name (D234). The dataset's name leads to its citation where the Sources page has one (D236).
- v0.10 · 2026-12-27 · The opening holds a still picture of our Globe that leads to it, with the day it shows and the
  Globe's credits (D207). Below 960px the text comes first at every width, where v0.9 had the globe above it from 641
  to 959px.
- v0.9 · 2026-12-26 · "The ocean today" shows the short name of each dataset and no citation (D206), and holds less room for
  the block: 545px under 360px of width, 480px at 390px, 290px from 1200px.
- v0.8 · 2026-12-26 · "As built": the heatwave share is back in "The ocean today" (D163, D175).
- v0.7 · 2026-12-26 · "As built": Home shows no heatwave share until detection exists (D138).
- v0.6 · 2026-12-26 · "As built": "The ocean today" reads route 1; the heatwave share stays unavailable.
- v0.5 · 2026-12-26 · "As built": where Part 1's pages differ. The contract is unchanged.
- v0.4 · 2026-12-25 · Home's anomaly chart starts in 2020 (D93); the mock-up draws it since 1981.
- v0.3 · 2026-12-25 · The state mark on Home's three figures, kept with date and source on a phone (D35); the heatwave
  figure names its baseline (D37, D59); the colour rule reworded (D46). The pages and stylesheets were read as code and
  not opened in a browser.
- v0.2 · 2026-12-25 · Checked against the decisions and the mock-up as it is: no people or event catalogue (D6); the
  vessel pin and "Expeditions over time" absent until sourced (D19). The pages, script and stylesheets were read as
  code and not opened in a browser.
- v0.1 · 2026-12-24 · Written from the mock-up. The pages, script and stylesheets were read as code and not opened in
  a browser. Empty and error states are not drawn. The contract departs from the mock-up where a decision does: no
  people or event pills, no sample marks, dates and sources kept on a phone.
