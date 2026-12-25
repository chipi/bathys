# The definition set: every document, written in one pass

**Date:** 2026-12-24. **Status:** all three waves written; TA revised once from the findings; the independent review and the revision of the other documents are next.

The owner's instruction (2026-12-24): write all the documents at once, from the general to the specific. The
references first, then every PRD, every RFC, the ADRs and the visual contracts, with the specific API derived in the
technical plane. Writing will raise questions; they are gathered and discussed, and the set is then revised as a whole
until it is right. This note fixes the list, the order, and the rules every writer follows. It replaces the
document-by-document order of the [path to build](2026-12-24-path-to-build.md) §4.

## 1. Method

A sister project that builds on the same platform wrote its set this way a day earlier and was asked how it went.
What Bathys takes from it:

- **Waves, general to specific.** A later wave reads the earlier waves' documents; an earlier document is corrected in
  the revision pass, not by a later writer.
- **One contract, written once.** The routes the pages call, the extension's tables and the shapes of the curated
  files live in the technical reference, TA §contracts. Every RFC cites them and never restates them. A writer who
  needs a route or a field that is not there lists it as a finding; the reference is then changed in one place.
- **An open question is listed, never filled.** A writer does not invent a decision or a scope. Where the owner has
  not decided, the document says what is open and what depends on it.
- **A claim about the platform's code carries its file and line,** or the words "not verified". Nothing has been run
  for this set. The spike (RFC-017) turns the readings into facts, and the RFCs that rest on a reading say so.
- **Findings go beside the documents.** Each writer keeps one findings file in `docs/wip/findings/`, a section per
  document, with numbered gaps (G: something is missing), drift (D: two sources disagree) and challenges (C: the
  writer thinks the concept or the plan is weak, and says why). A writer who finds an error in another writer's
  document reports it there and does not edit that document.
- **Afterwards:** the findings are merged into one register with the decisions that wait on the owner first; an
  independent review reads the set for places where two documents would make two people build different things; the
  set is revised.

## 2. Sources of truth, in order

1. The owner's decisions: the [path to build](2026-12-24-path-to-build.md) §7, the
   [build backlog](2026-12-24-build-backlog.md), and every Changelog line that begins "Owner decision".
2. The mock-up in `web/mockup/`: the reference for every screen. Where a document and the mock-up disagree and the
   owner reviewed the mock-up later, the mock-up wins and the disagreement is a drift finding.
3. The concept package, `docs/concept/BA-00` to `BA-06`. Its glossary (BA-00) is the one vocabulary.
4. The three references: PA, IA, TA.
5. The prototypes' own notes (`prototypes/01-explorer`, `prototypes/02-platform-data`) and the research notes in
   `docs/research/`.
6. The platform's code, read at a named commit.

`AGENTS.md` at the repository root governs form: what each document type carries, the voice, the anchors, and what
may not appear in a public repository.

## 3. Rules for a writer

- Write only the files assigned. Edit with exact replacements in a named file; never run a replacement over several
  files or a file pattern.
- Do not edit an index page, `mkdocs.yml` or another writer's document. The coordinating session wires them.
- Do not commit. Lint your own files with the repository's markdownlint configuration and report the result.
- Start each per-item document from its template and keep the template's header fields and sections.
- Anchor to a reference section that exists. If none fits, that is a gap finding.
- Numbers of documents are fixed by §4 and are never reused or renumbered.
- Name the first release V1. Its scope is everything the mock-up shows, built in one pass (owner, 2026-12-24).
- Say what you did not read or check, at the end of your findings file.

## 4. The documents

State: W = written before this pass, R = revised in this pass, N = new.

### References and the concept package

| Document | State | Wave | It settles |
|---|---|---|---|
| TA (`docs/adr/BA_TA.md`) | R | 1 | The architecture of path to build §3 as components, contracts, constraints and stack; in `contracts`: the route table, the data dictionary and the curated file shapes; in `map`: the full list below |
| PA (`docs/prd/BA_PA.md`) | R | 1 | Audiences, promises and principles as the mock-up and the owner's decisions now have them |
| IA (`docs/uxs/BA_IA.md`) | R | 1 | Surfaces, navigation, addresses, shell regions and shared tokens as the mock-up has them |
| BA-00, BA-02, BA-04 | R | 1 | Statements the decisions of 2026-12-23 and 2026-12-24 made stale; the glossary's new terms |

### ADRs (decisions already made)

| ADR | State | Wave | Decision |
|---|---|---|---|
| ADR-001 | W | | CesiumJS renders the globe |
| ADR-002 | W | | Machine translation and drafted text, disclosed |
| ADR-003 | N | 1 | Pages are prerendered from authored files; the browser calls its own origin only; no accounts |
| ADR-004 | N | 1 | Curated content is written as files in the web repository and reviewed by commit |
| ADR-005 | N | 1 | Data lives in tables the `ocean` extension owns, shaped to the platform's accepted design for non-text content |
| ADR-006 | N | 1 | One card-and-panel pattern for every Atlas kind; feature articles are the exception |
| ADR-007 | N | 1 | How a picture is chosen: candidates, the local scoring model, the 1 to 5 scale, the hero bar, the gallery size |
| ADR-008 | N | 1 | The house illustration styles and where "generated" is said |
| ADR-009 | N | 1 | A feature article's length and its independent scientific review |
| ADR-010 | N | 1 | Tiles are static files on the site's origin behind a delivery network |
| ADR-011 | N | 1 | V1 is everything in the mock-up, built in one pass; an entry is shown only when every fact has a source; species are curated cards only |
| ADR-012 | N | 1 | Fourteen languages, translated at build time by the owner's own service |

