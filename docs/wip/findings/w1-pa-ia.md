# Wave 1 findings: PA and IA

> Working note · 2026-12-24 · Writer of `docs/prd/BA_PA.md` and `docs/uxs/BA_IA.md`. The mock-up was read as code,
> not opened in a browser.

## PA

### PA gaps

- **G1** No surface shows people. `PA §promises/exploration-has-people` promises who did it; the Atlas index links
  "People" back to itself (`web/mockup/atlas.html`) and there is no person page or catalogue.
- **G2** No page shows the 2D form for a browser without WebGL 2.0, which `works-for-everyone` promises (BA-04 §10.1).
- **G3** The mock-up's "Spot an error?" form has no contact field, and BA-05 §8 has one. Whether a reader who reports an
  error can be answered is not decided.

### PA drift

- **D1** `no-machine-made-claims` said "people write the words" and no model-written text, against ADR-002. Rewritten
  to ADR-002; the anchor is kept.
- **D2** BA-01 and BA-02 §8 give the Lab a decompression simulator and the top 100 dive sites. `lab.html` shows the
  simulator as "Planned", no page shows a dive site list, and no page has "Plan This Dive". V1 is what the mock-up
  shows (definition set §3). PA says the question is open.
- **D3** `only-sourced-entries` against the mock-up: 41 of 62 catalogue entries carry "to verify" (path to build §7.2);
  `sources.html` shows NSIDC "to verify" and IBTrACS "terms unclear"; four Globe layers name their source
  "to verify".
- **D4** BA-02 §11 promises about 2,000 species in full cards and a long tail on demand. The owner decided curated
  cards only (path to build §7.2). For the concept package writer.
- **D5** `PRODUCT.md` lists the Atlas as species, places, vessels, expeditions and habitats, which predates the
  seven kinds. It is outside the definition set.

### PA challenges

- **C1** "Everything in one pass" and "only sourced entries" together put verification on the critical path: two thirds
  of today's catalogue would not show. The likely result is a thin V1 catalogue or a late V1.
- **C2** The owner treats NOAA's 3D models, which state no licence, as usable until NOAA is asked (build backlog §7).
  `rights-are-never-assumed` says the opposite. Either the principle names the exception or the models wait.
- **C3** `in-your-language` promises fourteen languages, and the build backlog §8 translates "once it is stable".
  Nothing says whether V1 is public in English alone.

### Whether each PRD can anchor

A check, not an assignment: the wave 2 writers choose.

| PRD | An audience | A promise | A principle | Missing |
|---|---|---|---|---|
| Globe | curious-non-specialist | a-way-down | depth-is-literal | nothing |
| Pulse | curious-non-specialist | the-ocean-today | wonder-not-alarm | nothing |
| Stories | curious-non-specialist | exploration-has-people | evidence-is-part-of-the-design | nothing |
| Atlas | student-researcher | only-sourced-entries | curated-not-bulk | nothing |
| Science | student-researcher | science-you-can-check | science-is-primary | nothing |
| Lab | diver | science-you-can-check | honest-about-limits | the simulator's status (D2) |
| Sources and credits | developer-data-user | open-data-with-terms | rights-are-never-assumed | nothing |

## IA

### Reading taken on Home and the Atlas index

Home is a front screen of its own, reached by the wordmark, not an eighth surface: it is in no navigation list. The
Atlas index is the Atlas surface's first page: the bar's "Atlas" opens it. The documents disagree (D1).

### IA gaps

- **G1** The phone bar gives no way to Science or Lab. "More" opens `sources.html` directly (`mockup.js`, `BOTTOM`),
  and that page links to neither. Home and Science link to them, so they are reachable, but not from the bar.
- **G2** Not in the mock-up, though the concept names them: the Science Lens, the depth indicator, "Plan This Dive",
  a story moving the Globe and the time scrubber, a tour starting from a surface other than the Globe.
- **G3** No page for: not found, data unavailable (BA-04 §7.3), no WebGL, a person, a catalogue of events.
- **G4** No value for the IUCN categories other than Critically Endangered, or for a danger colour.
- **G5** No font is chosen for Arabic, Devanagari or CJK (BA-04 §12.4).
- **G6** Home's search form submits to the Globe with a button "Open the globe" (`index.html`). What a typed query does
  there is not defined.
- **G7** The Atlas index shows "Migrations" among the kind tiles. It is not one of the seven kinds (BA-00 §7).

### IA drift

- **D1** BA-04 §7.1 (locked) puts the Globe at `/`; the mock-up has a Home at `index.html`, and `PRODUCT.md` and the
  design direction call Home the front screen. The mock-up completion plan §4 leaves the conflict open.
- **D2** The owner decided one card-and-panel pattern for every kind (2026-12-24). `place.html` is a full page for a
  place, the Globe's panel links to it, and `places.html` shows places as cards and panels. `event.html` is a full
  page for a kind with no catalogue. ADR-006 should say what `place.html` and `event.html` are.
- **D3** BA-02 §3 and BA-05 §6.2: no chrome on the Globe's first load, scrubber hidden until a time layer is on.
  `explore.html`: full chrome, a side panel already open, the scrubber always shown.
