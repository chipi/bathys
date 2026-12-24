# Path to the build

> Working note · 2026-12-24 · Status: the owner answered §7 on 2026-12-24; an
> independent advisor review of the note is under way.
> It names the outcome the remaining mock-up work serves, the architecture as the
> mock-up and the prototypes now show it, and the tracks that run from here to a
> locked scope. When its decisions settle they move into the concept package, an
> RFC or an ADR, and this note says so here.

## 1. The outcome

Three things exist before the first line of the real application is written:

1. **The architecture is visible**: one page that says which part owns each
   thing the mock-up shows, and which pages are files and which are queries.
2. **The concept package is finished** at v1.0, with what the mock-up taught
   written into it and its open questions closed or named as RFCs.
3. **The scope is locked** and the first slices are named, each with its gate.

Everything done in the mock-up from now on is judged by whether it teaches
something one of those three needs, or produces something the build keeps.

## 2. Where things stand

- The mock-up has every surface. Its catalogue holds 32 research assets, 11
  missions and 19 organizations on one card-and-panel pattern.
- Five feature articles are at full length and reviewed; two remain (the
  southern resident orcas, and the marine iguanas of the Galápagos, which
  replace the leatherback article).
- Four recipes and skills describe repeatable jobs: a feature article, a
  catalogue entry, house graphics, picking pictures.
- Prototype 01 renders the globe and 29 regions from 4.9 GB of static tiles.
  Prototype 02 proved an extension-owned table on the platform.
- [BA-04](../concept/BA-04-technical-architecture.md) already locks the three
  layers: the platform, the `ocean` extension, the web app.

## 3. The architecture as it looks now

Bathys has no users and no accounts; everything is open. The platform runs
with the `ocean` extension installed and holds the data that changes or that
something must query. The web app is a site of mostly static pages, and some
pages call the platform's read-only API. The sister product's player has the
same shape: a web client over the platform's public read plane.

The question the mock-up raises is which pages are files and which are tables.
The proposal:

> A page is a file built from authored content. A table exists for a thing
> only when something has to query it: search, a timeline, a join, a map layer.

| What the reader sees | Authored as | Lives in | The page gets it |
|---|---|---|---|
| Feature articles, Science chapters, the glossary | Text and figure records in the web repository | Files | Prerendered at build |
| Catalogue entries: assets, missions, organizations, places, species | One record per entry, with credits and scores | Files, which are the source of truth; an import job also loads them into extension tables | Prerendered at build; the tables serve search, related entries and timelines |
| Stories (guided tours) | Script, cues and audio | Files | Prerendered; audio from the static host |
| Credits, Colophon, Library | Generated from provenance manifests | Files | Generated at build |
| Pulse, events, a place's "today" | Nothing authored | Extension tables: observations, events, evidence | API at run time |
| The Globe's ground | Tiles from the batch pipeline | Static host | Tile requests |
| The Globe's record layers: floats, sightings, wrecks, vents, protected areas | Nothing authored | Extension tables | API at run time |
| Places of interest on the Globe | The catalogue's place records | Files and their imported rows | Prerendered list, details from the page |
| Search | Nothing authored | Platform search over the imported content | API at run time |
| Lab | Experiment definitions | Files; series from the API | Computed in the browser |

What this means in practice:

- The site works as a set of files on a static host when the API is down;
  only the live parts go quiet, and each says so.
- Curated content is reviewed where it is written, in the repository, with
  its sources and its review beside it.
- The extension needs a small number of tables of its own (places,
  observations, events, evidence, and the imported catalogue), new job kinds
  for ingestion and import, and a few read routes. BA-04 §13.4 proposes
  exactly this as "extension first, platform later".

The alternative, set aside for now: every catalogue page reads the API at run
time. It gives one path for all content and lets an entry change without a
build, and it costs a site that needs the platform up to show a ship's card.
The reason to revisit it is volume: thousands of entries, or edits made
outside the repository.

## 4. The tracks

