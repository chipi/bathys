# BA_IA — UX reference

> **Status** · v0.48 · 2027-01-01  
> **Mode** · Reference. Read by linking into a section, never end to end.  
> **Sources** · BA-02 Project Concept, BA-05 Design System, the owner's decisions, the mock-up (`web/mockup/`)  
> **Visual fidelity** · Verified against prototype (the mock-up's pages, shell code and stylesheets, read as code).
> A line that says "open", "proposed" or "not in the mock-up" is not verified. D-numbers label the owner's answered
> decisions, O-numbers the open questions.

IA holds what is true about the shape of Bathys across every UXS: which
surfaces exist, how they connect, where persistent chrome lives, and the
tokens all surfaces share. A UXS anchors to it by section (for example
`IA §surfaces/globe`) and inherits tokens by name. When a UXS needs a
surface, a region or a shared token that is not here, amend this
document first.

## overview

V1 has six surfaces under one shell: Globe, Pulse, Stories, Atlas,
Science, and Sources and credits (labelled "Data" in the bar, at
`/data`). A seventh, the Lab, has no item in V1 and returns with the
decompression simulator (D44). In front of them stands Home, the platform's
front screen, reached by the wordmark and not one of them. Three footer pages,
Credits, Colophon and Library, belong to Sources and credits; two more, About this project and Privacy, belong
to no surface.

The Atlas is where an object's facts live once. The Globe, Pulse,
Stories and search all open Atlas entries.

V1 is one release, built in three parts: the site made from files, then
the data side, then the Globe on its engine (D20). It goes public in
English (D1).

Two things run through every surface: the depth register (the page
ground darkens as content goes deeper) and the evidence drawer (a claim
opens to its source). The design is dark throughout, with one paper
reading surface in the feature article (UXS-001), an amber accent and no
strong turquoise (D46, §shared-tokens). It is mobile first.

The Science Lens of BA-02 is in V1 (D5) and runs across every surface:
a reader turns it on, the things on the page that Science explains are
marked, and a note says what each is (§shell-regions, UXS-003). Every page
has at least one note before V1 (D43).

A block of data shows its date, and says so where it is unavailable (D35). No reader page says that data is late; only
the data catalogue at `/data` says a dataset's status (UXS-009).
The mock-up does not draw the state mark.

## surfaces

One entry per surface. The anchor is `IA §surfaces/<name>`. The register
is the one the mock-up's page carries.

| Surface | Route | Register | PRD | UXS |
|---|---|---|---|---|
| globe | `/globe` | 1 | PRD-001 | UXS-004 |
| pulse | `/pulse`, `/pulse/ice`, `/pulse/reefs`, `/pulse/slow-changes` | 1 | PRD-002 | UXS-005, UXS-018, UXS-019, UXS-020 |
| stories | `/stories` | 2 | PRD-003 | UXS-006 |
| atlas | `/atlas` and below | 1 | PRD-004 | UXS-001, UXS-002, UXS-010, UXS-011, UXS-016 |
| science | `/science` | 2 | PRD-005, PRD-008 | UXS-007, UXS-012, UXS-013, UXS-014, UXS-015, UXS-017 |
| lab (after V1) | `/lab` | 1 | PRD-006 | UXS-008 |
| data | `/data` | 3 | PRD-007 | UXS-009 |

The Lab's two instruments are part of Science in V1 (D44). The shell (bar, phone bar, search, language, footer and the Science
Lens) is UXS-003.

A figure, layer, pin or chart that the mock-up shows and that has no real
source, or a source whose terms are not read, is absent from the surface
until it has one. It never shows sample data (D19).

### home

The front screen at `/` (D2), not one of the seven surfaces. A globe with points for
a place, a vessel and an event beside one line of purpose and a search
field; then the ocean lately with its freshness stamps, the four depth
zones, what changed in the data, and entries to continue with. On a
phone the ocean lately comes first (owner, 2026-12-24). The vessel point
waits for a position source (D19). Its visual contract is UXS-010.

### globe

A full-viewport globe under the top bar. A press on a place's point opens a small card: a picture where
there is one, its kind, its name and one line. The card's button opens the entry's Atlas panel over the
Globe, the same panel the catalogue uses; there is no separate side panel (D17).

As built: the places that have a position, as points; two day layers, sea surface temperature and the
difference from 1971-2000, one at a time and both off at start, with a legend and a read-out of a tapped
sea square; a time bar over the days held from 2020 (D93) while a layer is on; six buttons for the sides
of the planet (D32), zoom, reset and north up. Where the globe cannot be drawn, the same page lists the
places and draws the day as a flat map. There is no guided tour (D18) and no footer; the credit line
ends with About and Privacy.

For later in V1 or after it: highlights with "Show all" where the layer is live (D57), the descent below
the surface and the relief factor, and further layers. A layer with no source is absent (D19). V1 shows
the wrecks, reefs and vents that have Atlas entries; bulk layers and walk-around 3D models come after V1
(D29), as does the water column (D30). The long record is V2 (D93).

### pulse

The ocean now. The sea surface anomaly on a globe with four headline
figures around it, each with its change and freshness stamp; a range
control from today to everything held, which starts in 2020 (D93) (a figure with no cleared source
is absent, D19); a table of events (event, place,
since, severity, verification badge); "this month in the ocean", the strip
of six sources of BA-02 §4, each shipping when its terms are read (D34; the
mock-up draws a chart there instead); and a method block. A switch on Pulse
and on the event page chooses the heatwave baseline, 1982-2011 or
1991-2020; every figure names its baseline, and the anomaly maps keep the
provider's 1971-2000 (D37; the page opens on 1982-2011, D59). An event
opens its own page. Events have no catalogue (D6). The tone is a calm
instrument panel.

