# Wave 1 findings: ADR-003 to ADR-012

Writer: the ADR writer of wave 1, 2026-12-24. All ten ADRs are written. G is a gap, D is drift between two sources,
C is a challenge to a decision. Nothing about the platform's code was run or read for these findings.

## All ADRs

- G1. TA has no section for the Atlas's presentation, for pictures, for illustrations or for editorial process.
  ADR-006 anchors to `TA §components/web-app`; ADR-007, ADR-008 and ADR-009 anchor to
  `TA §contracts/curated-json`. Each is the nearest section, not a fitting one.
- G2. The anchors were checked against the headings of `docs/adr/BA_TA.md` while another writer was revising it.
  They need one more check after wave 1.
- G3. TA `map`, `docs/adr/index.md` and `mkdocs.yml` do not list ADR-003 to ADR-012. `make docs-check` fails on the
  index until they do. TA `map` also holds a table of planned ADRs without numbers; "Extension-owned ocean tables"
  there is now ADR-005.
- G4. ADR-004, ADR-007 and ADR-009 rest on recipes and on the definition set's own wording. No quotation of the owner
  is recorded for the picture rule, the article length or the review. An audit on 2026-12-24 (commit `d7c26e7`)
  found rules attributed to the owner that needed correcting, so these three deserve a yes from the owner.

## ADR-003

- D1. The owner wants platform search from the start (path to build §7.2 row 2) and confirms that the edge forwards
  only the `ocean` routes (row 7). Platform search is not an `ocean` route and is not served on the public plane
  (§3.4). Both hold only if the extension wraps search in a route of its own, or the edge rule widens.
- D2. UXS-002 and `web/mockup/catalog.js` have a video player in an `iframe` with a third-party address when a video
  is chosen (no video is chosen yet; the mock-up shows a placeholder). TA §constraints/own-origin-only and
  BA-04 §4.1 allow no third-party call from the browser.
- G1. The platform serves health, version and account routes on the app plane (§3.4). No source says what the edge
  does with health and version.
- C1. "The edge forwards only the `ocean` routes" is a deployment rule that this repository cannot test.

## ADR-004

- D1. BA-04 §13.4 marks curated entities as proposed and says "The web app reads platform ids". Path to build §3.3
  rule 6 makes the file's slug the key and the address, and TA §contracts/atlas-id gives platform ids precedence.
- D2. TA §contracts/curated-json lists photography, algorithms, institutions, people, papers, models and method
  records. It does not list feature articles, places, species, research assets, missions, stories or Science pages.
- G1. No source says who reviews a commit of content, or what that review checks outside feature articles.

## ADR-005

- D1. BA-04 §13.4 "Extension first, platform later" is marked proposed; the owner has now decided it. BA-04 §13.4
  also says the shape moves to the platform's mechanism once it has run; the owner's words are "both".
- D2. RFC-141's second review ends "accept, subject to two edits" (N1, N2). Path to build §3.4 says the RFC is
  accepted. Whether the two edits are in the accepted text is not verified.
- G1. No file and line backs any claim about the platform's code; the ADR says "not verified".
- C1. "Both mechanisms" means two places where a record can live, and a later move. Until a rule says which kind goes
  where, two people could build two different data layers. The rule belongs in RFC-004.

## ADR-006

- D1. IA §url-structure and BA-04 §7.1 give one page per object at `/atlas/{kind}/{id}`; the mock-up and
  IA §surfaces/atlas give a panel on a catalogue page at `?id=`. With ADR-003, link previews need a prerendered
  page per entry.
- D2. IA §surfaces/atlas says every Atlas page has card, timeline, data panels, evidence and related objects.
  UXS-002's panel has tabs and no timeline or evidence.
- D3. The Atlas kinds include person and event (IA §url-structure). The mock-up has no person catalogue, and
  `event.html` is a layout of its own.

## ADR-007

- D1. The recipe's "Bar for a hero: 4 or 5" and its verification line disagree with its section 5, where a
  photograph at 3 of the real thing "stays as the hero".
- D2. The recipe says a gallery has "two or three items at least" and also that an entry with one good picture has a
  gallery of one. The catalogue entry recipe says "two to five".
- D3. UXS-002 records that ten organization entries still borrow a picture, which the recipe forbids.
- D4. RFC-007 lets a vision model propose a focal point "as in Orrery" with the curator deciding; the recipe's
  focal point comes from the scoring model. Read by search only.
- G1. The build has no stated home for the score, the reason and the rejected candidates; RFC-007 should hold them.
- C1. The scale was worked out on fifty pictures with one model. A change of model changes the scores, and the
  record does not name the model.

## ADR-008

- D1. The owner's instruction is never to name the image tool. `web/mockup/data/graphics.json`, a file the site
  serves and git tracks, holds a model identifier in 39 `model` fields. Commit `a8e721b` says the tool is written as
  "image model"; the model field stayed.
- D2. `docs/recipes/house-graphics.md` and several commit messages name the image tool, a paid service, in a public
  repository.
- D3. The recipe marks blueprint and logbook "liked in a first test", not chosen; the definition set calls the list
  "the house illustration styles".