| Track | Produces | Gate |
|---|---|---|
| 1. Architecture | §3 turned into the content-model RFC (RFC-004) and the scoping of RFC-001 (jobs) and RFC-002 (the pages' API); ADRs for what is already decided | The owner's answers in §7 |
| 2. Mock-up, last pieces | The two remaining articles; Places and Species on the card pattern; the Globe's side panel for a place of interest (RFC-010); galleries | Each reviewed by the owner in the mock-up |
| 3. Carry-over inventory | A list of what the build keeps and in what form (§5) | The list is checked against the repository |
| 4. Housekeeping | Research packs and reviews filed in `docs/research`; a UXS for the catalogue pattern; recipes brought up to date | `make docs-check` |
| 5. Concept package to v1.0 | BA-00 to BA-06 revised from what was learned (§6); open questions closed or turned into RFCs | The owner reads the package end to end |
| 6. Design round, finished | The open design questions settled in the mock-up, then the visual contracts written from it (§4.1); one more critique of the whole mock-up when everything is settled | The owner's review; the critique's findings closed |
| 7. The document set | Every PRD, RFC, ADR and UXS the package needs (§4.1) | `make docs-check`; the owner reads the set |
| 8. Scope lock and build plan | The V1 scope, which is everything in the mock-up; the build in one pass, with a gate per part | The owner signs the scope |

Tracks 2, 3 and 4 run now and in parallel. Track 1's RFC is unblocked by the
answers in §7. Tracks 5 and 7 start when track 2's last pieces are reviewed,
because the documents describe what the mock-up settled. Track 8 closes the
phase.

### 4.1 The document set

Drafting a UXS waits for its surface to be settled in the mock-up, which is
the rule in `AGENTS.md`; each is then "verified against prototype".

| Kind | Documents | State |
|---|---|---|
| PRD | PRD-001 Globe, 002 Pulse, 003 Stories, 004 Atlas, 005 Science, 006 Lab, 007 Sources and credits | None written |
| UXS | UXS-001 feature article (written); the catalogue card and panel; Globe with its side panel; Pulse; Stories and the tour player; Science; Lab; Data, Credits, Colophon and Library; the shell, top bar and search | One of nine written |
| RFC | RFC-001 jobs and run record; 002 the pages' API; 003 uncertainty; 004 content model, with the static and dynamic split of §3; 006 MCP (deferred); 007 to 010 (drafts to finish); new: tiles, their format and where they are served; search over imported content; translation at build time | Four drafted, the rest not started |
| ADR | What is already decided and not yet written down: static pages built from authored files with an import into extension tables; curated content written in the web repository; extension tables first; one card-and-panel pattern for the Atlas; the picture-selection rule; the house illustration styles; the article length and its scientific review; the accent and tokens | Two written (ADR-001, ADR-002) |

## 5. What carries over

The mock-up's code is thrown away; most of what it holds is not.

| From the mock-up | Into the build |
|---|---|
| Article texts, their fact bands, calendars and sources | The first content files, unchanged in substance |
| Catalogue records and their links by id | The first catalogue files and the import job's test data |
| Picture credits, scores, focal points and rejected candidates | The provenance manifests of RFC-007 |
| Records of generated illustrations | The same manifests, under "our own work" |
| The four recipes and their skills | The working methods of the build, revised as the tools change |
| `scripts/score_images.py`, the provenance and link checks | Tools, moved into the build's tool set |
| The tile pipeline of prototype 01 | The batch job that makes the Globe's ground |
| The extension table of prototype 02 | The start of the `ocean` extension |
| The card-and-panel pattern, the article layout, the tokens | UXS documents, then components |
| Research packs and scientific reviews | `docs/research`, as the evidence behind each text |

Not carried: the mock-up's HTML, CSS and JavaScript; its stand-in pictures;
anything marked "sample".

## 6. Closing the concept package

| Document | What the mock-up changes |
|---|---|
| BA-00 Introduction | New terms in the glossary: feature article, catalogue entry, house graphics, hero, gallery, stand-in |
| BA-02 Project concept | The surfaces as built in the mock-up; the catalogue's three kinds and the curated-not-bulk rule; the V1 scope |
| BA-03 Data catalogue | Sources actually used; the licence state of each; what is fetched and what is linked |
| BA-04 Technical architecture | §3 above; tile volumes and cadences; the status marks moved from proposed to locked where a prototype settled them; §21 emptied into RFCs and decisions |
| BA-05 Design system | The accent and tokens as chosen; the article layout; the card and panel; the illustration styles |
| BA-06 Provenance | Picture selection and its record; generated illustrations; the scientific review step |
| PA, IA, TA | Audiences and promises checked against the pages; the surface map; the component and contract list |

## 7. The owner's decisions (2026-12-24)

| Question | Answer |
|---|---|
| 1. Static pages built from files, with an import into tables for search and joins? | Yes: "proposal is sound" |
| 2. Curated content written as files in the web repository, reviewed by commit? | Yes |
| 3. Extension tables first, without waiting for the platform's decision on non-text content types? | Yes |
| 4. The first slices | No thin slices: "we do all we know in one go" |
| 5. What V1 leaves out | Nothing: all of it is in. It grows after V1 |
| 6. The tiles: where they are served from, and the licence | Options and a recommendation asked for; they are in §7.1 |

The owner also asked for the design round to be finished, for every PRD, RFC,
ADR and UXS to be written as part of the package (§4.1), and for one more
critique of the whole mock-up once everything is settled.

### 7.1 The tiles: options and a recommendation

**What is served.** 4.9 GB of files for the globe and 29 regions: imagery
2.4 GB, heights 1.3 GB, the finer imagery 0.96 GB, land relief 0.28 GB. They
are plain files on a geographic grid, rebuilt only when a source changes
(the seafloor grid yearly, the land imagery never).

**The licence, as read.** The land imagery is EOX's Sentinel-2 cloudless
layer of 2016, published under CC BY 4.0 (terms read 2026-12-23; BA-03
§1.13). Those terms allow the layer as a basemap in a website with the
required credit, allow caching, and ask two things: that the raw tiles are
not redistributed as a dataset, and that traffic is reasonable. Bathys
serves only its own composites, with the credit on screen. What is open is
not the right to show the composites but the volume fetched to make them,
which rests on our own judgement of "fair use". The seafloor (GEBCO) and
Blue Marble carry credit requirements only.

| Option | What it is | For | Against |
|---|---|---|---|
| A. The platform serves them | An extension route on the app plane, as BA-04 §14.3 proposes | No new part | Application workers serve 100,000 small files; tiles and API share one process and one failure |
| B. The web server serves them | The tiles are a folder beside the static site, served by the same web server with long-lived cache headers under a versioned path | No new part and no new cost; the site and its ground fail or work together; a content delivery network can be put in front later without changing a path | The host's disk and bandwidth carry it; a rebuild copies many small files |
| C. Object storage with a delivery network | The tiles are uploaded to a bucket and served from the network's edge | Fast everywhere; the host carries no tile traffic | A new service, account and cost; deployment gains a step |
| D. One archive per layer | Each layer packed into a single file read by byte range | A handful of files to deploy; any static host serves them | A new reader in the globe code and a new tool in the pipeline; an RFC of its own |

**Recommendation.** Option B for V1: the tiles as static files beside the
site, under a versioned path, with cache headers that let a delivery network
be added in front when traffic asks for it. Keep the pipeline's output as
plain files, as the prototype has them. Write the choice as an RFC with its
closing evidence (load on a phone over a slow link, and the size of a
deployment). On the licence: add EOX to the round of letters to providers,
saying what was fetched and how it is served, before the site is public;
if they object, the fallbacks are their paid regional product or processing
Copernicus Sentinel-2 ourselves, both already recorded in BA-04 (OQ-61).

Not verified for this section: prices and limits of any hosting service;
the size of the host's disk and bandwidth, which is deployment configuration
and lives outside this repository.

## 8. Not covered

- No estimate of effort or dates.
- The platform's own RFC on non-text content types has not been read for this
  note; §3 follows BA-04's account of it.
- Deployment is outside this repository and outside this note.
- The sister product's player was not inspected for this note; the comparison
  in §3 rests on the owner's description and on the research note about the
  platform.

## Changelog

- 2026-12-24: first version, after the owner asked for a plan toward the
  architecture, the finished concept package and the scope lock.
- 2026-12-24: the owner's answers recorded in §7; the design round and the
  document set added as tracks 6 and 7 with §4.1; the tiles analysed in §7.1.
