# RFC-021 — Craft models: how they are stored, loaded and drawn

> **Status** · Draft v0.11  
> **TA anchor** · TA §components/craft-model · TA §contracts/curated-files · TA §constraints/performance-gate ·
> TA §constraints/webgl2-with-fallback  
> **Related** · [ADR-024](../adr/ADR-024-craft-models-are-a-view-on-the-atlas-asset.md),
> [ADR-018](../adr/ADR-018-independent-review-is-the-release-gate.md),
> [ADR-019](../adr/ADR-019-content-is-files-in-two-families.md), PRD-004, UXS-011  
> **Closes into** · ADR-025 (pending)  
> **Closing slice** · S2, the review and publication of the first craft  
> **Why this is an RFC** · How a craft reconstruction is stored, loaded and drawn on a phone, within a budget and
> without a graphics card, has plausible alternatives and no measurement on a phone.

## The question

[ADR-024](../adr/ADR-024-craft-models-are-a-view-on-the-atlas-asset.md) decides that a craft model is a view of
the asset's entry. It leaves open what a model is as a file, what a page loads and when, what a reader without a
graphics card gets, how large and how fast it may be, and in which order further views arrive.

## Use cases

A reader on a phone opens the Trieste, turns her over, presses a part and reads what it is and how that is known.
A reader with a keyboard or a screen reader steps through the parts on the stage. A reader without WebGL 2, or with
scripts off, reads what the model is and what of it is invented under a still picture, a link from its sources. A writer adds a
craft without changing code.

## Goals

- One file per craft, checked by a schema and by the content check, holding nothing a page does not render.
- The disclosure is in the prerendered page, and the sources are prerendered one link from it.
- Every part is reached without a pointer.
- No page but a model page fetches the 3D code.
- A new craft needs no change of code.

## Constraints

Own origin only; prerendered pages; WebGL 2 with a fallback; every fact has a source; a release refuses what has
no review (ADR-018); right-to-left layout through logical properties.

## Proposed approach

**The data.** `content/model/{id}.json`, with `{id}` the asset's, of the written family, checked by
`schema/model.schema.json`. The asset names it with `"model": "{id}"`. A model holds its sources, its parts with
their shapes and positions, its finishes and its colours. The shapes are parameters of a small set of solids
(turned profiles, lofted hulls, boxes, tubes, rings), so no mesh file is stored or fetched.

**The page.** `/atlas/asset/{id}/model` is prerendered with the title, the disclosure, a still of the model, the
short account of the model and one line to the sources. They are listed, with the counts of parts by confidence and
the colours and finishes, on a prerendered page of their own, `/atlas/asset/{id}/model/sources`, under the same
release rule. It lists no parts: a reader meets
a part by choosing it on the craft. The stage takes the keyboard, the arrow keys step through the parts in the order
of their systems, and each part's card is read out. The geometry data is a second prerendered file,
`/model/{id}.json`, fetched only when the scene starts; the viewer is reached by a dynamic import from the stage
component alone. A list of every part under the stage, and the craft coloured by how each
part is known, are a writer's tools, built only when `BATHYS_MODEL_PARTS=1` is set, and never into a release.

**The dive.** A model may hold a `scene`: the figure of a section whose stops and timeline it follows, so that one
list serves both, the missions whose day it is, its still, and its water (colours and daylight by depth), floor, silt,
flakes and camera. A lamp part may say its strength, beam and direction. The page
`/atlas/asset/{id}/model/dive` is prerendered with the still and every stop in words. The diver is part of the viewer's
one module, fetched from a model's stage alone; it holds no time, and draws the minute the page gives it. The scene
reads a stop's recorded pressure and works out none. A scene carries its own review record, apart from its model's, and a
release draws none without it. It may also describe the views from inside (a window, a cabin, a drawing through a
hatch) and what each stop shows that its words do not carry (what drifts, living light, the hatch).

