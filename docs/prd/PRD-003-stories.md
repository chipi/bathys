# PRD-003 — Stories and guided tours

> **Status** · Draft v0.1 · 2026-12-24  
> **Sources** · BA-02 §5, ADR-002, ADR-011, RFC-008, the mock-up (`web/mockup/stories-index.html`, `stories.html`, the tour on `explore.html`)  
> **Audiences** · curious-non-specialist, diver, student-researcher (PA §audiences/curious-non-specialist, PA §audiences/diver, PA §audiences/student-researcher)  
> **Promises** · a-way-down, evidence-on-every-claim, drafting-is-disclosed, works-for-everyone (PA §promises/a-way-down, PA §promises/evidence-on-every-claim, PA §promises/drafting-is-disclosed, PA §promises/works-for-everyone)  
> **Principles** · science-is-primary, wonder-not-alarm, depth-is-literal (PA §principles/science-is-primary, PA §principles/wonder-not-alarm, PA §principles/depth-is-literal)  
> **Why this is a PRD** · A person who wants to be led through something about the ocean gets a narrative that holds their attention and lets them check it as they go.

Lea opens a story on the train. Three hammerheads glide across the top of her phone, photographed in deep blue water.
"Where the hammerheads gather", says the title, and under it: nobody fully knows why; here is what the data shows, and
what it does not. She starts to read. By the second chapter she knows what a seamount is, and why a current that
breaks against one feeds everything above it.

## The problem

A catalogue answers "what is this". A globe answers "where is it". Neither tells a reader what happened, why it
matters or in what order to look. Documentaries do, and give no way to check a sentence; scientific papers can be
checked and are not written to be followed. Someone who wants to understand one thing about the ocean from beginning
to end has no page that does both.

## The experience

Stories opens on one featured story, with its opening line, its number of chapters and its number of sources. Under
it are four collections, each with a line on what is inside, how many stories it holds and whom they are credited to:
Cousteau; Living under the sea, on the underwater habitats drawn to one scale; The deep, on vents, trenches and the
midnight zone; and Data stories, on the record since 1981, heatwaves and sea ice. A mark beside each shows how deep in
the ocean it goes.

A story is a long read. It opens on a photograph with its author named, then the title, the standfirst and the date of
publication. A row of chapter names lets Lea jump; the hammerhead story runs from the school, through the seamount and
warm water, to fishing and to what is not known. Animals and places named in the text are marked, and each leads to
its Atlas page. A claim carries a small marker that opens the evidence: the claim, what was observed, and the source.
A margin note says what a sentence alone would mislead about: a school is not a hunt. A chart sits where the text
needs it, with the region, the average it is measured against and the product named under it. At the foot of the
screen stays a player, with the chapters marked along its track, for hearing the story as a tour.

The guided tour is the other way in. On the Globe, "Take the tour" starts it: six short episodes, from a wreck that
became a reef, past a vent field with life without sunlight and two seas passing at Gibraltar, to the deepest place.
The planet turns and opens each stop while a caption says what it shows. Lea pauses and takes the controls, skips to
the next episode, drags the position back, turns captions off, reads the whole transcript, or folds the player to a
small bar so that it leaves the planet in view. A voice button reads the captions aloud. She sends the address to a
friend, who opens it at the same point, paused, and presses play when ready. Nothing is kept in either browser. The
player says that the script was drafted with AI and reviewed by the owner.

A dive or an expedition also carries a story inside its Atlas entry, told in dated beats (see
[PRD-004](PRD-004-atlas.md)). The Science Lens, the way from a sentence to the science behind it, is part of V1 and is
not drawn yet.

## Why now

The record, the globe and the catalogue are all in V1, and each is something a visitor has to drive. Stories and the
tour are what drives them for someone who does not yet know how. The mock-up draws both, and both use what the other
surfaces already hold: the same places, the same charts, the same sources.

## Success looks like

- A reader finishes a story and can say one thing that is known and one thing that is not.
- Someone presses a claim's marker, reads its source, and goes back to their place in the story.
- A first-time visitor takes the tour, stops it at the vent field to look around, and stays on the Globe.
- A deaf visitor follows the tour from its captions and transcript and misses nothing.

## Out of scope

- News and opinion.
- Stories generated from data without an author and a review.
- Story arcs with phases on a scrubber, essays read in sequence, and short stories attached to one place. The concept
  names them; the mock-up does not draw them.
- Comments, saved progress, accounts and offline download.
- The long article about one subject, which is the Atlas's feature article ([PRD-004](PRD-004-atlas.md)).

## The sharpest threat

Stories assumes that a story is something different from a feature article. The Atlas already holds long, cited,
illustrated reading about single subjects, with maps. If a visitor cannot say why the hammerheads are a story here and
an article there, Stories is a second shelf for the same thing, and the smaller one.

## Open threads

- How many stories each collection holds in V1; the mock-up counts them and writes part of one.
- The featured story is filed under "Deep dives", which is none of the four collections.
- Whether the Cousteau collection's archive material has rights that allow showing it.
- Whether the tour has a recorded voice, or the captions are read by the visitor's browser (RFC-008).
- Whether a story turns the Globe and moves its time scrubber as it is read (BA-02 §5); no screen shows it.
- Where "Take the tour" sits on a phone and on Home.
- UXS-006 draws the index and the player; RFC-008 covers episodes, voice and resume.

## Links

- [PRD-001](PRD-001-globe.md), [PRD-002](PRD-002-pulse.md), [PRD-004](PRD-004-atlas.md)
- [BA_PA](BA_PA.md) · [BA_IA](../uxs/BA_IA.md)
- [RFC-008](../rfc/RFC-008-guided-tours-and-narration.md)
- [ADR-002](../adr/ADR-002-machine-translation-and-drafted-text.md) · [ADR-011](../adr/ADR-011-v1-scope.md)
