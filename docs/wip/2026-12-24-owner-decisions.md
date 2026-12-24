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
| D5 | Science in V1 | "Mockup plus the Science Lens": the chapters and glossary as the mock-up has them, and the Lens, a way from any surface into the science behind what is shown. The Lens is not drawn in the mock-up yet and is drawn there before its visual contract is written; the six pillars come after V1 | PRD-005, UXS-007, IA §navigation (wave 2 and 3) |
| D6 | Do people and events get catalogues in V1? | "Neither in V1": events live on Pulse and their own page; people are named inside entries and articles. Both kinds stay reserved | PRD-002, PRD-004, RFC-004 (wave 2) |
| D7 | How does V1 search work? | "Static index in V1, platform search after" | TA §components/search-index; RFC-012 (wave 2) |
| D8 | How do the Globe's data layers reach the browser? | "Everything from routes": the daily maps and the record layers all come from the extension's routes. One conflict stands and is not settled by this answer: BA-04 §3.5 (locked) says protected-area shapes never pass through an API, for their licence | TA §contracts/route-table open points; RFC-002, RFC-011, RFC-014 (wave 2) |
| D9 | Where does "Spot an error?" send its report? | "Not in V1": the link is removed for V1 | The mock-up; PRD-007 |
| D10 | On a phone, how are Science and the Lab reached? | "'More' opens a menu": the bar keeps its main items and "More" opens a short sheet with Science, Lab, Sources and credits | The mock-up; UXS-003 |
| D11 | Is one source enough, does Wikipedia count, and are "sample" items dropped? | In the owner's words: "One of any kind. Primary preferred. Don't drop anything we added to mockup." One source of any kind is enough, Wikipedia included; a primary source is preferred where one exists; nothing added to the mock-up is dropped, so an item still unsourced is given a source, not left out | ADR-011; RFC-004; the catalogue recipe |
| D12 | The image tool's name in the runbook and the model in the served provenance file | "Strip from the served file, keep in the runbook" | `web/mockup/data/graphics.json`; ADR-008; RFC-007 |
| D13 | The owner's question: how is the API kept for our own pages? | "Limits by design": the routes cannot be made private; no cross-origin access, every route capped by window and count, no route returns everything, data whose licence forbids passing it on is never returned raw, answers cached, a limit per address at the edge. No token and no bot challenge in V1 | RFC-002 |
| D14 | How do the daily maps come from the routes, given that the fine grid is about 90 MB a day as data? | "Routes answer images": the route returns the day's map as picture tiles at full detail, rendered by the daily job and cached; the value under the cursor comes from a second small call. Refines D8 | TA §contracts/route-table; RFC-002, RFC-011, RFC-014 |
| D15 | Protected-area outlines | "Drawn into tiles; exception to routes": the browser never receives the shapes; a route gives the name and category of the area under a click. The one exception to D8; closes O13 | TA route 14; RFC-011, RFC-014 |
| D16 | Are pictures licensed for non-commercial use shown? | "Shown, marked, each recorded": shown with the licence on the credit line, each listed so they can be removed in one pass if Bathys ever takes money | RFC-007; BA-03, BA-06; PRD-007 |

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
| O11 | The named parts of the one build | The closing part of fourteen RFCs; proposed by the coordinating session with the build plan |
| O12 | The heatwave baseline, 1971 to 2000 or 1982 to 2011 | A science question to research, not the owner's; PRD-002, UXS-005 |

## Changelog

- 2026-12-24 · D9 to D16 answered. Open: the named parts of the build (proposed with the build plan) and the heatwave baseline (to research).
- 2026-12-24 · D5 to D8 answered; one new open point, the protected-area shapes (with D8).
- 2026-12-24 · Created with the first four answers.
