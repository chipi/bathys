# Path to the build

> Working note · 2026-12-24 · Status: revised after an independent advisor
> review (§9). The owner answered the first version's questions on 2026-12-24
> (§7); the review shows that several were already decided and raises others
> (§7.2), which are open.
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
with the `ocean` extension installed. The web app is a site of prerendered
pages, and some of their panels call routes that the extension adds to the
platform's app plane.

### 3.1 What is already decided

The first version of this note put the split between files and tables as a
proposal. It is already the locked design:

- [BA-04](../concept/BA-04-technical-architecture.md) §4.1 (locked):
  prerendered content is built at deploy time from curated JSON and a
  snapshot exported from the platform, with no API call at run time; the
  platform API serves today's anomalies, events, region series and evidence.
- BA-04 §7.1 (locked): content routes are prerendered; routes that depend on
  changing data fetch at run time.
- [TA](../adr/BA_TA.md) §contracts/curated-json (locked): curated content is
  written as JSON in the web repository.
- TA §constraints/own-origin-only (locked): the browser calls its own origin
  only.

The owner names the sister product's player as the closest model. That
holds for the back end: a product installed on the platform as an extension,
with tables, routes and a job of its own. It does not hold for the front
end. Bathys is an open site that has to be found and shared, so its pages
are prerendered and do not wait on an API to have content.

What is open is narrower: whether curated records are imported into the
platform at all, which fields, and by which mechanism (BA-04 §13.4,
proposed).

### 3.2 Each thing the reader sees, by part

| What the reader sees | Part | Source | Needs from the platform |
|---|---|---|---|
| A feature article, a science article, the glossary | All of it | Files, prerendered | Nothing |
| An Atlas page (asset, mission, organization, place) | Card, text, pictures, links to other curated entries | Files, prerendered; links resolve by id at build | Nothing |
| An Atlas page | Timeline, data panels, evidence | Extension tables, API at run time | `ocean` routes; rows keyed by the file's id |
| Species | Curated cards | Files, prerendered | Nothing |
| Species | The long tail beyond the curated cards (BA-02 §11) | An extension route, on demand | Decided in RFC-004; in or out of V1 is open |
| Stories (guided tours) | Script, cues, audio | Files, same origin | Nothing |
| Pulse, events, a place's "today" | All of it | Extension tables, API at run time | `ocean` routes; a job that runs daily |
| The Globe's ground | Tiles | Static files on the same origin | BA-04 §14.3 |
| The Globe's record layers | Floats, sightings, wrecks, vents, protected areas | Extension tables, API at run time | `ocean` routes |
| Search | Curated content | A static index built with the site | Nothing |
| Search | Places and events from data | Platform search | Not built on the platform yet (§3.4) |
| Credits, Colophon, Library | Picture and text credits | Files | Nothing |
| Credits, Colophon, Library | Dataset and record-set credits | A snapshot exported from the platform at build | An export command (BA-04 §9, RFC-007) |

Curated-to-curated links (a mission's assets, an asset's organization) need
no table: the build resolves them by id, as the mock-up does. Only a join
between a curated entry and data needs rows: a place's events, a species'
sightings, a ship's positions.

The build therefore has two flows: files into the platform (the import of
keys, §3.3) and the platform into files (the credits snapshot).

### 3.3 The import, bounded

Two copies of one record are a real risk, and the mock-up already shows it:
its two lists of organizations hold 26 and 19 entries, and places have two
record sets. Six rules, to go into RFC-004 as constraints:

1. **One direction.** Files to rows, never back. Nobody edits an imported row.
2. **Rows hold keys, not prose.** Only what a query needs: id, kind,
   relations, geometry, dates. Names, text and credits stay in files. This
   also keeps the fourteen languages out of the database.
3. **A full reconcile, not an upsert.** An entry deleted from the files
   disappears from the rows.
4. **The import verifies.** It compares counts and a hash per record with the
   files and fails on a mismatch.
5. **One commit for both.** The site build and the import run from the same
   commit, and a read route reports which.
6. **One id authority.** The file's slug is the key and the address. This is
   squared with TA §contracts/atlas-id, which gives platform ids precedence.

### 3.4 What the platform gives today and what it has only decided

- The platform's RFC on non-text content types, RFC-141, is accepted
  (2026-12-23) and not built. Bathys reviewed it
  ([review](../research/2026-12-23-rfc-141-review.md)).
- Its worker, job declaration and run records answer most of RFC-001. A
  scheduled extension job does not run in the public process today, as
  prototype 02 found; the daily job depends on that part being built, or on
  an interim way to run it.
