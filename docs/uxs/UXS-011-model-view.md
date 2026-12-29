# UXS-011 — The Model view

> **Status** · Draft v0.5 · 2026-12-29  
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
- A part is met on the craft, and its card says what it is, how sure that is and where it comes from. There is no
  list of parts: the owner keeps it as a tool of the model's writing, not of its reading.
- With no model drawn, the page still says what the model is: a still picture, the craft's main parts in words,
  its account and a line to its sources.
- Working matter stays off the reader's page. The model page says how many sources there are, in one quiet line;
  the list, the counts of how parts are known and the colours and finishes stand on a page of their own.
- The stage does not change when the model starts: the still is the first view on the same ground.
- The furniture is quiet: one row of camera buttons under the stage, one card beside it.

## Scope

In scope · the model page at `/atlas/asset/{id}/model`: head, stage, camera row, confidence legend, part card,
a short account and the line to the sources; the sources page at `/atlas/asset/{id}/model/sources`; the Model tab of the
entry panel (with UXS-002).  
Non-goals · the craft itself, which is content; views beyond the craft and its parts.  
Boundary note · What the camera does, when the viewer is fetched and what it costs belong in RFC-021.

## Theme

Dark, as the site. The stage keeps one dark ground in every view.

## Tokens

### Inherited from IA

`--bg`, `--ink`, `--muted`, `--rule`, `--accent`, `--field`, `--drawer-bg`, `--radius-img`, `--gutter`, the
display, text and mono faces.

### Defined here

| Token | Value | Use |
|---|---|---|
| Stage ground | a radial gradient, `#2b2f35` to `#17191e` to `#0c0d10` | behind the still and the model |
| Confidence, measured | `#2fbf9f` | dot, legend square, tint |
| Confidence, published figure | `#9b7bea` | the same |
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
+----------------------+-----------+        | line,            |
| line, camera buttons, tint       |        | buttons          |
| legend (tint on)                 |        +------------------+
| about, the line to the sources   |        | about, the line  |
+----------------------------------+        +------------------+
                                             part card: a sheet
                                             above the bottom bar
```

| Region | Rule |
|---|---|
| Column | 1200px at most, `--gutter` at the sides |
| Stage | wide: the viewport less 22rem, between 24rem and 46rem high; narrow: 56% of the viewport's height, in every state |
| Still | the first camera preset, square, with no ground of its own, fitted whole on the stage's: the craft stands where the model then draws it |
| The main parts | under the stage while no model is drawn: a heading, then each part's name over its one line, a dozen at most, in a measure of 72 characters |
| Keys line | across the top of the stage, and only while the keyboard is on it: how the arrow keys, Home, End and Escape work. It takes no room, and is the stage's description for a screen reader at all times |
| Part card | wide: 21rem beside the stage, which narrows for it; narrow: fixed above the bottom bar, at most 40% of the height, scrolling inside |
| About | a few plain sentences on what is reconstructed and invented, in a text measure of 72 characters; no counts and no list |
| Tint button | at the far end of the camera row, muted and underlined, with no outline until pressed |
| Line to the sources | where the list stood: "Sources (n)" in the stamp face, small and muted, a link; nothing else |
| Sources page | a 72-character column: the way back to the model, the heading, the craft's name, the review line, the counts of how parts are known, the numbered list with each entry's link to the source itself, colours and finishes, the cite block |
| Entry linked to | the list entry a card's link names stands below the site's head, on `--row-on` with an `--accent` outline |

## Component states

| State | Appearance |
|---|---|
| Default | The model in its first camera preset, its line under the stage, the camera row with the first preset filled |
| Hover | A camera button keeps its outline; the model's cursor is a grab hand |
| Active | The chosen preset: ink fill, ground-coloured words. The pressed tint button: an outline and ink words. The chosen part is lit on the craft, and its card stands |
| Focus | The site's focus ring: 2px `--accent`, round the stage as round a button |
| Disabled | None: a control that cannot work is not shown |
| Loading | The still with the line "Building the model."; the main parts stand until the model is drawn |
| Empty | An asset with no craft model has no Model tab and no page |
| Error | The still with one line that says the model could not be drawn, or that the browser has no WebGL 2, and the main parts in words |

With no script the page is the still, the main parts and the text, with no line and no camera row. Once the model
is drawn the main parts go: each is then met on the craft. A resized window keeps the camera where the reader put
it.

## The part card

The part's name, what it does, "our reading of the photographs" where that is so, then a table (confidence, size,
count, material, what it is part of) and "Sources and accuracy", folded until the reader opens it. A material is
said in words alone: the pages it comes from stand among the sources. A source is named by its short name and pages,
no more, and each name is a link to its entry on the sources page, in a new tab, so that the model keeps its view.
A part that is
not drawn says so and why. The close button is 44px square at the top corner.

## Accessibility

- The stage takes the focus once the model is drawn, and its description says which keys work. The arrow keys, Home
  and End step through every part, system by system; each part's name, place in the order, confidence, size and
  what it does are read out. Escape or the close button closes the card and gives the focus back to the stage.
- The camera buttons and the tint button are reached by keyboard and are 44px high.
- With reduced motion nothing turns by itself and the camera moves at once.
- Without WebGL 2 the parts are not chosen one by one: the main ones are named in words, with what the model is
  and its sources.

## Acceptance criteria

- [ ] The disclosure is read before the model on both widths.
- [ ] No sideways scroll at 390px.
- [ ] A reader's page holds no list of parts.
- [ ] Every part is reached from the keyboard and read out, and Escape returns to the stage.
- [ ] Every confidence colour has its word beside it.
- [ ] A browser without WebGL 2 shows the still, the line, the main parts, the account of the model and the line to
  the sources.
- [ ] The model page holds no list of sources; the sources page holds every one, with scripts off too.
- [ ] A source opened from a card leaves the card, the camera and the tint as they were.
- [ ] The ground and the craft's place do not change when the model starts.

## Changelog

- v0.5 · 2026-12-29 · The owner's decision: the colours and finishes and the counts move to the sources page; the
  "Invented here" paragraph, the Studio view and the card's finish and made-with rows go; a card's sources are
  folded and take the material's pages; the keys line shows on keyboard focus; the tint button is quiet.
- v0.4 · 2026-12-29 · The owner's decision: the list of sources leaves the model page for a page of its own. One
  line links to it; a card's source names link to their entries, in a new tab, and drop the note of what was taken.
- v0.3 · 2026-12-29 · The still is the first view on the stage's own ground, so that nothing jumps when the model
  starts; the narrow stage keeps one height. With no model drawn, the craft's main parts are named in words.
- v0.2 · 2026-12-29 · The owner's decision: the page has no list of parts; it is a writer's tool behind a build
  setting. The keyboard steps through the parts on the stage, which gains a line that says how. The word for a
  maker's figure is "published figure". The still is the Studio view.
- v0.1 · 2026-12-29 · Written from the built page.
