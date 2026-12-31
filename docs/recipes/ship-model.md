# Ship model: how a ship is made

## Why this exists

A ship is longer than any diving craft, stands half under water and has rooms inside. This page is the way Calypso,
the first ship, was made, what was harder than a craft, and what the next ship takes over. The design is
[RFC-025](../rfc/RFC-025-ship-models.md); the model file is checked by `schema/model.schema.json`.

## Quick reference

| Step | In | Out |
|---|---|---|
| 1. Say what she looked like when | dated sources | a table, and the model's `as_on` |
| 2. Find drawings of her or her class | archives | plates with a scale bar |
| 3. Trace and fair the hull | points picked on the sections | `skin` rows and a table of deviations |
| 4. Fit cameras to photographs | points of the hull in each picture | places and sizes of the upper works, with errors |
| 5. Write the parts, words, views and steps | the above | `content/model/{id}.json` |
| 6. Render the two pictures | the running page | `still` and `side` |
| 7. Check and measure | the model and a build | no fault, and the numbers of this page |
| 8. Review | the running page | two records before a release draws her |

## What she looked like when

A ship is rebuilt many times, and a model is of one moment. Before any drawing is traced, a table is written, one row
to a dated change, each with its source:

| Date | What changed | Source |
|---|---|---|
| built | hull, rig, decks as launched | a ship register or navy record |
| a refit | what was taken off and put on | the owner's account, an enthusiasts' page |
| the model's date | nothing listed, or what | and whether the list is known to be complete |

The model's `as_on` is a date in that moment. A photograph from before a rebuild shows a different ship. Where no
picture shows the moment, the page says what it is worked out from, and no title, card or note claims another date.

## Where drawings of ships are found

- Navy "booklets of general plans" of a class, scanned on the Internet Archive: side view, decks, holds, bridges,
  inboard profile and a few body sections.
- Maritime museums and their friends' societies sell plan sheets. A shop page states what a sheet shows.
- National archives hold lines plans of warships and of ships requisitioned in war.
- Model makers' plans are someone's drawing from sources: a check, not a source.

## Rights

- A drawing or a photograph is studied. It is never shown, traced as an image or used as a surface. What goes into the
  model is sizes and places.
- Each item's terms are read before use, and no legal conclusion is drawn from a scan being online.
- No emblem, name mark or logo of an organisation. A name is lettered only where a dated picture shows where it stood.

## The hull

1. Take length, breadth, draught and the waterline's height from the plate of data, not from a scale bar: a
   photographed plate is stretched by some per cent, and not evenly.
2. Each section gets its own centre line and base line, as the paper is tilted. Pick the outer planking on both sides
   and take the mean: the difference of the sides measures the picking.
3. The side view gives the stem, the stern, the keel and the sheer; the deck plan gives the outline where no section
   is drawn.
4. Write the sections as metres and fair them:

   ```bash
   node scripts/ship/loft.ts sections.json > hull.json
   ```

   `sections.json` holds `stations`, each with its `x` and its section as `[half breadth, height]` points from the
   deck's edge to the keel, the stem and stern among them. `hull.json` holds the `rows` of a `skin` part and, for each
   inner station left out in turn, how far the fairing lies from it. The script's head gives the shapes.
5. State the error three ways: at the sections, with one section left out, and against the deck outline between them.
6. Where no section is drawn, say that the error is larger.

## The upper works

- Fit a camera to each dated photograph on points of the hull whose places are known:

  ```bash
  node scripts/ship/fit_camera.ts picks.json
  ```

  `picks.json` holds the picture's `size`, a rough camera place as `start`, and `points`, each a `pixel` and the place
  `at` which it is on the model. The answer is the camera and each point's miss in pixels; `seenAt` in the same file
  turns a pixel into a place on a plane. A broadside picture from far off needs no camera: a straight-line fit of
  pixel to place serves.
- Where two pictures disagree, ask what else decides: the reach of a crane settles where a load can stand.
- What no picture shows is left plain or left out, and the card says so. What is not seen is not added.
- A part is "seen" only where a named picture of her state shows the thing. The card's sources name that picture. A
  thing we add, and a mark of wear we draw, is "not documented", with what is invented named.

## The fields of a ship's model

A ship is a model like a craft, and these are the fields it needs beyond one.