- G1. ADR-002 covers drafted text and does not cover generated pictures. ADR-008 now states the disclosure rule.
- C1. The terms that cover the generated output have not been read (commit `ee49249`), while
  `CONTENT-LICENSE.md` is proposed to license Bathys's illustrations CC BY 4.0 (TA §stack).

## ADR-009

- D1. UXS-001 describes the article as holding "a few hundred words"; the recipe says about 2,000.
- D2. A count of paragraph, heading and quotation text in `web/mockup/articles-data.js` gives 1,565, 1,711 and 1,752
  words for the Southern Resident orcas, the marine iguanas and the gray whales: three of seven are under 1,800.
- D3. The recipe's opening says an article matches "the six that exist"; there are seven.
- G1. Story lengths (six to eight beats, 300 to 400 words) are recorded as proposed by the agent and awaiting the
  owner (commit `cdd0608`); the recipes state them as rules. The review rule for stories is in the catalogue entry
  recipe and is not in ADR-009.
- C1. The review is by sampled opening of sources ("opens the claims that matter"), while every sentence gets a
  mark. A mark of "supported" can rest on the research note alone.

## ADR-010

- D1. BA-04 §14.3 (and TA §contracts/texture-route, §components/rendered-assets as read) serve tiles by an `ocean`
  extension route. ADR-010 replaces that for tiles.
- D2. BA-04 §4.3 and TA §stack name a delivery-network provider and mark it proposed; path to build §7.1 decides a
  delivery network and names none.
- G1. Daily rendered textures (BA-04 §14.3.1) are not covered by the owner's answer, which was about the 4.9 GB of
  ground tiles.
- C1. The decision rests on unmeasured things: the host's disk and bandwidth, and the number of files at more
  regions. The Great Barrier Reef alone is 55,000 image tiles.

## ADR-011

- D1. D2 is still cited by BA-04 §21, TA `map`, every RFC's closing slice, BA-02 and the next phase plan.
- D2. Path to build §7.2 says 41 of 62 catalogue entries carry the mark. `web/mockup/atlas-places-data.js` still
  builds five place cards with `v: false` and "No entry has been written". V1 cannot show them as they are.
- D3. The verification of the flagged entries was one automated pass whose pages were not re-opened, and some claims
  rest on Wikipedia or one source (commit `e00e361`).
- D4. BA-02 §11 and BA-04 OQ-46 still plan about 2,000 species cards and a long tail.
- G1. "Everything the mock-up shows" has no frozen reference: the mock-up is still changing, and it holds items
  marked "sample".
- C1. One pass with no thin slice puts the first end-to-end proof late. The sister project's advice in path to build
  §3.4 is to push one item through first; RFC-017's spike is the only guard.
- C2. The Lab's decompression simulator is gated on the validation of a reference engine. Inside "all in one go",
  that gate can hold the whole release.

## ADR-012

- D1. BA-04 §12.1 (locked, 2026-12-22) and TA §constraints/rtl-from-day-one say English only until stable; ADR-011
  puts everything the mock-up shows, the language picker included, into V1.
- D2. The mock-up's picker keeps the chosen language in `localStorage`; TA §constraints/no-browser-storage forbids
  it. The build needs the language in the address, and no document gives the address form.
- G1. IA §url-structure has no locale in any route (RFC-013 or RFC-015, then IA).
- C1. Translated articles are not reviewed by anyone who is named; ADR-002 says the owner reviews, and thirteen
  languages of seven articles are more than one person can read.

## Questions for the owner

1. Does V1 ship in all fourteen languages, or in English with the other thirteen after it is stable?
2. Platform search is wanted from the start and the edge forwards only `ocean` routes: may the extension wrap search
   in its own route?
3. Has an Atlas entry its own page at `/atlas/{kind}/{id}`, with the panel as its presentation, or is the panel's
   `?id=` address the entry?
4. When no picture reaches 4, does a photograph at 3 of the real thing stay as the hero, or does our drawing replace
   it?
5. Is one source enough for a fact, and is Wikipedia one? Does V1 drop mock-up items that stay unsourced or
   "sample"?
6. May an embedded video player from another site load when the reader chooses it?
7. Are blueprint and logbook chosen styles, and is the ink and wash diagram one?
8. Is the article length of 1,800 to 2,400 words a floor for the three shorter articles, or a target?
9. May the reviewer of an article be a language model, and do you review every translation?
10. Do the daily rendered images follow the static-tiles rule?

## Not read or checked

- The other writers' wave 1 changes to TA, IA, PA and the concept package, beyond TA's headings.
- BA-01, BA-03, BA-05 and BA-06 except lines found by search; BA-02 except those lines.
- RFC-007, RFC-008, RFC-009 and RFC-010, except lines found by search.
- The platform repository and the sister projects: nothing was opened. RFC-141 is known here only through Bathys's
  review of it and path to build §3.4.
- The mock-up was not run or viewed; its files were searched. The word counts are a script's count, not the
  recipe's own method, which is not stated.
- The research notes and scientific reviews behind the articles.
- The owner's chat messages: the sources are the repository's documents and commit messages.
