---
name: maps
description: Make or redo a Bathys map (a world map, a locator, a route, a thematic map) drawn in code on Natural Earth's coastline, with the projection, colours, labels and checks of the maps recipe. Use when asked to "make a map", "add a locator map", "map the route", "we need a map here", or "redo the map".
---

# maps

For maps drawn live by a page's code. A rendered picture (a locator card, a plate, a section, a chart) is made from a
spec by a tool outside this repository: follow the `map-plates` or `plate-charts` skill for it. The table "Which
recipe" in `docs/recipes/maps.md` chooses.

Follow `docs/recipes/maps.md`; it chooses the projection and fixes the colours, the labels and the checks. The worked
example is the reef belt: `web/src/lib/components/science/ReefbeltDiagram.svelte`, on the frame `WorldMap.svelte`,
with its test `reefbelt.test.ts`.

In short:

1. Write the map's point in one sentence, and beside each thing to be drawn the article's sentence or the named
   source. Draw nothing without one.
2. Projection: the world is Equal Earth centred on 155° E, moved only when the subject would sit on the edge; a
   region, a pole or a short route is Lambert azimuthal equal-area; a globe locator is orthographic. Never Mercator.
3. Water is dark and carries the information, land is one quiet grey at 3:1 or more. Use the frame's classes, not
   colours of your own.
4. At most seven labels, water names italic and wholly in water, everything 6 units inside the frame. Test the
   placement against the drawn land.
5. Look at 320, 390, 768, 1440 and on paper (`make look`, and print emulation). Then someone else checks it against
   a reference map named by its address and against the article.

Traps:

- An image model never draws a map.
- No political borders. No position of a wreck or a war grave, and none the content withholds.
- A limit is a line, not a filled belt. A connection between two recorded positions is dashed and said to be one.
- The 1:110m coast has no small islands: add by hand, with a source, only those the point needs.
- A change to `project.ts` or `worlds.ts` needs `node scripts/maps_base.mjs`; the test fails until then.
- Only Equal Earth is built. Another projection is added to `project.ts` with its test, from the recipe's formulas.
