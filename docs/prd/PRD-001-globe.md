# PRD-001 — Globe

> **Status** · Draft v0.1 · 2026-12-24  
> **Sources** · BA-02 §3, ADR-011, the mock-up (`web/mockup/explore.html`, the globe on `index.html`)  
> **Audiences** · curious-non-specialist, diver, student-researcher (PA §audiences/curious-non-specialist, PA §audiences/diver, PA §audiences/student-researcher)  
> **Promises** · a-way-down, the-ocean-today, evidence-on-every-claim (PA §promises/a-way-down, PA §promises/the-ocean-today, PA §promises/evidence-on-every-claim)  
> **Principles** · depth-is-literal, honest-about-limits, wonder-not-alarm (PA §principles/depth-is-literal, PA §principles/honest-about-limits, PA §principles/wonder-not-alarm)  
> **Why this is a PRD** · A person who has no question yet finds one by looking at the planet, and follows it down into the water.

Nadia has a free quarter of an hour and no question. The Atlantic fills her screen, the Mid-Atlantic Ridge running
down the middle of it like a seam. A handful of points glow on the water, each with a name. One says Lucky Strike.
She presses it, and a card says that black smokers stand 1,700 m down, south-west of the Azores, and that the animals
around them live without sunlight. She did not know she wanted to know that. Now she wants to see it.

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
work and an institute ashore. Buttons turn the planet to the Atlantic, the Americas or the Indo-Pacific.

Pressing a highlight opens a card: what kind of thing it is, its name, two facts, a way to read more and a way to go
deeper into everything of its kind. Pressing a place opens a side panel with a short paragraph, its position, its
depth, when it was found and what the sea surface above it is doing today. The depth opens to the grid it was read
from. The panel ends in the way to the place's Atlas page.

Nadia zooms. From 700 km the Azores stand up out of the seafloor; from 30 km she is looking at Pico and Faial. The
screen always says how high she is and how much the relief is exaggerated, and offers the true scale. Then she presses
"Go below the surface". She is in the water column 1,800 m down, with the temperature drawn from the top to the seabed
beneath her: warm at the surface, about four degrees where she is, and still a long way above the bottom. The caption
says which day, which product and which seafloor grid she is looking at.

A panel of layers sits beside the planet, in five groups: highlights; the ocean now (temperature, anomaly,
heatwaves, bleaching alerts, currents, events); life (biodiversity, chlorophyll, protected areas); the seafloor and
places (depth zones, places, dive sites); and vessels and instruments (research vessels, floats). Each switch names
where its data comes from. A switch with nothing to draw at this height, or below the water, says so in words and
draws nothing in its place.

Along the bottom runs time: a scrubber from 1981 to today, a play button, and a choice of one year, ten years or the
whole record. The date stands above the handle, so the planet in front of her is always a planet on a stated day.

A reader who would rather be shown presses "Take the tour", and the Globe turns and opens its stops by itself while
captions say what they are (see [PRD-003](PRD-003-stories.md)).

On Home, the front screen, a smaller globe with a place, a vessel and an event on it is the way in. On a phone, the
Globe is the first button of the bar at the bottom of the screen. Where a fact on screen has science behind it, the
Science Lens leads there; it is part of V1 and is not drawn yet.

## Why now

Everything else in Bathys is about somewhere. Pulse's events, the Atlas's places and vessels and the stories' routes
all need one planet on which "where" means the same thing. V1 is the whole mock-up, built in one pass, and the Globe
is the surface that shows the parts belong together. Built in three dimensions from the start, it lets a visitor go
under the surface, which is what separates it from a map with pins.

## Success looks like

- Someone arrives with no search in mind, presses a highlight and ends on an Atlas entry they had never heard of.
- A diver takes the view below the surface and reads the temperature at depth with its date, then looks up the site
  they know.
- A student turns on a layer, moves the time scrubber, and names the date and the source of what they saw without
  hunting for them.
- Someone who turns on a layer with nothing to show at that place reads why, and does not think the page is broken.

## Out of scope

- The article about a thing. The Globe shows where it is and hands over to the Atlas
  ([PRD-004](PRD-004-atlas.md)).
- The list of events, their verification and their record. Those are Pulse ([PRD-002](PRD-002-pulse.md)).
- Dive planning, decompression and "Plan This Dive". They are not in the mock-up.
- Models of wrecks, vessels and animals to walk around.
- Drawing regions, saving views, accounts of any kind.
- Downloading what is drawn. Bathys links to each provider.

## The sharpest threat

The Globe assumes that the ocean's interest can be found from above. Much of it is below the surface and small: a
wreck, a vent, an animal. If a visitor looking at the planet sees dark water with a few dots, and the descent reaches
only a few chosen places, the Globe is a handsome menu rather than a way down, and the promise that the whole ocean
starts here does not hold.

## Open threads

- Whether sea ice and sea level layers, which BA-02 §3 names and the mock-up does not draw, join the layer panel.
- How protected-area shapes reach the Globe under their licence (open with the owner).
- Which dive sites the dive sites layer holds; the concept's list of a hundred is not drawn.
- Whether a layer whose source terms are not yet read ships or is left out.
- How a browser without three-dimensional graphics gets the Globe in two dimensions (PA
  §promises/works-for-everyone); no screen is drawn.
- Which places carry models, and how far a zoom goes (RFC-010).
- UXS-004 draws the Globe and its side panel; RFC-015 covers how it loads.

## Links

- [PRD-002](PRD-002-pulse.md), [PRD-003](PRD-003-stories.md), [PRD-004](PRD-004-atlas.md)
- [BA_PA](BA_PA.md) · [BA_IA](../uxs/BA_IA.md)
- [ADR-001](../adr/ADR-001-globe-engine-cesiumjs.md) · [ADR-010](../adr/ADR-010-static-tiles-on-own-origin.md) ·
  [ADR-011](../adr/ADR-011-v1-scope.md)
- [RFC-010](../rfc/RFC-010-map-places-of-interest.md)