- In its public posture the platform itself serves health, version and
  account routes on the app plane. Every content route Bathys calls is one
  the `ocean` extension adds.
- The platform's search is not served on the public plane and does not index
  an extension's own tables. A search card for places and events is designed
  in RFC-141 for a later phase.

A sister project that is preparing to build on the platform in the same way
read the platform's code independently (2026-12-24; it has run nothing yet)
and reports the same three limits, with one addition:

- **Search** is built from the platform's two existing content types only. It
  found no way for an extension's own rows, or a new content type, to enter
  the index. Platform search for Bathys content therefore needs a platform
  change.
- **Content types.** The platform's corpus writer accepts only the two
  existing types. Curated records in extension tables avoid that; platform
  content types for Bathys need a platform change too.
- **Scheduled jobs** do not run in the public process; it plans a separate
  worker.
- **Its advice:** stand the platform up and push one item through before
  writing more design. It wrote its definition on readings, and a review then
  found blocking facts in the code.

These are readings, not runs. The spike of §4.2 is how Bathys turns them
into facts, and it comes before RFC-004 is written.

### 3.5 The alternative, and when to revisit

Every page from the API at run time is the design of a signed-in application.
For an open site it costs pages that link previews and search engines cannot
read without a separate server-made page, and a site that shows nothing when
the API is down. Static pages do not strain at thousands of entries. The
real reasons to revisit are edits made outside the repository, the species
long tail, and build time multiplied by fourteen languages, which nobody has
measured.

## 4. The tracks

| Track | Produces | Gate |
|---|---|---|
| 0. Read the platform in | RFC-141 and the extension seams read into §3.4; the stale lines in BA-04 §13.4, OQ-49 and TA's external dependencies corrected | Done for this note; the concept documents follow in track 5 |
| 1. Architecture | §3 turned into the content-model RFC (RFC-004) with the import rules of §3.3; an ADR adopting RFC-141's job shape in place of RFC-001; RFC-002 (the pages' API); `stack/`, which pins the platform commit; one spike that carries a kind end to end (§4.2) | The owner's answers in §7.2 |
| 2. Mock-up, last pieces | The two remaining articles; Places and Species on the card pattern; the Globe's side panel for a place of interest (RFC-010); galleries | Each reviewed by the owner in the mock-up |
| 3. Carry-over inventory | A list of what the build keeps and in what form (§5) | The list is checked against the repository |
| 4. Housekeeping | Research packs and reviews filed in `docs/research`; a UXS for the catalogue pattern; recipes brought up to date | `make docs-check` |
| 5. Concept package to v1.0 | BA-00 to BA-06 revised from what was learned (§6); open questions closed or turned into RFCs | The owner reads the package end to end |
| 6. Design round, finished | The open design questions settled in the mock-up, then the visual contracts written from it (§4.1); one more critique of the whole mock-up when everything is settled | The owner's review; the critique's findings closed |
| 7. The document set | Every PRD, RFC, ADR and UXS the package needs (§4.1) | `make docs-check`; the owner reads the set |
| 8. Scope lock and build plan | The V1 scope, which is everything in the mock-up; the build in one pass, with a gate per part | The owner signs the scope |

Tracks 2, 3 and 4 run now and in parallel. Tracks 5 and 7 are gated on the
two mock-up pieces that teach something about the architecture: Species on
the card pattern, the one page that is half file and half query, and the
Globe's side panel for a place, where a file record meets a map layer. The
remaining articles and the galleries are content the build keeps; they run
without a gate. The letters to providers start first, because nobody
controls how long an answer takes. Track 8 closes the phase.

The owner's order for the build plan (backlog §12) is ownership, the data
layer, modularity and extension, the tools, then the plan. Tracks 0 and 1
cover the first two; modularity and extension, meaning how a new source,
layer, Atlas kind or place is added without changing the core, is part of
RFC-004 and is not yet written; the tools are in §5.

### 4.1 The document set

Drafting a UXS waits for its surface to be settled in the mock-up, which is
the rule in `AGENTS.md`; each is then "verified against prototype".

