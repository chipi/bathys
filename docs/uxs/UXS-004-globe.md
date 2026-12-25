# UXS-004 — Globe and explorer

> **Status** · Draft v0.5 · 2026-12-25  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/explore.html`, the globe parts of
> `mockup.js`, `heroes.js`, `catalog.js`, `data/heroes-views.json`, `base.css`, `flavors.css`)  
> **IA anchor** · IA §surfaces/globe · IA §topbar-patterns/globe-chrome · IA §shell-regions · IA §url-structure ·
> IA §shared-tokens  
> **Related PRD** · PRD-001  
> **Related ADRs** · ADR-001, ADR-006, ADR-011, ADR-016  
> **Related RFC** · RFC-010 (places of interest, tiers and tracks), RFC-015 (the web application)

## Why this UXS exists

The Globe is one screen on which a picture of the planet and five sets of controls share the same space. This contract
says where each sits and how it looks, so that nothing added later covers the planet or another control.

## Principles

- The planet is the page. Controls float at its edges; on a phone they stack around it and never cover it for long.
- The screen says what is being looked at: how high, how much the relief is exaggerated, which day, whose data.
- A thing on the planet is a door: a point, then a small card, then the entry.
- A switch with nothing to draw says so in words. It never draws something in its place.

## Scope

In scope · the Globe page at `/globe`: the stage and its disc, highlight points and their card, plain points, the
entry's panel over the Globe, the layer panel, the altitude and view controls, the zoomed and below-water states, and
the time scrubber, on desktop and phone.  
Non-goals · the top bar, phone bar, search and language menu (UXS-003); what is inside the entry's panel (UXS-002) and
the feature article (UXS-001); the Science Lens (UXS-003). Guided tours are after V1, and the Globe has no control for
one (D18). The Globe has no side panel of its own (D17).  
Boundary note · Behaviour rules belong in an RFC, not here. What a zoom step, the descent, a layer switch, the time
scrubber, the side buttons, a press on a point and the card's controls do is RFC-010 and RFC-015 content.

Not drawn, so not specified: the data layers of V1, among them surface currents and chlorophyll (D30) and the
heatwave layer against the reader's baseline, 1982-2011 unless the address says otherwise (D59); a state mark on the
Globe's data (D35); the day's map coloured by the browser from one data file (D95), its legend and its loading
state; what V1 shows below the surface; what "Show all" looks like once its layer is on; tracks and
footprints beyond one dashed corridor; a two-dimensional fallback for a browser without three-dimensional graphics.

After V1: the bulk layers of wrecks, reefs and vents and walk-around 3D models, with the tiers of RFC-010 (D29), and
the water column (D30). V1 shows the wrecks, reefs and vents that have entries. The mock-up still holds a picture of
the water column below the surface and a temperature slice at 454 m; neither is part of this contract.

Science Lens · UXS-003 draws the marks; the Globe adds nothing to them.

## Theme

Dark only. The Globe has no footer. Only strong turquoise is ruled out; pale mint text and dark teal-leaning grounds
stay (D46).

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--rule`, `--link`, `--ui-bg`, `--ui-blur`, `--btn-bg`, `--btn-ink`, `--radius-ctl`,
`--cool`, `--mid`, `--warm`, `--c-place`, `--c-vessel`, `--c-exp`, and the display, text, name and mono families of
IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| `--stage` | `radial-gradient(60% 60% at 52% 46%, #0b2a3a 0%, #050b14 70%)` | Ground behind the planet |
| `--radius-panel` | `18px` | Every floating panel above 900px |
| disc halo | amber radial glow, `rgba(242, 184, 75, 0.22)` fading to nothing, 6% beyond the disc's box | Lifts the planet off the ground |
| card ground | `#071322` | A highlight card and the panel over the Globe |
| label ground | `rgba(5, 11, 20, 0.78)` | Behind a highlight's name |
| switcher ground | `rgba(5, 11, 20, 0.7)` | Behind the side buttons |
| card line | `#d7e3ea` | The card's one line |
| panel scrim | `rgba(2, 6, 12, 0.55)` | Over the Globe behind the panel (UXS-002) |
| corridor line | `#c792ea`, 2.5px, dashed | An approximate migration path |

Highlight colours, one per kind of wonder: wreck `#ffb86b`, reef `#8fd17a`, sharks at a seamount `#4da3ff`, migration
`#c792ea`, vent field `#ff6b81`, deepest place `#9db3ff`, two seas `#f7d154`, the ocean now `#ff9f7a`, instrument
`#7ee08a`, organization `#f2b84b`.

