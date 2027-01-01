# PRD-004 — Atlas

> **Status** · Draft v0.12 · 2026-12-30  
> **Sources** · BA-02 §6, ADR-006, ADR-009, ADR-011, UXS-001, UXS-002, the owner's decisions D3, D5, D6, D11, D16,
> D17, D19, D38 to D42, D48, D62, D263, the mock-up (`web/mockup/atlas.html`, the five catalogues, `migration.html`, `place.html`)  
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
ocean and by depth, and the places laid out either down a depth scale from the surface to the trenches or as a table.
A chart of expeditions over time takes its place beneath them once it has a source, and is absent until then.

Under it are five catalogues: research assets, missions, organizations, places and species. They work the same way. A
row of picture tiles narrows the list by kind. Each card shows a picture, a name, what it is, two or three figures and
one curious sentence. Missions and research assets open on those cards, under a search and a few filters:
Amir types an operator, a place or a year, and only what matches stays. Research assets, missions and organizations
can also be read as a list, and research assets down a depth scale.

Pressing a card opens its panel beside the list, or over the whole screen on a phone: one entry, one screen. The panel
starts with the name and the picture, then tabs. **Overview** gives three figures, a few paragraphs and links to what
belongs with it: the ship a submersible rides on, what a ship carries, the machines of a mission, the fleet of an
institute. **Story**, for an expedition or a dive, tells it in dated beats under one drawing. **Missions** lists where
it went. **Pictures** holds at most five, each with author and licence, one of which may be a video, a link to
the place that publishes it. A picture or video licensed for non-commercial use is shown, with that licence on its credit line, and
a picture whose licence forbids derivatives is shown like any other. **Data** is
every figure in a table. **Sources** links to the pages the facts were read on.

A place's panel carries more, because a place has a present and a past. "The sea here" says what the sea surface above
it is doing and whether it lies in a protected area, each with its date; a timeline gives what has happened there, the
events and the missions; and a count says how many records the place holds. A value with no source yet is not there.

Every entry has its own page at its own address, and that page is the panel: beside the list when it is opened from a
catalogue, over the planet when it is opened from the Globe. Amir sends the Trieste to a friend, who lands on the same
content. An entry is in the Atlas only when every fact in it has a source, so a reader meets no "to be confirmed". One
source is enough, of any kind, and a primary one is preferred where it exists. Where Bathys has no licensed
photograph of a machine, it shows its own drawing of that kind and says it is not the thing itself.

Every organization that operates has an entry of its own to lead to, a partnership as much as an institute. A person
who ran a vehicle or a mission is named on it where a source says so, and has no page. An entry
does not say when it was checked, and keeps no list of its corrections on the page; the history is in Bathys's public
repository. An address does not change: the one Amir sends today still opens the Trieste later.

Some subjects have more to tell than a panel holds. The sardine run, the gray whales and the marine iguanas each have
a feature article: a full-width photograph, then a paper page like a good magazine's. In the margin are a drawing of
the animal, six facts, a map of the route on Bathys's own globe with a calendar that lights the places month by month,
and the animal drawn to scale beside a diver. A solid line is a published place; a dotted line is inferred. The text
runs about two thousand words with diagrams, quotations and photographs, and ends with its sources and more journeys.
The first six of these are written alongside the first six stories and read side by side with them, before anyone
decides whether the two stay separate forms.

Species are cards for the animals, plants and seaweeds that an article, a place or a story names, written and reviewed one by one. The
animals themselves, and groups of animals, live in the Atlas; how something works lives in Science. "Blue whale" is
here, "How whales dive deep" is there. A reader who presses a group tile of the species catalogue, fish, sharks, whales
or reptiles, meets a short illustrated introduction to the group above its cards: what the group is, what its members
share, and where Science explains how they live. That introduction is a proposal of the V1 scope note, drawn from the
baseline the owner accepted; the mock-up does not draw it.

Some machines are better turned over than described. Four have a model in the first release, the Trieste, the JIM
suit, DEEPSEA CHALLENGER and Alvin. Shinkai 6500 joins them in version 1.1, and others follow. The Trieste's entry has one more tab, **Model**, and behind it
a page where the bathyscaphe stands whole, rebuilt from drawings, photographs and figures. A reader turns her, presses
the sphere or a ballast hopper, and reads what it is, how large it is and how that is known: a part a source gives is
told apart from one judged by eye, and one that no source describes says so. It is Bathys's own illustration, and the
page says that too. What the model is, what of it is invented and its sources are there to read without it, and a
reader with a keyboard steps through the parts on the craft itself.