| Kind | Documents | State |
|---|---|---|
| PRD | PRD-001 Globe, 002 Pulse, 003 Stories, 004 Atlas, 005 Science, 006 Lab, 007 Sources and credits | None written |
| UXS | UXS-001 feature article (written); UXS-002 the catalogue card and panel (written); Globe with its side panel; Pulse; Stories and the tour player; Science; Lab; Data, Credits, Colophon and Library; the shell, top bar and search | Two of nine written |
| RFC | RFC-001 jobs and run record; 002 the pages' API; 003 uncertainty; 004 content model, with the static and dynamic split of §3; 006 MCP (deferred); 007 to 010 (drafts to finish); new: tiles, their format and where they are served; search over imported content; translation at build time | Four drafted, the rest not started |
| ADR | What is already decided and not yet written down: static pages built from authored files with an import into extension tables; curated content written in the web repository; extension tables first; one card-and-panel pattern for the Atlas; the picture-selection rule; the house illustration styles; the article length and its scientific review; the accent and tokens | Two written (ADR-001, ADR-002) |

### 4.2 The spike that makes the architecture visible

One kind carried end to end answers the content question with evidence: the
11 missions and 32 assets as schema-checked files; two pages prerendered
from them; their keys loaded into an extension table by a command that
reconciles and verifies; one read route that joins a mission to stored data;
the page calling it. Prototype 02 proved the platform seams this needs. It is
RFC-004's first closing evidence. No effort estimate is made here.

## 5. What carries over

The mock-up's code is thrown away; most of what it holds is not.

| From the mock-up | Into the build |
|---|---|
| Article texts, their fact bands, calendars and sources | The first content files, converted to schema-checked files |
| Catalogue records and their links by id | The first catalogue files, with a schema per kind and ids reconciled across the two organization lists and the two place lists; the import's test data |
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

Outside the repository, and so outside any inventory made from it: the
pictures (kept out of git), the raw inputs and tiles of prototype 01 (tens
of gigabytes on the build machine), and the generated illustrations. As far
as these documents say, one machine holds the only copy. Where each is kept
and backed up is a deployment matter to settle before the build.

## 6. Closing the concept package

| Document | What the mock-up changes |
|---|---|
| BA-00 Introduction | New terms in the glossary: feature article, catalogue entry, house graphics, hero, gallery, stand-in |
| BA-02 Project concept | The surfaces as built in the mock-up; the catalogue's three kinds and the curated-not-bulk rule; the V1 scope |
| BA-03 Data catalogue | Sources actually used; the licence state of each; what is fetched and what is linked |
| BA-04 Technical architecture | §3 above; §13.4, OQ-49 and the external dependencies brought up to RFC-141's acceptance; tile volumes and cadences; the status marks moved from proposed to locked where a prototype settled them; §21 emptied into RFCs and decisions; OQ-07 closed by an ADR |
| BA-02 Project concept, Atlas | The Atlas kinds as decided; the species long tail in or out of V1 |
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
| 6. The tiles: where they are served from, and the licence | Served as static files beside the site, same origin, with a content delivery network in front as on Orrery (§7.1). The licence letter is open (§7.2) |

The owner also asked for the design round to be finished, for every PRD, RFC,
ADR and UXS to be written as part of the package (§4.1), and for one more
critique of the whole mock-up once everything is settled.

What the review changes in these answers:

- Questions 1 and 2 asked for what BA-04 §4.1, §7.1 and TA §contracts/curated-json
  had already locked. The answers confirm them; nothing new is decided.
- Question 3 was misframed. The platform decided on 2026-12-23 (RFC-141,
  accepted, not built). The answer stands as: build on extension tables
  shaped to RFC-141 while its phases are unbuilt.
- Answer 4 amends decision D2 of 2026-12-23 (slice 1 is the data path, slice
  2 the explorer), which BA-04 §21, TA's map and every RFC's closing slice
  cite. Those documents change when the answer is written into them.
- Question 6 was two questions. The licence is OQ-61, already recorded.
  Where tiles are served is deployment, bound by one rule that is in this
  repository: the same origin.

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
| B. The web server serves them | The tiles are a folder beside the static site, on the same origin, served by the same web server with long-lived cache headers under a versioned path | No new part and no new cost; it keeps the own-origin rule; a content delivery network can be put in front of the whole origin later without changing a path | The host's disk and bandwidth carry it; a rebuild copies many small files |
| C. Object storage with a delivery network | The tiles are uploaded to a bucket and served from the network's edge | Fast everywhere; the host carries no tile traffic | A new service, account and cost; deployment gains a step; on another address it breaks the own-origin rule unless an ADR changes it |
| D. One archive per layer | Each layer packed into a single file read by byte range | A handful of files to deploy; any static host serves them | A new reader in the globe code and a new tool in the pipeline; an RFC of its own |

**Decided (owner, 2026-12-24): option B for V1, with a content delivery
network in front of the origin, as Orrery has.** The recommendation that
led to it: option B for V1: the tiles as static files beside the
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

### 7.2 Open after the review, with the owner's answers (2026-12-24)

