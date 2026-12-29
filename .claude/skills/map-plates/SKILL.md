---
name: map-plates
description: Make a Bathys map plate, the finished atlas-style picture of one place or one fact about a place (an archipelago, a coast, a basin, a passage, a polar region), with real sea-floor relief, stepped depth tints, quiet land, placed labels and tapered arrows. Use when asked to "make a map of", "a plate for this entry", "show where it is", "map the route", "a map for this article", or to change the plate style.
---

# map-plates

Follow `docs/recipes/map-plates.md`; it fixes the layers, the colours, the labels, the arrows and the checks. Small
live maps inside a page are the other recipe, `docs/recipes/maps.md`.

In short:

The drawing is done by a tool outside this repository, from a spec. The recipe's "Make a plate" has the steps from
facts to a pushed picture.

1. Write the plate's one point in a sentence, and beside each thing to be marked its Atlas entry or named source.
   List the places marked, and name every place whose position is withheld and ask for a region map there.
2. Frame the smallest straight-edged rectangle that holds the point with sea around it. Never a curved edge, never a
   ruled black-and-white border.
3. Layers, bottom first: paper; stepped sea tints with strong sea-floor shading and soft depth lines; a data layer in
   classes if the plate shows a measurement; graticule; coast rings; land with shading and brown contours; coast
   line; movement; labels; plain double frame with ticks, scale bar and legend.
4. One red thing: the subject. Movement is a tapered arrow in sea ink that fades in from its tail, its width growing
   gently with the amount; never solid, red or white.
5. Labels: seas in spaced italic capitals, land in small sans capitals, towns with a dot, every one with a halo that
   reads over the relief; as many towns, bays and capes as fit without touching.
6. Look at full size and at 390 px; then someone else checks every position, name, figure and the `marks` list.
7. Store and record the picture, name it on its entry, then `make pictures-sizes`, `make content-check`,
   `make content-push`.

Traps:

- An image model never draws a map.
- No position the content withholds; no political borders; nothing invented.
- Two things only a person sees: a mission related to a withheld place, and a ring, frame or inset that gives a
  place away.
- The owner looks at pictures in the chat, not at pages: send the rendered plate itself.
- When a choice of form is open (an arrow, a colour), show several numbered options side by side on the same crop
  before changing the plate.
- Specs are kept with the tool's working files, outside this repository and the content folder, and relief and
  coast data never come into either; only the finished picture is kept, as our own work,
  with its sources in its record.

Kinds: a place plate; a locator card (about 440 px, the place's name, one subject, a world inset, no legend); a world
plate (Pacific-centred rectangle, one layer of fact); a route plate (tapered arrows, one each way); a sheet of small
plates (same area, several dates, same classes, a date over each). The recipe's "Kinds of plate" table has the
differences. Charts that are not maps are `docs/recipes/plate-charts.md`.