An ADR is written only where the owner's words decide it. Where they do not, the writer lists the question and the
number stays unused.

### PRDs

| PRD | State | Wave | Surface |
|---|---|---|---|
| PRD-001 | N | 2 | Globe |
| PRD-002 | N | 2 | Pulse |
| PRD-003 | N | 2 | Stories |
| PRD-004 | N | 2 | Atlas |
| PRD-005 | N | 2 | Science |
| PRD-006 | N | 2 | Lab |
| PRD-007 | N | 2 | Sources and credits |

### RFCs

| RFC | State | Wave | Question |
|---|---|---|---|
| RFC-001 | N | 2 | Scheduled jobs of the extension and their run record |
| RFC-002 | N | 2 | The pages' API: conventions, errors, paging, caching, versioning (the routes themselves are TA §contracts) |
| RFC-003 | N | 3 | Observation uncertainty: stored and shown |
| RFC-004 | N | 2 | The content model: kinds, relations, file schemas, the import and its six rules, how a new kind is added |
| RFC-006 | N | 3 | MCP: explain, not export (deferred; written short) |
| RFC-007 | R | 3 | Provenance manifests and the credits pages |
| RFC-008 | R | 3 | Guided tours and narration |
| RFC-009 | R | 3 | Usage analytics |
| RFC-010 | R | 3 | Places of interest on the Globe, with the side panel |
| RFC-011 | N | 2 | Tiles: format, pipeline, versioned paths, cache rules |
| RFC-012 | N | 2 | Search: the static index, the platform's search, and what each covers |
| RFC-013 | N | 3 | Translation at build time: what is translated, when, and how a page falls back |
| RFC-014 | N | 2 | Sources: each dataset, what is fetched, how often, into which table |
| RFC-015 | N | 2 | The web application: prerendering, routing, the shell, the globe's loading |
| RFC-016 | N | 3 | Development and operations: branches of the two repositories, make targets, CI, how a platform change is proposed |
| RFC-017 | N | 2 | The spike: one kind end to end, with an exit test of measured results |
| RFC-018 | N | 3 | The Lab's engines: what runs in the browser and how it is tested |

RFC-005 is not used.

### Visual contracts

| UXS | State | Wave | Surface |
|---|---|---|---|
| UXS-001 | W | | Atlas: the feature article |
| UXS-002 | W | | Atlas: the catalogue card and panel |
| UXS-003 | N | 3 | The shell: top bar, phone bar, search, language, footer |
| UXS-004 | N | 3 | Globe and explorer, with the side panel for a place |
| UXS-005 | N | 3 | Pulse and an event's page |
| UXS-006 | N | 3 | Stories: the index and the tour player |
| UXS-007 | N | 3 | Science: a science section and a science article, the glossary (D60) |
| UXS-008 | N | 3 | Lab |
| UXS-009 | N | 3 | Sources, Credits, Colophon, Library |
| UXS-010 | N | 3 | Home and the Atlas index |

### The parts of the build

The owner's order (D20, 2026-12-24): one V1 and one release, built in three parts. An RFC closes at the part that
produces its evidence. The assignment of each RFC to a part is the coordinating session's proposal.

| Part | Holds | RFCs that close at it |
|---|---|---|
| The spike | One kind end to end, before the parts | RFC-017 itself; first evidence for RFC-001, RFC-004, RFC-015, RFC-016 |
| Part 1, the static site | Home, the Atlas with its five catalogues, feature articles, Stories (D84), Science with the Lens and the two instruments (D44), Sources, search | RFC-004, RFC-007, RFC-009, RFC-012, RFC-015, RFC-016, RFC-018 |
| Part 2, the data side | Jobs, tables, routes, Pulse and events | RFC-001, RFC-002, RFC-003, RFC-014; the daily maps of RFC-011 |
| Part 3, the Globe | The real engine with its layers and its places | RFC-010; the ground and protected-area tiles of RFC-011 |
| After V1 | Guided tours (D18), the other thirteen languages (D1), MCP | RFC-008, RFC-013, RFC-006 |

## 5. After the waves

1. The findings register, with the owner's decisions first.
2. An independent review of the set.
3. The revision pass; the indexes, TA `map` and the navigation agree with the files.
4. The spike, which may correct the RFCs that rest on readings.

## 6. Not covered

- Nothing is run for this pass.
- The concept documents BA-01, BA-03, BA-05 and BA-06 are read, not revised, in wave 1; what is stale in them is
  reported as findings.
- No effort estimate and no dates.

## Changelog

- 2026-12-25 · Consolidation: Stories in part 1, since D84 has part 1 build
  their pages; the Lab's instruments (D44) and "science article" (D60).
- 2026-12-24 · The parts of the build added, from the owner's order after the independent review.
- 2026-12-24 · The three waves are written: 46 per-item documents (7 PRDs, 17 RFCs, 12 ADRs, 10 visual contracts) and the three references, by 16 writers; TA revised to v0.6 from 75 proposed changes. The owner answered 19 questions on the way; 35 are open in the [register](2026-12-24-owner-decisions.md).
- 2026-12-24 · Created on the owner's instruction, after asking a sister project how it wrote its set.
