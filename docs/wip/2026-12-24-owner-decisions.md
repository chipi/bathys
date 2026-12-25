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
| D17 | What opens when something on the Globe is pressed? | "Small card, then the Atlas panel": a press opens a small card on the globe (name, one line, one picture); its button opens the same panel the Atlas uses, over the Globe. The Globe's separate side panel goes away. Closes O20 | TA, the mock-up (2026-12-25), RFC-010, PRD-001, IA, ADR-006. UXS-004 still describes the side panel |
| D18 | Guided tours in V1 | First answer, in the owner's words: "Skip for v1". Asked again for its exact meaning: "No guided tours in V1". Guided tours wait until after V1 altogether; stories in V1 are the written stories; the tour player comes out of the mock-up and the V1 documents. Closes O41 | RFC-008, PRD-003, IA, ADR-011, the mock-up (2026-12-25). UXS-006 still describes the tour player |
| D19 | Things the mock-up shows that have no source, and layers whose terms are unread | "Find sources; ship each when it has one": nothing is dropped from the plan; each goes live only when its source is real and its terms are read, and is absent until then, never shown with sample data. Closes O21 and O22 | RFC-014, PRD-001, PRD-002 |
| D20 | The order of the one build | "Static part first, then data": part 1 is the site built from files (Home, the Atlas with its five catalogues, feature articles, Science with the Lens, the Lab, Sources, search); part 2 is the platform side (jobs, tables, routes, Pulse and events); part 3 is the Globe on the real engine with its layers. One V1 and one release; each RFC closes at its part. Closes O94 | The definition set §4; TA `map`; ADR-011; every RFC's closing slice |
| D21 | The ADRs of this pass that later answers overtook | "Correct in place, this once": ADR-003 to ADR-012 are drafts of the definition pass and are corrected directly, each with a Changelog line. The append-only rule applies from the sign-off of the set | ADR-003 to ADR-012, each with a Changelog line |
| D22 | Private repository details that reached this repository's history | "Leave the history": the file names and commit id stay in the earlier versions; no rewrite | none |
| D23 | May the spike install the web framework and what the extension needs? | "Yes, as the start of the real app": they are installed where the real web app and the extension will live, so the spike's code is the first commit of part 1 and not a throwaway. The stack is the sister project Orrery's (SvelteKit with its static adapter). Closes O92 | RFC-017, RFC-016, RFC-015 (not yet) |
| D24 | Where do pictures live for the real build? | "Ours committed, others fetched before the build": our own drawings, renders and the owner's photographs are committed after their rights are checked; other people's pictures are fetched by a separate command from their recorded source, checked against a stored checksum, and kept beside the repository. Closes O93 | TA §constraints/hermetic-build, RFC-015, RFC-007 (not yet) |
| D25 | May the player's toolchain files be copied into this public repository? | "Copy what is generic": files with nothing product-specific (lint and format configuration, a generic CI skeleton) are copied; anything that names the player's services or infrastructure is rewritten. Closes O90 | RFC-016 (not yet) |
| D26 | Does V1 show the language button? | "Hidden until a second language is ready": V1 has no language button; it appears when the first translated language goes live. Closes O80 | UXS-003, IA, RFC-013 (not yet) |
| D27 | What does V1 search find? | "Full text": every word of every article and entry is searchable, not only names and one line. Closes O54 | RFC-012, UXS-003 (not yet) |
| D28 | A photograph at 3 of 5 that shows the real thing | "Yes: a real photo at 3 stays": our drawing replaces a photograph only at 2 or below, or when there is none. Confirms the recipe's rule | ADR-007, the picking-pictures recipe (not yet) |

## Already said by the owner, found when the writers asked

| Question | The owner's words | Where it stands |
|---|---|---|
| May a video play from an embedded player? | "In the gallery there might be videos as well that we would play with the embedded player." | The catalogue recipe; UXS-002. The player loads when the reader chooses it |
| Are the blueprint and logbook styles chosen? | "I love the whole concept of a blueprint and logbook, like a bit of old school." | ADR-008 |
| Which style for a species plate? | "D as you recommended" (ink and wash) | ADR-008 |
| Is the article length a floor? | "You tell me what's a good amount of words to have." | My reading: a target set by the recipe, not a floor the owner fixed. ADR-009 |

## Open

Gathered from the findings files of waves 2 and 3 (`docs/wip/findings/`), merged where several writers asked the
same thing. Grouped by what they hold up; asked in this order.

### The Globe

| # | Question | What waits on it |
|---|---|---|
| O23 | Wreck and vent record layers, and wreck and reef 3D models: in V1? The Globe mock-up has neither; BA-04 says the owner wants models from the start | RFC-010, RFC-011, routes 12 and 13 |
| O24 | Currents, chlorophyll and the water column: which places, depths and days must V1 show? | RFC-011, RFC-014 |
| O25 | The time control: only the days V1 has data for, or the record since 1981 loaded before release? | RFC-001, RFC-014 |
| O26 | Six side buttons (mock-up) or three (PRD-001)? May a phone hide the source under each layer switch? | UXS-004 |