A switch at the top left chooses what Pulse shows. Heat, the page above, is at
`/pulse`; Ice, the sea ice of both poles, is at `/pulse/ice` (UXS-018). Each view
has an address of its own, and a view that is not built is not in the switch.
Reefs, the heat at our coral reefs, is at `/pulse/reefs` (UXS-019).
Slow changes, the sea cut open and four records over the years, is at `/pulse/slow-changes` (UXS-020).

### stories

A magazine front: the number of stories as its heading, a lead story with two beside it, then a row per
theme (Life in the sea; The deep, and living in it; The sea is changing), every story once, and a link to all the
feature articles (`/atlas/articles`). Cousteau's material is told as feature articles in the Atlas (D90);
whether the index keeps a Cousteau row that leads to them is open (O105),
though the mock-up draws one. A story page is long-form, with chapters, linked
Atlas objects and charts with citation lines. Stories in V1 are the
written stories: guided tours and their player come after V1 (D18). V1's
needs twelve stories (D90); six stories and six feature articles are
written first, in their two forms, and reviewed side by side before the
other six stories (D38, D39). Whether the rest keep two forms is open (O42).

### atlas

The Atlas index is the surface's first page, not a surface of its own:
kind tiles with counts, the journeys (the feature articles about animal
movements) with a link to the list of every feature article (`/atlas/articles`), ocean and depth filters, a view by depth or as a table, and
expeditions over time (absent until it has a source, D19). Under it, one
catalogue page per kind uses one frame (owner, 2026-12-24): kind tiles,
a list, and a side panel that covers the whole screen on a phone. Missions
and research assets open on a grid of picture cards under one search and
filter section, with the timeline and the sheet by depth as second views
(owner, 2026-12-29). The other three open laid out by the fact a reader
looks that kind up by (places by side of the globe, species as plates,
organizations as a register), with cards as a second view (UXS-002). An object with a story to tell also carries a feature article
(UXS-001). Catalogue pages exist for places, species, research assets,
missions and organizations. A research asset with a craft model also has a Model view, a page of its own reached
from a tab of its panel (ADR-024). People and events have none (D6): events live
on Pulse and on their own pages, and people are named inside entries and
articles.

Every entry has a page of its own, shown as that panel (D3); there is no
separate full page for a place. The mock-up still holds a full page for
Lucky Strike, which folds into the panel and the feature article. A
place's "The sea here", timeline and record count belong to its panel, and
the mock-up draws them there for that one place. The mock-up also has a
page for one event and one on four research ships.

### science

An encyclopedia of how the ocean works, for readers from 7 to 77 (D60), on three levels. The landing: an
introduction from the content, shown once reviewed, the ocean cross-section with its four depth zones, and links to
the list of every science article, the glossary and the three instruments. A tree of the eleven sections and their
science articles stands beside the text on every level, and on a narrow screen opens from a bar. The glossary has a page of its own with its letter index. A
science section: its 101 (the first lesson, with an instrument on light, pressure and sound), the rows of
its science articles and the sections before and after. A science article: one page in one shape, with its pictures,
"See it now", the Atlas entries, the words used, the way on and its sources (UXS-007). V1 holds eleven science sections,
Coral reefs among them, and some sixty science articles (D61, D173, D177). It explains how things work, life included; the animals themselves and groups of
animals are in the Atlas (D62). Science articles and the data views link both ways (D63). The six pillars of BA-02
come after V1 (D5). One page lists every science article under its section. From version 1.1 a reading list and a
watch list, other people's work about the sea, stand beside them (PRD-005, UXS-007).
An **interactive figure** is a page of its own under Science that a reader moves (PRD-008, UXS-012): the landing
lists the figures, and a science article, a mission or a story that uses one shows a still, a line and a link. A dive planner and the simulator are not on Science; a dive that happened may be told as an interactive figure (ADR-027).

### lab

After V1. The Lab returns as a surface of its own with the decompression
simulator and dive planning (D4, D44). In V1 its two instruments, light at
depth and pressure at depth, sit in the 101s of Light and Pressure (§surfaces/science), and the bar
and the phone's sheet have no Lab item. It is not a dive-planning tool.

### data

Sources and credits (owner, 2026-12-23: Bathys is not an API hub): a
source table (provider, licence, cadence, freshness, a link to the
provider) and a reuse kit for a chart (citation, image, credit line, no
data). There is no API documentation, there are no downloads, and V1 has
no form or link for reporting an error (D9).

Under Data also stands **What we watch**, at `/data/watch` (PRD-009, UXS-021): a list of the questions, each with
today's answer, and a page for each at `/data/watch/{id}` (UXS-022). Two underlined tabs join it with Sources and
credits, and a block at the top of Sources leads to it. A question whose product does not answer is neither listed
nor linked; built today: all seven. It adds no download and no address for programs.

The footer pages stand beside it: **Credits** (every reused image and
text, with author, licence and where it is used), **Colophon** (what
Bathys makes itself and how, what it measures, and the one way to reach its maker) and **Library**
(every source, grouped by kind). The Library's sources are sorted before V1
and carry none of the link audit's codes; Credits lists pictures and
datasets with licence and credit (D47). The mock-up's Library groups by
source and its Credits lists images and text.

