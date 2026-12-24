# Findings: wave 1, the technical reference (TA)

**Date:** 2026-12-24. **Document:** `docs/adr/BA_TA.md` v0.5. Gaps (G) are things missing, drift (D) is two
sources disagreeing, challenges (C) are places the concept or plan looks weak. "§" without a file means TA.

## Gaps

1. **G1, §contracts/data-dictionary.** The import needs geometry and dates, and the mock-up's files hold neither
   in structured form for most records. Only 10 of 17 place records have `at` (`web/mockup/places-data.js`);
   assets and missions give `years` as free text. Routes 7, 8 and 9 need them.
2. **G2, §contracts/curated-files.** No data file exists for stories, collections or Science chapters; they are
   written into `stories.html`, `stories-index.html` and `science.html`. No person entry exists, though the
   Atlas kinds include person and `atlas.html` counts people.
3. **G3, §constraints/every-fact-has-a-source.** Catalogue entries carry `links` per entry, not a source per
   fact. Nothing lets a build test the owner's rule. RFC-007 `texts.json` holds cited facts; who writes one per
   fact is not said.
4. **G4, §contracts/route-table.** "Spot an error?" (`sources.html`, `event.html`, `place.html`) ships (OQ-41)
   and has no destination. It is the only write the public site would have.
5. **G5, §contracts/route-table.** No source is named for: bottom-water temperature (`place.html`), "Expeditions
   over time" (`atlas.html`), research vessel positions and tracks (OQ-32), wreck records, vent records
   (InterRidge licence to read), a global anomaly series and a global area-in-heatwave figure.
6. **G6, §map.** The unnumbered planned ADRs of v0.4 have no number in the definition set and are removed: raw
   file store and product state; region and grid definitions; texture rendering; web app stack and globe. The
   region and grid definitions (OQ-36 asks for a measured difference in "the regions ADR") have no home.
7. **G7, §map.** No part of the one build is named, so 14 RFC rows say "the part that builds it (not yet
   named)". Without named parts no RFC has a gate to close at.
8. **G8, §components/ocean-extension.** No job but `oisst.daily` has a name; no command name exists for the
   import or the credits export.
9. **G9, §contracts/route-table.** Region and event names come from data and are shown in fourteen languages.
   Nothing says where their translations live, given that rows hold no prose.
10. **G10, §contracts/route-table.** How `events` rows link to a curated place (`place_id`) is undefined. The
    mock-up's event regions (Gulf of Guinea, Coral Sea, South Indian Ocean) have no place record.
11. **G11, §contracts/data-dictionary.** No rule says how `ocean_dataset` rights fields are set. RFC-141 §4 has
    an operator command; the extension needs its own until then.
12. **G12, §components/tile-set.** Where the raw inputs, tiles and pictures are backed up (path to build §5) is
    outside this repository and not recorded anywhere here.

## Drift

1. **D1, §contracts/route-table 14.** BA-04 §3.5 (locked) serves protected areas as region tiles with "no way to
   fetch the shapes as data", never through an API. Path to build §3.2 and backlog §11 put them in tables behind
   API routes. The same question applies in weaker form to sightings, wrecks and vents.
2. **D2, §contracts/route-table 4, 5.** `event.html` detects heatwaves against 1982–2011; the glossary
   (`mockup.js`, from BA-00 §7) and BA-04 §3.1 say 1971–2000.
3. **D3, §contracts/route-table 3.** `pulse.html` captions the anomaly map "0.25° grid"; prototype 02 and BA-04
   §14.3.1 keep nothing finer than 5° in Postgres, and BA-04 §14.3 draws maps from daily textures.
4. **D4, §contracts/atlas-id.** BA-04 §7.1 gives platform ids precedence; path to build §3.3 rule 6 makes the
   file's slug the authority. No owner's words settle it: rule 6 was added by the review.
5. **D5, §constraints/own-origin-only.** `catalog.js` plays a video in a third-party iframe on a press, and
   `assets-data.js` has a `videos` field. ADR-003 says the browser calls its own origin only.
6. **D6, §map.** Path to build §4 track 1 replaces RFC-001 with "an ADR adopting RFC-141's job shape"; the
   definition set §4 lists RFC-001 as an open question. The definition set is followed.
7. **D7, §components/search-index.** Path to build §3.2 says curated content uses a static index; §7.2 answer 2
   says "platform search from the start". Answer 7 (the edge forwards only `ocean` routes) would also block a
   platform search route.
8. **D8, §constraints/rtl-from-day-one.** BA-04 §12.1 says English only until stable; ADR-012 and the backlog §8
   say fourteen locales, the backlog "once it is stable"; "V1 is everything in the mock-up" includes a language
   picker.
9. **D9, BA-04.** Stale against TA v0.5: §3.1 layer list (sea ice and sea level are Globe layers by OQ-62,
    and `explore.html`, reviewed later, lists neither); §8 and §14.3 (extension route for tiles); §14.3.1
    recommendation 3; §19A "slice 2"; OQ-46 (species long tail) is closed by the owner's "curated cards only"
    and still listed in §21.1; §21 closing points name slices.
