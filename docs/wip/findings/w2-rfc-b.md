# Findings: wave 2, RFC-004 and RFC-012

**Date:** 2026-12-24. Platform references are at commit `d518d9317`, paths relative to the platform's package. They
are readings; nothing was run on the platform.

## RFC-004, the content model

### Gaps (RFC-004)

- **G1** A place record of the mock-up has no coordinates, footprint or track position. `at` is a pin key of the mock
  globe (`places-data.js`), and TA §contracts/curated-files lists no position field. `ocean_curated_record.lon`, `lat`
  and `geometry` cannot be filled, and routes 7 and 9 and the Globe depend on them.
- **G2** No file field maps a fact to its source. Every kind has a flat link list; `every-fact-has-a-source` cannot be
  checked by a build.
- **G3** Route 8 returns `mission` entries for a place from `ocean_curated_relation`. No mock-up data relates a mission
  to a place.
- **G4** Routes 4 and 5 return `place_id`, and `ocean_event` has no such column (it has `region_id`). Route 7 returns a
  place's `event_ids`. Nothing says how a curated place maps to a region or an event.
- **G5** `ocean_sighting.species_id` needs a match from the provider's scientific name to a curated species. The species
  file has no scientific name field; the name sits in `specs` under a label, and `ocean_curated_record` has no column
  for an external identifier. The same holds for a float's platform number.
- **G6** `dives` carry a year and `ocean_curated_relation` has no date column.
- **G7** A species entry's tie to its place record exists only in code (`species(…)` in `species-data.js`); TA lists no
  link field for it.
- **G8** TA does not say which plane's schema holds the extension's tables. The default is both (`extensions.py:171`);
  prototype 02 uses one (`planes=("player",)`).

### Drift (RFC-004)

- **D1** Path to the build §3.4 says the spike comes before RFC-004 is written. The definition set writes RFC-004 first
  and has the spike correct it.
- **D2** The catalogue runbook says an entry with `v: false` shows "to verify" and lists the status `unverified`.
  ADR-011 refuses unverified entries, and TA §contracts/curated-files has no `unverified` status. The runbook's asset
  kinds also omit `tow`.
- **D3** Path to the build §7.2 says 41 of 62 catalogue entries carry the "to verify" mark. In the mock-up's data today
  six items are `v: false` (a heatwave place and five places named without a record), and none of the assets,
  missions or organizations.
- **D4** TA §contracts/curated-files says an asset's `missions` holds names. Of 19 such names, 6 match a mission's name;
  "Links between entries are by id" in the runbook does not hold for this field.
- **D5** `place.related` and `place.science` are mock-up page addresses, not ids.
- **D6** IA §url-structure says an id that exists in the platform is the platform's stable id; TA
  §contracts/curated-import rule 6 says the file's slug is the key and the address. Carried as open in RFC-004 §6.

### Challenges (RFC-004)

- **C1** "Every fact has a source" is checkable for a fact row and not for prose. The about paragraphs, curios and story
  beats rest on a person's review, and only the feature article has a defined one (ADR-009). The gate is weaker than
  its wording.
- **C2** The spike carries missions and assets only. The hard parts of the model (position and geometry, the species to
  place tie, sighting matching) are all outside it. Adding one place and one species to the spike costs little and
  tests them.
- **C3** `ashore` places duplicate organization entries (`whoi` is both), and `argo` is a mission, a place and, as
  `argo-float`, an asset. Three records for one programme will drift.
- **C4** A generic kind descriptor covers cards and tabs. The mock-up's template already branches by kind (depth tile,
  "Carries", the Missions tab, the story), so "a new kind without code" holds only for a kind that behaves like the
  others.

## RFC-012, search

### Gaps (RFC-012)

- **G1** TA §components/search-index lists name, one line, address and kind. A scientific name, an acronym or a former
  name has no field, so `WHOI` or `Sphyrna` is found only if it happens to be in the line.
- **G2** Science chapters and stories have no data file (TA §contracts/curated-files), so the index build has nothing
  to read for them until they become files.

### Drift (RFC-012)

- **D1** BA-04 §7.1 says platform search is used from the start for places and events held as data. The owner's D7 and
  TA §components/search-index say the static index in V1 and platform search after.
- **D2** The mock-up's `mockup.js` comment says "The real build searches the platform"; D7 says otherwise.
- **D3** Path to the build §3.4 and TA §map say platform search is not served on the public plane. That holds for the
  platform's own route. An extension's app-plane router mounts ungated (`server/app.py:315-316`) and can call
  `structured_corpus_search` (`search/capability.py:34`).