### about and privacy

Two pages of the footer that belong to no surface. **About this project** says what Bathys is, why it exists,
where its numbers come from, where it stands, who makes it and under which licences, and links the source
code. **Privacy** says what a visit leaves behind, only of the site as it is built. Neither is in the
mock-up.

## topbar-patterns

### global-bar

A dark bar at the top of every page: the wordmark "bathys" at left,
which opens Home; from 900px up, six upper-case labels (GLOBE, PULSE,
STORIES, ATLAS, SCIENCE, DATA) with an accent underline on the
current surface; the Science Lens button; a search button; and a share button, which offers the page's address
(RFC-020; not in the mock-up). V1 has no
language button; it appears when the first translated language goes live
(D26), as a button showing the current language's short code. The bar does not
shift register with the content and it scrolls away with the page. Below
900px the labels leave the bar, and the Lens, search and share are icons.

### mobile-bottom-bar

Below 900px a fixed bar of five, each an icon over its label: Globe,
Pulse, Stories, Atlas, More. More opens a short sheet above the bar with
four rows, Science, Sources and credits, About this project and Privacy,
each with a line on what it holds (D10, D44). More is marked current on those pages and on
Credits, Colophon and Library.

### globe-chrome

The Globe carries the global bar and its own controls from the first
load. BA-02 §3 and BA-05 §6.2 describe a first load with no chrome; the
mock-up has none of that.

## navigation

How surfaces connect.

- Home is the front screen. Every surface is reachable from every page
  through the bar; on a phone see §topbar-patterns/mobile-bottom-bar.
- A search result and an object named in a story or article open the
  Atlas entry for that thing; a Pulse event opens the event's page.
  Entries link to the entries they belong with, by name.
- A press on the Globe opens a card, and the card's button opens the
  entry's panel over the Globe, or the event's page (D17).
- The Science Lens marks, on the page being read, what Science explains.
  A mark's number opens its note, and the note leads to the science article or
  the glossary term; the marked thing keeps its own action.
- Science runs landing, science section, science article, with the tree of sections and their science articles on
  each of them and on the glossary, and the neighbours at the foot of a section and of an article. The list of every
  science article is reached from the foot of the tree, from the landing, from search and from the not-found page. The list of every feature article is reached from the Atlas index, from the foot of every
  feature article and from search. A glossary term leads to what explains it. A science article links to the Atlas entries that show its
  subject, to glossary terms and to other science articles.
- Science and the data link both ways (D63): a science article whose subject Bathys measures links to where the
  reader sees it now, and each data view links to the science article that explains it, through the Lens and a plain
  link beside the figure. The mock-up draws the first direction only.
- Search is one dialog over everything, opened from the bar, with
  Command or Control K, or with `/`. Results are grouped by kind: places,
  journeys, species, research assets, missions and events, organizations,
  Science (science sections and science articles), data sources, glossary and pages. It searches a static index of
  the site's own content (D7), full text: every word of every article and
  entry is searchable (D27). Search by the platform comes after V1.
- A claim with a marker opens the evidence drawer: claim, observation,
  source.
- The "Plan This Dive" button of BA-02 §6, from a dive site's entry into
  the Lab, comes after V1 with dive planning (D4, D44).
- BA-02 §3 and §5 have a story fly the Globe to a place and move the time
  scrubber, so the two agree on the time. The mock-up does not show it.

## url-structure

One address per thing. "Locked" is BA-04 §7.1; "D" is an answered row of
the owner's decisions; "proposed" is not yet decided; "open" has no
address yet. Our address for a thing stays for good: where the platform
gives an object an id of its own, that id is stored beside the entry as a
second key (D41). The mock-up's `?f=` chooses between
design flavours and is not part of the product.

