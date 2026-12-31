# RFC-024 — A site is visited: its shape, loading and views

> **Status** · Draft v0.4  
> **TA anchor** · TA §components/craft-model · TA §contracts/curated-files · TA §constraints/performance-gate ·
> TA §constraints/webgl2-with-fallback  
> **Related** · [RFC-021](RFC-021-craft-models-data-loading-and-views.md),
> [ADR-018](../adr/ADR-018-independent-review-is-the-release-gate.md),
> [ADR-019](../adr/ADR-019-content-is-files-in-two-families.md)  
> **Closes into** · ADR (pending)  
> **Closing slice** · the review and publication of the first site, Conshelf Two  
> **Why this is an RFC** · A place made of several buildings on a reef, walked round in a browser, could be a kind of
> craft model, a kind of its own or a mesh made in a modelling tool, and it has no measurement on a phone.

## The question

A craft model is one object, seen from outside and followed down a timed dive (RFC-021). The village of 1963 at
Sha'ab Rumi is several buildings, a reef wall, sea life and a diving saucer, belongs to a mission and not to one
asset, and is visited stop by stop with no day and no depth line. What is it as a file and as a page?

## Use cases

A reader on a phone arrives over the village, steps from stop to stop, looks into a house with its roof taken off
and turns the view by hand. A reader with a keyboard does the same with the arrow keys. A reader without WebGL 2, or
who asks for less motion, gets a still picture and every stop in words. A writer adds a stop or moves a building
without changing code.

## Goals

- One file per site, checked by a schema and by the content check.
- A craft that stands in a site is drawn from its own model, never a second time.
- Every stop is in the prerendered page, with its sources.
- No page but a model's or a visit's fetches Three.js.
- A frame stays within the limits of RFC-021: 800,000 triangles and 1,000 draw calls. They hold for what one frame
  draws, from any turn of any stop, not for all a site holds.

## Constraints

Own origin only; prerendered pages; WebGL 2 with a fallback; every statement has a source; a release refuses what
has no review (ADR-018).

## Proposed approach

**The data.** `content/site/{id}.json`, a written kind, checked by `schema/site.schema.json`. It names its mission,
its place and the assets that stand in it. It holds what is drawn (parts as parameters of simple solids with the
craft models' finishes, figures, the cut through the reef, the kinds and numbers of coral, the animals, the lamps and
the water) and what is said (stops with an eye, a point looked at, words and citations; how each building is known;
the sources; the review record).

**Its buildings.** A building that an asset shows is a model of that asset (`model/{id}.json`, marked `of:
building`), with a card for every part, its own views and no place among the craft side by side. The site names it
under `buildings`, with where it stands and how near the eye must come before its small fittings are drawn, and the
village draws the very same shapes, under the same light and water. A part of the model's `lid` shell is what a stop
takes off to look in. A model may hold another, as the saucer's hangar holds the saucer. From inside the hangar's
closed dome, and from above it, what cannot be seen is not drawn.

**The page.** `/atlas/mission/{id}/visit` is prerendered with a still, every stop and how each thing is known. The
geometry data is a second prerendered file, `/site/{id}.json`, holding none of the page's words. The viewer is the
craft models' module: a visit is one more stage of it, and the village's own code is a chunk that module asks for. Coral, animals and bubbles are built after the first frame
is on the screen. The mission's, the place's and each asset's panel link to the visit.

**The reef.** The profile is swept along its length and broken into ledges and cracks by seeded noise, so that it is
the same at every visit. Each coral and rock is set on a triangle of the surface that is drawn, which a test holds.

**States.** As RFC-021: `still`, `loading`, `ready`, `failed`. With reduced motion the still stands until the reader
opens the scene, and then nothing moves by itself: the walk goes from stop to stop without flying, and a film plays
only once the reader presses its button. The water can be held still at any time.

## Films

A visit holds films: short runs inside the same scene that a reader takes hold of at any moment. A film starts with
a press, never by itself, and so it is offered with reduced motion too, with the same pause and way out.

**One clock.** A film is shots in a row, each with its seconds, the way the eye goes and what it looks at, a second
framing for a picture held upright, what is taken off, the nearest stop, its sounds, one sentence with its sources
and whether it is told, likely or ours. Beside the shots stand things with a path, a pose over time and moving parts
of their own, and lights and growths that appear for some seconds. Everything on the screen is a function of the
film's second, so that pausing, seeking and going on are exact.

