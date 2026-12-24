# The owner's decisions during the definition pass

**Date:** 2026-12-24. A running register. Each row is a question the writing raised, the options that were put,
and the owner's answer in the words chosen. A reading of mine is marked as a reading and is not a decision until the
owner confirms it. Earlier decisions are in the [path to build](2026-12-24-path-to-build.md) §7.

## Answered

| # | Question | Answer | Written into |
|---|---|---|---|
| D1 | Does V1 ship in all fourteen languages? | "English first": V1 goes public in English; the other thirteen follow once it is stable | ADR-012, ADR-011, IA §state-persistence, PA §promises/in-your-language |
| D2 | Which page answers the root address? | "Home at /, Globe at /globe" | IA §url-structure, BA-02 §2, BA-04 §7.1 |
| D3 | What is an Atlas entry's own address? | "Own page per entry, shown as the panel": every entry has `/atlas/{kind}/{id}`, prerendered; on its catalogue it opens as the panel; the separate full page for a place folds into the panel and the feature article, which is at `/atlas/{kind}/{id}/story` | IA §url-structure |
| D4 | What is the Lab in V1? | "What the mockup shows": the decompression simulator and dive planning come after V1 | ADR-011, IA §surfaces/lab, PA §audiences |

## Already said by the owner, found when the writers asked

| Question | The owner's words | Where it stands |
|---|---|---|
| May a video play from an embedded player? | "In the gallery there might be videos as well that we would play with the embedded player." | The catalogue recipe; UXS-002. The player loads when the reader chooses it |
| Are the blueprint and logbook styles chosen? | "I love the whole concept of a blueprint and logbook, like a bit of old school." | ADR-008 |
| Which style for a species plate? | "D as you recommended" (ink and wash) | ADR-008 |
| Is the article length a floor? | "You tell me what's a good amount of words to have." | My reading: a target set by the recipe, not a floor the owner fixed. ADR-009 |
| Does a photograph at 3 stay as the hero? | No direct words. | My reading, from the picking recipe: a photograph at 3 of the real thing stays; at 2 or below our drawing replaces it. To confirm |

## Open

Gathered from the four findings files of wave 1 (`docs/wip/findings/`); asked next, in this order.

| # | Question | What waits on it |
|---|---|---|
| O1 | Science in V1: the mock-up's Science page, or also the Science Lens and the six pillars of the concept package? | PRD-005, UXS-007 |
| O2 | Do people and events get catalogues like the other Atlas kinds in V1? | PRD-002, PRD-004, UXS-005, RFC-004 |
| O3 | Search: may the extension wrap the platform's search in a route of its own, or is a static index enough for V1 with platform search after? | RFC-012, UXS-003, a platform issue |
| O4 | Record layers on the Globe (floats, sightings, wrecks, vents, protected areas): routes, or files and tiles? | Five routes and tables, RFC-002, RFC-011, RFC-014, UXS-004 |
| O5 | The daily map layers and the water column: rendered files, or drawn from routes? | RFC-011, RFC-014, RFC-015, PRD-001, PRD-002 |
| O6 | Where does "Spot an error?" send its report? | PRD-007; whether the site has any write path |
| O7 | On a phone, how are Science and the Lab reached? | UXS-003 |
| O8 | Is one source enough for a fact, and is Wikipedia one? Are mock-up items that stay "sample" dropped from V1? | ADR-011, RFC-004 |
| O9 | The provenance file the site serves names the image model for each drawing, and the house-graphics recipe names the tool. Strip both from the public repository? | ADR-008, RFC-007 |
| O10 | Are non-commercial pictures shown? BA-03 says no; BA-06 admits them | RFC-007, PRD-007 |
| O11 | The named parts of the one build | The closing part of fourteen RFCs; proposed by the coordinating session with the build plan |
| O12 | The heatwave baseline, 1971 to 2000 or 1982 to 2011 | A science question to research, not the owner's; PRD-002, UXS-005 |

## Changelog

- 2026-12-24 · Created with the first four answers.
