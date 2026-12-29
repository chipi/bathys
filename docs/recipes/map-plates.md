# Map plates

## Why this exists

A map plate is a finished picture of one place or one fact about a place, in the manner of a printed atlas plate:
paper ground, the sea floor in relief, quiet land, few and careful labels. It serves an Atlas entry, a mission, a
science article or a story. The style is fixed here so that every plate looks like a page of the same atlas, whoever
makes it.

The [maps recipe](maps.md) is where to start: it says whether a live figure, a plate or a chart is wanted. This
recipe covers the plate: a rendered picture, made once, recorded and shown like any other picture of ours.

A plate is drawn from a spec, a file of data that says what the picture holds, by a tool that is kept outside this
repository. The writer supplies the facts and looks at what comes back; how the tool is run is documented with the
tool. A writer without it can still prepare and check everything below except the drawing itself.

## Quick reference

| Question | Answer |
|---|---|
| What is it for | One place, coast, basin, passage or polar region, and one point about it |
| Shape | A straight-edged rectangle. Never a curved map edge |
| Ground | Warm paper, `#f5f0e4`, with a little grain inside the map only |
| Sea | Real relief: stepped blue tints by depth, hill shading of the sea floor, a soft line on every depth step |
| Land | Paper-warm tint that deepens with height, hill shading, brown contour lines |
| Coast | A dark hairline, with three faint rings in the water beside it |
| Frame | A plain double line. Degree ticks and labels in the margin. No ruled black-and-white border |
| Labels | Seas in spaced italic capitals; land in small sans capitals; towns with a dot; every label with a halo |
| The subject | One red, `#c2452d`: an open ring and a bold serif name, with one small line of fact |
| Movement | A tapered arrow in sea ink that fades in from its tail |
| Relief and depths | NOAA ETOPO1, public domain |
| Coast and names | Natural Earth 1:10m, public domain |
| Drawn by | A tool outside this repository, from one spec for each picture |
| Never | An image model drawing a map; a withheld position; a political border; an invented feature |

## Kinds of plate