| Question | Answer |
|---|---|
| 1. Which player | The sister product's repository called player: "really API and a lot of things as we would build here". It is the model for the back end and brings the toolchain Bathys needs anyway: make targets, GitHub CI and more |
| 2. Search in V1 | Platform search from the start, "since we have it already". Two independent readings of the platform (§3.4) find that its search indexes only its two existing content types, so this needs a platform change, or the player's way of doing it; to be confirmed by a run |
| 3. The import mechanism | Both: extension tables and platform content types, each where it fits. By the same readings, extension tables work today and a new content type needs a platform change |
| 4. Species in V1 | Curated cards only: a card for each species that an article, place or story names, written and reviewed by the recipe. No on-demand long tail and no bulk cards in V1 |
| 5. Facts marked "to verify" | Refused: an entry goes live in V1 only when every fact in it has a source, and every flagged entry of the mock-up is verified (owner, 2026-12-24: "refused and we just have to verify all"). 41 of 62 catalogue entries carry the mark today |
| 6. The letter to EOX | Not now; the licence allows the use, and the note is a courtesy that can go with the other letters |
| 7. No accounts: the edge forwards only the `ocean` routes | Correct |

How the work runs (owner, 2026-12-24):

- Local development is based on Bathys's own branches of the two repositories it builds on, the platform and the player.
- A change to the platform goes through a GitHub issue and a review by the player's own working session, and is then made by Bathys.
- A sister project that builds on the platform in the same way is a few steps ahead and is asked for its experience.

## 8. Not covered

- No estimate of effort or dates.
- Nothing was run for this note: no platform start, no build, no build time.
- Whether any phase of RFC-141 is in code, and whether the platform's import
  seam fits a curated import, are not verified.
- How the platform's account routes behave with no sign-in provider.
- Deployment is outside this repository and outside this note: hosts, disk,
  bandwidth, backups.
- No licence term was read for this note beyond what BA-03 records.

## 9. The advisor review

An independent review of the first version (2026-12-24) read the concept
documents, the mock-up's data files, the public platform repository and the
sister product's player. Its verdict: sound in direction, and not ready as
written. What it found, and where this version answers it:

| Finding | In this version |
|---|---|
| The split between files and tables was presented as a proposal; BA-04 and TA already lock it | §3.1 |
| The comparison with the player was wrong for the front end | §3.1 |
| "Platform search over the imported content" has no support in the platform | §3.2, §3.4, §7.2 |
| RFC-141 is accepted and was reviewed by Bathys; the note said it had not been read | §3.4, track 0 |
| The daily job depends on a part of the platform that is not built | §3.4 |
| Species is two things, curated cards and a long tail | §3.2, §7.2 |
| An Atlas page is a hybrid, not a file | §3.2 |
| Two sources of one record are a real risk, visible in the mock-up | §3.3 |
| Carry-over outside the repository was missing | §5 |
| "All in one go" amends D2 without saying so | §7 |
| The tile host is bound by the own-origin rule | §7.1 |
| Tracks 5 and 7 were gated on the wrong mock-up pieces | §4 |

## Changelog

- 2026-12-25 · Consolidation (D60): "science article" replaces "Science
  chapter" in §3.2.
- 2026-12-24 · The order of §4 (documents one at a time) is replaced by [the definition set](2026-12-24-definition-set.md): every document in one pass, in waves, on the owner's instruction.

- 2026-12-24: first version, after the owner asked for a plan toward the
  architecture, the finished concept package and the scope lock.
- 2026-12-24: the owner's answers recorded in §7; the design round and the
  document set added as tracks 6 and 7 with §4.1; the tiles analysed in §7.1.
- 2026-12-24: the owner's answers to the questions of §7.2 and the way of
  working recorded.
- 2026-12-24: the owner's answers on species (curated only), unverified
  facts (refused in V1) and the EOX letter (not now) recorded in §7.2.
- 2026-12-24: corrected: unverified facts are refused in V1 and every flagged
  entry is verified. An earlier line of this changelog recorded the opposite,
  from a misreading of the owner's sentence.
- 2026-12-24: a sister project's reading of the platform added to §3.4, with
  what it means for search and for content types.
- 2026-12-24: the owner chose option B for the tiles, with a delivery network
  in front as on Orrery (§7.1).
- 2026-12-24: revised after the advisor review. §3 rewritten (what is locked,
  the reader's view by part, the import rules, the platform today); track 0
  and the spike added; §5 gains what lives outside the repository; §7 gains
  what the review changes and the open questions; §9 lists the findings.
