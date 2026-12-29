---
name: plate-charts
description: Make a Bathys chart in the plate's language, one of three kinds, a time series (a measure year by year or over a long record), a depth diagram (things placed at their depths) or a section (a cut through the sea and its floor). Use when asked to "chart this", "show the trend", "how has it changed", "how deep does it go", "draw a cross-section", "a cut through the trench", or to change how these charts look.
---

# plate-charts

Follow `docs/recipes/plate-charts.md`; maps are the sister recipe, `docs/recipes/map-plates.md`, and a chart borrows
its paper, type, frame, tints and its one red.

In short:

The drawing is done by a tool outside this repository, from a spec; the recipe's "Make a chart or a section" has the
steps. A section is recorded as a map (`map`, `marks`, `region_only`); a time series or a depth diagram is not.

1. Write the chart's one point; gather every figure with its source. A series worked out here keeps its script and
   output, and its note says product, days, area and weighting.
2. Time series, year by year: decades as bands with a middle line, the few years that matter as single lines, the
   latest in red. A long record: a filled area from zero, warm above and cool below, peaks named only past a stated
   mark.
3. Depth diagram: a banded column, things at their depths with leaders, labels alternating sides; dot for an animal,
   ring for people and craft, diamond for a place; two columns at two scales when the shallows crowd.
4. Section: banded water, shaded and engraved rock, A and B at the ends, a small plan plate showing the cut with A
   and B wholly inside it, and a true-scale strip under it with the stretch stated.
5. Look at full size and at 390 px; then someone else checks every figure and re-computes a series.
6. Store and record the picture, then `make pictures-sizes`, `make content-check`, `make content-push`.

Traps:

- A record that is not consistent over its length is not drawn as one series (a sea-ice field whose source changed).
- A grid smooths summits and narrow trenches: say so, and give the direct measurement beside the grid's figure.
- The text above the chart claims only what the chart shows.
- The owner looks at pictures in the chat: send the rendered chart itself.
