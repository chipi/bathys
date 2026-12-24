# UXS-004 — Globe and explorer

> **Status** · Draft v0.1 · 2026-12-24  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/explore.html`, the globe parts of
> `mockup.js`, `heroes.js`, `base.css`, `flavors.css`)  
> **IA anchor** · IA §surfaces/globe · IA §topbar-patterns/globe-chrome · IA §shell-regions · IA §url-structure ·
> IA §shared-tokens  
> **Related PRD** · PRD-001  
> **Related ADRs** · ADR-001, ADR-006, ADR-010, ADR-011  
> **Related RFC** · RFC-010 (places of interest, tiers and tracks), RFC-008 (tours), RFC-015 (how the Globe loads)

## Why this UXS exists

The Globe is one screen on which a picture of the planet and five sets of controls share the same space. This contract
says where each sits and how it looks, so that nothing added later covers the planet or another control.

## Principles

- The planet is the page. Controls float at its edges; on a phone they stack around it and never cover it for long.
- The screen says what is being looked at: how high, how much the relief is exaggerated, which day, whose data.
- A thing on the planet is a door: a point, then a few facts, then the entry.
- A switch with nothing to draw says so in words. It never draws something in its place.

## Scope

In scope · the Globe page at `/globe`: the stage and its disc, highlight points and cards, plain points and the side
panel for a place, the layer panel, the altitude and view controls, the zoomed and below-water states, and the time
scrubber, on desktop and phone.  
Non-goals · the top bar, phone bar, search and language menu (UXS-003); the tour player (UXS-006); the Atlas entry
panel and article (UXS-002, UXS-001); the Science Lens (UXS-003).  
Boundary note · Behaviour rules belong in an RFC, not here. What a zoom step, the descent, a layer switch, the time
scrubber and the side buttons do over time is RFC-010 and RFC-015 content, and the tour's is RFC-008.

Not drawn yet, so not specified: the Atlas entry panel opened over the Globe; drawn data layers other than one
temperature slice; tracks and footprints beyond one dashed corridor; models and the tiers of RFC-010; a two-dimensional
fallback for a browser without three-dimensional graphics.

Science Lens · the legend, the layer rows, the card, the side panel and the captions under a zoomed or below-water
picture each leave room for one annotation of the Lens beside their text. UXS-003 draws it.

## Theme

Dark only. The Globe has no footer.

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
| card ground | `#071322` | A highlight card |
| label ground | `rgba(5, 11, 20, 0.78)` | Behind a highlight's name |
| switcher ground | `rgba(5, 11, 20, 0.7)` | Behind the side buttons |
| label text | `#7fa2b2` | The line under the side panel's name |
| corridor line | `#c792ea`, 2.5px, dashed | An approximate migration path |

Highlight colours, one per kind of wonder: wreck `#ffb86b`, reef `#8fd17a`, sharks at a seamount `#4da3ff`, migration
`#c792ea`, vent field `#ff6b81`, deepest place `#9db3ff`, two seas `#f7d154`, the ocean now `#ff9f7a`, instrument
`#7ee08a`, organization `#f2b84b`.

## Layout

```text
900px and up: the page is one screen under the top bar, at least 640px high
┌──────────────────────────────────────────────────────────────────┐
│ [alt · Go below · Take the tour]      [+ − ⟲ N relief]  ┌───────┐│
│ ┌────────┐        ( side buttons )                      │ side  ││
│ │ Layers │              ______                          │ panel ││
│ │ groups │            /        \                        │ 380px ││
│ │ 270px  │           |  planet  |   • name              │       ││
│ │ ┌card──┴───┐        \ ______ /                        │       ││
│ │ │ highlight│         credit line                      └───────┘│
│ └─┴──────────┘                                                   │
│ [▶  date · ─────────●  1981 … today          1 y  10 y  All]     │
└──────────────────────────────────────────────────────────────────┘

below 900px: one column, in this order
  altitude, descent, tour · view controls · stage · time · side panel · layers
```

