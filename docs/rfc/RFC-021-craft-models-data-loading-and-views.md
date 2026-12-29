# RFC-021 — Craft models: how they are stored, loaded and drawn

> **Status** · Draft v0.1  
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
A reader without WebGL 2, or with scripts off, reads the same parts and sources under a still picture. A writer
adds a craft without changing code.

## Goals

- One file per craft, checked by a schema and by the content check, holding nothing a page does not render.
- The parts, what they do and their sources are in the prerendered page.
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

**The page.** `/atlas/asset/{id}/model` is prerendered with the title, the disclosure, a still of the model, every
part grouped by system with its confidence word, size words and citations, the finishes and the sources. The
geometry data is a second prerendered file, `/model/{id}.json`, fetched only when the scene starts. The viewer is
reached by a dynamic import from the stage component alone.

**States.** The stage carries `data-state`: `still`, `loading`, `ready` or `failed`. WebGL 2 is tested before the
viewer is fetched. With reduced motion the scene loads with no turning on its own and no camera flight. A lost
context or any fault returns to the still, with one line.

**The budget.** The build fails when a size limit is passed, and the tests when the triangles or the draw calls
are. The first limits are loose and are set again when the view is measured:

| Item | Limit until measured |
|---|---|
| Three.js and the viewer's code, gzipped, loaded on model pages only | 250 KB |
| One craft's data file, gzipped | 100 KB |
| Triangles in the scene | 800,000 |
| Draw calls of a frame while turning, shade included | 1,000 |
| Device pixel ratio | at most 1.5 on a small screen, 2 otherwise |
| Turning the craft on a mid-range Android phone | 30 frames a second, measured by hand |

**Views, in order.** The craft with its parts first; then taking it apart, size, how it works, a blueprint, and
the dive or the walk. The schema's list of views grows with each, so a file cannot name a view the site lacks.

## Alternatives considered

- **A mesh file (glTF) per craft:** a model made in a tool carries no sources or confidence per part, and its
  size is fixed by the export and not by the screen.
- **The geometry inlined in the page:** the page would carry the craft twice for a reader who never turns it.
- **A static sub-site or an iframe:** its own shell, head and focus order.
- **One route per view:** nearly identical pages; a view is chosen by a query instead.
- **The model kept in the public repository:** content is private (ADR-020).

A frame after a change (the first, a new view, a tint, a chosen part) also redraws the cast shadow and the
contact shadow, and costs about twice a turning frame. Whether the limits hold for it too is open.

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
