# PRD-004 — Atlas

> **Status** · Draft v0.1 · 2026-12-24  
> **Sources** · BA-02 §6, ADR-006, ADR-009, ADR-011, UXS-001, UXS-002, the mock-up (`web/mockup/atlas.html`, the five catalogues, `migration.html`, `place.html`)  
> **Audiences** · curious-non-specialist, diver, student-researcher (PA §audiences/curious-non-specialist, PA §audiences/diver, PA §audiences/student-researcher)  
> **Promises** · only-sourced-entries, evidence-on-every-claim, exploration-has-people (PA §promises/only-sourced-entries, PA §promises/evidence-on-every-claim, PA §promises/exploration-has-people)  
> **Principles** · curated-not-bulk, rights-are-never-assumed, science-is-primary (PA §principles/curated-not-bulk, PA §principles/rights-are-never-assumed, PA §principles/science-is-primary)  
> **Why this is a PRD** · A person meets one ship, reef or whale, understands it on one screen with its sources, and follows it to what it belongs with.

Amir has just read that a man went to the bottom of the Mariana Trench in 1960. He opens the research assets and sees
a page of pictures. He presses the card for Trieste, and on his phone the whole screen becomes that one thing: a
photograph with its author under it, the depth it reached, the dive it made. A tab away is the story of that day in
dated steps. A link away is the organization that ran it.

## The problem

What is known about going into the ocean is scattered: a vessel on its operator's site, an expedition in a report, an
animal in a database, a wreck in a dive forum. The pictures have unclear rights and the figures have no source. A
reader who wants to know what a thing is, who used it and where else it appears assembles it from a dozen tabs and
cannot tell which parts to believe.

## The experience

The Atlas opens on an index: a tile for each kind with its count, a row of journeys with their photographs, filters by
ocean and by depth, and the places laid out either down a depth scale from the surface to the trenches or as a table,
with the expeditions over time beneath.

Under it are five catalogues: research assets, missions, organizations, places and species. They work the same way. A
row of picture tiles narrows the list by kind. Each card shows a picture, a name, what it is, two or three figures and
one curious sentence. Research assets, missions and organizations can also be read as a list, and research assets down
a depth scale.

Pressing a card opens its panel beside the list, or over the whole screen on a phone: one entry, one screen. The panel
starts with the name and the picture, then tabs. **Overview** gives three figures, a few paragraphs and links to what
belongs with it: the ship a submersible rides on, what a ship carries, the machines of a mission, the fleet of an
institute. **Story**, for an expedition or a dive, tells it in dated beats under one drawing. **Missions** lists where
it went. **Pictures** holds at most five, each with author and licence, one of which may be a video that loads only
when chosen. **Data** is every figure in a table. **Sources** links to the pages the facts were read on.

Every entry has its own address. Amir sends the Trieste to a friend, who lands on the same content. An entry is in the
Atlas only when every fact in it has a source, so a reader meets no "to be confirmed". Where Bathys has no licensed
photograph of a machine, it shows its own drawing of that kind and says it is not the thing itself.

Some subjects have more to tell than a panel holds. The sardine run, the gray whales and the marine iguanas each have
a feature article: a full-width photograph, then a paper page like a good magazine's. In the margin are a drawing of
the animal, six facts, a map of the route on Bathys's own globe with a calendar that lights the places month by month,
and the animal drawn to scale beside a diver. A solid line is a published place; a dotted line is inferred. The text
runs about two thousand words with diagrams, quotations and photographs, and ends with its sources and more journeys.

Species are cards for the animals that an article, a place or a story names, written and reviewed one by one. People
appear by name inside entries and articles. The Science Lens, the way from an entry to the science behind it, is part
of V1 and is not drawn yet.

## Why now

The Atlas is where the facts about an object live once. The Globe's points, Pulse's places, the names in a story and
the results of a search all need somewhere to land. Without it every other surface repeats descriptions and sources
of its own.

## Success looks like

- A reader who opened one entry is three entries further on, following its links.
- A student cites a figure by opening the Sources tab and going to the page it was read on.
- A diver finds the wreck they know, with its photographs credited, and sends it to their dive partner.
- A reader of a feature article can tell from the map which parts of a route are observed and which are inferred.

## Out of scope

- A catalogue of people or of events.
- Completeness. There is no long tail of species and no bulk import of vessels or missions.
- Identifying an animal from a photograph, dive logs and field notes.
- Editing, comments and contributions from visitors.
- Dive planning and "Plan This Dive".

## The sharpest threat

The Atlas assumes that a small catalogue in which everything is sourced is worth more to a visitor than a large one
that is not. If a person looks for the animal, the reef or the ship they care about and it is not there, and the next
one is not there either, they conclude that the Atlas is a demonstration and do not return to it, however good the
entries it has.

## Open threads

- The places catalogue of the mock-up holds a heatwave, a float and an institute; whether they stay places or live only
  as an event, a research asset and an organization.
- Whether one source is enough for a fact, and whether Wikipedia counts (register O8).
- Whether non-commercial pictures are shown (register O10).
- Where the timeline, the platform's data panels and the evidence marker sit on an entry; BA-02 §6 names them and no
  panel draws them. The separate full page for a place draws a timeline and a profile; it folds into the panel and the
  article.
- Whether people join the Atlas after V1.
- RFC-004 covers kinds and links; UXS-010 draws the Atlas index.

## Links

- [PRD-001](PRD-001-globe.md), [PRD-002](PRD-002-pulse.md), [PRD-003](PRD-003-stories.md)
- [BA_PA](BA_PA.md) · [BA_IA](../uxs/BA_IA.md)
- [UXS-001](../uxs/UXS-001-atlas-feature-article.md) · [UXS-002](../uxs/UXS-002-atlas-catalogue.md)
- [ADR-006](../adr/ADR-006-one-card-and-panel-pattern.md) · [ADR-007](../adr/ADR-007-how-a-picture-is-chosen.md) ·
  [ADR-009](../adr/ADR-009-feature-article-length-and-review.md) · [ADR-011](../adr/ADR-011-v1-scope.md)
- [Catalogue entry](../recipes/catalogue-entry.md) · [Feature article](../recipes/feature-article.md)
