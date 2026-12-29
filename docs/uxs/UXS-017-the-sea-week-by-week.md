# UXS-017 — The sea week by week

> **Status** · Draft v0.1 · 2026-12-29  
> **Visual fidelity** · Verified against prototype (the prototype's code and screenshots); read again against the built
> page at 1440 and 390 px  
> **IA anchor** · IA §surfaces/science · IA §url-structure  
> **Related PRD** · PRD-008  
> **Related ADRs** · ADR-027  
> **Related RFC** · RFC-022

## Why this UXS exists

A warm event is a shape that moves. The reader watches one stretch of sea week by week and sees where the warmth
stands and when it comes to a coast.

## Principles

- The map is the figure; the series under it is how it is moved.
- A colour is a class of difference from the usual, one degree wide; water near the usual is left uncoloured.
- The highest sampled week is named on the series, with its value and date.
- The page says to which day the values run, whose they are and that the edges are smoothed.
- With or without the values the page has one shape.

## Scope

In scope · the stage of a figure of type `map`.  
Non-goals · the frame around it (UXS-012); how the frames are computed (RFC-022).  
Boundary note · Behaviour rules belong in an RFC.

## Theme

The stage is a light plate on the dark page of Science (UXS-012).

## Tokens

### Inherited from IA

`--text-font`.

### Defined here

| Token | Value | Use |
|---|---|---|
| Plate | `#f5f0e4` | The ground of the stage |
| Cooler | three blues, the darkest the coolest | Water 1, 2 and 3 °C or more under the usual |
| Warmer | six from sand to dark red | Water 1 to 6 °C or more over the usual |
| Series | `#a5341f` | The series, its current week |

## Layout

| Region | Content |
|---|---|
| Tabs | The editions, the newest first and open |
| Map | Relief under the colours and land over them; the Equator dashed; the boxed coast; a few names |
| Read-out | The week, the coast's value, and whether it is preliminary |
| Legend | Cooler and warmer by class, the unit once, neither word broken |
| Series | The coast's value week by week: a line at nought, the highest value of the edition, the highest sampled week ringed and named, a tick a year, the shown week marked |
| Controls | The player's buttons (UXS-012) without its line: the series is the line |
| After the map | Each edition's heading and sentences; the credit, last day held, the smoothing and the dataset link |

At 640 px and less the map shows the eastern two thirds of its box, so that it stands about 240 px tall with the coast,
the islands and the warm tongue in it. Wider screens show the whole box.

## Component states

| State | Appearance |
|-------|------------|
| Default | The newest edition, its last week |
| Hover | A tab or control as the plate's text |
| Active | The chosen tab is raised with a firm top edge |
| Focus | A ring around the tab, the series or the control |
| Disabled | A step past the first or last week is faded and stays in place |
| Loading | The still stands in the map's room, with no controls |
| Empty | A figure has no empty state: with nothing to show it has no page |
| Error | A line under the still says that the values could not be loaded |

Without scripts the page is the loading state. With reduced motion there is no play button.

## Accessibility

The series is one slider over the weeks, moved by the arrows, page up and down (four weeks), home and end, and it says
the date and the value. The tabs take the arrow keys. The map has a text alternative; what it shows in words is in the
sentences.

## Acceptance criteria

- [ ] Nothing moves when the values arrive, at 1440, 760, 390 and 320 px.
- [ ] Nothing scrolls sideways.
- [ ] With scripts off the still and every sentence are on the page.

## Changelog

- v0.1 · 2026-12-29 · First contract.
