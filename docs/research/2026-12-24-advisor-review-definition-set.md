# Independent review of the definition set

> The first read of the whole definition set by one reader, after sixteen writers wrote it in three waves. 24 December 2026. Kept as written, with local paths removed; where it and a later document differ, the later document wins.

Date: 2026-12-24. Reviewer: the advisor. Repository at 5451bcb. Platform checkout read at 295eed6da
(two commits after the cited d518d9317; `server/app.py`, `server/scheduler.py`, `db/importers/__init__.py`,
`db/corpus_writer.py`, `search/capability.py`, `db/cli_handlers.py` are unchanged between the two; `extensions.py`
gained 23 lines). Nothing was run. "Verified" below means I read the cited text or code myself. "Inferred" means I
reason from what I read. Paths are relative to the repository unless absolute.
I do not repeat the rows of `docs/wip/findings/r1-ta.md`; where I build on one I say so.

## Part 1. Build-breaking disagreements

### 1.1 D17 is recorded as written, and it is written nowhere, including the mock-up (verified)

- `docs/wip/2026-12-24-owner-decisions.md` row D17: "Written into: UXS-004, RFC-010, the mock-up".
- `web/mockup/explore.html`: the `aside.g-panel` side panel for Lucky Strike is still there, ending in
  "Open the Atlas page". `web/mockup/heroes.js` (`openHero`): the card is kind, name, two facts, a stamp, two
  buttons. No picture, and no button that opens an Atlas panel.
- `docs/uxs/UXS-004-globe.md` Layout rows "Side panel", "Where the side panel leads", "Highlight card" (two
  facts), acceptance line "The side panel's button leads to `/atlas/{kind}/{id}`"; and "Not drawn yet: the Atlas
  entry panel opened over the Globe". Its Visual fidelity says "Verified against prototype".
- `docs/rfc/RFC-010-map-places-of-interest.md` §5, `docs/prd/PRD-001-globe.md` (narrative and last open thread),
  `docs/uxs/BA_IA.md` §surfaces/globe, §shell-regions, §surface-map: all still the side panel (r1 lists the
  documents; it does not say that the mock-up and the register row are wrong too).
- Only `docs/adr/BA_TA.md` §components/web-app has D17.

Two readings: builder A follows the visual contract and the mock-up (380 px side panel, card without picture).
Builder B follows TA (card with one line and one picture, then the UXS-002 panel over the Globe). D17 settles it
for B. But B has nothing to build from: no drawing of the card with a picture, none of the 520 px Atlas panel
over the Globe, none of the phone case (UXS-002 makes the panel the whole screen below 600 px, so it covers the
planet), and no address for "panel open over the Globe" (IA has `hero={id}` only; RFC-010 question 7 is this).
The mock-up side panel also carries "Anomaly today" from route 7, which then has no home (see 2.4).

Smallest correction: draw D17 in the mock-up first (card with picture; panel over the Globe on desktop and
phone), correct the register row to say what is and is not done, then revise UXS-004, RFC-010 §5, PRD-001 and IA
from the drawing. Decide the address of the open panel on the Globe in IA §url-structure.

### 1.2 The heatwave is specified three incompatible ways, and its method is written nowhere (verified absent)

- `docs/adr/BA_TA.md` §contracts/data-dictionary: `ocean_event.event_id` is "authority, kind, region, start";
  `region_id` is a column; `ocean_region` holds "named seas" from Marine Regions. That is an event per named region.
- `web/mockup/event.html`: "over a connected area"; evidence "box 25–32°N 55–70°W"; "Area 410,000 km²".
  `web/mockup/pulse.html`: "Area in marine heatwave 21 %". That is per-cell detection and connected areas.
- `docs/rfc/RFC-014-sources.md` "The heatwave baseline": thresholds are "the 90th percentile of daily values for
  each cell and day of year". Which cell (0.25 degree source grid or the 5 degree `ocean_observation` cell) is
  not said. RFC-014 "How this closes" promises an ADR on "the heatwave method"; no document states the method.
- No table in the data dictionary holds a per-cell climatology or threshold. `ocean_observation` is 5 degree
  cells. `ocean_event_day` holds `anomaly` and `threshold` per event day only.