- **D4** Path to the build §3.4 says a sister project found no way for an extension's own rows to enter the index.
  Extension stage hooks do add index rows (`stage_hooks.py:448-473`), but only for an item the build already walks.
  The conclusion holds for Bathys's records; the sentence is too wide.
- **D5** The mock-up's index lists a sample heatwave event, and IA §navigation groups "missions and events". A V1 static
  index of curated content holds no event.

### Challenges (RFC-012)

- **C1** "Platform search when the platform can index an extension's content" has no owner and no date, and V1 search
  finds no event while Pulse and the Globe show them. An index built at deploy time cannot help; this is worth saying
  in PRD-004 or PRD-002.
- **C2** Platform search is an embedding search built around transcripts. For a few hundred named records a name match
  is likely to serve a visitor better; the after-V1 step deserves a test of that before a platform change is asked.

## Proposed changes to TA §contracts

1. §curated-files, every catalogue entry: `sources` as `{id, label, url, kind}`; facts as `{key, label, value,
   sources[]}` replacing `specs` and `facts`; `checked {on, by}` replacing `v`; `aliases[]`; optional `corrections[]
   {at, field, reason}`; `relations[] {relation, to_kind, to_id, on?, note?}`.
2. §curated-files, Place: add `position {lon, lat, precision}` or `geometry` (required), `depth_m`; drop `at` (mock-up
   pin key), and `related`, `science`, `fleet`, `dives` in favour of relations.
3. §curated-files, Species: add `scientific_name` (required) and an optional register identifier.
4. §curated-files, Asset: drop `missions` (derived from `used`; a name with no entry is a fact) and `org`, `aboard`
   (relations); add an optional external identifier.
5. §curated-files, Organization: drop `org`; add `colour` (today in `assets-data.js`) and an optional `position`.
6. §curated-files: one descriptor per kind and one relation vocabulary file, as RFC-004 §2 and §4.
7. §data-dictionary, `ocean_curated_record`: add `external_id` (text?) for matching a provider's record.
8. §data-dictionary, `ocean_curated_relation`: add `on` (date?); state that `to_kind` may be `region`.
9. §data-dictionary or §route-table: say where `place_id` of routes 4, 5 and 7 comes from (proposed: a relation from a
   place to a region).
10. §data-dictionary: say which plane the `ocean` tables are on.
11. §curated-import: the import is a command of the extension; `record_hash` is over the file's canonical form.
12. §components/search-index: add `aliases`; one file per locale, fetched when search is first used. §map external
    dependencies, the search row: "the platform indexes podcast items, news and storylines; an extension's own records
    cannot be indexed; an extension route can call search".

## Questions for the owner

1. Is every organization that operates something in the catalogue an entry of its own, with sources? Seven operator
   keys of the mock-up have none (`oceanx`, `cameron`, `coriolis`, `fiu`, `uaf`, `intl`, `argo`), and two are
   partnerships rather than organizations.
2. When the platform one day gives an object its own id, does the Bathys address stay as it is (RFC-004 §6)?
3. Is one source enough for a fact, and does Wikipedia count (O8)? It decides what the schema check refuses.
4. On a curated entry, does a reader see what was corrected, or only when it was last checked?
5. Is V1 search by name enough, or does a word inside an article find it?
6. Does WHOI ashore stay a place entry beside the WHOI organization, or does the organization carry the position?
7. When the time comes, may the platform issue for search be opened (RFC-012 §6)?

## Not read or checked

- Nothing was run on the platform: no import, no index build, no route. No database was started.
- The platform checkout's current head is newer than `d518d9317`; lines were read from an export of `d518d9317`. The
  newer head was not compared for the search code.
- The sister product's player was read only for its database module and its search route. Its route requires a
  signed-in user; no file and line is cited, as it is outside the platform.
- The mock-up was not opened in a browser. `catalog.js`, `missions-data.js`, `orgs-data.js`, `places-data.js` and
  `articles-data.js` were read in part and analysed by script.
- Coordinates were searched for in the mock-up's data scripts, not in its pages or the render harness.
- BA-04 was read at §13 and §21 and the search lines of §7.1 and §12.1; BA-00, BA-02, BA-06, PA and IA in part or by
  search. RFC-007 to RFC-009 were not read. RFC-017, RFC-013 and RFC-014 did not exist when these were written.
- The index sizes are a script's measure of mock-up data, without Science chapters, stories, sources or aliases.
- No validator or search library was evaluated.
