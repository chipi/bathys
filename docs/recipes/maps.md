# Maps

## Why this exists

A map is a claim about where things are, and a reader believes it more readily than a sentence. Bathys draws its
own, in code, to the standard of a locator or thematic map in a National Geographic or Oceanographic magazine: one
subject, an honest projection, quiet land, few labels, each in its place. This page says how, so that a map made next
month by another hand reads like one made today. An image model is never asked for a map: it misplaces continents.

## Which recipe

| What is wanted | Recipe | Drawn |
|---|---|---|
| A small map or thematic figure inside a page | this one | live, by the page's code |
| A locator card, or a picture of one place, a region, the world or a route | [Map plates](map-plates.md) | once, from a spec, by a tool outside this repository |
| A time series, a depth diagram or a section through the sea floor | [Plate charts](plate-charts.md) | once, the same way |

The rules below on borders, names and what may never be mapped hold for every map. A plate has its own projection,
colours, labels and coastline, in its recipe.

## Where it began

The first map made by it is the reef belt in "Where reefs can grow". The route maps of Atlas feature articles
([UXS-001](../uxs/UXS-001-atlas-feature-article.md)) are older than this page and do not yet follow all of it.

## Quick reference

| I need | Projection | Centre | Coast |
|---|---|---|---|
| A world map: a belt, a latitude, a share of the ocean, a worldwide distribution | Equal Earth | 155° E, unless that puts the subject at the edge | 1:110m |
| A regional map, a sea or a coast, up to about 90 degrees across | Lambert azimuthal equal-area | the middle of the subject | 1:110m from about 60 degrees across; finer below |
| A polar subject | Lambert azimuthal equal-area | the pole | 1:110m or finer |
| A route or migration up to about 90 degrees long | Lambert azimuthal equal-area | the middle of the route | as a regional map |
| A route that goes round much of the world | Equal Earth | so that the route does not cross the map's edge | 1:110m |
| "Where on Earth is this?" beside a regional map | Orthographic, as a small globe | the regional map's centre | 1:110m |
| Depth against distance | not a map: a section, drawn as the other science diagrams are | | |

| Thing | Where |
|---|---|
| The base data, its source and terms | `web/src/lib/maps/` and its `README.md` |
| Projections | `web/src/lib/maps/project.ts` |
| The frame of a world map: water, land, tokens, print | `web/src/lib/components/science/WorldMap.svelte` |
| Re-project after a change | `node scripts/maps_base.mjs` |