An entry leads to the science articles that explain it: a humpback's entry to why animals migrate, a reef's to coral
bleaching and marine heatwaves. A science article in turn names, "In the Atlas", the entries that show its subject.
People appear by name inside entries and articles. With the Science Lens on, words that Science explains are marked, on
a page and inside an open entry, and each mark leads to its science article or its glossary term.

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

- A catalogue of people or of events. Events live on Pulse and on their own pages.
- Completeness. There is no long tail of species and no bulk import of vessels or missions.
- Identifying an animal from a photograph, dive logs and field notes.
- Editing, comments and contributions from visitors.
- Dive planning and "Plan This Dive". They come after V1.

## The sharpest threat

The Atlas assumes that a small catalogue in which everything is sourced is worth more to a visitor than a large one
that is not. If a person looks for the animal, the reef or the ship they care about and it is not there, and the next
one is not there either, they conclude that the Atlas is a demonstration and do not return to it, however good the
entries it has.

## Open threads

- A place's "The sea here", timeline and record count are drawn on the panel for one place. Where the old place
  page's seafloor profile and the animals of the vents go is not decided (open, not in the register).
- Where the evidence marker sits on an entry is not drawn.
- Open: whether a heatwave, a float and an institute are places, which the mock-up's places catalogue holds (O50).
- Open: whether stories and articles keep two forms after the first six of each (O42).
- Whether people join the Atlas after V1.
- RFC-004 covers kinds and links; UXS-002 is the visual contract of the catalogues and the panel, UXS-010 of the
  Atlas index.

## Links

- [PRD-001](PRD-001-globe.md), [PRD-002](PRD-002-pulse.md), [PRD-003](PRD-003-stories.md)
- [BA_PA](BA_PA.md) · [BA_IA](../uxs/BA_IA.md)
- [UXS-001](../uxs/UXS-001-atlas-feature-article.md) · [UXS-002](../uxs/UXS-002-atlas-catalogue.md)
- [ADR-006](../adr/ADR-006-one-card-and-panel-pattern.md) · [ADR-007](../adr/ADR-007-how-a-picture-is-chosen.md) ·
  [ADR-009](../adr/ADR-009-feature-article-length-and-review.md) · [ADR-011](../adr/ADR-011-v1-scope.md)
- [Catalogue entry](../recipes/catalogue-entry.md) · [Feature article](../recipes/feature-article.md)

## Changelog

- v0.12 · 2027-01-01 · Headings over live data no longer say "today": the data is asked for once a week.
- v0.11 · 2026-12-30 · Shinkai 6500 is the fifth, in version 1.1 (ADR-030). An entry does not say when it was
  checked (owner).
- v0.10 · 2026-12-30 · Alvin is the fourth craft with a model (ADR-029).
- v0.9 · 2026-12-29 · A video in a gallery is a link to its own site (owner).
- v0.8 · 2026-12-29 · Missions and research assets open on their cards, with a search and filters (owner).
- v0.7 · 2026-12-29 · A research asset with a craft model has a Model view (ADR-024); three have one in the first
  release.
- v0.6 · 2026-12-29 · A species card may be a plant or a seaweed as well as an animal.
- v0.5 · 2026-12-28 · A person may be named as the operator, with no entry of their own (D263).
- v0.4 · 2026-12-25 · The animals and groups of animals live in the Atlas, with a short illustrated introduction per
  group tile (a proposal of the scope note); entries and science articles link to each other (D62).
- v0.3 · 2026-12-25 · Six feature articles first, beside six stories (D38, D39); every operator an entry (D40); the
  address stays (D41); the checked date and no list of corrections (D42); videos and no-derivative pictures shown like
  any other (D48).
- v0.2 · 2026-12-25 · Every entry's own page is the panel, also over the Globe (D3, D17); a place's "Here today",
  timeline and record count are part of its entry; the expeditions chart waits for a source (D19); one source is enough
  (D11); non-commercial pictures shown and marked (D16); the Science Lens as drawn (D5).
- v0.1 · 2026-12-24 · Created.
