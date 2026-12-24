# Findings, wave 3: RFC-007 to RFC-010

Writer: RFC group E, 2026-12-24. G: something is missing. D: two sources disagree. C: the writer thinks something is
weak. Nothing was run.

## RFC-007 · Provenance, credits and the footer pages

- **G1.** The picture credit record (TA §contracts/curated-files) has no licence id and no non-commercial mark, so
  nothing lets the pictures be removed in one pass (D16).
- **G2.** TA has no record for a 3D model or a video's licence check, and the owner's photographs have no credit
  record: `scripts/mockup_provenance.py` writes their author and licence itself.
- **G3.** `img/places/credits.json` has no `licence_url` for any of its 18 pictures, several under attribution
  licences. It has a `description` field, and `img/assets/credits.json` a `reason` field, that TA does not list.
- **G4.** The mock-up's Library collects links from the HTML pages, `assets-data.js` and `places-data.js` only. Links
  in the missions, organizations, species and article data are not read from those files.
- **D1.** D12 is recorded as written into `web/mockup/data/graphics.json`; the file still carries `tool` and `model`
  on all 39 drawings, with a product name in `model`. Its `checked_by` names a product too.
- **D2.** TA §contracts/curated-files makes `tool`, `model` and `job_id` required in the graphics record; D12 takes
  the model out of the served record. `docs/recipes/house-graphics.md` §4 puts tool and model in the image's record.
- **D3.** `web/mockup/data/original-work.json` ("Writing") names the language model by product on the Colophon.
  ADR-008 and D12 forbid a product name for illustrations only.
- **D4.** BA-03 still says non-commercial images are not shown "while Bathys may be commercial" (its OBIS and IFREMER
  rows); D16 shows them.
- **D5.** PRD-007's open threads still list the error report, non-commercial pictures and the model name, all decided
  (D9, D16, D12).
- **D6.** "Spot an error?" is still in `place.html`, `event.html` and `sources.html`, TA §contracts/route-table says it
  ships in V1, and IA §surfaces/data and §shell-regions list it. D9 removes it.
- **D7.** The picking-pictures recipe crops on the focal point at 16:9, 4:3 and 1:1; UXS-002 and RFC-007 use 16:10.
- **C1.** NOAA's photogrammetry models state no licence and are shown on the owner's decision (BA-04 §19). That sits
  badly with "rights are never inferred"; RFC-007 records it as a named display basis.
- **C2.** A non-commercial licence that forbids derivatives cannot be cropped to a card. RFC-007 keeps refusing it
  for cropped images until decided; BA-06 §4.1 admits no-derivatives licences unmodified.
- **C3.** UXS-002 says places and species never show a stand-in drawing, so the removal pass can leave one with no
  picture.

## RFC-008 · Guided tours

- **G1.** No address exists for the player under a story or for a transcript page (IA §url-structure).
- **G2.** The mock-up has no story data file, no recorded audio and no "Take the tour" on Home.
- **D1.** BA-02 §5 lets a stage navigate to another page; IA §url-structure carries a tour's position on the Globe
  only, and the mock-up's tour never leaves it.
- **D2.** The mock-up's tour and highlights use short ids (`lucky`) that are not Atlas ids; TA calls the tour field
  "hero id" without saying which it is.
- **C1.** The mock-up's Voice button uses the browser's speech synthesis, which in some browsers may send text to the
  browser maker's service, against TA §constraints/own-origin-only. Not tested.

## RFC-009 · Usage analytics

- **G1.** TA names analytics only in §stack. It has no component and no line saying the edge forwards the collector.
- **D1.** The mock-up's Colophon (`prov.js`) says "links copied" is measured; UXS-002 removes the copy-link button.
- **D2.** The same Colophon paragraph names page views, entries opened, links and tours; RFC-009's list also sends
  search words, filters and layers. The product's text has to match the list.
- **D3.** BA-04 §20 cites Orrery ADR-081 and ADR-093 for analytics; RFC-009 cites ADR-067. Neither was opened.
- **C1.** Search runs in the browser, so the `search` event is the only way a visitor's words leave the device. A
  40-character cap does not stop a name or an address. Sending the length and the number of results would answer the
  discovery question.
- **C2.** Two claims about the tool are not verified: that it reads nothing from localStorage, and how it derives a
  visit identifier server-side.

## RFC-010 · Places of interest on the Globe