Two readings: (A) region-mean series against a regional percentile, one event per region (cheap; fits the key;
cannot produce "area", "21 % of the ocean" or a box). (B) per-cell detection at the source grid, connected
components, events tracked day to day and then named by a region (matches the mock-up; needs a threshold store of
about 1 M cells x 366 days, event identity across merges and splits, and a rule for naming a blob that spans
regions; "Sargasso Sea" is in the mock-up and I do not believe it is an IHO sea area, which is the region set
RFC-014 loads: not checked against the provider). The sources do not settle it. This is the largest unwritten
piece of V1 and the only one where Bathys makes its own claim about the ocean.

Smallest correction: one section in RFC-014 (or an RFC of its own) that fixes the grid, the threshold store, the
event identity rule, the naming rule and how "area share" is computed; then add the missing table(s) to TA.
Until then routes 1, 4, 5 are shapes over an undefined computation.

### 1.3 The build is hermetic in three RFCs and fetches from the internet in a fourth (verified)

- `docs/rfc/RFC-015-web-application.md` §8: other people's pictures "are fetched at build time from the address
  in their credit record".
- `docs/rfc/RFC-007-provenance-manifests-and-credits.md` §4 (staging, then approval, "the manifest is the
  intersection of what is on disk, what is approved…"), §9 "The build itself makes no network calls".
- `docs/rfc/RFC-013-translation-at-build-time.md` §3: "The build reads files and calls no service… every build of
  a commit is the same".
- `docs/rfc/RFC-016-development-and-operations.md` Goals 2 and 3, and `content-check`, `web-check` "No platform".
- `docs/adr/ADR-003…md` Decision: prerendered "from authored files and a snapshot exported from the platform";
  RFC-016 and TA §contracts/dataset-snapshot propose the snapshot is committed; RFC-007 §1 says "exported from
  the platform at build time".

Two readings: a CI build that downloads some hundreds of pictures from Commons and agency sites on every clean
build (not reproducible, rate-limited, fails when a source page moves), or a build that reads only the checkout
plus a picture store. Register O93 asks half of this. Smallest correction: one sentence in RFC-015 §8 and RFC-007
choosing where third-party picture bytes live between fetch and build (a store outside git, populated by the
fetch-and-approve step, read by the build), and "the build makes no network call" stated once in TA §constraints.

### 1.4 The Science Lens is in V1 on every surface and has no technical document and a contradicted address (verified)

- Drawn in the mock-up since 2a234ad: `web/mockup/mockup.js` lines 55-62 and 441-498. State is `?lens=on` in the
  address; what is marked comes from a hard-coded table of regular expressions (`LENS`) matched against page text.
- `docs/uxs/UXS-003-shell.md` "The Science Lens": "Whether it is on is carried in the address and follows the
  links"; acceptance "A link that is followed with the Lens on opens with the Lens on". It also says "Which
  things on a page the Lens marks, and in what order, has no RFC yet".
- `docs/rfc/RFC-015-web-application.md` §4: "The table of IA §url-structure is the whole list… `img`, `hero`,
  `tour`, `ep` and `t`". `docs/uxs/BA_IA.md` §url-structure has no `lens`.
- Stale: IA §overview and §shell-regions ("not in the mock-up yet", "no Science Lens panel"); PRD-005 ("The Lens
  has no screens yet"); PRD-001 and PRD-002 ("not drawn yet").
- RFC-004 §4 has `explained_by` (entry to chapter, not imported). Nothing connects it to the Lens. TA has one
  table row for the Lens.

Two readings: Lens state in the address on every internal link (UXS-003) or not in the address (RFC-015, IA).
And no reading at all for where marks come from on prerendered pages and inside blocks filled from routes.
Smallest correction: add `lens=on` to IA §url-structure and RFC-015 §4; add a section (RFC-015 or RFC-004) that
says the Lens's source of marks (glossary term ids and `explained_by`, resolved at build; text matching or
authored marks) and what happens in data blocks.

### 1.5 The place entry's live blocks have routes and no screen (verified)

- TA routes 7 ("A place's entry, 'Here today'"), 8 ("A place's timeline"), 9 (records count).
- These blocks are drawn only on `web/mockup/place.html` ("Here today", "Timeline", "Profile across the ridge",
  "Life at the vents"), the page D3 folds into the panel and the article.
- `docs/uxs/UXS-002-atlas-catalogue.md`: tabs are Overview, Story, Missions, Pictures, Data, Sources; "Data: a
  table of every figure". No "Here today", no timeline, no loading or unavailable look.
- `docs/prd/PRD-004-atlas.md` open threads admits it: "BA-02 §6 names them and no panel draws them".
- D11: nothing added to the mock-up is dropped.

Two readings: a builder drops the blocks (no contract shows them) or invents a tab. Smallest correction: draw the
place panel with its live blocks in the mock-up, add them to UXS-002; or decide with the owner that they go to
the feature article only. Route 7 and 8 stay Proposed until then.

### 1.6 "Absent until sourced" (D19) against a visual contract that requires all four figures (verified)

- `docs/uxs/UXS-005-pulse.md` acceptance: "All four figures have a value, a change, an 'as of' date and a
  source, at every width." Orbit layout is four figures around the disc.
- `docs/rfc/RFC-014-sources.md` source table: Arctic sea ice (NSIDC) "No, until the terms are read"; tropical
  cyclones "No"; bleaching "Yes, once reef regions are chosen".
- D19: a figure with no cleared source is absent, never sample.

At first release Pulse may hold two figures and one event kind. The layout for two or three figures is not
drawn, and the acceptance line fails by decision. Same pattern: Home's three pins include a vessel (route 15,
absent); the Globe's layer panel has rows whose source is "to verify". Smallest correction: UXS-005, UXS-010 and
UXS-004 each say what the surface looks like with an absent figure, pin or layer row, drawn first.

