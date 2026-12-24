# Wave 2 findings: PRD-005, PRD-006, PRD-007

**Date:** 2026-12-24. G is a gap, D is drift between two sources, C is a challenge.

## PRD-005 Science

### Gaps (PRD-005)

- **G1.** The Science Lens has no screens. To draw in the mock-up: the switch and where it sits on each surface;
  the switch on a phone; an annotation and how it is tied to what it explains; more than one annotation at once;
  the way through to `/science` and back; the state where a surface or an object has nothing to say; which of the
  surfaces annotate (Sources and credits and the Lab included or not); the Lens with the side panel, the entry
  panel, the tour player and the evidence drawer open; whether it is off at first; keyboard and screen reader use.
- **G2.** With nothing stored in the browser (TA §constraints/no-browser-storage), a Lens that is on has no way to
  stay on across pages unless the address carries it. IA §url-structure lists no query for it.
- **G3.** Nothing names which content the Lens shows: a chapter article, a glossary term or a text of its own.
  RFC-004 has to carry the link between an object and its science. The mock-up has one precursor, the "The
  science" box of a feature article (`feature.js`, `places-data.js`).
- **G4.** A Science chapter has no data file in the mock-up (TA §contracts already notes it). Its sources are a
  stamp of dataset names, with no link and no evidence drawer.
- **G5.** The pillar row has six entries and all six point at "Light, 101". The four zones of the section point
  there too. No screen exists for Pressure, Temperature, Currents, Chemistry or Life.
- **G6.** `places-data.js` links to `science.html#enso` ("El Niño"); `science.html` has no such section.
- **G7.** The colour chart is marked "sample, source to cite"; the vent and wreck articles are stamped "(to
  verify)"; the research ships article shows a stand-in illustration.
- **G8.** No phone route to Science (register O7).

### Drift (PRD-005)

- **D1.** IA §surfaces/science says which set of pillars holds is open. The owner's decision D5 puts the six
  pillars of BA-02 after V1.
- **D2.** BA-00 "Science (surface)" defines Science as the six pillars with live charts; BA-00 "Chapter
  (Science)" says the mapping is open; BA-02 §7 and BA-05 §6.6 still describe the pillars as the page. The
  mock-up and D5 say chapters and glossary.
- **D3.** `science.html` text: "by 100 m only blue and some green are left". Its chart and the Lab: green
  reaches about 50 m.
- **D4.** Depth zones. The page has four, with abyss and trenches as one band from 4,000 m. The glossary on the
  same page says there are five standard zones and ends the abyssal zone at 6,000 m.
- **D5.** The article on the anomaly names the 1971 to 2000 baseline; register O12 holds the baseline open. BA-06
  §11 records 1971 to 2000 as decided.
- **D6.** The glossary shipped in `mockup.js` carries package notes a visitor should not read: a line on another
  project's status under "OISST", "Science, Atlas (...)" tails, a gold badge on species pages that UXS-002 and
  the mock-up are not verified to draw.
- **D7.** BA-00 "Science Lens" gives its examples on dive profiles and tissue bars, which V1 does not have.

### Challenges (PRD-005)

- **C1.** Thirteen short articles are a thin base for "the science behind what is shown". Wrecks, ships,
  organizations and missions outnumber them by far. The Lens is likely to be empty on much of the Atlas. Decide
  what it says there before drawing it, or limit V1's Lens to surfaces with a chapter behind them.
- **C2.** The Lens is in V1 with no drawing, in a release defined as everything the mock-up shows. It is the one
  V1 feature the mock-up cannot specify, and it touches every surface, so it sets UXS work back on all of them.

## PRD-006 Lab

### Gaps (PRD-006)

- **G1.** Neither instrument names a source. "Light at depth" is marked "sample". PA
  §promises/evidence-on-every-claim requires both.
- **G2.** No way from the Lab to Science or anywhere else (IA §surface-map: "none").
- **G3.** No evidence drawer, no method block and no "Spot an error?" beside an instrument (the footer has one).
- **G4.** A slider position is in no address, so a result cannot be shared.
- **G5.** No phone route to the Lab (register O7). The surface is mobile first and unreachable from the phone bar
  except through Science.
- **G6.** RFC-018 is titled "The Lab's engines"; V1 has two sliders and no engine.

### Drift (PRD-006)

- **D1.** BA-02 §8 opens "The most technically unique surface in Bathys" about a simulator V1 does not have.
- **D2.** BA-00 "Lab" lists the simulator and the freediving model with no release named; BA-00 "Ceiling" and
  "CCR" say the Bathys simulator shows and supports them, in present tense.
- **D3.** BA-02 §10 and BA-04 §7.1 journeys lead into the simulator through "Plan This Dive"; IA §navigation
  still states the button exists on a dive site's entry, then says neither is in the mock-up.

### Challenges (PRD-006)

- **C1.** Two sliders do not carry one of seven labels in the bar. The pressure instrument is a one-line formula.
  The options are to keep the Lab and add instruments that need no validation (sound, thermal layers, the float's
  cycle), or to place the two inside their Science articles until the simulator exists.
- **C2.** The "planned" card puts an unbuilt feature on a public page with no date. It is the only one in V1 that
  does, and it sits badly with a release in which unverified things are left out.

## PRD-007 Sources and credits

### Gaps (PRD-007)

- **G1.** "Spot an error?" has no destination (register O6) and its button does nothing. The form asks for no
  contact, so a reporter gets no answer. Abuse and rate limits are unstated.