- **G1.** TA has no place for a map entry's layer, deepest tier, track stops, on-land flag or card facts, for the
  list of highlights, or for a per-region index of places.
- **G2.** An organization's fields (TA §contracts/curated-files) have no position, so its headquarters cannot be
  drawn.
- **G3.** Depth zones, places, dive sites, currents, chlorophyll and the water column have neither a route nor a
  statement that they are files.
- **G4.** IA §url-structure has no query for an open panel of a place that is not a highlight, for a track stop or
  for a quality choice. The draft's quality chip in the address is removed.
- **D1.** TA route 14 returns `geometry` GeoJSON and its open point stands; D15 draws outlines into tiles and returns
  name and category for a point.
- **D2.** TA route 3 returns cells as data, and §components/tile-set and §contracts/texture-route say no route serves
  tiles; D14 has the route answer picture tiles.
- **D3.** TA §contracts/route-table says both "every Globe layer comes from a route" and that curated content served
  from files has no route. D8's question named the daily maps and the record layers.
- **D4.** PRD-001 lists models to walk around as out of scope; BA-04 §2.2 and §19 record the owner wanting wreck and
  reef models from the start.
- **D5.** PRD-001's open threads still ask how protected-area shapes reach the Globe (decided, D15).
- **D6.** The task for this pass says the Globe's side panel is not in the mock-up. `explore.html` holds one static
  panel, for Lucky Strike, hidden while Highlights is on. RFC-010 says so: one panel exists, the rest is to be drawn.
- **C1.** Record layers answered as capped windows or counts (D13) cannot give a pin for every record at wide zoom,
  so "every layer carries places worth stopping at" rests on the curated places.

## Proposed changes to TA §contracts

1. curated-files, picture credit: add `licence_id` (normalised) and `non_commercial` (bool); require `licence_url`
   where the licence asks attribution. The same two on video and on a new 3D model record (`id`, `file`, `title`,
   `author_or_credit`, `licence`, `licence_basis`, `source_page_url`).
2. curated-files, graphics record: state that `tool`, `model` and `job_id` are never in a served file (or drop them
   from the record and keep them beside the runbook). One of the two, chosen in TA.
3. curated-files: add a `highlights` file (`id`, Atlas `kind` and `id`, layer, card facts, one link), a map block on
   an entry (layer, `tier_max`, stops, `on_land`) and a position with its source on an organization. In the Tour row,
   say "hero id" is a highlight's id.
4. route-table, 14: replace the GeoJSON response with protected-area tiles and a call that returns `name` and
   `iucn_category` for a point (D15). Close its open point.
5. route-table, 3, and texture-route: the daily maps as picture tiles plus a value call (D14). Amend
   §components/tile-set accordingly.
6. route-table, 10 to 15: the cap parameters and the "capped" flag of RFC-002 (D13).
7. route-table, "Shown in the mock-up and without a route": remove "Spot an error?" (D9); say which curated Globe
   layers are files.
8. Outside §contracts, noted with these: §constraints/every-fact-has-a-source should say a missing source fails the
   build (nothing is dropped, D11) rather than silently leaving the entry out; §constraints/no-accounts should name
   the analytics collector beside the routes; §constraints/rtl-from-day-one still calls English-first open (D1).

## Questions for the owner

1. Are videos under a non-commercial licence shown, and pictures whose licence also forbids cropping?
2. Do wreck and reef models and the deeper tiers ship in V1, given that the mock-up draws none?
3. Does the guided tour ship with a recorded voice, or with the captions read by the visitor's browser?
4. May the words a visitor types into search be sent to analytics?
5. May the served record of a drawing keep the brief, job id and checker's name, and does the Colophon name the
   language model that drafted text?
6. May a tour leave the Globe for another page?

## Not read or checked

- BA-01, BA-03, BA-04, BA-05 and BA-06 only at searched lines; BA-02 only at the tour, Globe and 3D lines.
- `place.html`, `event.html`, `uses.html`, `ships.html`, `gallery.js`, `catalog.js` and the data files only at
  searched lines or by field counts. No mock-up page was opened in a browser.
- UXS-001 only at searched lines. Other writers' findings only by search. PRD-002, 004, 005 and 006 not read.
- Orrery's code and records, the analytics tool's behaviour and the platform's code: not read.
- The mock-up was not changed, so D1 and D6 of RFC-007 stand in it.