| Region | Rule |
|---|---|
| Stage | Fills the screen under the top bar on `--stage`. The planet is a square box, 82% of the stage's height and never wider than 92% of the viewport, raised 35px above centre to clear the time bar; the render is clipped to a circle with the halo around it. |
| Credit line | Centred inside the bottom of the planet's box, 0.75rem: the render's makers and providers. |
| Altitude box | Top left, 16px in. Height and what is below in mono 0.8rem `--muted`, the descent button (a pill, a down arrow), then "Take the tour" (a pill). One line; on a phone it wraps and drops the words after the height. |
| View controls | Top, 412px from the right edge, which clears the side panel. Four round 40px icon buttons (zoom in, zoom out, reset, north up), then "Relief ×n" with the other scale as a link. On a phone the relief text is absent and the buttons align right. |
| Side buttons | Segmented pills in one rounded bar, centred, 64px from the top; below 700px centred 8px from the bottom of the stage. One per side of the planet: Atlantic, Americas, North Pacific, South Pacific, Indo-Pacific, Africa. Present only while Highlights is on. |
| Layer panel | Left, 270px, from 76px below the top to 100px above the bottom, scrolling inside, fading over its last 28px. Heading "Layers", then five groups that fold: Highlights, Now, Life, Seafloor and places, Vessels and instruments. A group row is 44px, its name, a count at the right and a chevron. |
| Layer row | A 16px checkbox in `--accent`, the layer's name, and under it its source in mono 12px `--muted`. A note, when there is one, sits under the row, indented 28px, 0.72rem `--muted`. Below 900px rows are pill chips that wrap, and the source is not shown. |
| Legend | Under the groups: a title naming the measure and its baseline, an 8px bar from `--cool` through `--mid` to `--warm`, and three figures in mono. |
| Highlight point | A 14px dot in the kind's colour with a 2px dark border and a white hairline ring, and its name at 0.78rem semibold on the label ground. The name sits to the right of the dot, to the left past 62% of the width. A name that would overlap another is hidden and its dot stays. Below 700px only the chosen point is named. |
| Highlight card | Bottom left of the stage, 16px in and 120px up, 360px wide, on the card ground with a hairline border and 14px corners. In order: the kind in mono capitals with a dot of its colour; the name at 1.5rem; two facts as a list; one stamp line on what is drawn; two pill buttons, one to read more and one "Go deeper: …"; a 34px square close button at the top right. Below 700px it spans the stage with 8px sides, 80px up. |
| Plain point | A 26px glow (white centre fading into the kind's colour) on the render, named in italic `--name-font` only when chosen, pointed at or focused. The chosen point has a 5px pale ring. Present while Highlights is off. |
| Side panel | Right, 380px, 16px from the top, 100px from the bottom, `--ui-bg` with `--ui-blur`, scrolling inside. In order: the name at 1.3rem; kind in capitals; one paragraph; facts as ruled rows (label `--muted`, value in mono, an evidence marker where there is a source, a dated stamp under a measured value); a primary button "Open the Atlas page". A 44px close button at the top right. |
| Where the side panel leads | The entry's own address, `/atlas/{kind}/{id}`, where the Atlas page is shown as the panel of UXS-002. There is no separate full page for a place. |
| Hint | When no panel is open after one was closed, a box in the side panel's place, 0.9rem `--muted`. Below 900px it sits in the flow. |
| Zoomed and below water | The disc is replaced by one picture filling the stage between the panels (300px clear at the left, 412px at the right, 96px at the bottom), corners 10px, with a centred caption of at most 62 characters at 0.72rem: place, day, product, seafloor grid and attribution. |
| Time bar | Bottom, 16px in from both sides: a 46px round play button, the date in mono above a range input in `--accent`, year ticks under it, and three range pills (1 y, 10 y, All). Below 900px it is in the flow, wraps, and shows only the first and last tick. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | Highlights on, the Atlantic side, no card. The Highlights and Now groups open. The altitude box reads "11,800 km · above the surface", relief ×1. The time bar stands at today with "All" chosen. |
| Hover | A pill button's border and text turn `--accent`; the primary button fills with `--ink`. A link turns `--accent`. A point with a hidden name shows it. |
| Active | A chosen side button or range pill has `--ink` text and border. A chosen highlight has an 18px dot and its name on a fill of its colour in dark text. A chosen plain point has its ring and name. A ticked layer's box is `--accent`. Below water the descent button reads "Back to the surface" with its arrow turned up. |
| Focus | A 2px outline in `--accent`, offset 3px, on every button, link, point, checkbox, group row and the range input. |
| Disabled | No control is drawn disabled. |
| Loading | Not drawn. |
| Empty | A layer with nothing to draw at this height or below the water carries a note under its row that says so. With no place chosen, the hint reads "Choose a point on the globe to open it." |
| Error | A point whose entry cannot be opened shows one sentence in the hint's place. A failed render, failed data or a browser without three-dimensional graphics is not drawn. |

## Accessibility

- `--ink` on the darkest and lightest parts of the stage is above 13:1; `--muted` is above 6:1.
- The stage has a name that states the zoom and close keys. The altitude readout is a polite live region.
- Every point is a button named with its thing and its kind, so colour is not the only carrier; the card writes the
  kind in words.
- The card is a dialog that takes focus on its close button and closes on Escape.
- The planet's picture and every zoomed picture have a text alternative that states what is shown.
- Touch targets are at least 44px on a phone, including points, view controls and the card's close button.
- With reduced motion the points do not pulse.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] At 900px, 1280px and 1600px wide no floating box overlaps another in the default state or with a card open.
- [ ] At 390px every side button is visible whole, and an open card is visible from its first line to its buttons.
- [ ] The altitude, relief, date and each layer's source can be read on the screen at every width.
- [ ] A layer with nothing to draw says so under its own row.
- [ ] The render's credit line is on screen wherever a render is.
- [ ] No "sample" mark and no "Spot an error?" link is on the page.
- [ ] The side panel's button leads to `/atlas/{kind}/{id}`.
- [ ] Every control shows the focus outline and is at least 44px on a phone.
- [ ] No turquoise is used in the interface.
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each of the eight states above that is drawn matches the mock-up.

## Changelog

- v0.1 · 2026-12-24 · Written from the mock-up. The pages, scripts and stylesheets were read as code and not opened
  in a browser. Loading and most error states are not drawn.