- **D4** `mockup.js` (`langPicker`) stores the language in localStorage, against TA §constraints/no-browser-storage.
- **D5** `catalog.js` can load a video player in an iframe from a third party when the reader clicks. TA
  §constraints/own-origin-only and BA-04 §4.1 say the browser calls its own origin only. Today's video entries are
  samples; this decides whether videos are possible at all. For the TA writer and RFC-007.
- **D6** Science: BA-02 §7 names six pillars (physics, chemistry, biology, geology, climate, technology);
  `science.html` has Light, Pressure, Temperature, Currents, Chemistry, Life, and four depth zones where BA-00 has five.
- **D7** BA-05's colours, fonts, breakpoints and token names are replaced; the list is
  `IA §shared-tokens/what-the-mock-up-replaced`. BA-05 is not revised in this wave.
- **D8** The design direction (`.impeccable/surfaces/web-mockup-index-html.md`) still names cyan `#3fd0e0` for action.
  The mock-up also keeps a pale mint, `#bdf6e6`, on scientific names and figures (`flavors.css`), and teal-leaning
  grounds (`--mid` `#0b2a3a`, `--z1` `#0b4f6e`). The owner ruled no turquoise; whether these count is for the owner.
- **D9** Kind dot colours repeat other meanings: places use the accent, species the "confirmed" green, research assets
  the "detected" orange. Four colours serve seven kinds.
- **D10** UXS-002 defines `page ground` `#050b14`, which is IA's `--bg`; it can inherit it. UXS-002 is not mine to edit.
- **D11** RFC-007 open question 4 (are Credits and Colophon surfaces?): the mock-up makes them footer pages, and IA
  records that.

### IA challenges

- **C1** An entry with a feature article has two pages and one address. The panel takes `/atlas/{kind}/{id}`; BA-02 §6
  says one page per object. Without a second address the article cannot be shared, with one the Atlas has two "pages"
  for a thing.
- **C2** The mock-up replaces the address as panels and pictures open (`history.replaceState`). On a phone, where a
  panel is the whole screen, the back button leaves the catalogue instead of closing the panel. IA records what is
  built; RFC-015 should decide.
- **C3** The bar says "DATA" and the surface is "Sources and credits". "Data" invites the expectation of downloads that
  the owner ruled out.

## Questions for the owner

Ordered by how much other writing waits on each.

1. **What is the Lab in V1?** Only the two sliders the mock-up shows, or also the decompression simulator, the dive
   sites and "Plan This Dive"? Waits: PRD-006, UXS-008, RFC-018, the diver audience, parts of PRD-004.
2. **What is a place's entry, and where does its feature article live?** The card panel, the full page of
   `place.html`, or both; and the article's address. Waits: PRD-001, PRD-004, UXS-004, UXS-010, RFC-004, RFC-015,
   ADR-006.
3. **Does `/` open the Globe or Home,** and what is the other's address? Waits: PRD-001, UXS-003, UXS-010, RFC-015.
4. **Languages: is V1 public in all fourteen, and is the language part of the address** (the one place left with no
   browser storage)? Waits: UXS-003, RFC-013, RFC-015, every address.
5. **Are the Science Lens and the six pillars of BA-02 in V1,** or the mock-up's Science? Waits: PRD-005, UXS-007.
6. **How does a phone reach Science and Lab:** a "More" menu, or other items in the bar? Waits: UXS-003.
7. **Do people and events get catalogues like the other kinds?** Waits: PRD-002, PRD-004, UXS-005, RFC-004.
8. **Confirm the proposed addresses:** `/atlas`, `/atlas/{kind}`, `/stories/{id}`, `/credits`, `/colophon`,
   `/library`; and where the research ships page lives. Waits: RFC-015.
9. **Globe on first load: the chrome as built, or the bare planet of BA-02?** Waits: PRD-001, UXS-004.
10. **Does the Cousteau collection keep a register of its own?** Waits: PRD-003, UXS-006.
11. **Do the pale mint and the teal-leaning grounds count as turquoise?** Waits: every UXS.
12. **NOAA's unlicensed models: an exception to "rights are never assumed", or do they wait?** Waits: PRD-001,
    RFC-007, RFC-010.

## Not read or checked

- No page was opened in a browser; layout, sizes and states are read from HTML, JavaScript and CSS. No contrast was
  measured.
- `flavors.css` and `feature.css` were read for the chosen flavour's tokens and the regions named in IA, not in full.
  `heroes.js`, `gallery.js`, `tour.js`, `feature.js` and the data files were read in part; `ships.html`, `uses.html`
  and `logo.html` barely. `uses.html` and `logo.html` are review pages and are not in IA.
- BA-03 and BA-06 were not read. BA-00 and BA-04 were searched and read in the sections cited, not in full. TA was read
  only at the constraints cited. RFC-007 to RFC-010 were read in part. The prototypes' notes and the research notes
  were not read.
- The platform's code was not read; no claim about it is made.
- The strict MkDocs build and `make docs-check` were not run by this writer.
