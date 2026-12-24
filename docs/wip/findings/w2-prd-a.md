# Findings: wave 2, PRD-001 to PRD-004

**Date:** 2026-12-24. G is a gap, D is drift between two named sources, C is a challenge. "Register" is
[the owner's decisions](../2026-12-24-owner-decisions.md). Mock-up paths are under `web/mockup/`. Everything here is
from reading the files; no page was opened in a browser.

## PRD-001 Globe

- G1. Home has no PRD. The definition set lists PRD-001 to PRD-007 by surface, and IA §home says Home is not one of
  the seven. Its globe, "the ocean today", "changed in the data" and "continue" have no document that argues for them.
- G2. The 2D form for a browser without WebGL 2.0 (PA §promises/works-for-everyone) is not drawn.
- G3. In `explore.html` the time scrubber, its play button and ranges, "North up" and most layer switches change
  nothing; the switches say "Not drawn in the prototype yet". "V1 is what the mock-up shows" does not say what each
  layer looks like when drawn.
- G4. Neither the glossary (BA-00) nor IA defines "highlight", the Globe's opening layer. `heroes.js` cites
  RFC-010 §7 for it.
- G5. A feature article's "See it on the globe" goes to `explore.html?place={id}`; no script of the Globe reads
  `place` (`heroes.js` reads `hero`).
- D1. IA §globe says a highlights point opens a side panel ending in a link to the Atlas entry. `heroes.js` opens a
  different card: most of its links go to `uses.html`, a page that labels itself "Review page · not a surface of the
  site", or to `science.html`, `event.html` or `organizations.html`. The panel that links to a place page is the
  Lucky Strike one, and the highlights layer hides it.
- D2. BA-02 §3 gives a first load with no chrome and a slowly turning planet, and names sea ice and sea level
  layers. The mock-up has chrome from the start and neither layer (IA §topbar-patterns/globe-chrome records the first).
- D3. BA-00 "Explorer" says "Slice 2 (BA-04 §19A)"; BA-02 §3 and ADR-011 put it in V1.
- D4. Register O13 (protected-area shapes, D8 against BA-04 §3.5) holds for the mock-up's "Protected areas" switch.
- C1. The highlight card's "Go deeper" turns on a whole layer. Several of the named layers (wrecks, reefs,
  migrations, organizations) are not switches in the layer panel.
- C2. See "The sharpest threat" of PRD-001: the descent is drawn for one box off the Azores. Which places a visitor
  can go below at in V1 is not stated anywhere I read.

## PRD-002 Pulse

- G1. `pulse.html` draws a range control (today, 30 d, 1 y, since 1981) and nothing says what each range shows: a
  mean, a trend or a sequence of maps.
- G2. There is one event page, for a heatwave. All five rows of the events table link to it. No page shows a
  bleaching alert, a cyclone or a retracted event with its correction, which is the case the promise rests on.
- G3. The table holds "open" events (12) and one retracted. Where a finished event goes, and how a reader finds it
  later without an events catalogue (D6 of the register), is not drawn.
- D1. BA-02 §4 names "today's anomalies" as a ranked list of regions, and a "This month in the ocean" strip from six
  sources. `pulse.html` draws no ranked list, and under that heading a single line chart whose axis runs from January
  to today, a year and not a month.
- D2. Baselines: `pulse.html` and `index.html` use 1971 to 2000 for the anomaly; `event.html` and the chart note use
  1982 to 2011 for the threshold (register O12). The glossary's "Baseline" entry says heatwaves use 1971 to 2000.
- D3. PA §promises/open-data-with-terms says a source whose terms are not read is not shown. `pulse.html` shows
  bleaching alerts with "source to verify" and storms "from IBTrACS (terms unclear)"; `explore.html` marks
  bleaching, currents and research vessels "to verify".
- D4. `index.html` dates a "Bleaching alert ... corrected after review" as retracted. PA calls a correction and a
  retraction different things, and the event badge has no "corrected" state.
- C1. A Bathys detection has no drawn path to "confirmed": the event page says "awaiting an authoritative source".
  For heatwaves I know of no body that publishes events, so most may stay "detected" for good. I have not checked
  this against BA-03 or BA-06.

## PRD-003 Stories and guided tours

- G1. One story page exists; three of its five chapters are written (The fishing and What we don't know are named
  and empty). `stories-index.html` counts 18 stories in four collections and no other story has a page.
- G2. The story player (1:12 / 6:40, five chapter marks) does nothing, and its relation to the Curator Tour is not
  stated: is a story read aloud, or is it a tour of its own?
- G3. The tour has no recorded voice; the browser's speech reads it. RFC-008 specifies audio files.
- G4. No screen draws a story turning the Globe or moving the time scrubber, a story arc, an essay or a site story.
- D1. The featured story is labelled "Deep dives", which is not one of the four collections.
- D2. RFC-008 lists "No machine-made text" as a locked constraint and, under alternatives, rules out machine-drafted
  scripts; its own section 4 and open question 2, and ADR-002, allow them. `tour.js` says AI-drafted.
- D3. RFC-008's first use case starts the tour on Home and walks the Globe, Pulse, a place and a story in about ten
  minutes. `tour.js` starts on the Globe only, has six episodes of sixteen caption lines at 5.5 s each (under two
  minutes), and only turns the globe and opens highlights.
- D4. "Story" names three things: a Stories story, a mission's dated beats (the panel's Story tab) and, in the
  catalogue recipe, a `story` field. BA-00 "Story" mentions the second as if it were a variant.