**The bottom.** A scene may draw the floor where the craft was in place of the flat one (`bottom`). The craft stays
at the origin and the site moves and turns round it. The only light there is the craft's lamps, and each colour falls
off at its own rate along the way out and back; the outside view, which nobody had, takes a way back no longer than
the way out, and a dim fill the page names. Floor, chimneys and animals are worked out from the file's few numbers,
the same at every visit, and a test tries every animal's place against floor, chimneys and fallen blocks over a
minute. The water moves for twelve seconds after a stop is reached or the picture is touched, then rests; with
reduced motion it does not move.

**States.** The stage carries `data-state`: `still`, `loading`, `ready` or `failed`. WebGL 2 is tested before the
viewer is fetched. With reduced motion the scene loads with no turning on its own and no camera flight. A lost
context or any fault returns to the still, with one line. Until a model is drawn the page names the craft's main
parts in words, a dozen at most, listed by the model file (`principal`). The still is the first view with no ground
of its own, so that nothing moves when the model starts.

**The budget.** No frame passes a limit. The first limits are loose and are set again when the view is measured:

| Item | Limit until measured | Held by |
|---|---|---|
| Three.js and the viewer's code, gzipped, loaded on model pages only | 250 KB | the build |
| One craft's data file, gzipped | 100 KB | the build |
| Triangles of any one frame, every pass | 800,000 | the tests |
| Draw calls of any one frame, every pass | 1,000 | the tests |
| Device pixel ratio | at most 1.5 on a small screen, 2 otherwise | the viewer |
| Turning the craft on a mid-range Android phone | 30 frames a second | by hand |

A change to the craft needs four passes over it: the contact shadow, the light's shadow, the depth of the soft
shade and the picture. One frame draws two of them at most, so the change takes three frames, two of them off
screen. A turning frame draws two. The unit tests bound what a frame can draw from the model itself, and the browser
spec counts every frame at the graphics context.

**The drawing.** A blueprint is not stored as lines: the browser builds the craft and draws a line where the part or
the direction of its surface changes on the screen, so that one file gives the craft and its drawing, the cutaway and
the part under a press. It is held to the same limits. One pass marks each part's number, its normal and, with it,
what is in front; no second pass draws the craft for the hidden lines. A frame draws the craft for one view, so the
sheet comes to rest in three frames, and a chosen part draws the craft not at all. A test runs the drawing of every
model on a card that only counts, on the sample and on the real content.

A drawing is to be on the screen within the critical 6 s of a slow phone. It is built a part at a time, so that the
page answers meanwhile, and it finds its sharp edges by numbers, where Three.js names every corner with text.

**Views, in order.** V1 holds four craft, the Trieste, the JIM suit, DEEPSEA CHALLENGER and Alvin, each with all six
views; version 1.1 adds Shinkai 6500 as the fifth (ADR-024, ADR-029, ADR-030). The craft with its parts first; then taking it apart, size, how it works, a blueprint, and
the dive or the walk. The schema's list of views grows with each, so a file cannot name a view the site lacks.

## Alternatives considered

- **A mesh file (glTF) per craft:** a model made in a tool carries no sources or confidence per part, and its
  size is fixed by the export and not by the screen.
- **The geometry inlined in the page:** the page would carry the craft twice for a reader who never turns it.
- **A static sub-site or an iframe:** its own shell, head and focus order.
- **One route per view:** nearly identical pages; a view is chosen by a query instead.
- **The model kept in the public repository:** content is private (ADR-020).

## Trade-offs

A shape built from parameters is coarser than a sculpted mesh, and building it costs time on the phone at each
visit. The budget limits are loose, so they catch growth and prove nothing about speed.

## Open questions

- What the craft costs on a mid-range phone, above all the surfaces whose wear is computed per pixel.
- The limits, once measured.
- Whether the data file is split when a second view adds its story.

## Closing evidence

The built sizes of the viewer's code and of each craft's data, the triangles and draw calls the running scene
reports, screenshots at 1440 and 390, the run with no WebGL, and one run on a mid-range Android phone by the
owner. Available at the gate of S2.

## How this closes

Into ADR-025: the file shape, the loading, the fallback and the measured budget.

## Links

[ADR-024](../adr/ADR-024-craft-models-are-a-view-on-the-atlas-asset.md) · [the technical
reference](../adr/BA_TA.md)