| Kind | What it is | What differs |
|---|---|---|
| Place plate | One archipelago, coast, basin, passage or polar region, about 950 px wide | The full plate as below |
| Locator card | The small "where is it" map on an Atlas entry, about 440 px wide | A short kicker and the place's name only; one subject; a handful of towns; a small world inset with the area marked in red; no legend and no note |
| World plate | The whole ocean, centred on the Pacific, as a rectangle from about 68° S to 78° N | Coarser relief; land contours every 1,000 m; no coast rings; ocean names only; one layer of fact (a belt, a field in classes, an area in the subject's red) |
| Route plate | A migration or a voyage | The route as tapered arrows, one for each direction where both are travelled; the ends marked as subjects; the note says whether the route is a recorded track or schematic |
| Sheet of small plates | The same area on several dates, two to a row | No labels beyond the first plate; a bold serif date over each; one legend and one note for the sheet; identical classes on every plate |

A world inset on a card or a plate is a rectangle of land and sea with the plate's area as a red box, or a red ring
when the area is too small to show as a box. Antarctica is left out of it.

## The plate, layer by layer

Drawn in this order, bottom first.

1. **Paper.** `#f5f0e4` for the whole picture.
2. **Sea tints.** Steps at 200, 500 and every 500 m to 6,000 m, then every 1,000 m. Colours run from `#e9f0ee` at the
   surface through `#cbdde4` (1,000 m), `#adc7d7` (3,000 m), `#8caec6` (5,000 m) to `#385f87` (10,000 m),
   interpolated between the named steps.
3. **Sea-floor shading.** Light from the north-west at 45 degrees. It is strong on purpose: this is an ocean atlas,
   and the structure of the floor is the picture. Darkening is held to about a quarter, lightening to about a
   twelfth.
4. **Depth lines.** One on every step, in `#567c98` at about a tenth strength, twice that at each 1,000 m, slightly
   blurred. They are felt more than read.
5. **Data, when the plate shows a measurement.** Drawn in classes with a legend, never as a continuous smear: a
   temperature anomaly in six warm steps from `#f6e3c4` to `#96281f`; sea ice in white. The sea-floor shading stays
   visible through it.
6. **Graticule.** Hairlines at about an eighth strength, every 1, 2 or 5 degrees by the size of the area.
7. **Coast rings.** Three thin rings at about 2.4, 5.2 and 8.6 px from the coast, in `#3f6788` at falling strength,
   over a faint pale glow.
8. **Land.** Tint from `#ece3cd` at the shore to `#d6be96` on the heights; hill shading; contour lines in `#80603e`,
   every fifth one heavier. The interval is chosen so that an island shows its shape: 100 m for a small island,
   250 m for a coast, 500 m for a mountain chain. An ice sheet is drawn pale with blue contours.
9. **Coast line.** `#4a5358`, 0.7 px.
10. **Movement and routes.**
11. **Labels.**
12. **Frame, ticks, scale bar, legend.**

## Labels

- Seas, gulfs, straits and oceans: serif italic capitals, letter-spaced by about a fifth of their size, in
  `#2c4a66`, with a pale blue halo. 15 px for the plate's main sea, 10.5 to 12 px for the others.
- Countries and islands: sans capitals, medium weight, lightly spaced, in `#4a463b`, with a paper halo.
- Towns: a 2 px dot and the name in 9.5 px sans. Capes and small islands: 9 px serif italic.
- The subject: an open red ring, the name in bold serif, and at most one line of fact under it in small sans.
- Every label has a halo strong enough to read over the relief. A name that cannot be read is moved or left out.
- Labels are placed where there is room, largest features first, and none touches another, the scale bar or an
  arrow. Towns, bays and capes come from Natural Earth by rank; a plate carries as many as fit without crowding.
- Nothing is labelled that the plate's point does not need or a reader would not look for.

## Movement

A flow or a route is a tapered arrow: a thin tail widening a little towards a swept head, following the curve of
the passage. It is filled with the sea-name ink `#2c4a66`, clear at the tail and full at the head. Its width grows
with the amount it stands for, gently: the largest is about three times the smallest. Its figure stands beside it
in the same ink.

An arrow drawn by hand along a passage is schematic, and the note under the plate says so. A solid block arrow, a
red arrow and a white arrow are all wrong here: the first sits on top of the map, the second shouts, the third
vanishes.

## What may be drawn

- A position comes from its Atlas entry or a named source, rounded as the entry rounds it. A position the content
  withholds (a wreck, a grave, a nursery, a nesting or gathering place) is never drawn, and no plate helps to find
  one.
- Depths and heights are the data's. The note says that depths are generalised and that the plate is not a chart
  for navigation.
- A measurement names its product, its date and its baseline in the note.
- No political borders. Country names are for orientation only.
- Nothing is invented: no feature, name, route or number without a source.

## Around the map

Above: a kicker in small red capitals (the section and the region, or "Live sea" and the date), a serif title, and
two or three lines that say the plate's one point. Below: the depth or data legend at the left, then one or two
lines of sources in small grey sans. A scale bar sits in a corner of the map on a pale panel.

## Make a plate

1. **Gather what the writer supplies**, before anything is drawn:

   | What | What it holds |
   |---|---|
   | The point | One sentence that says what the picture shows |
   | The facts | Every position, name and figure to be on it |
   | The sources | Beside each fact, its Atlas entry or named source; a position is rounded as the source rounds it |
   | The marks | Every Atlas place the picture marks or outlines as a spot: a ring, an area, a leader, an end of a cut |
   | The places withheld | Every place in view whose position the content withholds, whether or not it is the subject. Each is named, and for each the writer asks for a region map: the region drawn, no point marked, `region_only` |
   | The words | The title, the lines above and the note below the map, the caption and the text alternative (`alt`) |

   While gathering, note two things that no tool and no check can see, for the reader to judge: whether a mission the
   picture will be shown on is related to a withheld place, and whether a ring or a frame gives a place away
   ([what only a person can see](#what-only-a-person-can-see)).

2. **Write them into the spec** and frame the smallest straight-edged rectangle that holds the point with sea around
   it. Specs are kept with the tool's working files, outside this repository and outside the content folder, whose check
   refuses a folder it does not know.
3. **Draw it.** The tool gives back the picture, served and lossless, and the picture's record. What the record says
   of a map is `map`, `marks`, `region_only` (only where no point is marked), `alt` and `caption`; the caption names
   the data. A refusal or a failed check from the tool is put right in the spec, not worked around.
4. **Look at it** at full size and at 390 px wide. Fix what collides, what cannot be read, what is empty and any name
   that was left out for want of room but is needed, and draw again.
5. **Have it read** by someone who did not make it. The reader opens the sources and checks every position, every
   name and its spelling, every figure and sentence, the `marks` list against what the picture shows, and the two
   things under [what only a person can see](#what-only-a-person-can-see). The reader writes
   `{research}/YYYY-MM-DD-plates-<id>-review.md` and edits nothing. The maker applies it, draws again, and a changed
   picture is looked at again by the reader.
6. **Place it** as [below](#put-it-on-an-entry), run `make pictures-sizes` and `make content-check`, commit in each
   clone, and `make content-push` ([working here](working-here.md)).

A stored, checked picture stays until a new drawing of it has been looked at and checked again.

### What only a person can see

A tool that draws and a check that reads records see what the spec and the record say, not what the picture gives
away.

- **A mission related to a withheld place.** A spec names places, not the missions that will show its picture.
  Before a map goes on a mission, read the mission's relations, from both sides. Where any related place has
  `no_position`, the map marks no point and is `region_only`. The content check refuses one that is not so recorded;
  that the picture really marks no point is the reader's look.
- **Whether a shape gives a place away.** A ring centred on the position, a frame centred on it or drawn tight round
  it, an inset, the end of a line or a label set beside it can each say where the place is, with no point drawn. A
  region is drawn wide enough, and off centre enough, that the position cannot be read from it. A town dot, a leader
  line or a very small region can mark a point as surely as a ring.

## Put it on an entry

A plate or a card is shown on a place or a mission by the entry's `maps` field (ADR-026), and on a science article as
one of its figures.

1. **Name it.** The id is `map-card-<entry id>` for a locator card, `map-<name>` for a plate and `section-<name>` for
   a section. No entry has that id.
2. **Store it.** The served file is `{pictures}/img/maps/<id>.jpg`, the full plate as rendered and never cropped. Its
   master, the lossless render, goes in the masters clone at `masters/img/maps/<id>.png`.
3. **Record it** in `{content}/pictures.json`:

   ```json
   "map-card-example": {
     "file": "img/maps/map-card-example.jpg",
     "title": "Locator card: Example Reef",
     "author_or_credit": "Bathys",
     "licence": "CC BY 4.0",
     "licence_id": "CC-BY-4.0",
     "licence_url": "https://creativecommons.org/licenses/by/4.0/",
     "source_page_url": "",
     "own": true,
     "map": true,
     "marks": ["example-reef"],
     "caption": "Where it is: Example Reef. Map by Bathys. Data: NOAA ETOPO1 and Natural Earth, public domain.",
     "alt": "Locator map of an example sea. A red ring marks Example Reef, north of two named islands.",
     "sha256": "…",
     "bytes": 1,
     "master": { "sha256": "…", "bytes": 1, "kind": "generated" }
   }
   ```

   - `map: true` marks every plate, card and section: Credits lists it under Bathys maps.
   - `marks` lists every Atlas place the picture marks or outlines as a spot: a ring, an area, a leader, an end of a
     cut. A locator card marks its own place. Look at the picture and list them all: what is left out, no check finds.
   - `region_only: true` says the map shows a region and marks no point. Only such a map has an empty `marks`.
   - `alt` says what the picture shows and marks: its words are pixels, so a reader who cannot see them has only
     this. `caption` names the data.
4. **Add its narrow file, where it has one** (ADR-028). A locator card's words are small on a phone, so it may be
   drawn a second time for one: larger words, the same places marked, and no name the wide map lacks. The served file is
   `{pictures}/img/maps/<id>-narrow.jpg`, about 1,080 px wide, its master `masters/img/maps/<id>-narrow.png`, and the
   record holds it:

   ```json
   "narrow": {
     "file": "img/maps/map-card-example-narrow.jpg",
     "sha256": "…",
     "bytes": 1,
     "master": { "sha256": "…", "bytes": 1, "kind": "generated" }
   }
   ```

   Write the record's `alt` so that it is true of both files, naming only what both show. Only where no one text is,
   give `narrow` an `alt` of its own.
5. **Make its sizes:** `make pictures-sizes`, which sizes the files that a record names.
6. **Name it on the entry:** `"maps": ["map-card-example"]`, at most two, the locator card first. Never as `pic`, in a
   gallery or as a `hero`, which crop it.
7. **A withheld position.** No map marks a place with `no_position`, on any page. Such a place, and a mission related
   to one, names only a map with `region_only`. Set it only after looking at the picture: no mark, ring, frame or
   inset may give the place away.
8. `make content-check`, then look at the entry at 1440 and 390 px and open the map at full size.

### On a science article

A science article shows a map as a figure. Record it as above, without steps 4 and 6, then write in the article:

```json
"figs": {
  "passages": {
    "picture": "map-example",
    "alt": "Map of an example sea. Two arrows show water going south through a named strait.",
    "marks": [],
    "keys": [],
    "caption": "The ways through the example sea. Map by Bathys. Data: NOAA ETOPO1 and Natural Earth, public domain."
  }
}
```

and `"fig": "passages"` on the part that shows it. An article has at most three figures, at most two of them generated explainers, and a part one. The key is a
name of your own, not that of a diagram drawn by code (`DRAWN` in `web/src/lib/components/science/types.ts`). `alt`
and `caption` are the article's own words: the record's are not read there. The figure's `marks` are numbered discs
on the picture, not the record's `marks`. The page links a figure whose record says `map: true` to the stored file.

**A figure added to a reviewed article is reviewed before it lands**, as the
[content pipeline](content-pipeline.md#3-apply-the-review) says for added passages: the reviewer reads the new `alt`
and `caption` and what the picture itself says against the article and its sources; the review opens with that scope
and names and links the earlier full review; the pack gets its "Review applied"; the article's `reviewed` then names
the new review.

## Verification

- No curved edge, no ruled border, no label unreadable over the relief, no label on another.
- The sea floor's structure is visible everywhere, including under a data layer.
- The subject is the only red thing.
- Every arrow is tapered, in sea ink, fading in from its tail.
- The note names each data source and says what is schematic.
- On a sheet of small plates the classes and the frame are the same on every plate.
- Sea ice and an ice sheet are told apart: sea ice white, the ice sheet a pale blue-grey with contours.
- A name on a warm data layer carries a warm halo, on bare sea a cool one.
- No withheld position appears.

## Troubleshooting

| What is seen | What to do |
|---|---|
| Islands look empty | Lower the contour interval until each island shows its shape |
| The sea looks flat | The relief is too coarse for the area: fetch it at full resolution |
| Lines in the water feel hard | Lower their strength before removing them; the rings beside the coast go first |
| A data layer hides the sea floor | Lower its opacity until the shading shows through |
| Too few names | Allow a lower rank of town and cape; add bays and straits by hand, with a source |
| Names crowd the subject | Remove the nearest names; the subject wins |
| The tool refuses a point | The place's position is withheld: show its region, and leave it out of `marks` |
| A source file the tool needs cannot be had | Stop and try later; do not take the data from another place |
