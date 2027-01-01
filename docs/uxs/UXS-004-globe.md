# UXS-004 — Globe

> **Status** · Draft v0.11 · 2027-01-01  
> **Visual fidelity** · Verified against prototype: here the built page at `/globe`, in headless Chromium with software
> rendering at 320, 390, 900, 1280 and 1600 px. Not checked on a phone or in another browser. The mock-up's Globe
> draws more than this and differs.  
> **IA anchor** · IA §surfaces/globe · IA §topbar-patterns/globe-chrome · IA §shell-regions · IA §url-structure ·
> IA §shared-tokens  
> **Related PRD** · PRD-001  
> **Related ADRs** · ADR-001, ADR-006, ADR-011, ADR-016  
> **Related RFC** · RFC-010 (places of interest), RFC-015 (the web application)

## Why this UXS exists

The Globe is one screen on which a picture of the planet and its controls share the same space. This contract says
where each sits and how it looks, so that nothing added later covers the planet or another control.

## Principles

- The planet is the page. Nothing but the globe's own content is drawn over its disc: controls, legend, time bar and
  credits stand around it.
- The screen says what is being looked at: how high, which day, whose data.
- A thing on the planet is a door: a point, then a small card, then the entry.
- A switch never draws something in place of data it does not have.

## Scope

In scope · the Globe page at `/globe`: the toolbar, the two day layers with their legend and read-out, the time bar,
the places as points, their card, the entry's panel over the Globe, the credit line, and what stands in the globe's
place where it cannot be drawn; on desktop and phone.  
Non-goals · the top bar, phone bar, search and language menu (UXS-003); what is inside the entry's panel (UXS-002).
Guided tours are after V1 (D18). The Globe has no side panel of its own (D17) and no footer.  
Boundary note · Behaviour rules belong in an RFC, not here. What a layer switch, the time bar, a press on a point and
the card's button do is RFC-010 and RFC-015 content.

Not built, so not specified: highlights and "Show all"; the descent below the surface and the relief factor; the
heatwave, Argo float, current, chlorophyll, sighting and protected-area layers; tracks; playing through days.

## Theme