### 1.7 D18 is ambiguous in the register and unapplied in all three documents it names (verified)

- Register D18: "Skip for v1", with two readings recorded and neither confirmed.
- `docs/rfc/RFC-008-guided-tours-and-narration.md` still specifies recorded audio (m4a, loudness, forced
  alignment, Media Session, a cost ledger) and keeps "whether V1 ships a recorded voice" open.
- `docs/uxs/UXS-006-stories.md`: tour buttons "Previous, Play or Pause, Next, CC, Voice, Transcript".
- `docs/prd/PRD-003-stories.md`: "A voice button reads the captions aloud."

Three builds are possible: no tour in V1; tour with captions and no Voice button; tour with the browser-speech
Voice button (RFC-008 question 1 notes that a browser voice may send text off the origin). Ask the owner one
line, then cut RFC-008 to what V1 holds.

### 1.8 An event's "place" (verified in the documents; the consequence is inferred)

- TA §data-dictionary, `ocean_curated_relation`: "`to_kind` may be `region`, which is where the `place_id` of
  routes 4, 5 and 7 comes from".
- `docs/rfc/RFC-004-content-model.md` §3: the cross-file check fails the build when "a relation names a record
  that does not exist". A region is a row loaded by `regions.load` from a provider file, not a file in the
  repository, and TA says no page needs a route at build time.
- Route 4 returns one `place_id?` per event; many curated places can sit in one region and none in most.
- `web/mockup/pulse.html`: every event row links its place (Sargasso Sea, Gulf of Guinea, Coral Sea…) to an Atlas
  place. RFC-004 §1: "An event is never a curated place". O50 is open.