A thing is a person of the village's one family of figures, or a craft of the content drawn from its own model with
named sets of parts apart, so that weights fall, mercury moves, nozzles throw water and the skin can be seen
through. A film may follow one craft's depth, take off what the site draws at rest, and end on a card with its
source. A test holds that no eye goes into a wall or the rock and that no craft cuts a rim, a leg or a cage.

**Taking hold.** A drag, a pinch or an arrow key stops the clock and gives the reader the view from where the eye
is; "Go on" flies back in two seconds. A bar holds one tick for each shot. The line that says whose the film is
stays on the screen all through. Off screen or in a hidden tab it stands still, and at its end it rests.

**Where it is kept.** `films` in the site's file, checked by the site's schema and the content check. The page is
prerendered with every film's sentences, sources and one still picture for each shot: that is what a reader has
without WebGL 2, where no film is offered, and beside the films everywhere else.

**Loading.** A film's run is a second data file, `/site/{site}/{film}.json`, and its code a chunk of its own that
takes the drawing library from the viewer. Both are fetched when the film is started.

**Sound.** Off until a button is pressed. Every sound is synthesised in the browser from noise and plain tones
(Web Audio): no file, no recording and no one else's rights. The screen says that we made them. A page holds one
sound context at most; it rests while no sound is wanted (the button off, the film paused, held or ended, the page
hidden or scrolled away) and is closed when the page is left.

**Set aside:** a rendered video (it cannot be taken hold of, weighs tens of megabytes and cannot be translated);
an animation format inside a model file (it carries no sources); recorded or licensed sounds (rights to check,
and none from the village exists for us to use).

## What a page loads

A 3D page loads the viewer, the record of what it shows and the code of what it shows, and nothing else. Every other
page loads none of the three. A page that shows one thing beside another it holds, as the hangar holds the saucer,
takes both records; a page that only links to a model does not take it. `stack/tests/loads.spec.mjs` holds every
route to this on the built site, and a new route declares there what it loads.

The village, each dive floor, the ship's tour, the films and their sound are chunks of their own. The viewer's own
chunk is still one for every 3D page, so a page carries parts of it that it does not use (Open questions).

## Alternatives considered

- **A model of an asset with several buildings in it:** the village is no asset; every model view (apart, size, how it
  works, blueprint) would have to say that it does not apply.
- **A scene on the mission's own file:** a mission is a catalogue card; a thousand parts do not belong in it.
- **A mesh file (glTF):** carries no sources and no confidence, and adds a binary to a content store made of text.
- **A second module that loads Three.js itself, fetched by the visit page alone:** the build refuses any second door
  to Three.js (`web/scripts/model-chunks.mjs`).

## Trade-offs

The village is a chunk of its own, about 49 KB gzipped, that the viewer asks for when a visit opens; the engine it
draws with is handed to it, named class by class (`village/kit.ts`), and held for its files (`village/lent.ts`).
No model page or dive fetches it, and the viewer is 192 KB against a limit of 250 KB, from 242 KB with the village
inside. A visit pays for it with a second file: on a slowed phone it is ready about 0.3 s later than with one, and
the other 3D pages about 0.2 s sooner (measured on 2026-12-31). A reef built in the browser costs time on a phone at
each visit. Shapes from parameters are coarser than sculpted ones.

## Open questions

- What a visit costs on a mid-range phone.
- The viewer's one chunk still holds what only some 3D pages use: the dive's stage with the floor of the bottom (about
  27 KB gzipped, on model pages, the visit and the tour), and take-apart, blueprint and how-it-works (about 10 KB).
  Each would be handed the engine as the village is.

## Closing evidence

The built sizes of the viewer and of the site's data, the triangles and draw calls of each stop, screenshots at 1440
and 390, the run with no WebGL, and one run on a mid-range Android phone by the owner. Available at the review of the
first site.

## How this closes

Into an ADR: the kind, the loading, the fallback and the measured budget.

## Links

[RFC-021](RFC-021-craft-models-data-loading-and-views.md) · [the technical reference](../adr/BA_TA.md)

## Changelog

- 2026-12-31, v0.4: what a page loads is stated, and held by a test on the built site.
- 2026-12-31, v0.4: the village loads only where a visit is shown, as a chunk of its own handed the engine by the
  viewer; the open point of v0.3 is closed.
- 2026-12-31, v0.3: films are offered with reduced motion, started by a press; the sound context rests and there is
  one at most; the village's share of the viewer is corrected from about 10 KB to about 48 KB, and moving it out is an
  open question.
- 2026-12-31: the frame limits are for what one frame draws.