| Page | Address | Mock-up | Status |
|---|---|---|---|
| Home | `/` | `index.html` | D2 |
| Globe | `/globe` | `explore.html` | D2; amends BA-04 §7.1 |
| Pulse | `/pulse` | `pulse.html` | Locked |
| Pulse, sea ice | `/pulse/ice`; `pole=antarctic` shows the Antarctic | none | Built |
| Pulse, reefs | `/pulse/reefs` | none | Built |
| Pulse, slow changes | `/pulse/slow-changes`; `cut`, `layer` and `depth` name a view | none | Built |
| Stories index | `/stories` | `stories-index.html` | Locked |
| A story | `/stories/{id}` | `stories.html` | Proposed |
| Atlas index | `/atlas` | `atlas.html` | Proposed |
| Catalogue of a kind | `/atlas/{kind}` | `places.html`, `species.html`, `vessels.html`, `missions.html`, `organizations.html` | Proposed |
| An Atlas entry | `/atlas/{kind}/{id}` | `vessels.html?id=alvin` | D3. Each entry is a page of its own, prerendered, shown as the panel; on its catalogue it opens as the panel, and reached directly it shows the same content. There is no separate full page for a place |
| An event | `/atlas/event/{id}` | `event.html` | D3, D6, D33. All events share one page filled in the browser, with a share picture per event, which Bathys's own extension makes, not built (D79, ADR-013) |
| A feature article | `/atlas/{kind}/{id}/story` | `migration.html?id=sardine-run` | D3 |
| The Model view of a research asset | `/atlas/asset/{id}/model` | not in the mock-up | Built; only for an asset with a craft model (ADR-024) |
| The sources of a craft model | `/atlas/asset/{id}/model/sources`, with `#src-{source}` for one | not in the mock-up | Built; linked from the Model view; holds the counts of parts and the finishes too |
| The craft side by side | `/atlas/models` | not in the mock-up | Built; every craft with a model at one scale, reached from the research assets and each model page (UXS-016) |
| A craft's dive | `/atlas/asset/{id}/model/dive` | not in the mock-up | Built; only for a model with a scene; from the Model view, the Model tab and the mission |
| A visit to a site | `/atlas/mission/{id}/visit` | not in the mock-up | Built; only for a mission with a site (RFC-024); from the panels of the mission, its place and the assets that stand in it |
| A site's data | `/site/{id}.json` | not in the mock-up | Built; fetched by the visit alone |
| A craft model's data | `/model/{id}.json` | not in the mock-up | Built; fetched by the Model view alone |
| Every feature article | `/atlas/articles` | not in the mock-up | Built. No Atlas kind is `articles` |
| Science | `/science`, with `#` for a zone | `science.html#sunlit` | `/science` locked; fragments as built |
| The glossary | `/science/glossary`, with `#gl-` for a term or letter | `science.html#gl-thermocline` | Built. No science section takes the id `glossary` |
| A science section | `/science/{section}` | `science-section.html?id=temperature` | Proposed (the V1 scope note) |
| A science article | `/science/{section}/{article}` | `science-article.html?id=heatwaves` | Proposed (the V1 scope note) |
| An interactive figure | `/science/figures/{id}` | not in the mock-up | Built for the depth column (ADR-027). No science section takes the id `figures` |
| Every science article | `/science/articles` | not in the mock-up | Built. No science section takes the id `articles` |
| Reading list and watch list | `/science/reading-list`, `/science/watch-list` | not in the mock-up | Built for 1.1. No science section takes these ids |
| Lab | `/lab` | `lab.html` | After V1 (D44) |
| Sources and credits | `/data` | `sources.html` | Locked |
| What we watch | `/data/watch` | not in the mock-up | Built (PRD-009, UXS-021) |
| One question we watch | `/data/watch/{id}` | not in the mock-up | Built for `ocean-temperature`, `marine-heatwaves`, `el-nino`, `seas`, `places-today`, `reef-heat` and `ocean-floats` (UXS-022) |
| Credits, Colophon, Library | `/credits`, `/colophon`, `/library` | `credits.html`, `colophon.html`, `library.html` | Proposed (RFC-007) |
| About this project, Privacy | `/about`, `/privacy` | not in the mock-up | Built |
| Sitemap and robots file | `/sitemap.xml`, `/robots.txt` | not in the mock-up | Built; only where the site's address is set (RFC-020) |
| The site's share card | `/share/default.png` | not in the mock-up | Built (RFC-020) |
| The share card of a picture | `/share/p/{id}.jpg` | not in the mock-up | Built (RFC-020), where the site's address is set |
| Research ships | open | `ships.html#falkor` | Open |

Atlas kinds: place, species, asset, mission, organization, person,
event (BA-00 §7; owner, 2026-12-24). A journey is a place entry, not a kind.

The other thirteen languages, after V1, have addresses of the form
`/{locale}/...`; English has no prefix (D52). They follow once V1 is stable,
which is one month public with no change beyond corrections.

A page's canonical address is its path with no query (RFC-020). A link with a query, or with `#` for a term,
previews as the page under it. An event's page is one shell for every event and is kept out of search engines.

State carried in a query on those addresses:

| Query | Meaning | Where |
|---|---|---|
| `img={n}` | The gallery is open at picture n | A catalogue or entry address (RFC-007) |
| `hero={id}` | A place's card is open | The Globe |
| `panel=on` | With `hero`: the place's Atlas panel is open over the Globe | The Globe |
| `date=YYYY-MM-DD` | The day shown, where it is not the newest held | The Globe |
| `layer=anom` | With `date`: the difference layer; absent means temperature | The Globe |
| `lens=on` | The Science Lens is on; links keep it | Any address |
| `q`, `kind`, `by`, `status`, `decade`, `depth`, `view` | The search, filters and view of a catalogue; each absent where not set, and `view` for the cards | `/atlas/mission` and `/atlas/asset`, and their entries |
| `baseline=1991-2020` | The reader's heatwave baseline; absent means 1982-2011 (D59; the name is TA's proposal) | Pulse, an event's page, the Globe |

The mock-up's `?id=` stands for the path segment `{id}`: the product
address of `vessels.html?id=alvin` is `/atlas/asset/alvin`, and of
`science-article.html?id=heatwaves` it is `/science/temperature/heatwaves`.

An address into the former single Science page, `/science#{id}` for a science section or science article, goes to
that page (the mock-up does this in `science.js`; RFC-015), and `/science#gl-{id}` goes to the same fragment of
`/science/glossary`. The zone fragments stay on the landing.

A Globe address with `date` draws that day; with no `date` the Globe opens with no layer on.
Opening the panel adds a step to history, so that Back closes it; a shared panel address adds none.
The view and the zoom are not in the address. No tour state is in any address in V1 (D18).

## shell-regions

The persistent regions of the shell, and where each sits.