Two readings: the build validates region ids against a committed list of regions (then the region list is a
curated file, which TA does not have), or does not validate (then RFC-004's check has a hole). And the events
table's Place column is either a link for a handful of rows or needs one curated place per region. Smallest
correction: commit the region id list as a file the check reads; say that the Place column is plain text unless
a place entry exists; state the rule that picks `place_id` when several match.

### 1.9 One point, two numbers (verified)

- Route 7 reads `ocean_observation` (5 degree cell mean) for a place's `surface_anomaly`.
- Route 19 reads the full-resolution grid for the value under the cursor at the same point.
- TA §components/rendered-assets and RFC-011 §4: the value grid is the full 1,440 x 720 field.

The place panel and the Globe cursor will show different anomalies for the same place and day. After D14 the
5 degree table has lost its page (old route 3); its remaining readers are route 7 and the aggregation job, and
the aggregate can be computed from the source grid. Smallest correction: route 7 reads the value grid; decide
whether `ocean_observation` survives at all, since it is the one table "carried" from prototype 02.

### 1.10 Stale IA against D2, D3, D10 beyond r1's list (verified)

`docs/uxs/BA_IA.md`: §topbar-patterns/mobile-bottom-bar ("More opens Sources and credits… It opens no menu";
D10 says a menu); §entry-points ("The site root: Globe"; D2 says Home); §navigation ("The Globe is the entry
point"); §surfaces/atlas ("Which of the place page and the place panel is the product's place entry is open";
D3 decided); §surfaces ("UXS-004 (planned, wave 3)" on every row; they exist). IA is the reference every UXS
anchors to and it was not revised after wave 1. One revision pass, same as TA got.

### 1.11 UXS-003 decides an open question (verified)

`docs/uxs/UXS-003-shell.md` acceptance: "A V1 page shows no language button". Register O80 is open; RFC-015
question 5 and RFC-013 question 4 ask it; IA §topbar-patterns/global-bar has the button. Mark it open in UXS-003
or get the answer.

### 1.12 The article is "a few hundred words" and "about 2,000 words" (verified)

`docs/uxs/UXS-001-atlas-feature-article.md` line 13 against `docs/adr/ADR-009…md` Decision (1,800 to 2,400).
ADR-009 notes the conflict in its own Alternatives. The layout contract was written for the short form; the
mock-up articles are now long (commits 5e33a27, 964bee0). Realign UXS-001 against the long articles.

### 1.13 Whether the spike tests "every fact has a source" (verified)

`docs/rfc/RFC-017-the-spike.md` step 2: "The rule that every fact has a source (ADR-011) is not tested: the
curated shapes have no source per fact." `docs/rfc/RFC-004-content-model.md` Closing evidence, at the spike:
"with the number of facts that had no source" and "a build that fails on… a missing source". TA v0.6 now has
the per-fact shape. RFC-004 is right; correct RFC-017 step 2.

## Part 2. The contract (TA §contracts)

### 2.1 Checked against four pages (verified by reading the HTML)

`web/mockup/pulse.html`

- Four figures map to route 1 keys. Missing: the baseline label. The page prints "against 1971–2000" and
  "−0.4 on 1991–2020"; route 1 has `delta_basis` (`week` or `climatology`) and no field naming the period.
- The anomaly globe: a picture of a globe. Route 3 gives a frame, route 18 geographic tiles. RFC-015 §6 says
  Pulse does not load the engine; RFC-011 question 4 asks how the picture is made. No route or file is defined
  for the central element of Pulse, nor for Home's globe.
- Range control (Today, 30 d, 1 y, Since 1981) sits on the map section. PRD-002: "A control moves the view".
  If it changes the map, period-mean maps are needed and no route has them. TA assigns route 2 to "This month in
  the ocean" only. Undefined.
- Events table: covered by route 4 except the Place link (1.8). Severity is printed "category 2", "alert 1":
  `severity_level int?` plus a label per kind in the page; workable.
- "This month in the ocean": the drawn chart is the year's global anomaly; route 2 with `from`, `to` covers it.

`web/mockup/event.html`

- Head and figures: covered by route 5.
- The evidence text names a box ("box 25–32°N 55–70°W"). `Evidence` in TA has no area field, though the
  evidence-record prose lists "area" in the observation locator and the table has `bbox`.
- Day-by-day chart starts 20 Nov; the event starts 9 Dec. `days[]` comes from `ocean_event_day` ("an event day
  by day"). The lead-in days have no source in the contract.
- `ocean_event.evidence_id` is one int; routes 4 and 5 return `evidence_id int[]`.
- The address: `/atlas/event/{id}` with `event_id` built from "authority, kind, region, start". Separator and
  URL safety are not stated.

`web/mockup/explore.html`

- Layer rows against routes: Temperature, Anomaly (3, 18 to 20); Heatwaves, Bleaching, Events (4, points only);
  Currents (none, O24); Biodiversity (11); Chlorophyll (none); Protected areas (static tiles, 14); Depth zones
  (none; RFC-011 question 5); Places, Dive sites (files or routes: TA open point, unregistered); Research vessels
  (15, no source); Argo floats (10). Five of fourteen rows have no path to the page.
- "Go below the surface" (PRD-001: temperature from the surface to the seabed 1,800 m down): Copernicus physics,
  `cmems.physics` has no table and no route.
- Time control: `input type=range min=1981 max=2026 step=1` (years). Route 20 returns first day, last day and
  every missing day; with a one-year backfill most of the range is missing. O25.

Catalogue panel (`web/mockup/catalog.js`)

- "Where it has been" (route 16) exists for an entry with `track`; no source (D19: absent).
- Everything else in the panel is files. Correct that it needs no route.

### 2.2 Routes and tables that do not agree (verified in TA)

1. Route 6 returns `changes[].dataset_id`, `count`, `region_name`; it "Reads" `ocean_run`,
   `ocean_event_status`, `ocean_correction`. `ocean_run` has `job` and no dataset; `region_name` needs
   `ocean_event` and `ocean_region`.
2. `ocean_event.evidence_id` (one) against `evidence_id int[]` in routes 4 and 5.
3. Route 7 `protected`, route 14, and route 9 ("OBIS occurrences inside each place", `atlas.html` line 250) need
   point-in-polygon or polygon joins. TA: "Geometry type (and whether a spatial database extension is needed) is
   open". Three routes cannot be written until it is closed. Whether the platform's Postgres image carries a
   spatial extension: not checked.
4. TA rule "No route pages and none returns everything" against route 9 ("all places when absent"), route 2
   (whole series, r1), route 20 (`missing[]` over 45 years).
5. Route 1 lacks the climatology period per figure (2.1).
6. `ocean_map_day` is keyed (variable, day) with one `rev`; route 18 answers "404 for an unknown rev". How long a
   superseded revision's tiles stay for a page that holds the old frame is not said.
7. No table for the heatwave threshold or climatology (1.2).
8. The Sources page shows Freshness per dataset (`docs/uxs/UXS-009…md` source table, acceptance line). The only
   source is `datasets.json`, built or committed before the day in question. There is no route for dataset
   freshness. TA §contracts/dataset-snapshot marks it open; it is a missing route (or a dropped column), not a
   detail.

### 2.3 Proposed on a guess

- Routes 12, 13 and tables `ocean_wreck`, `ocean_vent`: no source, no layer in the mock-up (O23). Routes 15, 16
  and `ocean_vessel_position`: no source. Four of twenty routes and three tables are shapes for data nobody has
  seen. Remove them from the table until a source is read; a shape guessed before the provider's record is known
  will be wrong.
- `cells[]` aggregation "below a zoom that measurement sets".
- Every cache number in RFC-002 §6, which also has no row for routes 18 to 20 (RFC-011 §8 has them).
- `severity_level` as one int across heatwave category, bleaching alert level and cyclone category.
- §contracts/sourced-constants (one sentence) and §contracts/translated-unit (post-V1): not contracts yet.
- The 16-bit value grid's scale and offset, and whether the public process reads NumPy files: RFC-011 §4 names
  the grid and nothing reads it yet.

### 2.4 What the first week of building finds (inferred from the above)

1. Which plane's schema holds the tables. Verified in the platform: `DbModule.planes` defaults to
   `("player", "operator")` (`extensions.py`, class `DbModule`), and `check_ready` checks module histories per
   plane (`db/engines.py:181-195`). The worker and the public server must name the same plane. TA lists it as an
   unregistered open point; it is a day-one setting.
2. The spatial question (2.2 item 3).
3. The heatwave method and stores (1.2).
4. The loading and unavailable look of every data block. Every UXS says "Loading: Not drawn", "Error: Not
   drawn"; RFC-015 §5 describes four states in words. Pulse is "almost everything" from routes (RFC-015 §1), so
   its first paint is entirely undrawn states.
5. The globe pictures on Pulse, Home and the place locator.
6. The Lens's data (1.4).
7. Freshness (2.2 item 8).
8. Event ids in addresses, and the web-server rule for `/atlas/event/*` (O31).

## Part 3. Claims about the platform

Read at the platform's checkout, HEAD 295eed6da, package
`src/podcast_scraper/`.

| # | Claim | Verdict | What I read |
|---|---|---|---|
| 1 | A scheduled extension job does not run in the public process | Confirmed | `server/app.py:929-934`: `if app_only or operator_public: … enable_jobs_api = False`. `:1031-1045`: `app.state.scheduler = None`, built only `if enable_jobs_api and resolved_output is not None`. |
| 2 | An extension's app-plane router mounts ungated | Confirmed for the mount | `server/app.py:303-325`: `if mount.plane != "operator": app.include_router(mount.router, prefix=mount.prefix)`, no dependencies; prefix `/api/app` (`extensions.py` `_PREFIX`). Not read: the bodies of the app-wide middlewares added at `:896-915` (`FilesListenerGuard`, `OperatorWriteGuard`, `CrossSiteWriteGuard`, `BuildWaitMiddleware`, `catalog_cache.RequestScope`). Whether one of them touches an anonymous GET: cannot tell. |
| 2b | …and can reach the search capability | Partial | `search/capability.py:34`: `structured_corpus_search(root: Path, query, …, viewer: Viewer)`. Importable with no HTTP coupling. It requires a corpus root path and a `Viewer`; what an anonymous viewer may see is not read. After V1 only. |
| 3 | The importer seam is an insert, not a reconcile | Confirmed | `db/importers/__init__.py:37-50`: "insert idempotently, verify"; `StoreReport` has `inserted`, `already_present`, no deletions. `db/cli_handlers.py:253-300`: runs every registered importer unless `--only`, returns 1 on any unclaimed file. |
| 4 | The corpus writer refuses a third content type | Confirmed for the check | `db/corpus_writer.py:806`: `DOCUMENT_VERSIONS = {PODCAST_EPISODE: False, NEWS_ARTICLE: True}`; `:815-821` `keeps_versions` raises `DocumentRefused` for a type not named. I did not trace which write paths call it. |
| 5 | CORS is app-wide | Confirmed | `server/app.py:570-586`: `CORSMiddleware` on the app, `allow_credentials=True`, all methods and headers, origins from `cors_allowed_origins()`. |
| 6 | The scheduler class can be built outside the server; a runner gets no run record | Confirmed in shape | `server/scheduler.py:277-301`: `SchedulerService(corpus_root, operator_yaml, spawn)`; `:437-439` misfire 3600 s, coalesce, one instance; `:555-570` a failing spawn is logged and counted. `extensions.py`: `JobRunner = Callable[[str, Path, Any], None]`. New: the class reads the schedule from `scheduled_jobs:` in the operator YAML it is given (`:3`, `:163`), so RFC-001 question 2 ("where does the schedule live") is constrained to "which YAML file the worker passes". |

Also seen and not used by any Bathys document: `Extension.share_cards` (`extensions.py`, class `Extension`) and
the server's unauthenticated `/og/{kind}/{id}.png` router and per-entity OG tag injection
(`server/app.py:296-298`, `:1053-1057`). This is the platform's own answer to "a client-rendered entity needs a
link preview", which is O31. I did not read how it works or whether it fits a static site in front.

## Part 4. The architecture

### 4.1 Weakest point: one pass, no order, no gates (verified)

Thirteen of seventeen RFCs have the closing slice "The part that builds it (not yet named)" (TA §map). AGENTS.md
says an RFC closes at its slice's gate, not on judgement; as written, thirteen RFCs cannot close. ADR-011 lists
"the order of work inside the one pass and the gate of each part" as not decided; register O94 holds it. D19
already made V1 incremental per source. The strongest case for reopening "one pass": the set contains a static
site that is nearly buildable now (Atlas, articles, Science, Lab, Sources, search; no platform needed at run
time) and a data product (jobs, detection, tiles, Globe layers) with about ten unread licences, an unwritten
detection method and an unmeasured 3D budget. Shipping nothing until the second works holds the first hostage
for no gain the documents name. This does not need the owner to reverse "everything in the mock-up is V1"; it
needs the named parts and their order (O94), with the static part first. Put that to the owner as the order of
the pass, not as slices.

### 4.2 The Globe's contract describes a picture, and the product is an engine (verified)

`web/mockup/explore.html` is `img/globe-real.png` with CSS pins. UXS-004 faithfully specifies that: six "side
buttons" that turn the planet (they exist because the mock-up swaps pre-rendered views, `heroes.js` `V.views`;
O26), "Zoomed and below water: the disc is replaced by one picture", a planet "82 % of the stage's height".
None of it is a contract for CesiumJS. "V1 is everything the mock-up shows" defines the Atlas well and the Globe
not at all: what zoom shows, what below-water shows (PRD-001 describes a water column from Copernicus data that
has no table or route), what the time control does per layer, tiers and models (RFC-010 tiers 1 to 3; PRD-001
"Out of scope: models… to walk around"; BA-04 as cited says the owner wants them from the start; O23). The
budget is also tight: RFC-015 §6 gives the prototype's engine at 1,047 kB plus 294 kB of workers gzipped against
a 1.5 MB cap, about 160 kB left before any Bathys code. This is what will hurt first after the data work. The
Globe needs its own definition step from prototype 01, not from the mock-up.

### 4.3 Daily maps as picture tiles from a route (D14): sound, with one thing to keep free

As specified (RFC-011 §3, routes 3, 18 to 20) it is implementable: 42 tiles per variable-day, immutable under a
revision, a frame call for evidence. ADR-010 rejected application workers serving tiles for the ground; D14
brings them back for daily maps, and RFC-011 Trade-offs admits it. Keep the address as the contract and do not
write into TA which process answers it: the same path can be answered by the web server from the shared
directory with no application worker, and the browser cannot tell. No reopening needed. What needs the owner is
O25: "since 1981" as tiles is about 1.4 million files and, uncompressed, about 69 GB of value grids (RFC-011
§4). Note the link nobody drew: heatwaves against 1982–2011 need the thirty years of raw files fetched anyway
(RFC-014, about 17 GB), so the long series is nearly free once heatwaves are in; the long map record is not.

### 4.4 Prerendering holds for the Atlas and not for the timely pages (verified)

ADR-003's reasons are previews, search engines and reading without the API. Pulse is "almost everything" at run
time and an event page is an empty shell that answers 200 for any id (RFC-015 §1, §3). The pages most likely to
be shared from a headline are the ones with no preview. O31 should go to the owner with the options priced: the
shell (free, no preview); the worker writing a small static file per event after detection (TA
§components/rendered-assets already has "how any other file written after the site is built reaches the origin"
open, and D14's shared directory is that mechanism); or the platform's share-card seam (Part 3, not read).

### 4.5 "Limits by design" (D13): the design is honest; two holes

RFC-002's analysis is correct and the owner chose it. Holes: (a) the per-address limit has to sit above an
honest scrub of the time control (a frame call plus tiles per step; "Play the record from 1981" is the mock-up's
button), which RFC-002 lists to measure and the spike does not; (b) route 14 answered often enough traces a
protected-area boundary, and so do the tiles (RFC-011 Trade-offs says so). O73 (are tiles plus point lookups
within the provider's terms) is a licence reading, not an engineering question, and the WDPA layer should not be
built before it is read.

### 4.6 Static search: no problem at this size (138 records, 7 KB compressed, RFC-012 §2). Nothing to reopen

### 4.7 Decisions held only in a working note (verified)

D2, D3, D7, D8, D13, D14, D15, D16, D17 are cited as "Locked" in TA with the record being a row of
`docs/wip/2026-12-24-owner-decisions.md`. ADR-003, 006, 010 and 011 carry "Not decided here" lists that these
rows have since decided, and ADRs are append-only. The durable record of nine decisions is a WIP file. Short
ADRs for D3 with D2, D7, D8 with D14 and D15, D13, D16 and D17 before code cites them.

## Part 5. The method's debris

1. Every UXS (001 to 010) states "Visual fidelity: Verified against prototype", and each Changelog says the
   mock-up was "read as code and not opened in a browser". Acceptance lines about overlap and visibility at
   widths cannot be verified from source. UXS-004 is "verified" against a mock-up that contradicts D17. Either
   open them in a browser (`make mockup-shots` exists) or mark the field honestly.
2. Every UXS has "Loading: Not drawn", "Error: Not drawn" (several also Empty). AGENTS.md requires the eight
   states. For a site whose data blocks all load at run time these are the states that matter.
3. `docs/rfc/RFC-016-development-and-operations.md` cites files and lines of the sister product's player, a
   repository it calls "not a public dependency" (file names, line numbers and a commit; removed from this copy and since
   removed from the RFC), and RFC-001 describes how that product schedules its
   job. AGENTS.md "Public-safe content": a document "never points to private methodology" and cites records "by
   their numbers and public names only". RFC-007 Use cases names the owner's personal site. These are in a
   public repository now (O90 asks only about copying files, not about citing them).
4. RFC-016 is mostly decided practice (layout, targets, a pin file): by AGENTS.md's own test ("put these keys in
   this file") much of it is a Makefile and a commit. Its real questions are O90 to O92.
5. RFC-006 has no question for V1 and no gate. It records a deferral. Harmless; it should not sit in the map as
   a Draft that can close.
6. ADR-009: the register records the owner's words as "You tell me what's a good amount of words" and labels
   the length "My reading". The ADR also leaves "who or what may act as the reviewer" undecided, which is its own
   mechanism. It is a recipe accepted as a decision. ADR-007 has the same shape for "what the hero is when
   nothing reaches 4" (register: "To confirm").
7. Scope beyond the mock-up, imported from the Orrery studies into the four RFCs revised from before the pass:
   RFC-010 tiers 2 and 3, 3D models, 360 views, tracks with addressable stops, an Organizations layer, a quality
   chip, a source card; RFC-008 recorded audio, forced alignment, lock-screen control, a cost ledger; RFC-007
   waivers, perceptual hashes, a staging review page, share-card variants, a logo policy; RFC-009 `zoom-tier`
   and tour events. Their changelogs say "at the owner's request", so they are not inventions; but none says
   which part is V1, and "V1 is the mock-up" does not decide it. Each needs a V1 line.
8. RFC-017 step 10 tests platform search, which D7 moved after V1, and step 4's 602-page run tests fourteen
   locales, which D1 moved after V1.
9. PRDs: I found no technology in them (searched for framework, engine, database and API terms). PRD-002's
   narrative still ends "at the foot he can say that something is wrong" (D9); r1 lists only its open thread.

## Part 6. Order of repair

Before the spike (cheap, on paper or in the mock-up):

1. Ask the owner four one-line questions: D18's meaning; O31 (event pages); O80 (language button); the order
   and names of the parts of the pass (O94), static part first.
2. Draw in the mock-up: D17 (card with picture, panel over the Globe, phone); the place panel's live blocks;
   Pulse with an absent figure; one loading and one unavailable block. Then correct the D17 register row.
3. Write the heatwave method (1.2) and add its tables to TA.
4. Fix TA §contracts: items 1, 2, 4, 5 of 2.2; route 7 reads the grid; remove routes 12, 13, 15, 16 and their
   tables to a "waiting for a source" list; add dataset freshness; add `lens` to the address list; state the
   region id file (1.8); name the plane as a setting.
5. Revise IA once (1.10, D5, D9, D17), then realign UXS-004 and PRD-001, PRD-002, PRD-003, PRD-005, PRD-007.
6. Settle build hermeticity in one sentence (1.3).
7. Remove the private-repository citations from RFC-016 and RFC-001 (5.3).
8. Correct RFC-017: step 2 tests per-fact sources; step 9 measures routes 3, 18 and 19, not the old route 3.

Can wait for the spike: the worker (RFC-001); the import (RFC-004 §5); build time; the id authority (O52);
cache numbers; `cells[]`; everything after V1 (RFC-006, RFC-013 addresses, platform search).

Does the spike test the right things? Partly. It carries the two kinds with no data behind them (missions and
assets), and has to plant a synthetic event to have anything to join. It does not touch the riskiest path in the
set: job, derived rows, tiles written to a shared directory, a route that serves them, a page that is a shell.
Change it as follows:

- Add a thin data slice: `oisst.daily` for a few weeks, render one day's tiles and value grid, serve routes 3,
  18, 19, 20 in the public posture behind the local web server, and measure a 30-day scrub. This replaces the
  obsolete step 9 and tests D14 end to end.
- Add one point-in-polygon lookup against a stored polygon (route 14's shape), which settles the spatial
  question and whether the platform's database image allows the extension.
- Record which plane the tables landed in and that the worker and the public server read the same rows.
- Add the event shell page (O31) fed by one real row, so the web-server rule and the "unknown id" behaviour are
  seen.
- Drop step 10 and the 602-page run, or mark them as after-V1 curiosity.
- Step 7's first row ("0 runs in the public posture") is already confirmed by reading (Part 3, claim 1); keep it
  only because it is free.

## Not read or not checked

- `docs/concept/BA-00` to `BA-06`: not opened. Every "BA-04 §…" claim is taken from the documents citing it.
- `docs/wip/2026-12-24-path-to-build.md`, `2026-12-24-build-backlog.md`, and thirteen of the fourteen findings
  files (only `r1-ta.md` was read): a finding of mine may repeat one of theirs.
- `docs/prd/BA_PA.md`, PRD-003, PRD-004, PRD-005, PRD-006, PRD-007: searched, not read through. PRD-001 and
  PRD-002 were read.
- UXS-001, 002, 003, 006, 007, 008, 009, 010: searched for the contested points, not read through. UXS-004 and
  UXS-005 were read.
- ADR-001, ADR-002, ADR-004: not opened. RFC-006 and RFC-018: headings only. RFC-003 and RFC-013: read in part.
- The mock-up: `pulse.html`, `event.html`, `explore.html` read whole; `place.html` mostly; `atlas.html`,
  `index.html`, `catalog.js`, `heroes.js`, `mockup.js` by search. Not opened in a browser. No stylesheet, no
  `*-data.js`, no `science.html`, `lab.html`, `sources.html`, stories pages or `feature.js`.
- The platform: only the files and line ranges in Part 3. Not read: the middlewares, `stage_hooks.py`,
  `search/two_tier_rows.py`, `db/schema.py`, `cli.py`, the Dockerfile, RFC-141, anything about a spatial
  extension. The line numbers in TA for `extensions.py` were not checked one by one.
- Prototypes 01 and 02, `docs/recipes/`, `docs/research/`, `scripts/docs_check.sh`, the indexes and `mkdocs.yml`.
- Whether "Sargasso Sea" is in the Marine Regions IHO set: from memory, not checked.
- Nothing was run: no lint, no docs check, no build, no platform process.
