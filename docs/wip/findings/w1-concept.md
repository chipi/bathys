# Wave 1 findings: the concept package

> Working note · 2026-12-24 · Writer of BA-00, BA-02 and BA-04. G is a gap,
> D is drift (two sources disagree), C is a challenge. Line numbers are those
> of the files on 2026-12-24.

## BA-00 Introduction

- **G1.** The glossary has no entry for several things the mock-up shows
  that have no settled name: the Home page's blocks, the Globe's
  "Highlights" layer, the Atlas page's "Journeys" and "Migrations" rows and
  the Library's sections.
- **D1.** "Source pack" (`docs/research/`, titles and reviews) and "research
  note" (`docs/recipes/feature-article.md`) name one thing. The glossary
  takes "source pack"; the owner's preference is not on record.
- **D2.** "Audio tour" (BA-00, BA-02, BA-05) and "guided tour" (RFC-008)
  name one thing. The glossary takes "guided tour".
- **D3.** BA-00 §4 "Audit" table records "mission card → expedition card".
  The owner's kinds of 2026-12-24 make it "mission". The table is a dated
  record and stays.
- **D4.** `docs/concept/index.md` lists the surface as "Data"; BA-02 §2 names
  it "Sources and credits"; the mock-up's bar says "Data". The index is not
  this writer's file.
- **C1.** BA-00 §4 carries the dated records of 2026-12-23 (checklist,
  walk-through, audit). They read as current state. The revision pass should
  move them to `docs/wip/` and leave the version table.

## BA-01 Vision (read, not edited)

| # | Where | Stale statement | Proposed replacement |
|---|---|---|---|
| D5 | "What Bathys is", line 38 | "a page for every place, species, vessel and person" | "a page for every place, species, research asset, mission, organization and person that Bathys has chosen and sourced" |
| D6 | "Who Bathys is for", The diver, line 68 | "The Lab gives them a decompression simulator ..." in the present | Add: "The simulator ships once its engine is validated; the Lab's other tools ship first (owner, 2026-12-23)." |
| D7 | Same paragraph | "The world's top 100 dive sites, mapped, with galleries and species lists" | "Dive sites, chosen one by one, with galleries and species lists" unless the owner keeps the number for V1 |
| D8 | "The design soul", line 96 | "The photography is real — not curated from agencies but from the ocean floor itself, shot by the person who built the project" | "The owner's own photographs come first; openly licensed pictures, chosen and credited, fill the rest; illustrations are our own (owner, 2026-12-24)." |
| G2 | whole document | Nothing says there are no accounts, or what V1 is | One sentence in "What Bathys is": everything is open, with no accounts |

- **C2.** "What success looks like" leads with the diver recognising the
  compartment curves. The mock-up's Lab shows the simulator only as planned,
  so the first success measure is outside V1 as V1 is defined.

## BA-02 Project concept

- **G3.** No mock-up page exists for a person, and no catalogue of events.
  The owner's one pattern covers every kind (BA-02 §6), and V1 is what the
  mock-up shows, so whether people are in V1 is open.
- **G4.** Where the timeline, data panels and evidence drawer sit in the
  catalogue panel is not drawn. UXS-002 has six tabs and none holds a live
  chart. BA-02 §6 says so; RFC-004 or UXS-002 has to settle it.
- **G5.** BA-02 §3 gives no description of the Globe's "Highlights" layer of
  ten places that `explore.html` shows.
- **D9.** BA-02 §7 has six pillars; `science.html` has a 101 card and four
  chapters (seafloor, ocean heat, watching the ocean, life); the build
  backlog §3 lists more chapters. BA-02 §7 is left as written.
- **D10.** BA-02 §5 names a collection "Underwater Habitats" and one
  "Expeditions"; `stories-index.html` shows "Cousteau", "Living under the
  sea" and "Data stories", and no expeditions collection.
- **D11.** BA-02 §6 and §11 keep "top 100 dive sites"; the curated-not-bulk
  rule (build backlog §6) and the mock-up hold a short chosen list.
- **D12.** BA-02 §5 keeps "Fleet tag" lines for the Sealab, Tektite and DEEP
  programmes. A fleet is now a list on an organization's page (owner,
  2026-12-24), and a programme is a mission. Which of the two each of these
  is has not been said.