Equal Earth is built. The azimuthal and orthographic projections are added to `project.ts`, each with its test,
by the first map that needs them; their formulas are [below](#formulas).

## The rules

### One map, one point

Write the map's point as one sentence before drawing anything ("the belt where shallow reef corals mostly live lies
between these two latitudes"). Everything on the map serves that sentence. What does not is left out, however true
it is. If the sentence names no place, extent or direction, there is no map to make.

### Projection

- **Never Mercator** for a thematic map. It enlarges land and sea more the further they are from the Equator, so
  Greenland looks as large as Africa, which is about fourteen times its size. A reader compares areas whether asked
  to or not.
- **World: Equal Earth** (Šavrič, Patterson and Jenny, 2018). It keeps areas true, which a map about how much of the
  ocean something covers needs; its parallels are straight lines, so a latitude argument reads across the page; its
  outline shows that the Earth is round. The National Geographic Society has used the Winkel Tripel for general world
  maps since 1998, after the Robinson; both trade a little area for shape, and the Winkel Tripel curves the parallels.
  Bathys's world maps argue about latitude and area, so they take Equal Earth.
- **Centre on 155° E by default.** An ocean site does not cut the Pacific in two. The edge then falls at 25° W, in
  mid Atlantic, clear of Africa, South America and Iceland. It does cross Greenland.
- **Move the centre when the subject would sit on the edge.** Anything drawn within 20 degrees of the cut, or across
  it, asks for another central meridian, chosen so that the cut falls in water far from everything drawn: 60° W,
  for one, holds the four great upwelling coasts together. The new view goes into `worlds.ts`, and its caption
  names its centre.
- **Regional and polar: Lambert azimuthal equal-area**, centred on the subject. Areas are true and shapes are
  nearly so close to the centre. North is up at the centre; the map is never turned.
- **Globe: orthographic.** It is a picture of the Earth, for finding a place, not for comparing anything. Never put
  data on it that the far side or the foreshortened rim would hide.
- **Great circles are curves.** The shortest way between two places is sampled every 2 degrees or less and
  projected point by point. It is never one straight stroke between two distant points, on any projection.

### Water is the figure

On most maps the land carries the information. Here the ocean does, so the usual order is turned over: water is the
dark, deep ground that holds the lines, marks and words, and land is a single quiet grey that says where you are.
The tokens are those of [UXS-007](../uxs/UXS-007-science.md) and live in `WorldMap.svelte`:

| Role | Value | Contrast |
|---|---|---|
| Water | `#0a2233` | the ground |
| Land, one flat fill | `#5f7480` | 3.3:1 against water |
| Coast | the edge of the fill; a stroke only where two fills of one colour meet | as the land |
| Edge of the world | `--ink` at 0.24 | decoration only |
| Subject line or mark | `--accent` over a casing of water 4.5 units wide | 9:1 against its casing |
| Reference line (Equator, tropics, graticule) | `--ink`, dashed, 1.2 units | 14:1 against water |
| Label | `#d7e3ea` with a casing of water 3 units wide | 12:1 against water |
| On paper | water white, land `#8a8a8a`, words black, subject `#5a3f00` | land 3.4:1 |

- Every shape needed to read the map is at least 3:1 against what it lies on, every word at least
  4.5:1. A land fill at 2:1 on a dark ground is a fault, and so is a label over a bright area with no casing.
- No texture, relief, gradient or shadow on the land, and no photograph under labels. Depth tints of the sea floor
  belong on a map only when depth is its point, as two or three steps of the water's own hue.

### How much coastline

- The line is as detailed as the map can show and no more. At 1:110m a world map is right; a map 60 degrees across
  is at the limit; anything closer needs Natural Earth's 1:50m land, added and recorded as the 1:110m file is
  (`web/src/lib/maps/README.md`).
- Thin the projected line to 0.25 units of the frame and write coordinates to 0.1. Do not smooth it into curves or
  add detail by hand: either is false precision.
- The 1:110m land leaves out most small islands, reef islands among them. An island the subject needs is added by
  hand as a dot with its name, from a position the article or a named source gives, and the caption says so. An
  island the subject does not need stays out.

### Borders and names

- **No political borders.** Bathys names seas, currents, ridges, trenches, islands and places. A country's name
  appears only where the article names it and the reader needs it to find the place. No claimed line, maritime
  boundary or disputed frontier is drawn.
- Every name is one the article uses, spelled as the article and the glossary spell it. An ocean's name may be added
  to orient the reader, spelled out whole.
- A sea with two names in dispute takes the article's name. If the article does not name it, neither does the map.

### Labels

Sizes are in units of a frame 360 wide: 13 units (class `cd-l`, which grows to 15 on a narrow phone, so that nothing
is under 12px at 320px). No label is smaller.

| What | Style | Placed |
|---|---|---|
| Ocean | italic, letter-spaced 0.12em | across its widest open water |
| Sea, gulf, strait | italic | inside the water it names, or beside it in open water |
| Current | italic | along its line (`textPath`), reading in the direction of flow where that stays upright |
| Ridge, trench, seamount | italic | along the feature |
| Island, place, station | upright | 4 units right of its dot; else left, above, below, in that order |
| Line of latitude | upright, "about 35° N" as the article hedges it | by its line, in open water |

- A water label is wholly in water. No label crosses a coast, another label or a line it does not name.
- Every label is at least 6 units inside the frame. A name cut at the edge ("Pacific Oce") is a fault: move it or
  drop it, never shrink it.
- Nothing sits under a title or a key.
- At most seven labels on a frame 360 wide, and at most three of them names of water. A map that needs more has two
  points, or wants to be a list.
- Test the placement, do not judge it by eye: `reefbelt.test.ts` asks, for each label's box at its widest type,
  that no corner or interior point of it is on land or outside the frame. Every map has the same test.

### Lines, points and areas

- **A recorded track** is a solid line. **A connection between recorded positions** is dashed, and the caption says
  that the way between them is not known. A generalised or typical route is dashed and called typical.
- **Direction** is a small arrowhead on the line, no more often than every 90 units.
- **A current** is drawn as wide as the others on the map unless a source gives it a measure; an arrow's thickness
  must not invent a volume.
- **A point** is a disc of radius 3.5 units with a casing of water; many points (floats, sightings) are radius 1.5
  with no casing, and the caption gives their number, date and source.
- **A range or area** is an outline with a light hatch, not a solid block, unless the source gives the area itself.
  A limit is a line, not a fill: a filled belt says the thing is everywhere inside it.
- **Sequential data** (more to less) is one hue whose lightness changes steadily, at most five classes. **Diverging
  data** (above and below a named value) is blue to orange with matching lightness on the two sides, never red
  against green, with the middle and the baseline named. Test each in greyscale: the order must survive.
- **A key** stands inside the frame, over water that carries nothing, with units. Where two kinds of mark exist they
  differ in shape or dash as well as colour. Prefer a label on the thing to a key.

### Graticule, scale and north

- Latitude lines are always shown where the argument is about latitude or climate, labelled. Otherwise no graticule,
  or a faint one every 30 degrees on a world map.
- A scale bar belongs only on a regional equal-area map up to about 30 degrees across, where one bar holds over the
  whole frame to within a few per cent. It is labelled in kilometres. Never on a world map.
- No north arrow: north is up, and on a world map north is not one direction on the page.
- A regional map carries an inset globe, at most a quarter of the frame's width, in open water, with its extent
  marked, unless the map shows coasts a general reader knows.

### What may be drawn

- Nothing the article does not state. A map adds positions and shapes of coast; it does not add findings.
- Every position and number comes from the article's own text, a place record's position, or a named source listed
  among the article's sources. The article's hedges stay ("about", "mostly", "as far as").
- **The position of a wreck or a war grave is never mapped.** A position the content withholds is never mapped,
  exactly or roughly. No coordinates of any wreck appear in a map, its data or its caption.
- A map here is not for navigation or for planning a dive, and nothing on it invites that use.
- What is schematic says "schematic" in its caption.

### Caption and words for those who do not see it

- The caption says what the map shows, then the projection and its centre, what was simplified or left out, and
  "Base map: Natural Earth". `WorldMap.svelte` adds that last part, so the content's caption holds only the claim.
- A named source for what is drawn on the base map is in the caption or the article's source list.
- The text alternative is the content's `alt` followed by the component's summary: what is shown, where, with the
  places named. A reader who hears it learns what a reader who looks learns, including what is between, beyond or
  missing where the map's point depends on it.

### Phone, desk and paper

- At 390px the subject is whole. Drop minor labels first (give them a class and hide it below 400px), then labels
  of the graticule; never a line, mark or name the point rests on.
- At 1440px the frame is at most 480px wide, as every diagram of its frame is.
- On paper a map is light: white water, grey land, black words. `WorldMap.svelte` does this.
- No sideways scroll at any width, and no hover: a map has one state.

## Steps

1. Write the point in one sentence, and list what will be drawn with the sentence or source behind each item. An
   item without one is struck out.
2. Choose the projection and centre from the [quick reference](#quick-reference).
3. For a world map, use `WorldMap.svelte` and put the layers on top as its children, placed with `worldFrame` from
   `#lib/maps/project.ts`. For another projection, add it to `project.ts` with a test, add the view to `worlds.ts`
   or a file beside it, extend `scripts/maps_base.mjs` to write its land, and give it a frame with the same tokens.
4. Wire it as every coded diagram is wired: the component in `web/src/lib/components/science/`, its words in
   `web/src/lib/strings/science.ts`, its name in `DRAWN` in `types.ts` and in `scripts/todo_list.py`, its entry in
   `Part.svelte`, a test of its own, a row in [UXS-007](../uxs/UXS-007-science.md) Figures. In the content, the
   article's `figs` entry under the same name has `alt`, `caption`, and empty `marks` and `keys`.
5. Look at it: `LOOK_OUT=<folder> make look PAGES="/science/<section>/<article>" WIDTHS="390 768 1440"
   SELECTOR="[data-diagram=<name>]"`, and print the page or emulate print. Open every picture and go through the
   list under Verification.
6. Have it checked by someone who did not make it.

## Formulas

On a sphere of radius 1, φ latitude, λ longitude from the central meridian, φ₁ the latitude of the centre, y up.

- **Equal Earth:** θ = asin(√3/2 · sin φ); x = λ cos θ / (√3/2 · dy/dθ); y = θ (A₁ + A₂θ² + A₃θ⁶ + A₄θ⁸), with
  A₁ 1.340264, A₂ −0.081106, A₃ 0.000893, A₄ 0.003796. The world is 2 × 2.7066 wide and 2 × 1.3174 high.
- **Lambert azimuthal equal-area:** k = √(2 / (1 + sin φ₁ sin φ + cos φ₁ cos φ cos λ)); x = k cos φ sin λ;
  y = k (cos φ₁ sin φ − sin φ₁ cos φ cos λ). The centre is at 0, 0; a point 90 degrees away is √2 from it.
- **Orthographic:** x = cos φ sin λ; y = cos φ₁ sin φ − sin φ₁ cos φ cos λ. A point is on the near side where
  sin φ₁ sin φ + cos φ₁ cos φ cos λ is not below 0; rings are cut there.

## Verification

The checker is not the maker. They name a reference map by its address, one that shows the same place or subject
from an agency, an institute or an atlas, and compare against it and against the article:

- Every item drawn has its sentence or source; nothing else is drawn; hedges are kept.
- Positions, shapes and directions agree with the reference. A current flows the right way; a point is on the right
  coast and in the right sea.
- No border, no wreck position, nothing that reads as a chart for navigation.
- No label cut, on a coast, on another label, or under 12px; at 320, 390, 768, 1440 and on paper.
- Land, lines and marks are 3:1 or more against what they lie on; words 4.5:1. The order of any colour scale
  survives in greyscale.
- The caption names the projection, what was simplified and the base map. The text alternative says what the map
  shows and names its places.
- `make web-check`, `make content-check` and `make release-check` pass.

## Troubleshooting

| What you see | What it means | What to do |
|---|---|---|
| A straight band or sliver across the whole map | a ring crosses the map's edge and was not cut | project through `cutRing`; the base data never crosses the antimeridian, so new data that does is split at 180 first |
| A hair of water down a continent | the data is split at 180° and the two pieces do not quite meet | the land is stroked in its own colour; do not stroke it in another |
| A lake or the Caspian is filled as land | the path is filled by the nonzero rule | `fill-rule: evenodd` |
| A coast cuts straight where the map's edge curves | long edges were projected by their ends only | densify before projecting |
| `project.test.ts` says the world file is not what the script makes | the projection or its settings changed | `node scripts/maps_base.mjs`, then prettier |
| A label's test fails | the water there is narrower than the words at their widest | move the label to other water, or to the other side of its line; never shrink it |
| The islands of the story are missing | 1:110m leaves them out | add them by hand with a source, or use finer data |
| The map is unreadable on a phone | too many labels, or detail the size cannot carry | drop minor labels, then make the extent smaller |
