# UXS-015 — The sea year by year

> **Status** · Draft v0.1 · 2026-12-29  
> **Visual fidelity** · Verified against prototype (the prototype's code and screenshots); read again against the built
> page at 1440 and 390 px  
> **IA anchor** · IA §surfaces/science · IA §url-structure  
> **Related PRD** · PRD-008  
> **Related ADRs** · ADR-027  
> **Related RFC** · RFC-022

## Why this UXS exists

Forty years of one sea are read at once. The reader sees each year as a line, and where one year stands among them.

## Principles

- Every year is on the chart. None is folded into a band.
- One year is drawn in red, at most one more beside it; the rest recede, darker the later they are.
- The page says that every day is counted, to which day, and whose data it is.
- With or without the values the page has one shape.

## Scope

In scope · the stage of the figure The sea's surface, year by year.  
Non-goals · the frame around it (UXS-012); how the values are computed (RFC-022).  
Boundary note · Behaviour rules belong in an RFC.

## Theme

The stage is a light plate on the dark page of Science (UXS-012).

## Tokens

### Inherited from IA

`--display-font`, `--text-font`.

### Defined here

| Token | Value | Use |
|---|---|---|
| Plate | `#f5f0e4` | The ground of the stage |
| Chart ground | `#fbf8f0` | Under the lines |
| Decades | `#b9cbd6` 1980s, `#93b0c4` 1990s, `#6b91ad` 2000s, `#4b7496` 2010s, `#2c4a66` 2020s | A year's line |
| Chosen year | `#a5341f` | Its line, name and value |
| Compared year | `#7a4a2c` | Its line and value |

## Layout

| Region | Content |
|---|---|
| Tabs | The three seas |
| Chart | Temperature by day of the year, one line a year, months below, a vertical hair at the day read |
| Read-out | The date and value, the difference from the middle of the 1980s, the compared year's value |
| Key | The shades of the decades |
| Controls | The player (UXS-012) with each year's average as its line, so labelled, and a tick each ten years; a small "compare with" control in its row |
| After the chart | Each sea's heading and sentences; the area, credit, last day held, preliminary note and dataset link |

## Component states

| State | Appearance |
|-------|------------|
| Default | The newest year in red, its last day read |
| Hover | A tab or control as the plate's text; the hair follows the pointer over the chart |
| Active | The chosen tab is raised with a firm top edge; play is filled while the years run |
| Focus | A ring around the tab, the chart or the control |
| Disabled | A step past the first or last year is faded and stays in place |
| Loading | The still stands in the chart's room, with no controls |
| Empty | A figure has no empty state: with nothing to show it has no page |
| Error | A line over the still says that the values could not be loaded |

Without scripts the page is the loading state. With reduced motion there is no play button.

## Accessibility

The chart is one slider over the days of the year, moved by the arrows, page up and down, home and end, and it says the
date and value. The tabs take the arrow keys. Every claim is a sentence of the page.

## Acceptance criteria

- [ ] Nothing moves when the values arrive, at 1440, 760, 390 and 320 px.
- [ ] Nothing scrolls sideways.
- [ ] With scripts off the still and every sentence are on the page.

## Changelog

- v0.1 · 2026-12-29 · First contract.