- **D13.** BA-02 §6 lists research ships, submersibles and robots as
  candidates that the mock-up's `assets-data.js` does not all hold, and lists
  satellites and observatories as assets while the catalogue has no kind tile
  for them (`docs/recipes/catalogue-entry.md`, "The kinds are").
- **D14.** BA-02 §6 says a catalogue page offers a list and a view (mock-up
  plan C13, `catalog.js`); UXS-002 draws neither.
- **D15.** BA-02 §9 lists vessel and habitat viewers, seafloor sites and
  species models as "later"; BA-04 §19 and RFC-010 put wreck and reef models
  in from the start. Which of the rest V1 holds is not said.
- **C3.** "One entry is one screen" and "every page has a timeline, data
  panels and evidence" pull against each other. A region's temperature series
  in a 520px panel is a different design from a ship's card.

Sections replaced by a shorter true statement, for the revision pass: §6
"Anatomy of an Atlas page", §6 "Fleets" (the eleven planned entries are
removed; BA-03 §6.1 still lists their ids), §6 "Habitats" (first sentence).

## BA-03 Data catalogue (read, not edited)

| # | Where | Stale statement | Proposed replacement |
|---|---|---|---|
| D16 | §3.1 OBIS, Redistribution, line 435 | "CC BY-NC and CC BY-NC-ND flagged and not shown while Bathys may be commercial" | "CC BY-NC and CC BY-NC-ND records are shown, with the licence named per record set (owner, 2026-12-24)." |
| D17 | §7.3 Institutional archives, line 928 | IFREMER "NC images are not shown while Bathys may be commercial" | Open: the owner's decision names records; BA-06 §4.1 admits CC BY-NC images. One rule is needed for both |
| D18 | §3.1 Ingest mode, line 432 | "platform on demand for the long tail" | "Species in V1 are curated cards only (owner, 2026-12-24); no on-demand long tail." |
| D19 | §10, line 1028 | "Species database size and the on-demand long tail: OQ-46" | "Closed for V1: curated cards only (BA-04 §21.4)." |
| D20 | §10, line 1035 | "Who may call the API (closed 2026-12-23: only Bathys's own pages)" | "Who may call the API: decide later (OQ-15, BA-04 §21.2)." |
| D21 | §6, line 654 | The import "loads it into the platform as Entity and Place objects with their citations" | "Imports keys for search and joins into the `ocean` extension's tables; names, text and credits stay in files (the import's rules are RFC-004's)." |
| D22 | §6.1 Scope, line 663 | "~200 expeditions and missions, 60+ vessels and submersibles, 14 habitats, 80+ researcher profiles, 11 fleet entries" | "Chosen entries, most prominent first, each with every fact sourced; the set grows after V1." |
| D23 | §6.1 schemas, lines 677 to 817 | "Expedition entry", "Vessel entry", "Habitat entry" and "Fleet entry" schemas with `fleet_tags` and `type: habitat` under missions | Replace by a pointer to TA §contracts (curated file shapes) and RFC-004; no fleet schema |
| D24 | §1.13, line 312 | "prototype only: ask EOX before production use" | "No letter now; the licence allows the use and the note can go with the other letters (owner, 2026-12-24). The volume question stays in OQ-61." |
| D25 | §1.13, line 306 | Sentinel-2 in four prototype regions | Add reef tiles with seafloor shallower than 25 m in the reef regions (owner, 2026-12-24, build backlog §5) |
| G6 | §7.4 and §4.4.1 | No mention of NOAA Ocean Exploration's published 3D models, its 84 ocean facts and lessons, or the curated-not-bulk rule | Add to §4.4.1: models treated as usable and credited until NOAA is asked; facts and lessons taken whole; expeditions and media picked one by one (owner, 2026-12-24) |
| G7 | §2 or §6 | `organizations.html` names ROR and Wikidata (both CC0, to verify) as the list's source; neither has an entry | Add both |

## BA-04 Technical architecture

- **G8.** §21 has no question for platform search, for the id authority or
  for daily rendered layers. Each is written as open in the text (§7.1,
  §13.4) and has an RFC, so no new OQ number was taken.
- **G9.** OQ-01 and OQ-44 have no RFC that names them in the definition set.
  §21.3 points them at RFC-014 by subject.
