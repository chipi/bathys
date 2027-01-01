# PRD-001 — Globe

> **Status** · Draft v0.6 · 2027-01-01  
> **Sources** · BA-02 §3, ADR-011, the owner's decisions D2, D8, D15, D17 to D20, D29, D30, D32, D35, D51, D57, D59,
> D93, D95, D105,
> the mock-up (`web/mockup/explore.html`, the globe on `index.html`)  
> **Audiences** · curious-non-specialist, diver, student-researcher (PA §audiences/curious-non-specialist, PA §audiences/diver, PA §audiences/student-researcher)  
> **Promises** · a-way-down, the-ocean-today, evidence-on-every-claim (PA §promises/a-way-down, PA §promises/the-ocean-today, PA §promises/evidence-on-every-claim)  
> **Principles** · depth-is-literal, honest-about-limits, wonder-not-alarm (PA §principles/depth-is-literal, PA §principles/honest-about-limits, PA §principles/wonder-not-alarm)  
> **Why this is a PRD** · A person who has no question yet finds one by looking at the planet, and follows it down into the water.

Nadia has a free quarter of an hour and no question. The Atlantic fills her screen, the Mid-Atlantic Ridge running
down the middle of it like a seam. A handful of points glow on the water, each with a name. One says Lucky Strike.
She presses it, and a small card opens: a picture, the name, and one line that says black smokers stand 1,700 m down.
She did not know she wanted to know that. Now she wants to see it.

## The problem

The ocean is usually shown from the top: a blue field between the continents, with labels. Its mountains, its depth
and the difference between the water at the surface and the water a kilometre down are invisible. The things worth
caring about (a wreck, a vent field, a strait where two seas pass each other) live in separate articles with nothing
that says where they are in relation to one another. A curious person has no place to start unless they already know
the name of what they are looking for.

## The experience

The Globe is one screen: the planet, lit so that the seafloor's shape shows, with the site's top bar above it and no
footer below it. It opens with the highlights on: one of each kind of wonder, among them the Thistlegorm wreck, a
reef, the hammerheads of Cocos Island, the Challenger Deep, the Strait of Gibraltar, a marine heatwave, a float at
work and an institute ashore. The wrecks, reefs and vents are the chosen ones that have an entry to open. Six buttons
turn the planet: to the Atlantic, the Americas, the North Pacific, the South Pacific, the Indo-Pacific and Africa.

Pressing anything on the planet opens the same small card: a picture, what kind of thing it is, its name and one line.
One button on it opens the entry itself, the very panel the Atlas shows, over the Globe, with the planet still behind
it: the text, the pictures, every figure and the sources. A place's panel also says what is happening above it today,
what has happened there and how many records it holds. Closing it leaves her where she was. An event, which has a
page of its own, is opened there instead. There is no second, shorter description of anything. Where the whole of a
kind is on the planet as a layer, a quieter link on the card, "Show all", switches it on; where it is not, there is no
link.

Nadia zooms. From 700 km the Azores stand up out of the seafloor; from 30 km she is looking at Pico and Faial. The
screen always says how high she is and how much the relief is exaggerated, and offers the true scale. Then she presses
"Go below the surface". The sea closes over her and the ridge stands around her, its valleys and slopes drawn from the
seafloor grid that the caption names. What the water itself is doing down there, its temperature and currents depth by
depth, comes after V1.

A panel of layers sits beside the planet, in five groups: highlights; the ocean now (temperature, anomaly,
heatwaves, bleaching alerts, currents, events); life (biodiversity, chlorophyll, protected areas); the seafloor and
places (depth zones, places, dive sites); and vessels and instruments (research vessels, floats). Each switch names
where its data comes from, on a phone as on a desk. Currents and chlorophyll are the whole planet's surface, a day at
a time. A layer joins the panel only when its source is real and its terms are read; the protected areas wait until
their provider's current terms are read in full. Until then a layer is absent, never drawn from sample data. A switch
with nothing to draw at this height, or below the water, says so in words and draws nothing in its place. The Argo
floats are a layer she turns on: it is off when the Globe opens. The heatwave layer opens on the 1982-2011 baseline and
follows the one the address carries.

What changes from day to day, the maps of the ocean and the things reported on it, is read from Bathys as she looks,
and shows its date, and says where it is unavailable. A day's map arrives as its values and is coloured on her own screen, so the value under her cursor is read from the very numbers she is looking at. A protected area is
part of the drawn map: pressing it gives its name and category, and its outline is never handed over.

Along the bottom runs time: a scrubber from 2020 to today, a play button, and a choice of how much of it to play.
The days from 2020 are there on the first day Bathys is public; the longer record comes after. The date stands above the
handle, so the planet in front of her is always a planet on a stated day.

