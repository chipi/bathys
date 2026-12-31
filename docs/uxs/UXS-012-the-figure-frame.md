# UXS-012 — The figure frame

> **Status** · Draft v0.3 · 2026-12-31  
> **Visual fidelity** · Verified against prototype (the four prototype figures, read as code and screenshots); the frame
> itself is read against the built depth column and dive  
> **IA anchor** · IA §surfaces/science · IA §url-structure · IA §shared-tokens  
> **Related PRD** · PRD-008  
> **Related ADRs** · ADR-027  
> **Related RFC** · RFC-022 (data of the figures that load it)

## Why this UXS exists

Four figures share one page shape, one set of controls and one set of states. A reader who has moved one knows how to
move the next.

## Principles

- The figure is the page. Nothing beside it competes for width.
- Every control is a plain control of the browser, at least 44 px high and wide where a finger taps it.
- Nothing moves until the reader asks.
- What the figure says in colour or position it also says in words.

## Scope

In scope · the page of a figure (heading, stage, controls, source notes, sources folded shut), the card a piece shows,
and the states.  
Non-goals · the stage of any one figure, which has its own contract.  
Boundary note · Behaviour rules belong in an RFC.

## Theme

The page stands on the dark ground of Science (IA §shared-tokens). A stage may carry its own ground, as the depth
column does.

## Tokens

### Inherited from IA

`--bg`, `--ink`, `--muted`, `--rule`, `--accent`, `--link`, `--display-font`, `--text-font`.

### Defined here

| Token | Value | Use |
|---|---|---|
| `--ifig-control` | 44px | Smallest side of a control |
| `--ifig-width` | 720px, 1100px for a stage with a panel beside it | Widest stage |

## Layout

| Region | Content |
|---|---|
| Head | The trail back to Science, the title as the page's one `h1`, one or two paragraphs |
| Stage | The figure |
| Controls | The scrubber, play or step buttons, the read-out |
| After the stage | The source notes; the numbered sources, folded shut under their count; Cite |

The card a piece shows: the still on a tinted ground, the title, one line and one link. It is one block, never wider
than the text column.

## What is shared and what is a figure's own

Shared, for every figure: `Frame.svelte` (head, notes, folded sources, the states), `FigureCard.svelte`
(the card that a science article, a mission or a story shows), `play.ts`, the release filter, the address and the
budget check. `Player.svelte` (the line of a figure's time with its depth drawn, its stops, the step before and after and play; it
draws and reports, and the figure holds the time and the play) and
`Alternative.svelte` (the content as a folded list) are for every figure after the depth column.

A figure's own: its `type` with its fields in the content schema, its content rule, its view and the loader that builds
it, its search text and the pictures it claims. The depth column keeps its rail and read-out inside
`Column.svelte` and takes the player's buttons alone. A figure that fetches data needs the Loading and Error states with its still, and its data counted by
the budget.

A figure drawn from data says under its sentences the last day its values reach, "Data to <date>.": with the values
loaded it follows the dataset's credit, and until then, as without scripts, it stands alone with the day of the still.
No figure says when it was checked.

## Component states

| State | Appearance |
|-------|------------|
| Default | The stage drawn, controls at rest |
| Hover | A button's border on a light stage turns dark red, `#8e2b19` |
| Active | A pressed control is filled |
| Focus | A ring outside the control or the label: 3 px `#1b6fd1` on a light stage, 2 px `--accent` on the dark page |
| Disabled | A step button with nowhere to go is faded and stays in place |
| Loading | A line saying the figure is loading; no figure built from files has this state |
| Empty | A figure has no empty state: with nothing to show it has no page |
| Error | A line saying the figure could not load, above what the page holds of it |

A figure's page without scripts is the Default state with no controls.

## Accessibility

Controls are native buttons and a native range input with a name and a value in words. The stage's text is real text in
reading order. Contrast of text on its ground is at least 4.5:1. With reduced motion there is no auto-advance: step
buttons stand where play stood. The decorative marks and lines are hidden from a screen reader.

## Acceptance criteria

- [ ] One `h1`, and the trail leads back to Science.
- [ ] Every control is reached and worked by the keyboard and shows its ring.
- [ ] At 390 px nothing scrolls sideways.
- [ ] With scripts off the whole content of the figure is there.
- [ ] A release shows no page, card or link for a figure with no recorded review.

## Changelog

- v0.3 · 2026-12-31 · No line says when a figure was checked. A figure drawn from data says, under its sentences,
  the last day its values reach: "Data to <date>.".
- v0.2 · 2026-12-29 · The dive on a section (UXS-014): shared range and folded list, a wider stage, cards on missions and
  stories.
- v0.1 · 2026-12-29 · First contract, with the depth column.