10. **D10, existing RFCs.** RFC-007 and RFC-010 anchor `TA §components/curated-json` and
    `TA §components/atlas-id`; both are under `contracts`. RFC-007 says `records.json` is generated from the
    platform's dataset records, which do not exist. RFC-010 §2 describes tiers, and its record fields
    (`layer`, `tier_max`, `stops`, `card`) are not in the mock-up's place records.
11. **D11, path to build.** §7.2 answer 5 counts 41 of 62 catalogue entries as "to verify"; the data files now
    mark none. Six place catalogue items still carry `v: false` (five named without a record, one sample) and
    cannot ship as they are.
12. **D12, §contracts/curated-files.** Organizations are two lists: 26 keys in `assets-data.js`, 19 entries in
    `orgs-data.js`. `oceanx`, `cameron`, `coriolis`, `fiu`, `uaf`, `intl` and `argo` have no entry, so an asset's
    `org` does not always resolve. An asset's `missions` are names, not ids.
13. **D13, IA and BA-04 §7.1.** The mock-up's asset addresses are `vessels.html?id=`, and a feature article is
    keyed by a place id; BA-04 §7.1 has `/atlas/{kind}/{id}` only.

## Challenges

1. **C1, §contracts/route-table.** Routes 10 to 14 hand out record sets as JSON to anyone who calls them; the
   app plane mounts an extension's router with no gate (`server/app.py:315-316`). "No public data API" then rests
   on the routes being undocumented. CC BY-NC sightings and WDPA outlines are the exposed cases. Tiles or coarse
   clustering would expose less.
2. **C2, §contracts/route-table 7, 8.** Two of the three data parts of a place page show little that data can
   fill: the timeline's mock entries are authored history, and only the anomaly has a source. A place page may be
   files plus one "today" figure.
3. **C3, §components/rendered-assets.** ADR-010 settles the static ground, but daily layers are written after
   the site is deployed. "Same origin, static" then needs the worker to write into the web server's folder, a
   shared volume between the data process and the public server that no document describes.
4. **C4, §constraints/own-origin-only and the edge.** "The edge forwards only the `ocean` routes" also has to
   forward the analytics path (RFC-009) and whatever "Spot an error?" and search use. State the allow list in
   one place.
5. **C5, §contracts/data-dictionary.** Nineteen tables before the spike has run. The float, sighting, wreck,
   vent, protected-area and vessel tables rest on sources not yet reviewed; RFC-014 should be allowed to change
   them without that counting as a contract break.

## Questions for the owner

Ordered by how much other writing waits on each.

1. **What are the named parts of the one build?** Fourteen RFCs have no closing part, and the PRDs' order
   depends on it.
2. **Are record layers (protected areas, sightings, wrecks, vents, floats) served by routes, or as tiles or
   files?** It decides five routes, five tables, RFC-002, RFC-011, RFC-014, UXS-004 and the redistribution rule.
3. **Search in V1: is a static index enough, with platform search later, or is a platform change part of V1?**
   It decides RFC-012, the edge allow list, UXS-003 and a platform issue.
4. **Does V1 go public in fourteen languages, or in English first?** It decides RFC-013, RFC-015, addresses in
   IA and every UXS.
5. **Daily layers and the water column: rendered files or drawn from routes?** It decides RFC-011, RFC-014,
   RFC-015, PRD-001, PRD-002 and UXS-004.
6. **One id authority: does the file's slug stay the key when the platform gains a kind for the same object?**
   It decides RFC-004, addresses in IA, and the import.
7. **Where does "Spot an error?" send its report?** It decides PRD-007 and whether the site has any write path.
8. **Which baseline do heatwaves use, 1971–2000 or 1982–2011?** It decides PRD-002, UXS-005, the event tables.
9. **May a video play from a third-party player on a press?** It decides ADR-003's wording and UXS-002.

## Not read or checked

- Nothing was run: no mock-up in a browser, no platform, no prototype, no `make docs-check`.
- The mock-up: `uses.html`, `migration.html`, `logo.html`, `feature.js`, `gallery.js`, the style sheets and the
  end of `mockup.js` were skimmed or not read; fields used only by the feature renderer may be missing.
- Field lists come from a count over the data files; nested shapes were read from samples.
- BA-00 to BA-03, BA-05, BA-06, PA and IA were not read for this pass. BA-04 was read in large part, not whole.
- ADR-003 to ADR-012 were written in the same wave. Their titles were matched; ADR-003, 005, 008, 010 and 012
  were read in part against TA, and ADR-004, 006, 007, 009 and 011 barely or not at all.
- RFC-007 to RFC-010 and ADR-002 were skimmed; the prototype 01 notes and research notes were not read.
- The platform: the extension seam, router mounting, the scheduler gate and RFC-141 were read at commit
  `d518d9317`, which is on a batch branch, not the trunk. Its search, rename and MCP move were not checked. The
  sister product's player was only searched for its extension registration.
