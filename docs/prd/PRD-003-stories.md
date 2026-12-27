# PRD-003 — Stories

> **Status** · Draft v0.7 · 2026-12-27  
> **Sources** · BA-02 §5, ADR-002, ADR-011, the owner's decisions D5, D18, D38, D39, D90 and D102, the mock-up
> (`web/mockup/stories-index.html`, `stories.html`)  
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

Stories opens like an issue of a magazine. One story goes first, under its picture: the question it asks, its
title, its opening line, how long it takes to read, its number of chapters and its number of sources. Under it each
other story offers itself by its own question, the newest first, with a count of what its chapters found to hold and
what stays open. Then come feature articles, the long reads about one place or animal, each led by its picture, with a
way to all of them in the Atlas. Last are the collections, each with a line on what is inside and how many stories it
holds: Data stories, on the measured record; Life in the sea; The deep, on vents, trenches and the midnight zone; and
Living under the sea, on the underwater habitats. V1 needs twelve stories across them. Cousteau's material is not a
shelf of stories: it is told as feature articles in the Atlas. Whether a Cousteau row that leads to them stands beside
the collections is open (O105).

A story is a long read. It opens on a photograph with its author named, then the title, the standfirst and the date of
publication. A row of chapter names lets Lea jump; the hammerhead story runs from the school, through the seamount and
warm water, to fishing and to what is not known. Animals and places named in the text are marked, and each leads to
its Atlas page. A claim carries a small marker that opens the evidence: the claim, what was observed, and the source.
A margin note says what a sentence alone would mislead about: a school is not a hunt. A chart sits where the text
needs it, with the region, the average it is measured against and the product named under it. The story is read, at
the reader's own pace, and nothing plays it for her. Where its words were drafted with a language model, Bathys says
so, and they have passed an independent scientific review.

A dive or an expedition also carries a story inside its Atlas entry, told in dated beats (see
[PRD-004](PRD-004-atlas.md)). With the Science Lens on, a word that Science explains is marked, and a note says what
it means and leads to the science article.

## Why now

The record, the globe and the catalogue are all in V1, and each is something a visitor has to drive. A story drives
them for someone who does not yet know how. It uses what the other surfaces already hold: the same places, the same
charts, the same sources.

The twelve are not written in one run. Six stories and six feature articles come first, each in its own form, and
are read side by side before the other six stories are written, from whichever subjects pass the story's gate. What that reading shows decides whether the two stay two.

## Success looks like

- A reader finishes a story and can say one thing that is known and one thing that is not.
- Someone presses a claim's marker, reads its source, and goes back to their place in the story.
- A reader opens an animal or a place named in a story, reads its entry and comes back to finish the story.
- A reader who cannot see colour reads a story's chart and loses nothing.

## Out of scope

- Guided tours and narration. They come after V1.
- News and opinion.
- Stories generated from data without an author and a review.
- Story arcs with phases on a scrubber, essays read in sequence, and short stories attached to one place. The concept
  names them; the mock-up does not draw them.
- Comments, saved progress, accounts and offline download.
- The long article about one subject, which is the Atlas's feature article ([PRD-004](PRD-004-atlas.md)).

## The sharpest threat

Stories assumes that a story is something different from a feature article. The Atlas already holds long, cited,
illustrated reading about single subjects, with maps. If a visitor cannot say why the hammerheads are a story here and
an article there, Stories is a second shelf for the same thing, and the smaller one. With no tour to set it apart, a
story in V1 has only its telling to do so. The first six of each are written to find that out.

## Open threads

- Which stories are among the first six is not recorded here; the mock-up writes part of one.
- Open: whether the stories and articles after the first six keep two forms (O42), decided at the reassessment.
- The featured story is filed under "Deep dives", which is none of the four collections.
- Whether the Cousteau archive material, now in feature articles, has rights that allow showing it.
- Whether the index keeps a Cousteau row that leads to those articles (O105).
- Whether a story turns the Globe and moves its time scrubber as it is read (BA-02 §5); no screen shows it.
- UXS-006 is the visual contract of the index and the written story; RFC-008, the guided tours, waits until after V1.

## Links

- [PRD-001](PRD-001-globe.md), [PRD-002](PRD-002-pulse.md), [PRD-004](PRD-004-atlas.md)
- [BA_PA](BA_PA.md) · [BA_IA](../uxs/BA_IA.md)
- [RFC-008](../rfc/RFC-008-guided-tours-and-narration.md)
- [ADR-002](../adr/ADR-002-machine-translation-and-drafted-text.md) · [ADR-011](../adr/ADR-011-v1-scope.md) ·
  [ADR-017](../adr/ADR-017-twelve-stories-cousteau-as-feature-articles.md) ·
  [ADR-018](../adr/ADR-018-independent-review-is-the-release-gate.md)

## Changelog

- v0.7 · 2026-12-27 · Stories opens on a lead story, then the other stories by their questions, then feature articles by
  their pictures, then the collections.
- v0.6 · 2026-12-25 · The release gate for drafted prose is the independent scientific review (D102, ADR-018); ADR-017
  records twelve stories.
- v0.5 · 2026-12-25 · Twelve stories in place of eighteen, and Cousteau's material as feature articles in the Atlas
  (D90). Open: O105.
- v0.4 · 2026-12-25 · Consolidation (D60): the Lens leads to a science article,
  not a "chapter".
- v0.3 · 2026-12-25 · All eighteen stories are V1's goal; six stories and six feature articles first, in two forms,
  reviewed side by side (D38, D39).
- v0.2 · 2026-12-25 · No guided tours or story player in V1: the document argues for the written stories and is named
  Stories (D18); the Science Lens as drawn (D5).
- v0.1 · 2026-12-24 · Created.