- D5. The story links "Cocos Island" and "Galápagos" to `place.html`, which is Lucky Strike. There is no Galápagos
  place.
- C1. See "The sharpest threat" of PRD-003: a data story and a feature article with a chart are hard to tell apart.
- C2. Eighteen stories, each drafted, sourced and reviewed, is the largest writing load in V1 after the articles,
  and nothing I read schedules or lists them.

## PRD-004 Atlas

- G1. No panel draws the evidence marker. PA §promises/evidence-on-every-claim says a number opens to its source;
  an entry offers a list of pages in its Sources tab, not a source per figure.
- G2. No panel draws the timeline, occurrence map or temperature series that BA-02 §6 gives an object. BA-02 says
  where they sit is not drawn.
- G3. Species are cards only for species "an article, place or story names" (ADR-011). The catalogue has seven, all
  from articles. `place.html` also names a vent mussel, a vent shrimp and sulphur-oxidising bacteria, and the search
  index names the oceanic manta; none has a card.
- G4. The ocean and depth filters on `atlas.html` do nothing, and no entry outside `atlas.html` carries an ocean.
- G5. "Spot an error?" is on an article, the event page and the place page, not on a catalogue panel (register O6;
  PA says any page takes a report).
- D1. The places catalogue (22 cards, built by `atlas-places-data.js`) holds "A marine heatwave" (an event, against
  D6 of the register), "Argo float 3902586" (a research asset, which also has its own asset entry) and "WHOI, Cape
  Cod" (an organization, which also has its own entry). This breaks "facts live once" (IA §atlas).
- D2. Six of those 22 are unchecked (the heatwave sample and five places only named elsewhere). ADR-011 keeps them
  out until sourced.
- D3. `atlas.html` has tiles for People (130), Events and Migrations (7) beside the five catalogues; People leads
  back to the index and Migrations is not an Atlas kind. D6 of the register gives people and events no catalogue.
- D4. UXS-001 "Why this UXS exists" says a few hundred words; ADR-009 says about 2,000.
- D5. ADR-009 gives 1,800 to 2,400 words. Counting paragraphs, headings and quotes in `articles-data.js`: gray
  whales 1,752, marine iguanas 1,711, Southern Residents 1,565. Captions and notes are not counted.
- D6. The feature article recipe says a new article matches "the six that exist"; there are seven.
- D7. The mock-up's word for these articles is "Journeys" on the index, "Migration" in search, and "Migration",
  "Home range", "Movement" and "Life at the edge" in kickers. BA-00 has no "Journey" entry. PRD-004 says "feature
  article" and names "journeys" only as the label of the index row.
- D8. `catalog.js` gives no list view to places and species; BA-02 §6 says a catalogue page offers one.
- C1. The index counts (412 places, 1,960 species, 86 assets, 240 missions, 310 organizations) are marked sample and
  are ten to two hundred times the drawn lists. Against curated-not-bulk, the real tiles read very differently, and
  an index built to show scale may look thin.
- C2. A place that is only a name in a list (the Sargasso Sea, the Great Barrier Reef) is what Pulse and the home
  page link to most. Every event's region needs an entry, or the link has nowhere to go.

## Questions for the owner

Ordered by how much waits on each.

1. How many stories does V1 ship, and which? The mock-up counts 18 and writes part of one. PRD-003, UXS-006 and the
   whole writing plan wait on it.
2. Which Globe layers must be drawn with data in V1? Every switch the mock-up lists, or only those whose source
   terms are read (bleaching, currents, storms and vessel positions are marked "to verify")? RFC-014, RFC-011,
   RFC-002 and two PRDs wait on it.
3. Are a heatwave, a float and an institute places, or do they live only as an event, a research asset and an
   organization, with the Globe pointing at those? RFC-004 and the places catalogue wait on it.
4. Does the guided tour ship with a recorded voice, or with captions read by the visitor's browser? RFC-008 and the
   audio build wait on it.
5. Is a highlight card its own thing, or does every point on the Globe open the one side panel that ends in an Atlas
   entry? UXS-004 and RFC-010 wait on it.
6. Is "This month in the ocean" the drawn chart or the six-source strip of BA-02 §4? The strip is six ingestion jobs
   in RFC-001 and RFC-014.
7. Already in the register and holding these PRDs: O6 (error reports), O8 (one source, Wikipedia), O10
   (non-commercial pictures), O13 (protected-area shapes).

## Not read or checked

- Nothing was run in a browser; "does nothing" and "not drawn" are readings of the HTML and scripts.
- Not opened: `ships.html`, `science.html`, `lab.html`, `credits.html`, `library.html`, `colophon.html`,
  `gallery.js` beyond its first part, `feature.js` in the middle, `assets-data.js`, `orgs-data.js`,
  `missions-data.js` and `places-data.js` entry by entry, the files under `data/`, the images, the CSS (so no phone
  layout was checked beyond what UXS and IA say).
- ADR-001 and ADR-002 were not read; ADR-003 to ADR-012 only Context, Decision and Consequences.
- BA-00 only the glossary entries searched for; BA-03, BA-04, BA-05, BA-06 and TA not read; RFC-007, RFC-009 and
  RFC-010 not read.
- Whether the seven feature articles have a scientific review on file was not checked.
- The descriptions of the Azores views and the water column are taken from the captions in `mockup.js`.
