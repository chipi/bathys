# UXS-016 — The craft side by side

> **Status** · Draft v0.1 · 2026-12-29  
> **Visual fidelity** · Drafted from textual descriptions; looked at as built at 1440 and 390 px  
> **IA anchor** · IA §surfaces/atlas · IA §url-structure  
> **Related PRD** · PRD-004  
> **Related ADRs** · ADR-024  
> **Related RFC** · none: the page loads no data

## Why this UXS exists

A craft is hard to size from its own page. Stood together at one scale, the machines say at a glance how large each is
beside the others and beside a person.

## Principles

- One scale for everything on the page, and one line that all of it stands on.
- Large drawings, few words, nothing in boxes.
- Nothing needs a script: every craft, figure and link is there without one.

## Scope

In scope · the page `/atlas/models`.  
Non-goals · the Model view and its other views (UXS-011).  
Boundary note · Behaviour rules belong in an RFC.

## Theme

The dark ground of the Atlas.

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--gutter`.

### Defined here

| Token | Value | Use |
|---|---|---|
| Outline | `#7f8d96` | The diver, and a craft with no picture or whose picture has not arrived |
| Rim | pale `rgb(205 225 235)`, about 1 px | Round every drawing, so that a whip aerial and a guide rope show on the dark |
| Ground line | white at 0.28 | The line they stand on |
| Metre | the widest craft fills what the other columns leave, 56 px at most; 30 px in the narrow row | Every width and height on the page |

## Layout

| Region | Content |
|---|---|
| Head | Breadcrumb, title, one line on what is shown |
| Row | The craft in colour, largest first, then one diver with fins; under each its name, its length or height, year and the depth reached with where, and "See the model". Metres first, feet in brackets, never broken |
| Scale | A bar of a round length, labelled, drawn with the same metre |
| Narrow screens (899 px and less) | The row, starting at the small end, scrolling inside its own frame. A switch, "One under another", stacks them at one scale, largest first |

A craft is here when its model exists. Its picture is the model's side picture, a view from the right without
perspective, cut to the outline; a model with none stands as its outline.

## Component states

| Component | Default | Hover | Active | Focus | Disabled | Loading | Empty | Error |
|---|---|---|---|---|---|---|---|---|
| Craft, the whole of it a link | in colour | a little brighter; the others at 0.4; its name underlined | as hover | as hover, with an `--accent` ring from the keyboard | none | the outline stands until the picture has arrived | no model: the page does not exist | a missing picture leaves the outline |
| Link to the model | `--accent`, underlined | as the site's links | as hover | the site's ring | none | none | none | none |
| Switch (narrow) | unchecked: the row | none | checked: stacked | the browser's ring | none | none | none | none |

## Accessibility

- Each outline has a text alternative naming the craft; each picture its own.
- Each craft can be reached and lit by keyboard; a touch lights it as focus does.
- Targets are at least 44 px high; the scrolling frame is reachable by keys.
- Motion stops under `prefers-reduced-motion`.

## Acceptance criteria

- [ ] All drawings and the scale bar share one metre at any width.
- [ ] No sideways scroll of the page at 390 px in either layout.
- [ ] Without script every name, figure and link is read.

## Changelog

- v0.1 · 2026-12-29 · The page.
