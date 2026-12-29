# UXS-011 — The Model view

> **Status** · Draft v0.1 · 2026-12-29  
> **Visual fidelity** · Verified against prototype (the built page, screenshots at 1440 and 390 wide, drawn by a
> software renderer; no phone)  
> **IA anchor** · IA §surfaces/atlas · IA §url-structure · IA §shared-tokens  
> **Related PRD** · PRD-004  
> **Related ADRs** · ADR-024  
> **Related RFC** · RFC-021 (loading, states and budget)

## Why this UXS exists

A craft model is the one place of the site where a reader turns a thing over. Its page has to say, on the same
screen as the picture, that the picture is a reconstruction and how sure each part of it is.

## Principles

- The disclosure stands above the model, not behind a button.
- Every part a reader can see is also a line of text, with its confidence, size and sources.
- With no model drawn, the page is whole: a still picture and the text.
- The furniture is quiet: one row of camera buttons under the stage, one card beside it.

## Scope

In scope · the model page at `/atlas/asset/{id}/model`: head, stage, camera row, confidence legend, part card,
parts list, about and sources; the Model tab of the entry panel (with UXS-002).  
Non-goals · the craft itself, which is content; views beyond the craft and its parts.  
Boundary note · What the camera does, when the viewer is fetched and what it costs belong in RFC-021.

## Theme

Dark, as the site. The stage keeps its own dark studio ground; the Studio camera preset gives it a pale one, and
only the stage changes.

## Tokens

### Inherited from IA

`--bg`, `--ink`, `--muted`, `--rule`, `--accent`, `--field`, `--drawer-bg`, `--radius-img`, `--gutter`, the
display, text and mono faces.

### Defined here

| Token | Value | Use |
|---|---|---|
| Stage ground | a radial gradient, `#2b2f35` to `#17191e` to `#0c0d10` | behind the still and the model |
| Confidence, measured | `#2fbf9f` | dot, legend square, tint |
| Confidence, maker's figure | `#9b7bea` | the same |
| Confidence, drawn from a plan | `#5b86f5` | the same |
| Confidence, seen in photographs | `#f2b12e` | the same |
| Confidence, not documented | `#e2468f` | the same |

A colour never stands alone: its word stands beside it.

## Layout

```text
wide (900px and up)                         narrow
+----------------------------------+        +------------------+
| back link, title, configuration  |        | back, title,     |
| disclosure, review line          |        | disclosure       |
+----------------------+-----------+        +------------------+
| stage                | part card |        | stage            |
|                      | (chosen)  |        +------------------+
+----------------------+-----------+        | line, buttons    |
| line, camera buttons, tint       |        +------------------+
| legend (tint on)                 |        | parts, about,    |
| parts, about, sources            |        | sources          |
+----------------------------------+        +------------------+
                                             part card: a sheet
                                             above the bottom bar
```

| Region | Rule |
|---|---|
| Column | 1200px at most, `--gutter` at the sides |
| Stage | wide: the viewport less 22rem, between 24rem and 46rem high; narrow: 56% of the viewport's height, and the still alone keeps a 4:3 frame |
| Part card | wide: 21rem beside the stage, which narrows for it; narrow: fixed above the bottom bar, at most 40% of the height, scrolling inside |
| Parts | one disclosure per system with its count; inside, a grid of cards at least 19rem wide |
| About, sources | a text measure of 72 characters |

## Component states

| State | Appearance |
|---|---|
| Default | The model in its first camera preset, its line under the stage, the camera row with the first preset filled |
| Hover | A camera button and a part's button keep their outline; the model's cursor is a grab hand |
| Active | The chosen preset and the pressed tint button: ink fill, ground-coloured words. A chosen part's card and list entry take the accent border |
| Focus | The site's focus ring: 2px `--accent` |
| Disabled | None: a control that cannot work is not shown. A part that is not drawn has no show button |
| Loading | The still with the line "Building the model from its parts list." |
| Empty | An asset with no craft model has no Model tab and no page |
| Error | The still with one line that says the model could not be drawn, or that the browser has no WebGL 2 |

With no script the page is the still and the text, with no line and no camera row.

## The part card

The part's name, what it does, "our reading of the photographs" where that is so, then a table (confidence, size,
count, material, finish, what it is part of, what it is made with) and "Sources and accuracy", open. The close
button is 44px square at the top corner.

## Accessibility

- The camera buttons, the tint button, every system's disclosure and every part's button are reached by keyboard;
  Escape closes the card, and closing it gives the focus back.
- The stage is an image with a label; what it shows is in the text of the page.
- With reduced motion nothing turns by itself and the camera moves at once.
- Targets in the camera row are 44px high; a part's button is 36px.

## Acceptance criteria

- [ ] The disclosure is read before the model on both widths.
- [ ] No sideways scroll at 390px.
- [ ] Every part of the model is in the page with scripts off.
- [ ] Every confidence colour has its word beside it.
- [ ] A browser without WebGL 2 shows the still, the line and the text.

## Changelog

- v0.1 · 2026-12-29 · Written from the built page.
