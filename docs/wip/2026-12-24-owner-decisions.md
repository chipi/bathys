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
| D23 | May the spike install the web framework and what the extension needs? | "Yes, as the start of the real app": they are installed where the real web app and the extension will live, so the spike's code is the first commit of part 1 and not a throwaway. The stack is the sister project Orrery's (SvelteKit with its static adapter). Closes O92 | RFC-017, RFC-016, RFC-015, TA §stack |
| D24 | Where do pictures live for the real build? | "Ours committed, others fetched before the build": our own drawings, renders and the owner's photographs are committed after their rights are checked; other people's pictures are fetched by a separate command from their recorded source, checked against a stored checksum, and kept beside the repository. Closes O93 | TA §constraints/hermetic-build, RFC-015, RFC-007 |
| D25 | May the player's toolchain files be copied into this public repository? | "Copy what is generic": files with nothing product-specific (lint and format configuration, a generic CI skeleton) are copied; anything that names the player's services or infrastructure is rewritten. Closes O90 | RFC-016 |
| D26 | Does V1 show the language button? | "Hidden until a second language is ready": V1 has no language button; it appears when the first translated language goes live. Closes O80 | UXS-003, IA, RFC-013 |
| D27 | What does V1 search find? | "Full text": every word of every article and entry is searchable, not only names and one line. Closes O54 | RFC-012, TA, IA |
| D28 | A photograph at 3 of 5 that shows the real thing | "Yes: a real photo at 3 stays": our drawing replaces a photograph only at 2 or below, or when there is none. Confirms the recipe's rule | ADR-007, the picking-pictures recipe |
| D29 | Wrecks, vents and 3D models in V1 | "Curated places only; layers and models after": V1 shows the wrecks, reefs and vents that have entries, as highlights and Atlas entries; the bulk layers and walk-around 3D models come after V1, each when its source and licence are read. Closes O23 | RFC-010, RFC-011, TA routes 12 and 13, PRD-001 |
| D30 | Currents, chlorophyll and the water column | "Surface only, global, daily": surface currents and chlorophyll as global daily layers once their terms are read; the water column comes after V1. Closes O24 | RFC-011, RFC-014, PRD-001, UXS-004 |
| D31 | The time range | "Whole record since 1981": the full history is loaded once before release, then a day is added each day. Closes O25 | RFC-001, RFC-014 |
| D32 | Globe details | "Six buttons; source stays on a phone": the six views stay, and on a phone the source under each layer switch stays visible. Closes O26 | UXS-004, the mock-up |
| D33 | An event's page | "Shell plus a preview image per event": all events share one prebuilt page filled in the browser, and the platform draws a share picture per event so a shared link previews properly. The platform's seam for this is not verified. Closes O31 | RFC-015, RFC-002, TA |
| D34 | "This month in the ocean" | "The six-source strip": the strip of BA-02 §4, six sources, in V1. It is not drawn in the mock-up yet. Each source ships when its terms are read (D19). Closes O32 | PRD-002, UXS-005, RFC-014, RFC-001, the mock-up |
| D35 | When data is late | "Always show the state": every data block shows a small state mark: current, late or unavailable. Not drawn in the mock-up yet. Closes O33 | UXS-005, UXS-002, UXS-003, RFC-001, the mock-up |
| D36 | The provider's error estimate | "In the evidence panel only": the main figure stays clean; its evidence shows the estimate; it is stored from the first day. Closes O34 | RFC-003, UXS-003 |
| D37 | The heatwave baseline | After the research ([note](../research/2026-12-25-heatwave-baselines.md)) and one question back from the owner on what a baseline is: "Reader can switch: 1982-2011 or 1991-2020". Detection runs against both; a switch on Pulse and the event page chooses; every figure names its baseline. The anomaly maps keep the provider's 1971 to 2000. Closes O30 | RFC-014, TA, PRD-002, UXS-005, the mock-up |
| D38 | Stories in V1 | "All eighteen", then, asked how that sits with D39: "Yes: six of each first, reassess, then on to eighteen". V1's goal is all eighteen stories; six stories and six feature articles are written first in their two forms and reviewed side by side before the other twelve. Closes O40 | PRD-003, the writing plan |
| D39 | Story and feature article: one form or two? | In the owner's words: "Lets make actually first set differently with maybe 6 each and then re-assess". Two forms for the first set; the form of the rest is decided at the reassessment. O42 stays open until then | UXS-006, UXS-001 |
| D40 | Operators with no organization entry | "Every operator gets an entry": a person and the partnerships included. My question said seven and I later said nine; both counts were wrong. Seven keys lacked an entry: five are now written (OceanX, Cameron's partnership with National Geographic, Coriolis, Florida International University, the Argo programme); `intl` and `uaf` remain (O98). Closes O51 | RFC-004, the catalogue |
| D41 | The address when the platform gives an object its own id | "Our address stays forever": the platform's id is stored beside the entry as a second key. Closes O52 | RFC-004, TA §contracts/atlas-id |
| D42 | What a reader sees of a correction | "Checked date only": an entry shows when it was last checked; the history is in the public repository. Closes O53 | RFC-004, RFC-007, UXS-002 |
| D43 | The Science Lens on a page with nothing to mark | "Every page gets at least one note before V1": the empty message stays as a safety net; an empty Lens on a launch page is a gap to fill. Closes O60 | PRD-005, UXS-003 |
| D44 | The Lab's place | "Move the sliders into Science until the simulator exists": V1 has no Lab item in the bar; the two instruments sit in the Science chapters on light and pressure; the Lab returns with the simulator. Amends D4 and D10. Closes O61 | IA, UXS-003, UXS-007, UXS-008, PRD-006, RFC-018, the mock-up |
| D45 | The six words on the Science page | "Write a '101' for each": each of the six words gets an opener like "Light, 101" before V1; five to research, write and review. My question named the six wrongly ("Sound"): the mock-up's six are Light, Pressure, Temperature, Currents, Chemistry and Life, and those are the ones drawn. Closes O62 | UXS-007, PRD-005, the writing plan |
| D46 | Pale aqua and teal-leaning grounds | "Only strong turquoise is ruled out": pale mint text and dark teal-leaning grounds stay. Closes O63 | IA §shared-tokens, every UXS |
| D47 | The Library and Credits | "Library = sorted sources; Credits = pictures and data": the Library groups every source by kind, sorted before V1, without the audit's codes; Credits lists pictures and datasets with licence and credit. Closes O64 | PRD-007, UXS-009, RFC-007 |
| D48 | Non-commercial videos; pictures that forbid derivatives | "Both shown like any other": a crop for layout is treated as display. Closes O70 | RFC-007, ADR-007 |
| D49 | The Colophon and our drawings | "One statement per section, no briefs": the briefs and check notes stay in the repository beside the recipe, not on the site. Closes O71 | ADR-008, RFC-007, UXS-009, the mock-up |
| D50 | Search words and analytics | "No": search words are never sent anywhere. Closes O72 | RFC-009 |
| D51 | Protected areas' terms | "Ship after the terms are read in full": the layer is absent until the provider's current terms are read and the reading written down. Closes O73 | RFC-011, RFC-014 |
| D52 | The other thirteen languages | "Language in the address; stable = one quiet month": `/{locale}/...` with English unprefixed; "stable" is one month public with no change beyond corrections. Closes O81 | RFC-013, RFC-015, ADR-012 |
| D53 | Translating names; publishing unreviewed | "Names translated where an official one exists; public with a notice": the scientific name always beside an animal; ship and expedition names never translated; an unreviewed language says so on each page. Closes O82 | RFC-013 |
| D54 | Running the daily jobs | In the owner's words: "Everything that is defined and stored inside platform is also refreshed from within platform". Asked what that means for a worker of our own: "Inside the platform's code, but our own process may start it for now". The jobs are the platform's job definitions and write its run records; until the platform schedules them in its public mode, a small process of ours triggers them. Closes O91 | RFC-001, RFC-016 |
| D55 | The second sea imagery set | "Compare side by side, then keep one": the same six views rendered with each set, the owner picks, one ships. O95 stays open until the comparison | RFC-011 |
| D56 | Do our renders count as ours to commit? | "Finished pictures yes, tiles and grids no": a finished picture we rendered for a page is committed with its sources credited; tile sets and data grids never are. Refines D24 | TA §constraints, RFC-015, RFC-007 |
| D57 | The Globe card's second link | "Keep it where the layer exists": "Show all" shows only on a card whose layer is live in V1. Refines D17 | UXS-004, the mock-up |
| D58 | Which words on the Science page get an opener? Asked again because my first question named them wrongly | "Seven: add Sound": Light, Pressure, Temperature, Currents, Chemistry and Life as the mock-up has them, plus Sound. Corrects D45 | PRD-005, IA, BA-02, RFC-015, the mock-up |
| D59 | Which baseline a page opens on, and which the Globe's heatwave layer draws | "1982-2011 by default, everywhere": Pulse, an event's page and the Globe's layer open on 1982-2011; the switch's choice is carried in the address and the Globe follows it. Completes D37 | TA, RFC-014, RFC-002, RFC-015, IA, UXS-005, BA-04 |
| D60 | What Science is, and its words | In the owner's words: "let's not call these things articles, let's call them science articles. Let's not call them sections, let's call them science sections"; "This is a little encyclopedia of knowledge, and that's a section of its own that has to be super cohesive, navigatable, where articles have a lot of illustrations, like a proper encyclopedia for anybody from 7 to 77 years old." Science is an encyclopedia: science sections, each opened by its 101, holding science articles; they have nothing to do with stories. The names "science section" and "science article" replace "chapter", "opener" and "article" wherever Science is meant | BA-00 glossary, IA, PRD-005, UXS-007, RFC-015, RFC-004, the mock-up (not yet) |
| D61 | How much Science V1 holds | "at least like 30 to 50 articles organized in sections", working out "all the key concepts related to the ocean, from physics and science down to biology". The mock-up has 13 | PRD-005, the writing plan (not yet) |
| D62 | Where living things are explained (O98) | The owner, on the proposal put to him: "I love it. Perfect. Let's take this as a baseline". One Science encyclopedia, which includes how life works in the sea; the animals themselves, and groups of animals, are in the Atlas. The rule: Science explains how something works; the Atlas shows a particular thing that exists. A first sketch of ten science sections and about 45 science articles is the baseline. Closes O98 | The V1 scope note; PRD-004, PRD-005, IA, RFC-004 (not yet) |
| D63 | Science and the data | In the owner's words: "in the first pass these are really just like a text that we are writing, but along the way we want to use the data we are collecting to explain, create our own charts, and go beyond just the text and use the platform data intelligence capability to actually explain these articles"; and: "if you are entering the platform from a data perspective, you can look at the data, end up reading some articles, or if your curious mind starts with reading, this can drive you back to the data". Science articles and the data views link both ways in V1; charts from collected data and the platform's analysis come in along the way | The V1 scope note; PRD-005, PRD-002, PRD-001, UXS-007, RFC-015 (not yet) |
| D64 | The scope, and how the content is produced | On the V1 scope note: "I think you got the scope right." On method, in the owner's words: "we are working things out, reviewing, finding the pattern, creating a formula, codifying it in some way, and then we can scale, but having a fleet of Sonnet grade agents who are doing stuff, and then we have reviewers and advisors who can review that stuff". One science article is written and reviewed heavily first; then a guide and a skill; then the same for the other kinds of content; then writing is delegated to agents of the lower tier, with reviewers and advisors over them | The V1 scope note §3 and §8; a science-article recipe and skill (not yet) |
| D65 | The illustration style of science articles | Four samples of one scene were shown (luminous on dark; encyclopedia cutaway on cream; cut paper; ink and wash). The owner: "Maybe mix of A and B where appropriate". The opening concept picture is luminous on the dark ground; an explainer diagram that carries labels is the cutaway on cream. Confirmed on the first article, in the owner's words: "Pictures, stars are amazing, exactly as we wanted" | A science-article recipe; the house-graphics recipe (not yet) |
| D66 | The kit of pictures for a science article | "Opening + up to two explainers + live + try-it": one opening concept picture (generated); up to two explainer diagrams where needed (generated, labels set by the page); one live chart or figure from Bathys's data where it is measured (drawn by code); one instrument to try where one fits (code); a real photograph when the owner has one; small code-drawn comparisons. At most three generated pictures an article | The same |
| D67 | Do all pictures of science articles sit on the dark ground, and do stories share one style? | "make sure that not all articles get night images and that we mix styles a bit across stories" (owner, 2026-12-25). My reading: an opening picture is luminous on the dark ground only where the subject is itself dark (the deep, night, light in water); a subject of the surface, the air or daylight gets a daylit opening in the same hand; a story chooses among the house styles (the owner's photographs, the luminous cross-section, the cream cutaway, ink and wash, the blueprint, the logbook) by its subject, and neighbouring stories do not repeat one. Amends D65 | the science-article and house-graphics recipes; UXS-007, ADR-008 (to revise) |
| D68 | Which story is the worked example, after the first one's review found it no different from the feature article on the same sharks? | "Both": a new story on why the seabirds died in the Blob is the worked example and the source of the recipe; then an agent rewrites the hammerhead story from the recipe, as the hardest test of the form | the story recipe (to write); PRD-003, UXS-006 (to revise) |
| D69 | What happens to the hammerhead story, which after a rewrite from the recipe still repeats about a third of the feature article's facts? | "Fold into the feature article; pick another story": the feature article gains a short section on why the sharks crowd into one corner, the story is withdrawn, and the two forms stay two for subjects that pass the story's gate. Answers O42 for this subject, not in general | the feature article, Stories, PRD-003 |
| D70 | Which subjects do the next five stories take? | "Let agents propose and gate ten, I pick five": ten candidate questions across the four collections, each checked against the recipe's gate; the owner picks five of those that pass | the story recipe; PRD-003 |
| D71 | Which of the ten gated candidates are written? | Seven: the four that pass (how life finds a new vent; why Antarctic sea ice collapsed; whether people could do a day's work on the seabed, Sealab II; why the sea surface jumped in 2023) and three that pass narrowly (the two wrecks of Grand Congloué; what stops fish at about 8,200 m; why parts of the Great Barrier Reef came through 2016). With the murre story that makes eight | Stories; PRD-003 |
| D72 | Which platform branch does Bathys build on, and how do the daily jobs run while the platform's design for extension data jobs (RFC-141 §7) is not built? | Build on the platform's `batch-4/public` branch (owner, 2026-12-25: "I want you to base our deploy based off that branch"). The data-jobs seam is not on it: "If it's not done, it's not done." Issue 2836 on the platform asks for it, reviewed by the Player session; the owner hands it to someone to get it into that branch. No further work on scheduled jobs here until it lands | PLATFORM_REF; RFC-001, RFC-016 §5, RFC-017 |
| D73 | What becomes of the Grand Congloué story, which passes the story's gate only on a generous count? | "Make it a feature article with an Atlas entry": the corrected material becomes a feature article about the first big underwater dig and its famous mistake, at an Atlas entry for the wreck site. Cousteau's collection has no story yet | the Atlas, the feature article recipe; PRD-003 |
| D74 | What becomes of the Sealab II story after its review? | "Rewrite it around the sharper question": why did the men get less done than they hoped, time outside first and speed of hand second, from the testers' own 1966 report and the Navy's 1967 report; then reviewed again | Stories |
| D75 | The vents story passes the story's gate only if tests made at the same vents at other times count. Does it stay a story? | "Keep it as a story, on the generous count": tests made at the story's own place count, whenever they were made, and each verdict line says where and when its test was made. Written into the recipe as the rule, not an exception | the story recipe; Stories |
| D76 | May a chart or table of our own sums from a provider's public data count as an exhibit of published values? | "Yes, when labelled and recomputed by the reviewer": its caption says it is our arithmetic on the source, with the data set, its version and the date read, and the reviewer recomputes it | the story recipe; the Antarctic, 2023 and vents stories |
| D77 | When and how does the platform get scheduled data jobs for extensions? | Relayed by the owner from the platform's database owner, 2026-12-25: RFC-141 §7 phase 1a (platform issue 2836) is in the platform's batch 4 and is built there, as item A31 of its plan, right after one commit another repository waits on. Job rows stay in `corpus.ingestion_runs`, marked by a new nullable `job_kind` column; the natural id is `job:{entry name}:{slot as UTC ISO-8601}:{attempt}`; a run is claimed by insert-or-nothing; the sweep at start touches only the worker's own job rows; readers of pipeline runs filter job rows out. In: `max_attempts` and `backoff_s` on `DataJob`, a UTC slot and a run id in `JobRun`, the job kind in the summary, the worker's own schedule file, a `jobs` command with no port, a heartbeat and a clean SIGTERM. Left out: the narrower database role and the not-configured warning. Then Bathys moves its job from `job_kinds` to `data_jobs` and runs spike step 7 again. Until it lands the trigger stays pinned behind one module of ours; progress and questions go on issue 2836 | RFC-001, RFC-017 step 7, `ocean/bathys_ocean/worker.py` and `runs.py` |
| D78 | May a local web server and an image library be installed for the spike's steps 8 and 9, and how does the work proceed while scheduled jobs wait for the platform? | "I approve 2 installs, proceed with pilot and content as 2 separate streams that merge eventually" (owner, 2026-12-25): Caddy as a container image for step 8, the Pillow library in the extension's environment for step 9; the spike and the content run side by side | RFC-017 steps 8 and 9; the scope note |
| D79 | The platform's share-card seam cannot draw an event's share picture or add its preview tags (spike step 14 failed). Who makes them? | "Share picture as you recommend" (owner, 2026-12-25): the picture and preview tags of an event are made by Bathys's own extension, not by the platform's share-card seam: a route of the extension draws the picture, and a route of the extension or the web server adds the preview tags to the event shell; asking the platform to accept card kinds from an extension is a later convenience, not a V1 dependency. Amends D33 | TA §contracts/event-share-picture and route 24; RFC-015 and RFC-002 (to revise) |
| D80 | What runs on a schedule until the platform's scheduled data jobs land (D77)? | "Rerun scheduled jobs once that is in and we don't go beyond initial run, we manually rerun if we need to" (owner, 2026-12-25): until then Bathys schedules nothing: after an initial load the jobs are run by hand with the one-shot commands when needed; when the platform's change is in, the job moves to it and spike step 7 is run again. Amends D54 for that time | TA §contracts/scheduled-jobs; RFC-001 and RFC-016 (to revise) |
| D81 | Is the plan for after the pilot agreed, and may the toolchain's tools be installed? | "Great plan, continue. Do it all, in order that makes most sense", and "Yes" to installing, as development dependencies of the web app only: ESLint and Prettier with their Svelte plugins, svelte-check with Node's type definitions, Vitest, and Ajv (owner, 2026-12-25). The order and the smaller open points of the plan are the coordinating session's to decide and record | `docs/wip/2026-12-25-after-the-pilot.md`; RFC-016 |
| D82 | Who is the operator of GO-SHIP and of the ocean-drilling programme? | No operator on those two: both are run jointly by many countries; the entry says so in its text and the field is empty (owner, 2026-12-25). Closes the `intl` part of O98 | The catalogue; `content/` |
| D83 | What counts as sourced (D11)? | Per fact in the catalogue, per piece in writing: each fact of a catalogue entry names its source; a science article, a story or a feature article carries one source list, and its review record is the proof that each statement was checked (owner, 2026-12-25) | TA §contracts/curated-files; RFC-004; the content check |
| D84 | When does content move to data files as its only home? | The catalogue now: the converter from the mock-up is retired for the 43 entries, and facts are sourced in the files. Science articles, stories and feature articles stay in the mock-up's shape until Part 1 builds their pages, then move in one scripted step (owner, 2026-12-25) | The plan after the pilot; RFC-004 |
| D85 | May a mission have no operator, since the schema required one? | "Operator optional, but its absence must be stated": a mission names an operator or carries a `no_operator` reason, never both, never neither (owner, 2026-12-25) | `content/_schema/mission.schema.json`; TA §contracts/curated-files |
| D86 | What may be deleted from the laptop to free disk? | The prototype's raw downloads (`prototypes/01-explorer/data/raw`, 65 GB) and the old page screenshots (`.build/mockup-shots`); the built tiles stay. Deleted 2026-12-25; Part 3 fetches the raw data again when it rebuilds tiles (owner, 2026-12-25) | The prototype's README; RFC-011 |
| D87 | Is git history rewritten to remove the private names found in past commits? | No: "Leave the history". The names are removed from the current files; none was a credential (owner, 2026-12-25) | AGENTS.md, public-safe content |
| D88 | How is the toolchain completed? | "Complete the toolchain. Look at player repo from closelistening as example": the Python code is formatted and linted with black, isort and flake8 at the player's ranges, as development tools of the extension; a secret scan runs in CI as the platform's does (owner, 2026-12-25) | RFC-016; TA §stack |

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

### Pulse and events

| # | Question | What waits on it |
|---|---|---|

### Stories

| # | Question | What waits on it |
|---|---|---|
| O42 | Should a story look like a feature article? Decided for the first six of each (two forms, D39); the rest at the reassessment | UXS-006, UXS-001 |

### Atlas and content

| # | Question | What waits on it |
|---|---|---|
| O50 | Are a heatwave, a float and an institute places? Asked 2026-12-25; the owner set it aside, in his words: "Lets ignore heatwaves and floats for now". Not decided; the institute was not answered | RFC-004, PRD-004 |

### Science, Lab and the shell

| # | Question | What waits on it |
|---|---|---|

### Rights and provenance

| # | Question | What waits on it |
|---|---|---|

### Languages

| # | Question | What waits on it |
|---|---|---|

### How the build runs

| # | Question | What waits on it |
|---|---|---|
| O95 | The second sea imagery set: waits for the side-by-side comparison (D55) | RFC-011 |
| O96 | How far back are surface currents and chlorophyll loaded? D31's "whole record since 1981" is read as the sea surface temperature record | RFC-014, RFC-011 |
| O98 | Two operator keys still have no entry. `intl` ("International partners") is a catch-all on two missions, ocean drilling and GO-SHIP: which body should each name? `uaf` (the University of Alaska Fairbanks) only needs writing. And is `cameron` the person, or his partnership with National Geographic as written? | RFC-004, the catalogue (The number O98 was used twice by mistake: D62 closes an earlier O98, on where living things are explained. This row is the question about operators.) |
| O97 | Are past heatwaves detected across the whole record since 1982, or only from the launch on? | RFC-014, PRD-002 |
| O99 | Are OISST's terms read again before any map is shown publicly, and by whom? BA-03 §1.3 records them as read on 2026-12-23 and showable; the spike set the dataset's `show` to `yes` on the development database on that record | TA routes 3, 18 to 20; the first public map |
| O100 | Are days added to every mission and asset file by hand, or derived? No file has a date today, so a place's timeline shows no curated entry. Proposed: by hand, only where a source gives the day, and nothing derived | TA §contracts/curated-files; RFC-004 |
| O101 | What is done about the audit's 7 findings in the web toolchain (2 low, 3 moderate, 1 high, 1 critical)? The fixes offered are SvelteKit 3 and Vite 8, new major versions; the findings were not assessed one by one (spike step 3) | TA §stack; RFC-016 After the toolchain's installs the count is 10 (3 critical); the three new ones come with the test runner. |

## Changelog

- 2026-12-25 · D79 and D80: the share picture and preview tags are Bathys's own; nothing is scheduled until the platform's data jobs land. O99 to O101 opened by the spike.
- 2026-12-25 · D65 and D66: the style and the kit of pictures for science articles.
- 2026-12-25 · D64: the scope is right; content is produced by one worked example, then a recipe and a skill, then delegated writing under review.
- 2026-12-25 · D63: Science and the data explain each other. The V1 scope note is drafted from D1 to D63.
- 2026-12-25 · D62: the line between Science and the Atlas; O98 closed.
- 2026-12-25 · D60 and D61: Science is an encyclopedia of science sections and science articles, 30 to 50 articles in V1. O98 opened: where living things are explained.
- 2026-12-25 · D58 and D59. D29 to D57 are written into the references, PRDs, ADRs, RFCs, BA-00 and BA-02; the visual contracts follow.
- 2026-12-25 · The owner went through every open question as a survey: D29 to D57. D29 to D57 are not yet written into the documents; the "written into" column names where each belongs. Open after it: O42 and O95, both waiting on a comparison, and O50, set aside.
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
