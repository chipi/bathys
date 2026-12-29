# ADR-024 — Craft models are a view on the Atlas asset, drawn with Three.js, and are part of V1

> **Status** · Accepted  
> **Date** · 2026-12-29  
> **Decider** · the owner (2026-12-28 and 2026-12-29)  
> **TA anchor** · TA §components/craft-model · TA §stack  
> **Related RFC** · [RFC-021](../rfc/RFC-021-craft-models-data-loading-and-views.md) (storage, loading, views and
> the budget), which stays open  
> **Records** · D305, D322, D323 and D333 of the owner's decisions

## Context

Some machines of the Atlas are better understood as objects than as pictures: how large the float of a
bathyscaphe is beside its sphere, where a diver's arms bend. Bathys has no surface for that. Its one 3D engine
draws a globe ([ADR-001](ADR-001-globe-engine-cesiumjs.md)), and the V1 scope note
([ADR-011](ADR-011-v1-scope.md)) places 3D models after V1.

## Decision

1. A craft model is a **Model view on the asset's own Atlas entry**, at `/atlas/asset/{id}/model`, with a tab of
   the entry's panel that leads to it. There is no section of its own, and no address outside the Atlas.
2. It is drawn with **Three.js**, `three` 0.164.1 pinned exactly, with its type declarations, `@types/three`,
   pinned, at build time only. Both are served from the site's own address, and only a model page fetches them.
3. **V1 holds three craft models:** the bathyscaphe Trieste as she dived on 23 January 1960, the JIM suit and
   DEEPSEA CHALLENGER, each with all six views: the craft, taking it apart, size, how it works, a blueprint and the
   dive, for the JIM suit the walk. Other craft models come after V1.
4. **Craft models are part of V1.** V1 is not released until each of the three, with its views, has passed its
   review. This amends the scope note.
5. A craft model is written content: sourced per piece, with a `reviewed` record, and released under
   [ADR-018](ADR-018-independent-review-is-the-release-gate.md). An unreviewed model has no page, tab, data file
   or credit line in a release build.
6. Lettering on a model is drawn as the photographs show it, company logotypes included.
7. Where a scene quotes people who were there, it uses short attributed quotations: one or two sentences, with the
   speaker, the publication and the year.

**A reading note on ADR-001.** Its decision stands: CesiumJS draws the globe and the explorer. Its line on glTF
models concerns models placed on the globe. A page that shows one craft is not that, and a later globe model can
be exported from the same data.

**The amendment to ADR-011.** Its rule that no Lab item is in V1 is untouched. Its line placing 3D models after V1
concerns the Globe and models made by others. Bathys's own craft reconstructions on Atlas pages are in V1.

## Rationale

A reader who wants to see a machine is already on its entry, so the view belongs there. A scene engine for one
object is a few hundred kilobytes, where the globe engine is more than a megabyte and built for a planet. The
models are Bathys's own drawings in code, so no third party's model and no licence stand between a reader and them.

## Alternatives considered

- CesiumJS for the craft as well: heavy for one object, and its materials and camera are made for a globe.
- A section of its own for models: a second home for each machine, with its own navigation and search.
- A 3D view inside the 520px panel: too narrow, and the panel also opens over the Globe, which would hold two
  WebGL contexts.
- Pictures of the model in the gallery only: shows no parts, no sources and no confidence.

## Consequences

Positive:

- A reader sees a craft whole, part by part, with how sure each part is.
- The viewer reads data only, so a new craft is content and not code.

Negative:

- A second 3D library stands in the project beside CesiumJS.
- V1 waits for the review of three craft models and their six views each.
- Whether a mid-range phone keeps up is not measured; RFC-021 holds that open.

## Implementation notes

`schema/model.schema.json`; `content/model/{id}.json` in the content repository; the asset entry's `model`
field; `web/src/routes/atlas/[kind]/[id]/model/`; `web/src/lib/model/`; the build's check of chunk sizes and
budgets, `web/scripts/model-chunks.mjs`.