Dark only. Only strong turquoise is ruled out; pale mint text and dark teal-leaning grounds stay (D46).

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--rule`, `--radius-ctl`, and the display, text, name and mono families of
IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| `--stage` | `radial-gradient(60% 60% at 52% 46%, #0b2a3a 0%, #050b14 70%)` | Ground behind the planet |
| disc halo | amber radial glow, `rgba(242, 184, 75, 0.22)` fading to nothing, 6% beyond the disc's box | Lifts the planet off the ground |
| card ground | `#071322` | The card |
| label ground | `rgba(5, 11, 20, 0.68)` | Behind a point's name |
| card line | `#d7e3ea` | The card's one line |
| plain land | `#6b7280` | Land drawn from the day's own mask where no base map is held |

Point colours, one per kind of place: wreck `#ffb86b`, reef `#8fd17a`, seamount `#4da3ff`, migration and home range
`#c792ea`, vent field `#ff6b81`, deepest place `#9db3ff`, sea and water `#f7d154`, ocean now `#ff9f7a`, instrument
`#7ee08a`, place on land `#f2b84b`.

Temperature scale, -2 to 32 °C: the twelve even samples of cmocean "thermal" (MIT). Difference scale, -5 to +5 °C:
ColorBrewer blues and reds around a light grey. Both clip at their ends, and the legend says so.

## Layout

```text
1280px and up
┌──────────────────────────────────────────────────────────────────┐
│ [ ] temperature [ ] difference height  (six views)  + − ⟲ N      │
│ read-out    │              ______                                │
│ ─────────   │            /        \                              │
│ legend      │           |  planet  |  • name                     │
│             │            \ ______ /                              │
│             │   « ‹ date › » Latest ───────●                     │
│                 credits · About · Privacy                        │
└──────────────────────────────────────────────────────────────────┘

below 900px: one column
  layer switches · height and views · view controls · globe · time bar · credits
  (scrolled to: read-out, legend)
```

| Region | Rule |
|---|---|
| Stage | Fills the screen under the top bar on `--stage`, one screen high (at least 640px) from 900px up. The planet is a square box as high as the room between the toolbar and the time bar, the render clipped to a circle with the halo around it. |
| Toolbar | One row from 1280px: the two layer switches, the height, the six views, then four 40px plates (zoom in, zoom out, reset, north up). The words "above the surface" after the height show from 1440px. From 900 to 1279px the switches take a row of their own above. Below 900px: the switches, then the height and the views, which scroll sideways, then the four buttons at 44px, aligned to the end. |
| Views | Segmented plates: Atlantic, Americas, North Pacific, South Pacific, Indo-Pacific, Africa (D32). |
| Layer switch | A bordered chip at least 40px high (44px on a phone): a 16px checkbox in `--accent`, the layer's name, and under it its source in mono 11px `--muted`. "Difference from normal" adds its years. At most one is ticked; none is when the page opens. |
| Legend column | From 900px: a column of `clamp(12rem, 20vw, 17rem)` at the start side, kept while empty so that the globe does not move when a layer goes on, scrolling inside where the screen is low. Below 900px it follows the first screen in the page's flow, at most 30rem wide. |
| Read-out | Above the legend. Before a tap: one line inviting it. After: the sea square's centre in mono; sea surface temperature and difference from normal, signed; ice cover where there is ice; the day and the dataset's short name, its citation being in the legend below; that the square is about 25 km across. Land says that the map holds values of the sea only. |
| Legend | The measure and its baseline with the unit; an 8px bar painted from the scale's own stops; three figures in mono at their places, the outer two saying "or less" and "or more"; the day; a disclosure named by the dataset's short name that holds the citation, the licence and the source file (UXS-003); the colour scale's credit. |
| Time bar | Under the globe while a layer is on, absent otherwise; its height (48px) is kept from 900px. Month back, day back, the date in the house format in a bordered plate (it opens the native date picker), day forward, month forward, "Latest", and one slider over the held days with days not held marked on its track. No play button, year ticks or ranges. Below 1100px it may take two rows; below 900px the slider is always on its own row and every button is at least 44px. |
| Point | An 11px dot in the kind's colour with a 2px dark border and a white hairline ring, its name at 0.72rem semibold on the label ground beside it. A name stands to the right of its dot, to the left past 62% of the width. A name that would cover another name or a dot is hidden and its dot stays. Below 700px only the chosen point is named. |
| Card | 360px wide on the card ground, hairline border, 14px corners, placed in a corner of the stage above the time bar that leaves its point uncovered, the bottom of the start side first, or of the end side where the legend column holds the start side. In order: one picture across the width at 16:9, cropped to fill; the kind in mono capitals in its colour with a 10px dot; the name in the display family at 1.5rem; one line in the card line colour; the primary button "Open in the Atlas". A 34px square close button lies over the top right. A place with no picture starts at its kind. |
| Card below 700px | Across the screen less 8px each side, under half the screen high, picture at 21:9, close button 44px; at the foot or the top, whichever misses its point. |
| Panel over the Globe | The entry's panel of UXS-002 as it is, at the right edge, full height, 520px wide (the whole screen below 600px), over the panel scrim. In its overview, above "The sea here", a link "Open the full page". The card waits under it. |
| Credit line | Names at the foot in 0.6rem `--muted`, each linked to its full wording on Sources and credits or to its provider: the base map's makers where one is held, CesiumJS, then About and Privacy. From 900px EOX's credit stands in full on the map, as EOX asks: “EOxCloudless <https://cloudless.eox.at> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)”. At 899px and under, the one-column layout, it is the short name "EOxCloudless": EOX exempts compact mobile layouts, the full words would take a third row under the time bar, and they stay on Sources and credits (D234). The line breaks between two names and never inside one. Below 900px it has at most two rows, each 2.4 times the type size high, at the foot of the page's first block; while a layer is on, the time bar ends where the first row begins, and the room for that comes from above the globe, which stands 16px higher and keeps its size. |
| In the globe's place | Where the globe cannot be drawn: a sentence saying why, "Try again" where that can help, the day as a flat map (equirectangular, land in plain grey) while a layer is on, then the places listed by side of the globe, each a link with its kind in words. The switches, legend, read-out and time bar stay; the view controls and base-map credits are absent. It scrolls in the stage from 900px, with the page below. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | The Atlantic side from 11,800 km, both layers off, no card, no legend, no time bar; the points with their names. |
| Hover | A quiet plate's border and text turn `--accent`; the main action's amber fill deepens; a link turns `--accent`; a point with a hidden name shows it. |
| Active | A chosen view has `--ink` text and border. A ticked switch has an `--accent` border and box. A chosen point is 16px and its name is dark on its colour. |
| Focus | A 2px outline in `--accent`, offset 3px, on every button, link, point, checkbox, the slider, the date and the globe. |
| Disabled | A time step that leads nowhere is dimmed to a third. |
| Loading | "Loading" in the legend column and in the time bar; no number and no placeholder figure. The globe keeps its base map. |
| Empty | A day not held says "No value is held." under an unavailable mark. A day no source may show says "No value is served." |
| Error | Failed data says "Data unavailable" with "Try again". A globe that cannot be drawn gives its place to the list and flat map above. |

Every day says its date and carries no mark of being current or late (UXS-003).

## Accessibility

- Every control is reached by the Tab key and shows the focus outline.
- The globe has a name that states the zoom keys. The height is a polite live region.
- Every point is a button named with its thing and its kind, so colour is not the only carrier.
- The slider speaks its day; arrows step a held day, PageUp and PageDown a month, Home and End the ends.
- The card is a dialog that takes focus on its close button and closes on Escape.
- The panel holds focus, closes on Escape and on Back, and gives focus back to the card's button.
- With reduced motion the views cut instead of flying.
- A sea square can be read by pointer only.
- On a phone the controls are at least 44px; the names in the credit line and the link to the source file are smaller.
  A name in the credit line has its line, 2.4 times its type size, and a few pixels more to touch, and nothing lies
  over it: the whole height of the name takes the touch.
- No horizontal page scroll from 320px.

## Acceptance criteria

- [ ] At 900px, 1280px and 1600px no box of the toolbar, legend column, time bar and credit line overlaps another.
- [ ] Nothing but points and their names is drawn over the disc until the visitor opens a card.
- [ ] There are six views (D32), and from 1280px the toolbar is one row.
- [ ] Both layers are off when the Globe opens, and each switch shows its source at every width (D32).
- [ ] A layer whose source's terms are not read has no switch (D19).
- [ ] No value is shown without its evidence record; no day carries a mark of being current or late.
- [ ] The base map's credit names are on screen wherever the base map is.
- [ ] From 900px EOX's credit on the map is its full wording; at 899px and under it is the short name (D234).
- [ ] The credit line is at most two rows at every width.
- [ ] From 320 to 430px, with a layer on and off, a touch at the top, middle or bottom of any name in the credit line
  reaches that name.
- [ ] A card shows at most one picture, the kind, the name, one line and one button.
- [ ] "Open in the Atlas" shows the panel of UXS-002 over the Globe and leaves the view, day, layer and card as they
  were.
- [ ] Without WebGL 2 the page says so and lists every place with a link.
- [ ] No console errors, and no horizontal scroll at 390px.

## Changelog

- v0.11 · 2027-01-01 · The legend and the read-out say the day and no mark (UXS-003).
  Views, date, zoom buttons and the card’s action are plates (IA §shared-tokens/the-control).
- v0.10 · 2026-12-27 · Below 900px the time bar no longer lies over the first row of the credit line, where it took
  the touches on the upper part of each name; the globe stands 16px higher while a layer is on.
- v0.9 · 2026-12-27 · The credit line holds EOX's full wording from 900px and its short name at 899px and under, where
  v0.8 held the short name at every width (D234).
- v0.8 · 2026-12-26 · The legend and the read-out name the dataset by its short name; the citation and licence are in a
  disclosure (D206). On a phone the legend ends 88px below its last line, so that the disclosure scrolls clear of the
  bottom bar.
- v0.7 · 2026-12-26 · The card keeps above the time bar and, beside a legend, takes the end side; on a phone the credit
  line's two rows stand further apart, for a finger.
- v0.6 · 2026-12-26 · Rewritten to the Globe as built: the toolbar row, two layer switches, the legend column and its
  place on a phone, the read-out, the time bar with no play button, year ticks or ranges, plain points and their label
  rule, the card, the panel, the one credit line with About and Privacy, what stands in the globe's place, and the
  state mark on the newest day only. Highlights, the descent, relief, "Show all" and the other layers are not built and
  no longer specified here.
- v0.5 · 2026-12-25 · Argo floats a layer off by default (D105); ADR-016 supersedes ADR-010.
- v0.4 · 2026-12-25 · The scrubber starts in 2020 (D93); the day's map is coloured in the browser and not drawn here
  (D95). "10 y" is as the mock-up draws it and is longer than the record (O110).
- v0.3 · 2026-12-25 · Six side buttons and the source under each switch on a phone (D32); "Show all" only where the
  layer is live (D57); the card as a sheet on a phone; curated places only, with layers, models and the water column
  after V1 (D29, D30); the heatwave layer's baseline named as not drawn (D59); the colour rule reworded (D46). O23 to
  O26 are closed. The pages, scripts and stylesheets were read as code and not opened in a browser.
- v0.2 · 2026-12-25 · Realigned to the redrawn mock-up: the card with its picture, one line, button and "Show all";
  cards with no picture and for events (D6); the entry's panel over the Globe in place of the side panel (D17); the
  tour control removed (D18); unsourced layers absent (D19); open points named (O23 to O26). The pages, scripts and
  stylesheets were read as code and not opened in a browser.
- v0.1 · 2026-12-24 · Written from the mock-up. The pages, scripts and stylesheets were read as code and not opened
  in a browser. Loading and most error states are not drawn.
