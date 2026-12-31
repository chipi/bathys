# UXS-011 — The Model view

> **Status** · Draft v0.16 · 2026-12-31  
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

In scope · the model page at `/atlas/asset/{id}/model`: head, stage, camera row, part card,
a short account and the line to the sources; the sources page at `/atlas/asset/{id}/model/sources`; the Model tab of the
entry panel (with UXS-002); the craft taken apart at `/atlas/asset/{id}/model/apart`; its size at `/atlas/asset/{id}/model/size`; how it works at `/atlas/asset/{id}/model/how`; its drawing at `/atlas/asset/{id}/model/blueprint`.  
Non-goals · the craft itself, which is content.  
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
| Confidence, measured | `#2fbf9f` | the dot beside the word on a part's card |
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
| disclosure                       |        | disclosure       |
+----------------------+-----------+        +------------------+
| stage                | part card |        | stage            |
|                      | (chosen)  |        +------------------+
+----------------------+-----------+        | line,            |
| line, camera buttons             |        | buttons          |
|                                  |        +------------------+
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
| Line to the sources | where the list stood: "Sources (n)" in the stamp face, small and muted, a link; nothing else |
| Sources page | a 72-character column: the way back to the model, the heading, the craft's name, the counts of how parts are known, the numbered list with each entry's link to the source itself, colours and finishes, the cite block |
| Entry linked to | the list entry a card's link names stands below the site's head, on `--row-on` with an `--accent` outline |

## Take it apart

A view of its own, for a craft whose model says how it comes apart. A line of two words under the title, the craft
and this view, leads from one to the other; the open one is underlined with `--accent`. The head holds the craft's
name and one line saying that the order and the directions are the drawing's own. The stage is the craft's, with its
part card beside it or above the bottom bar.

| Region | Rule |
|---|---|
| Line of controls | under the stage: the shared player, its line marked where each stage of the pull begins; no play button where motion is reduced |
| Layouts | two words, "Pulled apart" and "Laid out", the chosen one underlined; no boxed buttons |
| Frame | the craft fills the stage at every step of the pull; on an upright screen it is turned a little towards an end |
| Laid out | the page runs down: each system under its name, in groups of like size, each group at a scale of its own with a scale bar; a part's name on hover and focus, its card on a press, over the parts so that none moves |
| Moving | with motion the pull runs once by itself over 11 seconds; with reduced motion nothing moves until asked, and then at once |

## Size

A drawing on the stage's ground, with no 3D engine and no script needed. The craft is a flat light outline, traced
by the build from the model's own shapes; beside it stand things of known size in a dimmer ink, all to one scale, each
under its name. The person for scale is a diver standing with a pair of fins. Under the drawing: what is inside, to
the same scale, and where each size comes from, folded.

| Width | Rule |
|---|---|
| 900px and up | each name stands on the drawing |
| Narrower | numbers stand on the drawing, and the names are the numbered list under it |

## How it works

The craft at work, step by step, on the stage. At each step its shells thin or open, the liquids stand at their levels,
iron shot falls and bubbles rise, and the cut wall of the sphere is filled so that its thickness reads. Every sentence
is beside the stage with its sources folded; the drawing is called a diagram where it draws liquids.

| Region | Rule |
|---|---|
| Words | 900px and up: a 22rem column beside the stage, scrolling inside; narrower: under the stage |
| Line of steps | under the stage: the shared player with a mark for each step and no play button |
| Depth | a thin upright line at the stage's right edge, with a figure only where the sources give one |
| Moving | levels, shot and bubbles move while the view is on screen; with reduced motion each step stands at its end |
| With no model drawn | every step in words, one under another |

A craft whose working is not a matter of liquids is shown on the model itself: at each step some parts are seen
through and one is lit, a schematic stands over the words where the idea needs one, and there is no depth line.

## Blueprint

A drawing on dark paper: the side, the front and the top without perspective, sharp edges bright, hidden edges faint,
fittings whose mount is not documented dashed. Dimensions and leaders stand over it, each with the number of its
sources, and only where a source gives the figure. "Cutaway" opens the side on the centre plane, the cut walls hatched.
The seams between planks are a surface's finish and are not drawn. The views of the sheet arrive one after another. The names of what a cut shows stand on a small
sheet only where the cut side is seen alone, at 18 px to a metre or more.

| Region | Rule |
|---|---|
| Views | a row of words over the drawing, "Sheet" first, and "Cutaway" at the far end; underlined when chosen; no boxed buttons |
| Picture | as tall as the chosen views need, at most 80% of the screen; three views one under another under 700px |
| One view | the wheel looks closer once it has been pressed, and a drag moves it |
| A part | a press marks it in the accent and opens its card |
| Names that do not fit | a cut side too small for names numbers its places and names them under the drawing; a figure stood on end that would be cut off or lie over a view's name is left to the list |
| Under the drawing | the craft's name block; the figures in words and the sources of the numbers, both folded |