## Layout

```text
900px and up: the page is one screen under the top bar, at least 640px high
┌──────────────────────────────────────────────────────────────────┐
│ [alt · Go below]                      [+ − ⟲ N relief]           │
│ ┌────────┐        ( side buttons )                               │
│ │ Layers │              ______                                   │
│ │ groups │            /        \                                 │
│ │ 270px  │           |  planet  |   • name                       │
│ │ ┌card──┴───┐        \ ______ /                                 │
│ │ │ picture  │         credit line                               │
│ └─┴──────────┘                                                   │
│ [▶  date · ─────────●  2020 … today          1 y  10 y  All]     │
└──────────────────────────────────────────────────────────────────┘

below 900px: one column, in this order
  altitude, descent · view controls · stage · time · layers
```

| Region | Rule |
|---|---|
| Stage | Fills the screen under the top bar on `--stage`. The planet is a square box, 82% of the stage's height and never wider than 92% of the viewport, raised 35px above centre to clear the time bar; the render is clipped to a circle with the halo around it. |
| Credit line | Centred inside the bottom of the planet's box, 0.75rem: the render's makers and providers. |
| Altitude box | Top left, 16px in. Height and what is below in mono 0.8rem `--muted`, then the descent button (a pill, a down arrow). One line; on a phone it wraps and drops the words after the height. |
| View controls | Top, 412px from the right edge. Four round 40px icon buttons (zoom in, zoom out, reset, north up), then "Relief ×n" with the other scale as a link. On a phone the relief text is absent and the buttons align right. |
| Side buttons | Segmented pills in one rounded bar, centred, 64px from the top; below 700px centred 8px from the bottom of the stage. One per side of the planet: Atlantic, Americas, North Pacific, South Pacific, Indo-Pacific, Africa. Present only while Highlights is on. |
| Layer panel | Left, 270px, from 76px below the top to 100px above the bottom, scrolling inside, fading over its last 28px. Heading "Layers", then five groups that fold: Highlights, Now, Life, Seafloor and places, Vessels and instruments. A group row is 44px, its name, a count at the right and a chevron. |
| Layer row | A 16px checkbox in `--accent`, the layer's name, and under it its source in mono 12px `--muted`. A note, when there is one, sits under the row, indented 28px, 0.72rem `--muted`. Below 900px rows are pill chips that wrap, and the source stays visible inside the chip, after the name, at 11px (D32). |
| Legend | Under the groups: a title naming the measure and its baseline, an 8px bar from `--cool` through `--mid` to `--warm`, and three figures in mono. |
| Highlight point | A 14px dot in the kind's colour with a 2px dark border and a white hairline ring, and its name at 0.78rem semibold on the label ground. The name sits to the right of the dot, to the left past 62% of the width. A name that would overlap another is hidden and its dot stays. Below 700px only the chosen point is named. |
| Highlight card | Bottom left of the stage, 16px in and 120px up, 360px wide, in front of the layer panel, on the card ground with a hairline border and 14px corners. In order: one picture across the whole width at 16:9, cropped to fill; the kind in mono capitals 0.7rem weight 600 in its colour, with a 10px dot; the name in the display family at 1.5rem; one line in the card line colour, 0.95rem; then the primary button "Open in the Atlas" and, only where the card's layer is live in V1 (D57), beside it or under it the quieter text control "Show all: layer name", underlined, `--muted`, 0.85rem. In the mock-up those are the cards of the heatwave ("Now") and the Argo float ("Vessels and instruments"). Text stands 18px in from each side, 8px between parts, 16px under the last. A 34px square close button, 10px corners, on `rgba(5, 11, 20, 0.7)`, lies over the top right, 8px in. |
| Card below 700px | A sheet fixed above the phone bar: 8px from each side, 64px and the safe area above the bottom edge, in front of the page, with a shadow upward `0 -10px 40px rgba(0, 0, 0, 0.5)`. Its picture is cropped at 21:9. |
| Card with no picture | The heatwave and an organization ashore: the card starts at its kind, 18px from the top, and the close button stands at the top right beside it. No stand-in picture and no empty box. |
| Card of an event | As the others, with "Open the event", a primary button that is a link to the event's page (D6), in place of "Open in the Atlas". |
| Plain point | A 26px glow (white centre fading into the kind's colour) on the render, named in italic `--name-font` only when chosen, pointed at or focused. The chosen point has a 5px pale ring. Present while Highlights is off. A point that is an entry opens the same card. |
| Panel over the Globe | "Open in the Atlas" lays the entry's own panel over the Globe and its bars: the panel of UXS-002, at the place and size it has on its catalogue (the right edge, full height, 520px wide; the whole screen below 600px), over the panel scrim. Its contents and states are UXS-002's. |
| Zoomed | The disc is replaced by one picture filling the stage between the panels (300px clear at the left, 412px at the right, 96px at the bottom), corners 10px, with a centred caption of at most 62 characters at 0.72rem: place, day, product, seafloor grid and attribution. |
| Below the surface | The altitude box and the descent button stay, the button reading "Back to the surface". What fills the stage in V1 is not drawn (D30). |
| Time bar | Bottom, 16px in from both sides: a 46px round play button, the date in mono above a range input in `--accent`, year ticks under it, and three range pills (1 y, 10 y, All). Below 900px it is in the flow, wraps, and shows only the first and last tick. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | Highlights on, the Atlantic side, no card. The Highlights and Now groups open. The Argo floats layer is off. The altitude box reads "11,800 km · above the surface", relief ×1. The time bar stands at today with "All" chosen. |
| Hover | A pill button's border and text turn `--accent`; the primary button fills with `--ink`. A link turns `--accent`. "Show all" does not change. A point with a hidden name shows it. |
| Active | A chosen side button or range pill has `--ink` text and border. A chosen highlight has an 18px dot and its name on a fill of its colour in dark text. A chosen plain point has its ring and name. A ticked layer's box is `--accent`. Below the surface the descent button reads "Back to the surface" with its arrow turned up. |
| Focus | A 2px outline in `--accent`, offset 3px, on every button, link, point, checkbox, group row and the range input. |
| Disabled | No control is drawn disabled. |
| Loading | Behind the panel, until it is drawn, the scrim stands alone. The card's picture has no placeholder. The planet's own loading is not drawn. |
| Empty | A layer with nothing to draw at this height or below the surface carries a note under its row that says so. A card with no picture is as in Layout. |
| Error | Not drawn: a failed render or picture, failed data, a point whose entry cannot be opened, a browser without three-dimensional graphics. |

## Accessibility

- `--ink` on the darkest and lightest parts of the stage is above 13:1; `--muted` is above 6:1.
- The stage has a name that states the zoom and close keys. The altitude readout is a polite live region.
- Every point is a button named with its thing and its kind, so colour is not the only carrier; the card writes the
  kind in words.
- The card is a dialog that takes focus on its close button and closes on Escape.
- The panel over the Globe holds focus, closes on Escape and gives focus back to the card's button (UXS-002).
- The sources on a phone's chips are text of at least 11px.
- The planet's picture and every zoomed picture have a text alternative that states what is shown.
- Touch targets are at least 44px on a phone, including points, view controls and the card's close button.
- With reduced motion the points do not pulse.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] At 900px, 1280px and 1600px wide no floating box overlaps another in the default state or with a card open.
- [ ] At 390px every side button is visible whole, and an open card is visible from its picture to its buttons.
- [ ] The altitude, relief, date and each layer's source can be read on the screen at every width (D32).
- [ ] There are six side buttons (D32).
- [ ] The Argo floats layer is unticked when the Globe opens (D105).
- [ ] A layer with nothing to draw says so under its own row.
- [ ] A layer whose source's terms are not read has no switch (D19).
- [ ] The render's credit line is on screen wherever a render is.
- [ ] No "sample" mark and no "Spot an error?" link is on the page.
- [ ] A card shows at most one picture, the kind, the name, one line, one primary button and one text control.
- [ ] "Show all" is on a card only when its layer is live in V1 (D57).
- [ ] Below 700px the card is a sheet above the phone bar and no part of it is clipped by the stage.
- [ ] Wrecks, reefs and vents on the Globe are those with entries; no bulk layer, 3D model or water column is offered
  (D29, D30).
- [ ] The heatwave layer draws the reader's baseline, 1982-2011 by default, and names it (D37, D59).
- [ ] "Open in the Atlas" shows the panel of UXS-002 over the Globe, at the same place and size as on its catalogue;
  an event's card leads to the event's page instead.
- [ ] No side panel and no "Take the tour" control is on the page.
- [ ] Every control shows the focus outline and is at least 44px on a phone.
- [ ] No strong turquoise is used; pale mint text and dark teal-leaning grounds stay (D46).
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each of the eight states above that is drawn matches the mock-up.

## Changelog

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