Home, the front screen, has a smaller globe with a few things marked on it, and it is one way here; the Globe has an
address of its own. On a phone, the Globe is the first button of the bar at the bottom of the screen. Where a word on
screen has science behind it, the Science Lens, turned on, marks it and says what it means.

## Why now

Everything else in Bathys is about somewhere. Pulse's events, the Atlas's places and vessels and the stories' routes
all need one planet on which "where" means the same thing. V1 is one release, and the Globe on its full engine is the
last part of it to be built: it is the surface that shows the other parts belong together. Built in three dimensions from the start, it lets a visitor go
under the surface, which is what separates it from a map with pins.

## Success looks like

- Someone arrives with no search in mind, presses a highlight and ends in the panel of an Atlas entry they had never
  heard of, with the planet still behind it.
- A diver takes the view below the surface, sees how the ground falls away around the site they know, and opens its
  entry.
- A student turns on a layer, moves the time scrubber, and names the date and the source of what they saw without
  hunting for them.
- Someone who turns on a layer with nothing to show at that place reads why, and does not think the page is broken.

## Out of scope

- The article about a thing. The Globe shows where it is and hands over to the Atlas
  ([PRD-004](PRD-004-atlas.md)).
- The list of events, their verification and their record. Those are Pulse ([PRD-002](PRD-002-pulse.md)).
- Guided tours. They come after V1.
- Every known wreck and vent as a layer, and 3D models to walk around. After V1.
- Temperature, currents and chlorophyll through the depth of the water. After V1.
- Dive planning, decompression and "Plan This Dive". They come after V1.
- Drawing regions, saving views, accounts of any kind.
- Downloading what is drawn. Bathys links to each provider.

## The sharpest threat

The Globe assumes that the ocean's interest can be found from above. Much of it is below the surface and small: a
wreck, a vent, an animal. V1 shows a chosen few of those, and below the surface it shows the ground and not the
water. If a visitor looking at the planet sees dark water with a few dots, and going under finds only rock, the Globe
is a handsome menu rather than a way down, and the promise that the whole ocean starts here does not hold. Every layer
that waits for its source leaves that planet emptier.

## Open threads

- The panel over the Globe on a phone covers the whole screen, as it does in the Atlas; whether enough of the planet
  stays with the reader there is untested. The open panel has no address of its own (open, not in the register).
- The mock-up still draws water temperature below the surface, which is after V1,.
- The highlights, on when the Globe opens, hold one float at work, while the floats layer is off; whether that
  highlight stands as it is drawn is not decided (not in the register; see O50).
- Whether sea ice and sea level layers, which BA-02 §3 names and the mock-up does not draw, join the layer panel.
- Which dive sites the dive sites layer holds; the concept's list of a hundred is not drawn.
- How a browser without three-dimensional graphics gets the Globe in two dimensions (PA
  §promises/works-for-everyone); no screen is drawn.
- How far a zoom goes (RFC-010).
- UXS-004 is the Globe's visual contract; RFC-015 covers how it loads.

## Links

- [PRD-002](PRD-002-pulse.md), [PRD-003](PRD-003-stories.md), [PRD-004](PRD-004-atlas.md)
- [BA_PA](BA_PA.md) · [BA_IA](../uxs/BA_IA.md)
- [ADR-001](../adr/ADR-001-globe-engine-cesiumjs.md) · [ADR-016](../adr/ADR-016-day-file-and-static-ground-tiles.md) ·
  [ADR-011](../adr/ADR-011-v1-scope.md)
- [RFC-010](../rfc/RFC-010-map-places-of-interest.md)

## Changelog

- v0.6 · 2027-01-01 · A layer shows its date and says nothing of lateness (owner).
- v0.5 · 2026-12-25 · Argo floats a layer off by default (D105); the heatwave layer's baseline is 1982-2011 (D59);
  ADR-016 supersedes ADR-010.
- v0.4 · 2026-12-25 · The scrubber starts in 2020 (D93); a day's map arrives as values coloured in the browser (D95).
  Open: the range choices (O110).
- v0.3 · 2026-12-25 · Curated wrecks, reefs and vents only (D29); currents and chlorophyll at the surface, the water
  column after V1 (D30), so the descent and the sharpest threat are rewritten; the whole record loaded (D31); six views
  and sources on a phone (D32); the state of data (D35); protected areas after their terms (D51); "Show all" only where
  the layer is live (D57).
- v0.2 · 2026-12-25 · The card and the Atlas panel in place of the side panel (D17); Home at its own address (D2);
  unsourced layers absent (D19); daily maps, layers and protected areas as decided (D8, D14, D15); no guided tour
  (D18); one release in parts (D20); the Science Lens as drawn (D5).
- v0.1 · 2026-12-24 · Created.
