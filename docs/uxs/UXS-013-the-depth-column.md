# UXS-013 — The depth column

> **Status** · Draft v0.1 · 2026-12-29  
> **Visual fidelity** · Verified against prototype (the prototype's code and screenshots); read again against the built
> page at 1440 and 390 px  
> **IA anchor** · IA §surfaces/science · IA §url-structure  
> **Related PRD** · PRD-008  
> **Related ADRs** · ADR-027, ADR-008 (the drawn styles)  
> **Related RFC** · none: the column loads no data

## Why this UXS exists

The column is one tall page of water, read by going down it. Its look is the argument: how far apart things are, and how
dark it gets.

## Principles

- Water, not a chart. The ground is the sea and darkens with depth.
- The frame of an old atlas plate holds the water: a double rule and a floor of sand.
- Labels are true before they are pretty. A label that had no room keeps a bent leader to its own depth.
- Drawings stand with their labels, never to scale, and the page says so.

## Scope

In scope · the stage of the figure How deep things go.  
Non-goals · the frame around it (UXS-012); how depths are chosen (the content and its rule).  
Boundary note · Behaviour rules belong in an RFC.

## Theme

The stage is light water going dark; the page around it is the dark of Science (UXS-012).

## Tokens

### Inherited from IA

`--display-font`, `--text-font`, `--accent`.

### Defined here

| Token | Value | Use |
|---|---|---|
| Water tints | `#e9f0ee` at 0 m, `#dbe8ea` at 200 m, `#bcd2de` at 1,000 m, `#9dbbcf` at 1,700 m, `#44709a` at 2,000 m, `#3f678e` at 4,000 m, `#3b6188` at 6,000 m, `#365a81` at the floor | The water, blended between stops |
| Deep ink | `#fbf8f0` with a dark halo | Text where the water is dark |
| Shallow ink | `#23272b` with a pale halo | Text where the water is light |
| Sand | `#e9dcbd` to `#d9c79d` with a speckle | The floor |
| Floor red | `#a5341f` | The name of the floor |

## Layout

| Region | Content |
|---|---|
| Surface | A firm line and two faint swell lines; the first zone of light in words |
| Column | A centre axis; things on alternate sides with a mark on the axis at their depth and a leader to their label |
| Bands | The names of the zones of light across the column, where the scale pauses; a change of scale no zone marks has a line of its own |
| Facts | Short sentences from science articles, centred, at their depths |
| Floor | Sand, the floor's name and depth, the things that reached it |
| Rail | A vertical range at the right edge, with ticks |
| Read-out | Depth and pressure (the dive's rule, UXS-014: the denser deep water counted), fixed to the bottom of the window while the water is in view, with the step to the thing above, a round play button and the step to the thing below (UXS-012); with reduced motion the two steps alone |

A mark is a filled disc for an animal, a ring for people and their craft, a small square on its corner for a place.
The key stands above the water. The column is narrower below 760 px, with its own placing of labels.

## Component states

| State | Appearance |
|-------|------------|
| Default | As above |
| Hover | A thing's name is underlined |
| Active | The rail's thumb is larger while dragged |
| Focus | A ring around the whole label of a focused thing |
| Disabled | A step button at the surface or the floor is faded |
| Loading | None: the page is made whole at build |
| Empty | None: a column with no things has no page |
| Error | A drawing that fails to load leaves its space and its text alternative |

## Accessibility

The things are one ordered list in depth order; each begins with its kind in words and its name is a link, and a
fact says its depth. The label is the link's target. The ink changes where the water turns dark. A label over water
that suits neither ink, between about 1,700 and 2,000 m, stands on its own dark ground, so that text keeps 4.5:1.
Where a reader's settings make a label taller than it was placed for, the labels below move down. The rail's value
is read as metres and bar; a button before the list leads to the controls, which stand after it, and the page scrolls
a focused name clear of the read-out bar.

## Acceptance criteria

- [ ] No label overlaps another at 320, 390, 760 and 1440 px, with text spaced or set to 20 px.
- [ ] No mark or drawing leaves the column.
- [ ] The page does not move as pictures arrive: every picture has its width and height.
- [ ] The read-out says the floor's depth at the floor.
- [ ] Without scripts the column is the same, and the rail and read-out are absent.

## Changelog

- v0.1 · 2026-12-29 · First contract.