| Region | Placement | Notes |
|---|---|---|
| Global bar | Top | Every page |
| Phone bar | Fixed to the bottom, below 900px | Five items |
| More sheet | Just above the phone bar | Science, Sources and credits, About this project, Privacy (D10, D44) |
| Footer | End of the page | One line on Bathys, the licences, then two rows of links: Sources and credits, Credits, Colophon, Library; About this project, Privacy, Source code. No report link (D9). Not on the Globe, whose credit line ends with About and Privacy |
| Search dialog | Over the page | §navigation |
| Language menu | Under the language button | After V1 (D26). The fourteen languages, each in its own name |
| Lens note | Bottom right, 360px, from 900px up; across the screen above the phone bar below | Only while the Lens is on: the count of notes, the term, two sentences from the glossary, one link to the science article or term, Previous and Next, a close button (UXS-003) |
| Evidence drawer | From the right, 420px wide, from 900px up; from the bottom below | Claim, observation, source |
| Entry panel | Right edge, 520px; the whole screen below 600px | Atlas catalogues (UXS-002), and over the Globe behind a scrim (D17) |
| Globe card | A corner of the globe's stage that misses its point, 360px; across the screen below 700px | A picture, kind, name, one line and one button into the entry's panel (D17; UXS-004) |
| Layer switches | At the start of the Globe's toolbar; a row of their own below 1280px | Globe only |
| Legend column | Left of the globe; after the first screen below 900px | The read-out and the legend of the drawn day |
| View controls | The Globe's toolbar | Height, the six views, zoom, reset, north up |
| Time bar | Under the globe while a layer is on | The held days from 2020 (D93), by step, month, date picker and slider; no play button and no ranges (O110) |
| Gallery | Over the page | Opens a picture large, with its credit |

The mock-up has no depth indicator on the right edge, which BA-05 §6.1
and §8 name. With the Lens on, a marked thing carries a dashed outline
and a number. On Science nothing is marked and the note says so. Every page
gets at least one note before V1, so an empty Lens on a launch page is a gap
to fill; the "nothing here yet" message stays as a safety net (D43).

## state-persistence

What state is shared across surfaces and what survives a visit.

- One thing is stored only where the reader asks for it: "Do not count my
  visits" on `/privacy` keeps `umami.disabled` in localStorage, and while it is
  there neither a visit nor a fault report is sent (ADR-023).
- Nothing else is stored in the browser: no cookies, no localStorage, no
  sessionStorage of the app's own (TA §constraints/no-browser-storage;
  owner, 2026-12-23). The framework's router keeps the open tab's scroll
  position in sessionStorage until the tab closes (D141).
  State that must survive a reload or a share lives in the address
  (§url-structure).
- The open Atlas entry, the open gallery picture, the Globe's open card,
  panel and past day, and whether the Science Lens is on are in the address.
  The address is replaced, not added to history, as each changes; opening
  the panel over the Globe is the one step it adds.
- `lens=on` follows the links a reader takes, so the Lens stays on from
  page to page until it is turned off.
- The search, filters and view of the missions and research assets catalogues
  are in the address, and the links of their cards carry them.
- The view and kind chosen in the other catalogues, a panel's tab, the Globe's
  view, zoom and its layer on the newest day are not in the address and reset
  on reload.
- The depth register follows the page; it is not user state.
- The time cursor is one state, shared by the Globe and data stories.
- The instruments on Science save nothing.
- V1 is public in English, so it has no language choice to keep (D1). The
  mock-up keeps the choice in localStorage, which the constraint rules
  out; when the other thirteen arrive the language is part of the address
  (D52, §url-structure).
- The quality tier is detected again on each visit.

## entry-points

How a visitor arrives.

| Entry | Lands on | Typical next step |
|---|---|---|
| The site root or the wordmark | Home | Search, the Globe, the ocean lately |
| A shared Globe address | The Globe, with the card, panel or day it names | The entry's panel, a layer |
| A shared Atlas address | The entry's own page, shown as the panel | Linked entries, its feature article |
| A shared picture address | The entry with the picture open | The rest of the gallery, the entry |
| An address with `lens=on` | That page with the Lens on | A note, its science article |
| A search result | An entry, article, science article, source or term | The same |
| A search engine's result | The page at its canonical address | Linked pages |
| A link preview in a message or a feed | The page it names, with its name, its line and its picture or the site's card (RFC-020) | The page |
| A shared science article address | The science article | See it now, an Atlas entry, another science article |
| A Pulse event | The event's page | The evidence drawer, the place, the Globe |
| The Sources and credits page | `/data` | A source and its provider |

## surface-map

Which surface links to which, and which documents define each. Update
this table when a PRD or UXS is added. UXS-003, the shell, applies to
every row.