- **G2.** The source table has eight rows. Missing, though the mock-up draws from them: Copernicus Marine,
  EMODnet, Coral Reef Watch, Sentinel-2, OpenStreetMap, Blue Marble, InterRidge, NOAA Ocean Exploration.
- **G3.** The table has no column for the credit line or the version, which BA-02 §9 and PA
  §promises/open-data-with-terms require.
- **G4.** The reuse kit is drawn once, on this page, not under the charts elsewhere. It shows PNG, SVG, citation
  and credit; BA-05 §8 also names a caption, alt text and a link. The links go nowhere.
- **G5.** Credits lists images only (60). Its lede says "image and text". No datasets, algorithms, papers,
  institutions, people, 3D models or corrections log (BA-00 "Credits", BA-06 §9). The wreck model has its credit
  on the Colophon under "Renders".
- **G6.** Library: of 196 links, 143 carry no check result and one answered 403; 147 have the source "other".
  The page's lede says each link was last checked on the date beside it.
- **G7.** No screen for a correction shown on a record, which the form promises.
- **G8.** The footer pages have no search entry of their own beyond "Pages", and the Library has no filter for
  196 links.

### Drift (PRD-007)

- **D1.** ADR-008 says generation is said on the Colophon by section without naming a product. The mock-up's
  Colophon repeats it on each of 40 items, prints each item's written brief, and its "Writing" line names a
  product. `data/graphics.json`, served with the site, names the image model on every entry (register O9).
- **D2.** RFC-007 §6 says generated illustrations are named "with the tool". ADR-008 says without naming a
  product.
- **D3.** ADR-002 and the task's "said once" rule put the disclosure on the Colophon; `feature.js` also prints
  "Text drafted with a language model" at the foot of each feature article. Both readings are defensible for
  text; decide which.
- **D4.** The Colophon's "Writing" line says "unverified ones say so". PA §promises/only-sourced-entries says
  nothing is published with such a mark.
- **D5.** BA-02 §9, BA-00 "Library" and BA-05 §6.8: a curated reading room organised by surface. The mock-up and
  RFC-007 §9: every outbound link.
- **D6.** Home says "24 sources"; the source table has 8.
- **D7.** `uses.html` says it offers "the grids behind each picture" and "the profile's values ... as a file".
  The owner's decision of 2026-12-23 forbids downloads. The page is a review page, yet the mock-up lists it in
  search.
- **D8.** The source table shows freshness for Sea Ice Index and IBTrACS, whose terms are "to verify" and
  "unclear". BA-06 §4.2 and §7.2: such a source is not shown, and the build fails.
- **D9.** `catalog.js` writes "Facts as commonly published; each still to check" on unverified entries, and links
  "Spot an error?" to the top of the page, not to the form.
- **D10.** BA-06 §9 generates Credits from credit JSON under `/src/data/credits/`; RFC-007 §1 uses manifests with
  other names. RFC-007 has to say which holds.
- **D11.** The mock-up shows the muskallunge wreck model under "interim non-commercial use"; BA-06 §4.2 and
  register O10 leave non-commercial material to conditions not yet settled for pictures.

### Challenges (PRD-007)

- **C1.** A link to a provider does not let a reader check a derived figure. Each derived figure needs its method
  and processing version on screen (BA-06 §3.5, §3.10). Neither the source page nor any mock-up chart shows a
  method block for this; Pulse's is the only one.
- **C2.** Four pages (Sources, Credits, Colophon, Library) answer one question, and only the footer joins three
  of them. The Sources page itself links to none of the three except through the footer.
- **C3.** A Library of every outbound link is an audit record more than a page a visitor reads. The reading room
  of BA-02 was the visitor's version.

## Questions for the owner

Ordered by how much waits on each.

1. **What does the Science Lens show where there is no chapter, and on which surfaces is it?** PRD-005, UXS-007,
   the shell, every surface's contract, RFC-004.
2. **Does the Lab keep its own place in the bar with two sliders,** or do they move into Science until the
   simulator exists? IA, the shell, PRD-006, UXS-008, RFC-018, and register O7.
3. **Where does "Spot an error?" send its report** (O6)? PRD-007, a table and a write path.
4. **Are non-commercial pictures shown, and the wreck model** (O10)? PRD-007, RFC-007, picture choice.
5. **Does the public record name the image model or any product,** in the data files, the Colophon's writing line
   and the printed briefs (O9)? ADR-008, RFC-007.
6. **Is the Library the link audit, the reading room or both?** PRD-007, UXS-009, BA-02 §9.
7. **What does Credits list beyond pictures in V1:** datasets, algorithms, papers, people, a corrections log?
8. **What do the other five words of the Science row open,** or is the row removed?

## Not read or checked

- The mock-up was read as code and data. No page was opened in a browser, so layout, the phone view and the
  behaviour of the scripts are not verified.
- `gallery.js`, `feature.js` and `catalog.js` were searched, not read in full. `base.css` and `flavors.css` were
  not read. `home`, `explore`, `pulse`, `event`, `place` and `stories` pages were searched for links only.
- BA-03 and BA-04 were not read beyond search hits. BA-00, BA-01 and BA-05 were read only in part.
- ADR-002 to ADR-012: Decision sections only.
- The other writers' findings files and PRD-001 to PRD-004 were not read.
- No outbound link, licence or figure was checked at its source. The scientific statements of `science.html`
  were not reviewed.
- The docs-write skill named for this role was not found on this machine, so its standard, templates and
  self-check were not applied; no docs-reviewer pass was run.
