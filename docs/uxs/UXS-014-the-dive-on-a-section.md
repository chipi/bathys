# UXS-014 — The dive on a section

> **Status** · Draft v0.1 · 2026-12-29  
> **Visual fidelity** · Verified against prototype (the prototype's code and screenshots); read again against the built
> page at 1440 and 390 px  
> **IA anchor** · IA §surfaces/science · IA §url-structure  
> **Related PRD** · PRD-008  
> **Related ADRs** · ADR-027  
> **Related RFC** · none: the figure loads no data

## Why this UXS exists

One dive is read against the ground it went into. The reader sees how deep the trench is, where the craft is at a
given time, and what the two people in it saw then.

## Principles

- An atlas plate, not a dashboard: a double rule, sand, water that loses its light downwards.
- The stretch is stated, and the same cut at true scale stands beside it.
- The craft is drawn far larger than life, and the page says so.
- What an account gave and what was worked out from the accounts are told apart at every moment.
- Where the grid's floor and the craft's gauge part, the plate says so beside the craft.
- One moment at a time: one title, one telling, at most one quotation.

## Scope

In scope · the stage of the figure A day in the deepest trench.  
Non-goals · the frame around it (UXS-012); which stops a dive has (the content and its rule).  
Boundary note · Behaviour rules belong in an RFC.

## Theme

The stage is a light plate on the dark page of Science (UXS-012).

## Tokens

### Inherited from IA

`--display-font`, `--text-font`.

### Defined here

| Token | Value | Use |
|---|---|---|
| Plate | `#f5f0e4` | The ground of the stage and its panel |
| Water tints | `#e9f0ee` at 0 m, `#d5e5e8` at 200 m, `#aec9d8` at 1,000 m, `#8fb0c8` at 2,000 m, `#6a90b0` at 4,000 m, `#4f789c` at 6,000 m, `#3b6188` at 8,000 m, `#24405f` at 11,500 m | The water, blended between stops |
| Sand | `#e9dcbd` to `#c9b48c` | The floor of the sea |
| Dive red | `#a5341f` | The line of the dive, the part of the day passed, the ends of the cut |
| Serif | Source Serif 4 | The clock, titles, names on the plate, quotations |

## Layout

| Region | Content |
|---|---|
| Plate | The section from north to south, depths at the left and kilometres below; names of the plates and of the deep, with the two depths told there; dashed line at the depth reached; a plan of where the cut runs |
| True scale | The same cut as a thin band with the stretch in words; after the stage, a line that the craft would not be seen |
| Controls | Previous, a round play button and next; the time and depth; one line over the day drawn as the depth of the dive, with a mark at each stop and the stop's name above |
| Panel | The stop's number, title, text, quotation and sources; the clock, depth and pressure, whether from the accounts or worked out, and the craft |
| After the stage | A line that the craft would not be seen at true scale, and one that says how long the way down and up took; every stop as a list, folded |

From 960 px the panel stands beside the plate, the moment above the stop's words. Below that it follows the controls,
the stop's title and text first and the moment after them, the plate is drawn narrower and taller, and the plate, the
controls and the stop's title fit one screen of 390 by 844 px.

## Component states

| State | Appearance |
|-------|------------|
| Default | The moment the craft reached the floor |
| Hover | A button's border turns dark red |
| Active | Play is filled while the day runs |
| Focus | The ring of UXS-012 around the control |
| Disabled | A step with no stop to go to is faded and stays in place |
| Loading | The figure is built from files and has no loading state |
| Empty | A figure has no empty state: with nothing to show it has no page |
| Error | A figure built from files has no error state |

Without scripts the plate shows the default moment, the panel its stop, and the folded list every stop. No control is
shown.

## Accessibility

The plate is one image with a name. Every stop is real text in the folded list, in order, and a hidden sentence says
what the drawing is. The range gives its value as the time, the depth and the title. Page up and page down go from stop
to stop. With reduced motion there is no play button.

## Acceptance criteria

- [ ] No words on the plate lie over one another or leave it, at 1440, 960, 390 and 320 px.
- [ ] Nothing scrolls sideways and nothing moves when the page loads.
- [ ] Every stop is reached by the keyboard.
- [ ] With scripts off every stop is on the page.

## Changelog

- v0.1 · 2026-12-29 · First contract, with the dive of the Trieste.
