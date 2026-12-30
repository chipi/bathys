# Ship model: how a ship is made

## Why this exists

A ship is longer than any diving craft, stands half under water and has rooms inside. This page is the way Calypso,
the first ship, was made, what was harder than a craft, and what the next ship can take over. The design is
[RFC-025](../rfc/RFC-025-ship-models.md); the model file is checked by `schema/model.schema.json`.

## Quick reference

| Step | What comes out |
|---|---|
| 1. Find drawings of the class | Lines: body sections, side view, deck plans, with a scale bar |
| 2. Trace and fair the hull | A grid of points, and a table of deviations |
| 3. Fit cameras to dated photographs | Places and sizes of the upper works, with their errors |
| 4. Write the parts | One table of sizes to a group |
| 5. Words, views and steps | The model file |
| 6. Check | Nothing through the planking, nothing floating, every frame within limits |

## Where drawings of ships are found

- Navy "booklets of general plans" of a class, scanned on the Internet Archive: side view, decks, holds, bridges,
  inboard profile and a few body sections. Read each item's terms; a drawing is studied, never shown.
- Maritime museums and their friends' societies sell plan sheets. A shop page states what a sheet shows.
- Model makers' plans, as drawings someone else has made from sources: a check, not a source.
- National archives hold lines plans of warships and of ships requisitioned in war.

## The hull

1. **Sizes first.** Take length, breadth, draught and the waterline's height from the plate of data, not from a
   scale bar: a photographed plate is stretched by some per cent, and not evenly.
2. **Each section** gets its own centre line and base line, as the paper is tilted. Trace the outer planking on both
   sides and take the mean: the difference of the sides is the measure of the picking.
3. **The side view** gives the stem, the stern, the keel, the rails and the decks' sheer; the deck plan gives the
   outline where no section is drawn.
4. **Fair row by row** along the ship with a curve that does not overshoot. State the error three ways: at the
   sections, with one section left out, and against the deck outline between sections.
5. Where no section is drawn (here forward of frame 14 and aft of frame 96), say that the error is larger.

## The upper works

- Pick photographs by date. A ship is rebuilt; a picture from before a rebuild is wrong.
- A broadside picture from far off is fitted with a plain affine map onto the side view. A picture from an angle
  needs a camera with a position, two angles, a roll and a focal length, fitted on points of the hull.
- Where two pictures disagree, ask what else decides: the reach of a crane settles where a load can stand.
- What no picture shows is left plain or left out, and the card says so.

## The parts

- `skin` for every surface; `rail` for rails; `compound` for a room or a machine. A room is one part, so that
  pressing it names it.
- A part that moves in a step is made once and moved. A machine with joints is drawn by one function of its joints.
- Interiors follow the class plans and say so.

## What was harder than a craft

- **No drawing of the ship herself.** A craft of record has reports with its sizes; a ship that was converted has a
  sister's plans below and photographs above.
- **Fairing.** A craft is turned solids; a hull is a surface that has to be found between few sections.
- **Size.** Lights, shadows, camera limits and the floor scale with the model. A phone needs its own directions.
- **Water.** A ripple drawn with a regular wave makes rings; smoothed noise, fading where it is finer than a pixel,
  does not. Under water the surface is not glass: past about 49 degrees from the upright it is a mirror, so a view
  from below looks up steeply, and a reviewer of water and light checks it.
- **Life.** A hull with houses looks like a toy until it has rails, ladders, hatches, ventilators, ropes and boats.
- **Thin places.** Anything inside is narrower than it looks near the ends: check it against the hull.

## What the next ship takes over

The `skin` and `rail` shapes, the sea, the views that open a model, the steps that move things, the row of ships, and
the order of work above. New per ship: the traced sections, the camera picks and the tables of sizes.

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
- The table of deviations is written with the model's notes.
- Nothing below deck stands outside the hull, and every part in the first view touches another.
- A look at every view and step at 1440 and 390 pixels wide, and one with no WebGL.
- An independent review records its findings before a release draws the model.

## Troubleshooting

| What you see | What it means | What to do |
|---|---|---|
| Thin dark or pale dashes low on the hull | something inside pokes through the planking | clamp it to the hull's half breadth there |
| Houses seem to float | the wall meets the deck with no edge | add a sill |
| The hull's seams vanish or flicker | the ribbons lie on the surface or on its inner side | set `centre` so that they are lifted outward |
| A picture's fit misses one point badly | the point is not what it was taken for | drop it and say so |