## The dive

A craft whose model describes its water has a second view, "The dive", at `/atlas/asset/{id}/model/dive`, reached
from the line of views under the title, from the asset's Model tab and from its mission.

| Region | Rule |
|---|---|
| Head | the way back to the craft, the heading, the craft's name and what of the scene is invented |
| Stage | the sea fills it: on a wide screen seen whole under the head (the viewport less 18rem, at least 32rem); on a phone the viewport less 9rem, between 34rem and 56rem |
| Water | blue where the day still reaches, darkening with depth, the colours the model's own. The craft is readable at every stop: a faint edge of light, illustration, finds it in the dark |
| At the floor | warm pools where the lamps point, and the raised silt lit from below |
| Depth | top right, clear of what the lamps light: the craft's side view, the depth in large tabular figures, under it the feet and, at a stop, the stop's recorded pressure; down the edge a slender scale with the zones of light and one small mark for Everest |
| An upright craft | the side view beside the depth keeps to 112px of height; on a phone the craft stands lower and to the left, clear of the depth; a bank of lamps throws one light and glows at each glass |
| Caption | over the foot of the stage: the stop's first sentence, and "More" for the whole stop with its quotation |
| Player | the shared one (`sea` skin): previous, play and next as small drawn buttons in 44px targets, the time, and the line of the dive as the range, its stops on it and the stop's name above the thumb |
| From the sphere | a switch at the top left, "From outside / From the sphere", and inside it "Window / Cabin". The window is one round port in the dark wall, with drifting matter and, where a stop tells of it, trails of living light; a stop seen through the hatch shows its drawing there; the cabin names its instruments on the picture. Each says what it is, above the caption. Drag or the arrow keys look about |
| A walk on the floor | where coral stands by the craft: at its stop the craft's arm hangs, reaches out and closes on a stalk, and rings of blue light set out from the jaws and die over three minutes; with reduced motion the arm holds the stalk and the rings stand lit once |
| Turned by hand | on a walk the picture turns as far as it can without going under the floor or above the surface, into the craft or what stands by it, or, on a phone, losing the craft |
| At rest | a walk's water moves while something is under way, then stands until the picture is touched; scrolled out of sight it is not drawn |
| Below | every stop in words: title, time and depth, the whole text and its quotation; then what the views from the sphere are, each also said over the stage while its view is open |

While it plays, the buttons and the line stand back after three seconds and return on a movement, a key or a touch;
the time and the stop's name stay. With reduced motion there is no play and nothing drifts: the steps and the range
move the day. A day that no source gives times to shows no clock and no play, only the steps. Without WebGL 2 or with scripts off the still of the scene and the stops in words stand. On a phone the
player is one row.

## Component states

| State | Appearance |
|---|---|
| Default | The model in its first camera preset, its line under the stage, the camera row with the first preset filled |
| Hover | A camera button keeps its outline; the model's cursor is a grab hand |
| Active | The chosen preset: ink fill, ground-coloured words. The chosen part is lit on the craft, and its card stands |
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
- The camera buttons are reached by keyboard and are 44px high.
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
- [ ] A source opened from a card leaves the card and the camera as they were.
- [ ] The ground and the craft's place do not change when the model starts.

## Changelog

- v0.16 · 2026-12-31 · The drawing of a long hull: no plank seams, and room names on a cut side seen alone. The
  sheet's views arrive one after another. A walk on the floor: the arm that reaches, the limits of turning by hand,
  and when the water rests.
- v0.15 · 2026-12-31 · No review line on the Model view or its sources page.
- v0.14 · 2026-12-30 · The dive of an upright craft: its marker, its place on a phone, its bank of lamps.
- v0.13 · 2026-12-30 · A day with no times: steps alone.
- v0.12 · 2026-12-29 · The dive: a second view of a craft, its water, player and depth.
- v0.11 · 2026-12-29 · The drawing, on a page of its own.
- v0.10 · 2026-12-29 · Under the views of a craft, a link to the craft side by side (UXS-016).
- v0.9 · 2026-12-29 · The view of how a craft works, on a page of its own.
- v0.8 · 2026-12-29 · The view of how big a craft is, on a page of its own.
- v0.7 · 2026-12-29 · The view that takes the craft apart, on a page of its own.
- v0.6 · 2026-12-29 · The owner's decision: a reader is offered no colouring by confidence; each part's card says
  its confidence. It is a writer's tool, as the parts list is.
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