### Pulse and events

| # | Question | What waits on it |
|---|---|---|
| O30 | The heatwave baseline. Asked 2026-12-25; the owner's answer: "Research it first". A comparison of what the main heatwave services use is being written | RFC-014, PRD-002, UXS-005 |
| O31 | An event's page cannot be prerendered from files. May it be a shell filled in the browser, with no link preview? | RFC-015, D3 |
| O32 | "This month in the ocean": the drawn chart, or the six-source strip of BA-02 §4? | PRD-002, RFC-001, RFC-014 |
| O33 | When a source is late or a job fails, is the date on the value enough, or does the page say the data is late? | RFC-001, UXS-005 |
| O34 | Is the provider's error estimate shown in V1's evidence panel? The mock-up does not draw it | RFC-003 |

### Stories

| # | Question | What waits on it |
|---|---|---|
| O40 | How many stories does V1 ship, and which? The mock-up counts 18 and writes part of one | PRD-003, UXS-006, the writing plan |
| O42 | Should a story look like a feature article, or stay a different thing? | UXS-006, UXS-001 |

### Atlas and content

| # | Question | What waits on it |
|---|---|---|
| O50 | Are a heatwave, a float and an institute places? Asked 2026-12-25; the owner set it aside, in his words: "Lets ignore heatwaves and floats for now". Not decided; the institute was not answered | RFC-004, PRD-004 |
| O51 | Must every operator be an organization entry with sources? Seven operator keys have none, and two are partnerships | RFC-004 |
| O52 | When the platform gives an object its own id, does the Bathys address stay? | RFC-004, TA §contracts/atlas-id |
| O53 | Does a reader see what was corrected on an entry, or only when it was checked? | RFC-004, RFC-007 |

### Science, Lab and the shell

| # | Question | What waits on it |
|---|---|---|
| O60 | What does the Science Lens show where there is no chapter? (Drawn in the mock-up: it says nothing on the page has a note yet.) | PRD-005, UXS-003 |
| O61 | Does the Lab keep its own place in the bar with two sliders? | IA, UXS-003, PRD-006 |
| O62 | What do the other five words of the Science section row open, or is the row removed? | UXS-007 |
| O63 | Does the pale aqua of the event figures (`#bdf6e6`) count as the turquoise that is ruled out? | Every UXS |
| O64 | Is the Library the link audit, the reading room, or both? What does Credits list beyond pictures? | PRD-007, UXS-009 |

### Rights and provenance

| # | Question | What waits on it |
|---|---|---|
| O70 | Are non-commercial videos shown, and pictures whose licence also forbids cropping? | RFC-007 |
| O71 | May a served drawing record keep the brief and the checker's line? Does the Colophon print a brief per drawing or speak by section? | ADR-008, RFC-007, UXS-009 |
| O72 | May the words a visitor types into search be sent to analytics? | RFC-009 |
| O73 | Protected areas: is drawing them into tiles and answering point lookups within the provider's terms as read? | RFC-011, RFC-014 |

### Languages

| # | Question | What waits on it |
|---|---|---|
| O81 | Do the other thirteen get their own addresses (`/{locale}/...`)? What does "stable" mean? | RFC-013, RFC-015 |
| O82 | Are sea names and common animal names translated? May a language go public before a reader of it has checked its scientific text? | RFC-013 |

### How the build runs

| # | Question | What waits on it |
|---|---|---|
| O91 | Jobs: our own worker now, or build the platform's data jobs first? May the platform pin name a commit not yet on its main branch? | RFC-001, RFC-016 |
| O95 | The second sea imagery set (956 MB): ship it, replace the older one, or leave it out? | RFC-011 |

## Changelog

- 2026-12-25 · D26 to D28 answered; the heatwave baseline goes to research first.
- 2026-12-25 · D23 to D25 answered; O50 set aside by the owner.
- 2026-12-25 · The "written into" cells brought up to date after the second revision.
- 2026-12-24 · D18 settled (no guided tours in V1); D20 to D22 answered after the independent review.
- 2026-12-24 · D17's "written into" corrected: the row named three places where it was not written (found by the independent review).
- 2026-12-24 · D17 to D19 answered.
- 2026-12-24 · The open list rebuilt from the findings of waves 2 and 3: 38 questions in eight groups (the commit message said 37).
- 2026-12-24 · D9 to D16 answered. Open: the named parts of the build (proposed with the build plan) and the heatwave baseline (to research).
- 2026-12-24 · D5 to D8 answered; one new open point, the protected-area shapes (with D8).
- 2026-12-24 · Created with the first four answers.