| Surface | Links out to | Linked from | PRD | UXS |
|---|---|---|---|---|
| globe | atlas (the panel over the Globe), pulse (an event's page) | the bar, home, pulse (event page), science | PRD-001 | UXS-004 |
| pulse | atlas (events, places), globe | the bar, home, science, globe | PRD-002 | UXS-005, UXS-018, UXS-019, UXS-020 |
| stories | atlas (places, species, feature articles, the list of every feature article) | the bar, home | PRD-003 | UXS-006 |
| atlas | globe, pulse, atlas (linked entries, articles, the list of every feature article, an asset's Model view, and from it the model's sources; the craft side by side) | every surface, and search | PRD-004 | UXS-001, UXS-002, UXS-010, UXS-011 |
| science | atlas, globe, pulse, interactive figures; from its two lists, other sites | the bar (More on a phone), home, data views, atlas entries, the Lens on any page | PRD-005, PRD-008 | UXS-007, UXS-012, UXS-013 |
| lab (after V1) | none | none in V1; its instruments are inside science | PRD-006 | UXS-008 |
| contents | every science article, story, feature article, Atlas entry and reference page | the not-found page, search | none | UXS-010 |
| about and privacy | the source code, credits, colophon | the footer, More on a phone, search | none | UXS-003 |
| data | providers; from What we watch, pulse, globe, atlas, science and home | the bar (More on a phone), the footer, home, search; to What we watch also "See it now" of a science article | PRD-007, PRD-009 | UXS-009, UXS-021, UXS-022 |

Home's visual contract is UXS-010, which also draws the Atlas index.
UXS-003, the shell, draws the Science Lens.

## shared-tokens

The tokens more than one surface uses with one value, as the mock-up's
chosen flavour sets them (`base.css`, `flavors.css`, the block
`[data-f="lumen"]`). A surface-specific token is defined in its own UXS.

One colour rule holds over every table here: only strong turquoise is ruled
out. Pale mint text, such as the event page's key figures in `#bdf6e6`, and
dark grounds that lean teal stay (D46).

### colour-tokens

| Token | Value | Purpose |
|---|---|---|
| `--bg` | `#050b14` | Page ground |
| `--ink` | `#e6f4f7` | Text |
| `--muted` | `#9db3bf` | Secondary text, stamps, labels |
| `--rule` | `rgba(230, 244, 247, 0.12)` | Hairlines and borders |
| `--accent` | `#f2b84b` | Interactive and current elements, focus |
| `--link` | `#f6d999` | Links in text |
| `--bar-bg` | `rgba(5, 11, 20, 0.97)` | Global bar and phone bar |
| `--drawer-bg` | `#071624` | Evidence drawer |
| `--ui-bg` | `rgba(7, 22, 36, 0.78)` | Panels floating over the globe |
| `--ui-blur` | `blur(10px)` | Behind `--ui-bg` |
| `--field` | `rgba(230, 244, 247, 0.04)` | Form fields |
| `--btn-bg` / `--btn-ink` | `#f2b84b` / `#03131c` | The primary button |
| `--chart` | `#8fd17a` | A chart's data line |
| `--chart-fill` | `rgba(143, 209, 122, 0.07)` | Under the line |

### paper-tokens

| Token | Value | Purpose |
|---|---|---|
| `--hl-ink` | `#7f5a12` | Text in the highlight colour on a cream ground (D212): at least 4.5 to 1 on `#f4efe4` and on `#ebe4d4`. The amber highlight itself is for rules and fills there |

### depth-register-tokens

A register changes the page ground and nothing else: text, accent and
the other tokens hold at every depth.

| Register | Ground | Where |
|---|---|---|
| 1 | `#061626` | Globe, Pulse, Atlas (and the Lab after V1) |
| 2 | `#040e1b` | Stories, Science |
| 3 | `#030913` | Sources and credits |
| 4 | `#000000` | The abyss zone |

Registers 0 (surface) and 5 (Cousteau) of BA-05 §2.1 are not in the
mock-up. Whether the Cousteau collection gets a register of its own is
open.

### semantic-tokens

| Token | Value | Purpose |
|---|---|---|
| `--ok` | `#8fd17a` | Confirmed; a strong rating |
| `--warn` | `#ffb86b` | Detected; a moderate rating; "to verify" in the mock-up |
| `--muted` | `#9db3bf` | Retracted, struck through; a weak rating |
| `--iucn-cr` | `#ff8a94` | Critically Endangered |
| `--cool` / `--mid` / `--warm` | `#3a6fd8` / `#0b2a3a` / `#ff7a5a` | The diverging anomaly scale |
| `--c-place` | `#f2b84b` | Kind dot: places |
| `--c-species` | `#8fd17a` | Kind dot: species |
| `--c-vessel` | `#ffb86b` | Kind dot: research assets, organizations, people |
| `--c-exp` | `#d86bff` | Kind dot: missions, events, journeys |

A status, a kind and a scale always carry a word or a legend, never
colour alone. The other IUCN categories and a danger colour have no
value yet.

### type-tokens

| Token | Value | Purpose |
|---|---|---|
| `--display-font` | Figtree, weight 300, tracking -0.02em | Headings, a feature article's title |
| `--text-font` | Figtree | Body |
| `--label-font` | Figtree, upper case, letter-spaced | Labels and bar items |
| `--mono-font` | JetBrains Mono, tabular figures | Data, depths, dates, stamps |

Names of places, species and linked objects stand in the text face, upright; a linked name takes
`--link` and its kind's dot, and its line under the pointer. Only a scientific name is italic, in the reading serif.
A reader sees a feature article named a long read, and the list of them "Long reads". A link that leads
on to a list is amber, 44px high, with no line under it until it is pointed at or focused; a link in
running prose is underlined.
The feature article adds a serif for reading (UXS-001). Fonts are served
by Bathys. The fonts for Arabic, Devanagari and Chinese, Japanese and
Korean are open.

### motion-tokens

| Use | Value |
|---|---|
| Panel and drawer opening | 300ms, `cubic-bezier(0, 0, 0.2, 1)` (ocean ease in) |
| A section emerging as it is scrolled to | 1200ms, `cubic-bezier(0, 0, 0.6, 1)` (drift) |

Under reduced motion every animation and transition is off. What a reader
starts by a press is not one of them: on a visit to a site the scene opens
only when asked for, nothing in it moves by itself and it goes from stop to
stop without flying, and its films are offered all the same. A film plays
from its own button alone, and keeps its pause and its way back to the walk
(RFC-024). The other names of BA-05 §4 stay there until a surface uses
them. The behaviour motion drives belongs in RFCs.

### layout-tokens

| Token | Value |
|---|---|
| `--gutter` | `clamp(16px, 4vw, 40px)` |
| Shell breakpoint | 900px: below it the phone bar, above it the top labels |
| `--radius-ctl` | 10px, the corner of a fact tile: every control (§shared-tokens/the-control) |
| Tap target | 44px minimum |

Written mobile first. Other breakpoints, panel widths and corner radii
differ by surface and are each UXS's own. Line length is capped at 72
characters; contrast is WCAG 2.1 AA (BA-05 §10.1).

### the-control

Every control is a plate: a rectangle with the corner of a fact tile
(`--radius-ctl`). There is no pill and no round button. A plate has three
ranks. The main action has a thin amber frame, a faint amber fill on a
ground of `--bg` at 86%, and an amber label in mono capitals,
letter-spaced, followed by a drawn arrow that is not read aloud. The
quiet plate, for every other button, filter and switch, has the
`--rule` hairline. The chosen plate of a group is told by colour, as its
UXS says, never by shape. On paper the main action is framed in the
article's highlight and written in the paper's ink. Targets are at least
44px high where a finger uses them.

The plate is not used for a tab, which is a word with a line under it;
for a link in a line of links, which is plain text with its count in
mono; or for what is not a control. A dot, a count badge, a colour
swatch, the knob of a slider and a play button drawn as a circle stay
round; `web/tests/controls.test.ts` lists each one and refuses any other.

### what-the-mock-up-replaced

| BA-05 | Now |
|---|---|
| Six registers, each a full palette (§2.1), light aqua at Register 0 | Four dark grounds; one set of colours above them |
| Accent `#00B4D8`, `#48CAE4`, `#0096C7` | `--accent` `#f2b84b`; no strong turquoise (D46) |
| Text `#CAF0F8`, `#90E0EF` | `--ink` `#e6f4f7`, `--muted` `#9db3bf` |
| Grounds `#023E8A`, `#03045E`, `#010018` | `#061626`, `#040e1b`, `#030913` |
| `--color-*` token names | The names in the tables above |
| Inter for all text, weight 200 display (§3) | Figtree, Bodoni Moda for names, weight 300 |
| Breakpoints 768px and 1200px (§9) | The shell switches at 900px |
| Glow and bioluminescence tokens | No shared token; glows are each surface's own |

### surface-specific

Not shared: the paper tokens of the feature article (UXS-001), the
catalogue's grounds, status colours and operator colour (UXS-002), and
the Cousteau accents of BA-05 §2.1.

## Changelog

- v0.48 · 2027-01-01 · No reader page says that data is late; only the data catalogue says a status (owner).
  §shared-tokens: `--radius-ctl` is 10px and no control is a pill (owner); §shared-tokens/the-control is new.
- v0.46 · 2027-01-01 · Headings over live data no longer say "today": the data is asked for once a week.
- v0.45 · 2026-12-30 · The catalogue of data products is "What we watch", at `/data/watch` (PRD-009),
  built with UXS-021 and UXS-022: §surfaces/data, §url-structure, §surface-map. The reading list and the watch
  list of Science: §surfaces/science, §url-structure, §surface-map (UXS-007).
- v0.46 · 2026-12-30 · A visit to a site, a place walked round: §url-structure.
- v0.47 · 2026-12-31 · What reduced motion means on a visit to a site: its films are offered, started by a press:
  §shared-tokens/motion-tokens.
- v0.44 · 2026-12-30 · Pulse shows four views, Heat, Ice, Reefs and Slow changes: §surfaces/pulse, §url-structure,
  §surface-map (UXS-018, UXS-019, UXS-020).
- v0.43 · 2026-12-30 · Data products proposed under `/data` (PRD-009): §surfaces/data, §url-structure, §surface-map.
- v0.42 · 2026-12-30 · The front of Stories: §surfaces/stories; the collection shown as The sea is changing.
- v0.41 · 2026-12-30 · Names are upright in the text face and only scientific names italic; the catalogues of missions and
  research assets are named Expeditions and Ships and machines, and feature articles Long reads; one
  style for a link that leads on.
- v0.40 · 2026-12-29 · The map played week by week: §surface-map (UXS-017).
- v0.39 · 2026-12-29 · A craft's dive, a second view of its model: §url-structure.
- v0.38 · 2026-12-29 · The craft side by side (`/atlas/models`): §url-structure, §surface-map (UXS-016).
- v0.37 · 2026-12-29 · The year chart's contract: §surface-map.
- v0.36 · 2026-12-29 · A mission and a story may show a figure's card: §surfaces/science, §surface-map.
- v0.35 · 2026-12-29 · Interactive figures (PRD-008): §surfaces/science, §url-structure, §surface-map.
- v0.34 · 2026-12-29 · A craft model's sources page holds its counts and finishes too: §url-structure.
- v0.33 · 2026-12-29 · Missions and research assets open on cards with a search and filter section (owner):
  §surfaces/atlas, §url-structure and §state-persistence.
- v0.32 · 2026-12-29 · A craft model's sources on a page of their own: §url-structure and §surface-map.
- v0.31 · 2026-12-29 · The Model view of a research asset (ADR-024): §surfaces/atlas, §url-structure and §surface-map.
- v0.30 · 2026-12-28 · §state-persistence: the one choice stops fault reports too (ADR-023).
- v0.29 · 2026-12-28 · §surfaces/science: the landing's introduction is a reviewed record of the content (UXS-007).
- v0.28 · 2026-12-27 · `/contents` is removed: each section's own way in, search and the sitemap do its job.
- v0.27 · 2026-12-27 · §surfaces/science: the landing as an introduction, the tree of sections and science articles
  on every Science page, `/science/glossary`; §navigation, §url-structure (UXS-007).
- v0.26 · 2026-12-27 · §surfaces/stories: the index as an issue, with feature article tiles (UXS-006); §surface-map.
- v0.25 · 2026-12-27 · §surfaces/atlas: each catalogue opens laid out for its kind; the card grid is the second view
  (UXS-002).
- v0.24 · 2026-12-27 · `/atlas/articles`, a list of every feature article, and `/contents`, the contents of the whole
  site: §surfaces/atlas, §navigation, §url-structure and §surface-map.
- v0.23 · 2026-12-27 · `/science/articles`, a list of every science article; the way to reach the maker stands on the Colophon.
- v0.22 · 2026-12-27 · §topbar-patterns/global-bar: the share button; §url-structure: the share card of a
  picture (RFC-020).
- v0.21 · 2026-12-27 · §url-structure: canonical addresses, the sitemap, the robots file and the share card;
  §entry-points: a search engine's result and a link preview (RFC-020).
- v0.20 · 2026-12-27 · §state-persistence: the opt-out flag of the visit counter (ADR-021).
- v0.19 · 2026-12-26 · §shared-tokens: `--hl-ink`, the highlight colour for text on cream (D212).
- v0.18 · 2026-12-26 · §surfaces/globe: the Globe as built and what is left for later. §url-structure: `panel`,
  `date` and `layer`; the panel over the Globe has an address. §shell-regions: the Globe's card, switches, legend
  column, view controls and time bar. §state-persistence and §entry-points follow.
- v0.17 · 2026-12-26 · About this project (`/about`) and Privacy (`/privacy`): §surfaces, §url-structure,
  §shell-regions (two rows of links in the footer, four in the "More" sheet) and §surface-map.
- v0.16 · 2026-12-26 · §surfaces/stories: a fourth collection, "Life in the sea" (D185).
- v0.15 · 2026-12-26 · §surfaces/science: eleven science sections, Coral reefs added, and some sixty science articles
  (D173, D177).
- v0.14 · 2026-12-26 · §state-persistence names the one accepted use of sessionStorage, the router's scroll
  position (D141).
- v0.13 · 2026-12-25 · The time control and the range reach back to 2020 (D93); three story collections and no
  Cousteau stories, twelve stories in V1 (D90). Open: O105, O110.
- v0.12 · 2026-12-25 · The event row says who makes the share picture (D79).
- v0.11 · 2026-12-25 · Science as an encyclopedia: science sections, each with a 101, holding science articles (D60,
  D61), its line with the Atlas (D62), the links both ways with the data (D63); proposed addresses for a science
  section and a science article, and the redirect from the old single page.
- v0.10 · 2026-12-25 · The Lab leaves V1's bar and sheet, its two instruments are in Science (D44); an opener for each
  of six words (D45); a Lens note on every page (D43); the state mark on data blocks (D35); the Globe's curated places,
  surface layers, record, six views and card (D29 to D32, D57); Pulse's strip and baseline switch (D34, D37); stories
  six first (D38, D39); the event page's shell and share picture (D33); addresses that stay (D41) and by language
  (D52); only strong turquoise ruled out (D46); the Library and Credits (D47).
- v0.9 · 2026-12-25 · No language button in V1 (D26); search is full text (D27).
- v0.8 · 2026-12-25 · Brought to the owner's decisions: Home at `/` and the Globe at `/globe` (D2); one page per entry,
  shown as the panel, and no separate place page (D3); the Lab's simulator after V1 (D4); the Science Lens as drawn,
  with `lens=on` in the address (D5); no people or event catalogue (D6); static search (D7); no error report (D9); the
  phone's "More" sheet (D10); the card and the Atlas panel over the Globe in place of the side panel (D17); no guided
  tours or players (D18); unsourced things absent (D19); the build's three parts (D20); UXS-001 to UXS-010 as written.
- v0.7 · 2026-12-24 · Rewritten against the mock-up: Home and the footer pages, the bars as built, the address of
  every page type, shell regions, state in the address, and the chosen flavour's token values in place of the
  proposals. `globe-no-chrome` becomes `globe-chrome`. PRD and UXS numbers follow the definition set.
- v0.6 · 2026-12-24 · UXS-002 (the Atlas catalogue card and panel) added to `surfaces` and `surface-map`.
- v0.5 · 2026-12-24 · Owner decision: every Atlas kind uses the one card-and-panel pattern; only feature articles differ.
- v0.4 · 2026-12-24 · UXS-001 (the Atlas feature article) added to `surfaces` and `surface-map`.
- v0.3 · 2026-12-24 · Owner decision (mockup plan C5 to C10): the Atlas kinds are place, species, asset, mission, organization, person, event; asset, mission and organization replace vessel, habitat, fleet, expedition and institution.
- v0.2 · 2026-12-23 · Owner decision: Bathys is not an API hub. The Data surface becomes Sources and credits: no API documentation and no downloads.
- v0.1 · 2026-12-23 · Created from BA-02 and BA-05. Drafted from text;
  to be verified against the mock-up. Tokens are proposals pending the
  moodboard.