| Field | What it holds |
|---|---|
| `lineup.kind` | `ship`: the page of models gives her a row of her own, and her first view is named "The ship" |
| `water.level` | the height of the sea's surface in the model's frame, the draught of its source |
| `water.line` | where the hull meets it on the starboard side, as `[x, z]`, for the wet edge |
| `presets[].water` | the view draws the sea |
| `presets[].open`, `without` | parts whose port side is taken away; parts left out |
| `presets[].tall` | a second direction where the stage is taller than wide |
| `step_parts` | pieces only a step of How it works shows; not listed, not counted |
| `explain.steps[].show`, `hide`, `shift`, `water`, `ring` | pieces added, parts taken away, a thing moved, the sea, a ring round a thing afloat |
| `size.inset` | a small drawing under the Size view, as SVG paths, with sourced lines of text |
| `parts[].explode`, `apart` | where each part goes, and in what stages; a deck's load rides with a carrier named for it |
| `parts[].cut`, `blueprint` | the plane that opens her, three views, sourced dimensions and the rooms' names (`cut_only`) |
| `still`, `side` | ids of the two pictures; the asset names the model with `model` |

Shapes a ship uses: `skin` for every surface, `rail` for rails, `compound` for a room or a machine, with `move` to set
one model's pieces into another. A room is one part, so that pressing it names it. A machine with joints is drawn by
one function of its joints, once for each pose.

The drawing shows its "Cutaway" control only where `blueprint.sections` names a part: an upright round one, such as a
well, is hatched where it is cut. A thing that stands outside the hull, as in an observation chamber under the bow, is
not put in the system "Below deck", which `check.ts` holds within the planking.

**The two pictures** are renders of the viewer, on a dev server. `still` is the first view on a 1400 by 1400 stage
with no ground of its own and no sea. `side` is the starboard side without perspective, cropped to the outline that
`web/src/lib/model/silhouette.ts` traces. Each gets a picture record with `no_master`, then `make pictures-sizes`.

## What the page must say

- What the hull comes from, and that her own lines were not seen if they were not.
- What is judged by eye, from pictures of which years, and which side is inferred.
- That the date shown is worked out, where no picture shows it.
- That interiors follow a class layout, where they do.
- What is not known and therefore not drawn.

## Limits, and how to measure them

The limits of [RFC-021](../rfc/RFC-021-craft-models-data-loading-and-views.md): 100 KB for a model's data file and
250 KB for the viewer's code, gzipped; 800,000 triangles and 1,000 draw calls in a frame.

```bash
make web-build                                     # prints the viewer's and each data file's size
make web-test                                      # bounds each model's worst frame, and prints it
npx playwright test -c stack/model.config.mjs -g {id}   # counts every frame in a browser
node scripts/ship/check.ts content/model/{id}.json # nothing through the planking, nothing floating
```

`check.ts` ends with `0 faults` when nothing below deck stands outside the `hull` skins and every part touches
another.

## What was harder than a craft

- **No drawing of the ship herself.** A converted ship has a sister's plans below and photographs above.
- **Fairing.** A craft is turned solids; a hull is a surface that has to be found between few sections.
- **Size.** Lights, shadows, camera limits and the floor scale with the model. A phone needs its own directions.
- **Water.** A ripple drawn with a regular wave makes rings; smoothed noise, fading where it is finer than a pixel,
  does not. Under water the surface is not glass: past about 49 degrees from the upright it is a mirror, so a view
  from below looks up steeply, and a reviewer of water and light checks it.
- **Life.** A hull with houses looks like a toy until it has rails, ladders, hatches, ventilators, ropes and boats.
- **Thin places.** Anything inside is narrower than it looks near the ends.

## What the next ship takes over

The `skin` and `rail` shapes, the sea, the views that open a model, the steps that move things, the row of ships, the
three scripts in `scripts/ship/` and the order of work above. New per ship: the picks, the tables of sizes and the
words.

## When she gets her scene

A ship in her place, on her day, is an underwater scene as well as a model: from above, and from below the surface.
The road is the underwater scene recipe (`docs/recipes/underwater-scene.md`, on its own branch as this is written):
one moment from a source, a water brief and a life brief, one sea seen from both sides, and two reviews on the
running scene. The model brings the hull, the waterline at its draught and the sea (`water`).

## Open points

- **A slow roll and a moving sea.** She and the water stand still. The viewer draws only when something changes, so
  motion needs a loop of its own, held still for a reader who asks for less motion.

## Verification

- `make content-check` and `make release-check` pass for the content.
- The table of deviations is written with the model's research notes.
- The commands under "Limits" show no fault.
- A look at every view and step at 1440 and 390 pixels wide, and one with no WebGL.
- An independent review records its findings before a release draws the model.

## Troubleshooting

| What you see | What it means | What to do |
|---|---|---|
| Thin dark or pale dashes low on the hull | something inside pokes through the planking | clamp it to the hull's half breadth there |
| Houses seem to float | the wall meets the deck with no edge | add a sill |
| The hull's seams vanish or flicker | the ribbons lie on the surface or on its inner side | set `centre` so that they are lifted outward |
| A picture's fit misses one point badly | the point is not what it was taken for | drop it and say so |