- **D26.** §3.5 (locked) serves protected areas as tiles with no way to fetch
  the shapes as data; TA §contracts route 14 serves them by a route (also in
  the TA writer's findings).
- **D27.** §7.1 (locked) gives platform ids precedence; path to build §3.3
  rule 6 makes the file's slug the key. Left open.
- **D28.** §12.1 (locked, 2026-12-22) says English only until stable; ADR-012
  says fourteen languages. Whether V1 goes public in English first is open.
  §12.1 keeps its wording and gains the build-time translation.
- **D29.** §4.1 says the browser calls its own origin only; the mock-up's
  `catalog.js` plays videos in a third-party player on a press.
- **D30.** §4.1 and §20 lock "no browser storage"; the mock-up's `mockup.js`
  (line 292 and 307) keeps the chosen language in `localStorage`. The build
  needs the language in the address, or the lock changes.
- **D31.** §16.1 says Bathys uses `public-api` for reads only; BA-05 §8 has a
  "Spot an error?" report posted to an `ocean` route.
- **D32.** §2.3, §4.3 and §8 keep the pre-decision status marks for tooling,
  images and deployment. The tile and edge rows of §8 are decided; the table
  as a whole stays proposed.
- **D33.** §9 names credit files under `/src/data/credits/`; the mock-up keeps
  `img/assets/credits.json`, `img/places/credits.json` and
  `data/graphics.json`. RFC-007's to settle.
- **D34.** §6.1 and §3.2 carry turquoise hex values; the interface has an
  amber accent and no turquoise (owner, 2026-12-24). §6.1 says the accents are
  superseded; the values stay until the tokens exist.
- **D35.** §14.3 decides static tiles. Daily textures are written after the
  site is built, and the owner's answer was about the 4.9 GB of static tiles
  (also TA C3 and ADR writer's findings).
- **D36.** Path to build §4 (track 1) and §6 replace RFC-001 and close OQ-07
  by an ADR; the definition set keeps RFC-001. §21 follows the definition
  set.
- **C4.** §13.4 and §20 now mark "extension first" and "files with an import"
  as locked on the owner's "proposal is sound". The import's six rules were
  added to the path to build after the first version the owner answered, so
  they stay proposed. The revision pass should check that reading.
- **C5.** V1 in one pass includes a daily job that no platform process can
  run on the public plane today, and search that needs a platform change. Both
  are readings. Nothing in the plan says what V1 does if the spike confirms
  them.

## BA-05 Design system (read, not edited)

| # | Where | Stale statement | Proposed replacement |
|---|---|---|---|
| D37 | §2.1, lines 93 to 162 | Turquoise accents (`#00B4D8`, `#48CAE4`, `#0096C7`) | The accent is amber; no turquoise in the interface (owner, 2026-12-24). Cousteau red needs the owner's word under the same rule |
| D38 | §2.1 Register 1, line 100 | "Atlas (vessels, expeditions, people)" | "Atlas (research assets, missions, people)". UXS-002 makes the catalogue dark only, so the registers may not apply to it at all |
| D39 | §3 | Inter and JetBrains Mono | UXS-001 uses Bodoni Moda, Source Serif 4 and Figtree; take the families from IA §shared-tokens |
| D40 | §5.2 | An illustration inventory with no house styles | Point to the house graphics recipe and ADR-008: silhouette, ink and wash, diagram, blueprint, logbook; "Bathys illustration" in captions; "generated" said on the Colophon only |
| D41 | §6.1 | Bar "label-only"; bottom bar of five; no Home, language picker or footer | As IA v0.7 and `mockup.js`: wordmark to Home, search, fourteen-language picker, footer with Credits, Colophon, Library |
| D42 | §6.2 | Layer list without Sea Ice and Sea Level (OQ-62) and with no places of interest | Take BA-04 §3.1's list; add places of interest (RFC-010) |
| D43 | §6.5 | "Cards: front (image, name and type), back (key facts + links)"; species "expanded card" | "One card-and-panel pattern (UXS-002); the feature article (UXS-001)." |
| D44 | §8 Atlas page | "One layout for every Atlas kind: hero, timeline ..." | Same replacement as D43 |
| D45 | §8 Machine-generated label, line 512 | "Bathys publishes no model-written or model-extracted text" | "Bathys publishes no model-extracted claim or number. Drafted and translated text is reviewed and disclosed (ADR-002)." |
| D46 | header and §6 | "after the clickable mock-up exists" | The mock-up exists; BA-05 is not yet verified against it |
| G10 | §7 | No picture rules: candidates, the 1 to 5 score, the hero bar, the gallery | Point to the picking pictures recipe and ADR-007 |

- **C6.** BA-05 is superseded surface by surface by the UXS documents. A
  second full rewrite costs more than it gives: keep principles, motion and
  accessibility, and point to IA and UXS for the rest.

## BA-06 Provenance (read, not edited)

| # | Where | Stale statement | Proposed replacement |
|---|---|---|---|
| D47 | §2 table, line 72 | "~200 expedition entries, ~2000 species cards" | "Chosen entries; a species card only for a species an article, place or story names (owner, 2026-12-24)." |
| D48 | §9 | The Credits page is the only attribution page | Add the Colophon for our own work |
| G11 | §3 | No record for a generated illustration (tool, model, prompt, job id, date, checker, reference) | Add the record the house graphics recipe describes |
| G12 | §3.1 | No score, focal point, hero or gallery role, or rejected candidates | Add the fields of the picking pictures recipe step 6 |
| G13 | §3 | No `authorship` field or tool on text and audio records, which ADR-002 requires | Add it |
| G14 | §3, §6 | No scientific review step for articles and mission stories, and no rule that every fact has a source before an entry is shown | Add both to the curated-text checklist (ADR-009, ADR-011) |
| D49 | §3.5 "Platform status" | The platform RFC is "requested", with an `Observation` kind to follow | "RFC-141 is accepted (2026-12-23) and not built; it adds dataset evidence and no new entity kinds, as the review records." |

## Questions for the owner

Ordered by how much other writing waits on each.

1. **What is in V1 among the things the concept names and the mock-up does not
   draw?** People pages, a catalogue of events, the Science Lens, the six
   pillars, the decompression simulator, the top 100 dive sites, the four
   species entry paths, the expeditions collection. Waits: every PRD, most
   UXS, RFC-004, RFC-018.
2. **Does V1 go public in fourteen languages, or in English first?** Waits:
   RFC-013, RFC-015, addresses, BA-04 §12.
3. **Is a platform change for search part of V1, or is the static index enough
   until the platform can?** Waits: RFC-012, RFC-017, PRD-004.
4. **Does Home or the Globe answer `/`?** Waits: PRD-001, UXS-010, UXS-003,
   RFC-015.
5. **Are non-commercial pictures shown, as non-commercial records are?**
   Waits: PRD-007, RFC-007, BA-03, the picture choice of every entry.
6. **Where do the timeline, live data and evidence sit in the catalogue
   panel?** Waits: PRD-004, RFC-004, UXS-002.
7. **Does the file's slug stay an object's id when the platform gains a kind
   for it?** Waits: RFC-004, RFC-002, the spike.
8. **Are the Sealab, Tektite and DEEP programmes missions, organizations or
   neither?** Waits: RFC-004 and the content files.
9. **Are protected-area shapes served as tiles only, or by a route?** Waits:
   RFC-002, RFC-011, RFC-014.
10. **May a video play from a third party's player on a press?** Waits:
    RFC-007, UXS-002, ADR-003's wording.

## Not read or checked

- The platform's code. Every statement about it here and in BA-04 is taken
  from the path to build, the RFC-141 review and BA-04 itself.
- The platform's RFC-141 itself; only Bathys's review of it.
- The mock-up was not opened in a browser. Its pages and data files were
  searched for particular terms; most were not read in full.
- TA, IA and PA were searched and read in parts after other writers changed
  them. The other writers' findings were skimmed, not reconciled.
- ADR-003 to ADR-006 and ADR-010 to ADR-012 were read in their Decision
  sections only; ADR-007 to ADR-009 by title.
- RFC-007 to RFC-010 were searched, not read. `prototypes/` notes and most of
  `docs/research/` were not read.
- Section references into BA-00, BA-02 and BA-04 from other documents were
  not re-checked; no heading was renamed or renumbered.
- `make docs-check` was not run as one target. Its parts were: markdownlint on
  this writer's four files only, `scripts/docs_check.sh` and the strict MkDocs
  build.
- No `docs-reviewer` has read the changed pages.
- External facts and licence terms were not re-verified.
