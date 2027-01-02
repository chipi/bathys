# BA_TA — Technical reference

> **Status** · v1.04 · 2027-01-02  
> **Mode** · Reference. Read by linking into a section, never end to end.  
> **Sources** · BA-04 Technical Architecture, BA-06 Provenance, the
> owner's decisions, ADR-001 to
> ADR-019, the draft RFCs, the mock-up (kept with the content), prototype 02

TA holds what is true about the architecture: the components, the data
shapes between them, the non-negotiable constraints, the locked stack
and the state board of RFCs and ADRs. An RFC or ADR anchors to it by
section (for example `TA §components/ocean-extension`). This is the one
place the routes, tables and curated file shapes are written; other
documents cite them. When an RFC closes into an ADR, update §map and
§stack in the same commit.

Status words:

| Word | Meaning |
|---|---|
| Locked | An accepted ADR, or a decision the owner locked |
| Proposed | Written here, in the concept package or in an RFC (named), no ADR yet |
| Open | Not decided |
| In place | Exists in the repository |
| Run, step N | Built in the repository and run by step N of the spike ([RFC-017](../rfc/RFC-017-the-spike.md)), on a development laptop, partly on test data. A shape marked so is what the code does; it is not yet an accepted ADR |

Claims about the platform's code cite a file and line of the public
platform repository at commit `d518d9317` unless another commit is named, or
say "not verified". Bathys builds on commit `6963412a0a0a` of the platform's
`main` branch, read on 2026-12-27 (`PLATFORM_REF`); the spike ran at
`096aa54ef223`, an ancestor of it (D72), and the lines read at `d518d9317`
are not all re-read at either. What the spike ran and
what it found is in the results table of RFC-017 and in the findings notes it
links. V1 is everything the mock-up
shows: one V1 and one release, built in three parts after the spike (D20;
§map). V1 is an MVP on real data from 2020 only; the long record is V2
(D93). D1 to D118 are the answered rows of the
owner's decisions. Its open rows are
O42, O50, O95 to O99 and O104 to O110.

## components

Each item is a heading; its name is the last part of its anchor.

### platform

The public intelligence platform Bathys builds on: pipeline, Postgres
as source of truth, search, scheduler and jobs, enrichment framework,
and the operator and app APIs. A separate public repository; its name is
changing and no Bathys schema, route or identifier may contain it.
Locked (BA-04 §1.1, §13.2). Bathys changes nothing for a platform
without the extension. A change Bathys needs is proposed through an
issue and reviewed, then made by Bathys (owner, 2026-12-24), or by the
platform's owners when they take it, as they did with data jobs (D77).

The platform has accepted a design for items with no text body, its
RFC-141 (`docs/rfc/RFC-141-non-text-content-types.md:3`). It is not
built in full: datasets, dataset evidence and artefacts were not found at
the pinned commit. Its data jobs (§7, phase 1a) are in the platform at the
pinned commit (issue 2836; D77); Bathys declares them for its feeds
(§contracts/scheduled-jobs), and two content types and a transport for the
records it computes (§contracts/data-dictionary; ADR-033).

### ocean-extension

The Python package in `ocean/` (distribution `bathys-ocean`), installed into
the platform through its extension entry point. It is in place (run, steps 1
to 14) and started from prototype 02 (`prototypes/02-platform-data`). It
holds no user data and needs no accounts. Its own dependencies are `httpx`,
`numpy`, `xarray` and `netcdf4` (`ocean/pyproject.toml`). Locked as
a layer (BA-04 §1.1, §13.2).

| Part | What it is | Platform seam | State |
|---|---|---|---|
| Tables | §contracts/data-dictionary, all prefixed `ocean_`, with their own migration history of sixteen revisions | `DbModule` (`extensions.py:153`, field `:234`), on the `player` plane only | Twenty built |
| Routes | §contracts/route-table, on the app plane | `RouterMount`, `plane="app"` (`extensions.py:83`, prefix `:49`) | Thirteen served |
| Jobs | One feed for each source, a data job that runs the extension's commands in their order; `ocean.items`, which has the platform store the records; and `ocean.report`, which fails when a feed is late or a source quiet (§contracts/scheduled-jobs; ADR-033). `argo.index` is a data job too, in no schedule, and `oisst.daily` is still a job kind. `day-file` records its run as `dayfile.write`, `series-build` as `oisst.aggregate`, `heatwave-climatology` as `heatwave.climatology` and `argo-index` as `argo.index` | `data_jobs` (`extensions.py:261`), `job_kinds` (`extensions.py:219`) | Built; scheduled by `feeds.yaml` |
| Content types | `ocean_measurement` and `ocean_event`, which run no stage, and the transport `ocean_records`, which lists a source's records | `content_types`, `transports` | Built |
| Commands | `curated-import`, `oisst-fetch`, `days-load` (a range of days: rows, evidence and day files), `day-file` (§contracts/daily-map-files), `series-build` (the global band's days and months), `heatwave-climatology` (the thresholds of the baselines), `heatwave-detect` (the heatwaves of one baseline: the daily share, the strong areas and each place's state), `dataset-show`, `datasets-export` (§contracts/dataset-snapshot), `sea-ice` (the sea ice product, RFC-023), `reef-heat` (the reef heat product, RFC-023), `sea-slices`, `sea-this-month` and `slow-records` (the products of the view of slow changes, RFC-023), `sea-under` (the cut along the Equator, RFC-023), `comparison-record` (the values of 1982 to 2019 that Pulse and two figures show, built once; RFC-023), `ocean-temperature`, `marine-heatwaves`, `el-nino`, `seas`, `places-today` and `ocean-floats` (the products of those names, read by Pulse and by routes 31 to 33; steps of `make refresh`), `argo-index` (the Argo floats' latest positions), `interactive-build` (the bundles of the figures drawn from daily temperature and of the Pulse page, `pulse`, routes 28 and 29, steps of `make refresh`; a figure keeps its current revision and seven before it) | `cli_commands` (`extensions.py:220`) | Built |
| Feed commands | `records-write --source` (the sentences of a source's new periods), `slow-records --only` (one of the three slow records), `items-store` (the platform's ingest over the records, through its service entry) and `raw-prune` and `raw-restore` (the raw temperature months no weekly run reads, to the cold archive and back), `detection-prune` (the heatwave runs before the last two), `sources-report` (a line for each feed and for the items job: last good run, last run's status, newest number, newest records and how many state figures since corrected; `LATE` or `QUIET`, and then exit 1) | `cli_commands` | Built |
| Credits export | Writes `datasets.json` for the site build (§contracts/dataset-snapshot); the Sources page reads it when a build has one, and none is committed | `cli_commands` | Built |

The jobs are the platform's own job definitions and write its run records
(D54). The platform's scheduler is built only when the jobs API is on
(`server/app.py:1032`), and a public deployment forces that off
(`server/app.py:929-934`; run, step 7). The platform's data jobs close that
gap (D77): a worker of their own runs them, on Bathys's schedule file
(§contracts/scheduled-jobs; ADR-033).

Every area a number is worked out over, a box, a sea or a coast strip, is defined once in `named_areas.py`, and
the builders read it from there (RFC-023).

The server and the commands report through the platform's own logging, events,
error tracking, tracing and metrics, and nothing is sent until a setting names a
destination (`ocean/README.md`, "What it reports"). Every command emits the
platform pipeline's run events under the service name `bathys-pipeline`, with a
stage event for each period of a job; the server takes `bathys-api`. Where the
signals go is deployment configuration, outside this repository.

### web-app

The SvelteKit app in `web/`: the surfaces of IA, prerendered from
authored files, with panels that call §contracts/route-table from the
browser. It has no accounts and stores nothing of its own in the browser. It talks
to the platform over HTTP and imports neither the platform nor the
extension. The clickable mock-up, `web/mockup/` of the content repository, is the
reference for each screen; its code is not carried into the build. Locked (BA-04 §2,
§7; ADR-013).

Every page's head is written by one component from §contracts/page-head (RFC-020). After a build,
`web/scripts/postbuild.mjs` draws the site's share card into the build, checks the head of every built page and
fails the build on a fault, and, where the site's address is set, first makes the card of every picture a page
names (`scripts/share_cards.py`, Pillow) and then writes `sitemap.xml` and `robots.txt` from the pages. The top
bar and the head of an entry's panel carry one share control, which opens the browser's share sheet or copies
the address (UXS-003).

The build tools are at their current major versions (D89; §stack). The
framework's settings are in `web/vite.config.ts` and there is no
`svelte.config.js`; the app's own library is imported as `#lib`. The framework's
client asks the site for `_app/version.json` when a tab regains focus, and no
option turns that off, so the web server answers it.

A prerendered page shows its authored content without any route. A panel
that cannot reach its route says the data is unavailable (BA-04 §7.3;
run, steps 6 and 13).

Part 1's surfaces are built, the Science Lens last (commit `102ef95`); Part 1 is
not done ([RFC-016](../rfc/RFC-016-development-and-operations.md) §7). What the app
serves, every page prerendered:

| Address | What it is |
|---|---|
| `/` | Home: the lead story, featured pieces chosen by the most linked entry of a kind, real counts, and "The ocean lately", read from route 1 in the browser. No globe picture: it has no record |
| `/globe` | The Globe (UXS-004): prerendered toolbar and places; the engine, the day layers and the entry panel over it are the browser's |
| `/pulse` | Two figures from route 1 and one series chart from route 2 with its range and series choices; under them the share of the ocean in a marine heatwave (route 1's figure and route 2's `heatwave_area_share`) and the list of strong heatwave areas (route 4). A switch chooses the heatwave baseline, 1982-2011 or 1991-2020, for the share, its chart and the list together, kept in the address as `baseline` |
| `/pulse/ice` | The sea ice product from routes 28 and 29 under `sea-ice`, painted in the browser over two stored relief pictures of the poles; `pole=antarctic` in the address shows the other pole (UXS-018) |
| `/pulse/reefs` | The reef heat product from routes 28 and 29 under `reef-heat`, painted in the browser over a stored relief picture; each reef with a page is linked to it (UXS-019) |
| `/pulse/slow-changes` | The sea cut open along a line, painted in the browser from the layers of `sea-slices` and `sea-this-month`, and three records from route 28; `cut`, `layer` and `depth` in the address name a view (UXS-020) |
| `/atlas`, `/atlas/{kind}` | The index and the five catalogues. An entry reached directly fetches its catalogue's cards from `/index/{kind}.json`. Missions and research assets are searched and filtered in the browser, over those cards; the choices and the view are in the address (IA §url-structure) |
| `/atlas/{kind}/{id}` | One page per catalogue file, shown as the panel: facts, relations, pictures, sources; a place page also calls route 8, and route 7 where the place has a position |
| `/atlas/place/{id}/story` | A feature article: plate, sketch, scale figure, month strip and route map on a plain ground |
| `/atlas/event/` | One shell for every event, which reads the id from the address and calls route 5 |
| `/science`, `/science/{section}`, `/science/{section}/{article}` | The landing with the glossary, eleven section pages with the light, pressure and echo instruments, and each full science article. A title still to be written is named without a link |
| `/science/figures/{id}` | One page per interactive figure (ADR-027, PRD-008, UXS-012): heading, the figure, source notes, sources and the review line, whole without scripts. Built today: the depth column (UXS-013), whose labels are placed at build (`web/src/lib/components/interactive/layout.ts`), a dive on a section (UXS-014), drawn at build at two widths, the sea year by year (UXS-015) and a map played week by week (UXS-017). A release builds a page, a card, a search record and a credit only for a figure with a recorded review. The figures' own code stays within 120 KB gzipped beyond shared chunks, is fetched only on these pages, and the data of each page, drawings included, within 3 MB (a figure that fetches data counts it per edition, RFC-022); `web/scripts/figure-budget.mjs` holds both after every build |
| `/stories`, `/stories/{id}` | The index and the written stories: verdicts, charts as SVG, a scorecard built from the verdicts, an evidence note behind each marked claim |
| `/data` | The Sources page: a table of datasets filled from route 21 in the browser, with licence, cadence and the provider's page from a dataset snapshot when the build has one, and under it each listed dataset's citation, the snapshot's `credit_text`, at `#cite` (§contracts/dataset-snapshot; D236). It is prerendered with the headings and a line saying the list is not available yet |
| `/data/watch`, `/data/watch/{id}` | What we watch (UXS-021, UXS-022), prerendered with its words and no value; the values, the histories, the drawings of the list and the small maps are asked from routes 31 to 33. A chart is kept as a picture in the browser |
| `/credits`, `/colophon`, `/library` | Generated from the content at build (`web/src/lib/server/manifests.ts`): every picture and drawing a page shows, what Bathys makes itself, and every cited source once |
| `/about`, `/privacy` | Fixed text (`web/src/lib/strings/about.ts`, and `privacy.ts` for what a build that reports or counts says): what Bathys is, and what a visit leaves behind. With counting on, `/privacy` holds the button that opts this browser out (ADR-021) |
| `/search/...` | The search index (§components/search-index) |
| `/lens/terms.json` | The Lens's terms and notes, fetched when the Lens is on (§components/science-lens) |
| `/release.json` | The pair the site was built from: `commit`, this repository's, and `content`, the content repository's, which route 17 reports; `content` is null on the sample |

Not built of Part 1's surfaces: the full-screen gallery, an embedded video player,
record counts, the Atlas index's ocean and depth filters, picture zoom, and the
locator globe beside a route map. A destination no route serves is shown
without a link, since a dead link fails the prerender.

**Figures read at run time.** The files named are in `web/src/lib/components/`.
Only Pulse's heatwave calls send the reader's baseline, and name it for 1991-2020.
An event's page follows the reader's baseline by the event it asks for, not by
the query: an id is of one baseline, and `counterpart_id` leads to the other's.

| Where | Reads | Shows | Not there |
|---|---|---|---|
| A place's panel, "The sea here" (`atlas/HereToday.svelte`) | Route 7 | The sea surface temperature and the difference from 1971-2000, each with its state, day and dataset's short name; how far the square is when it is not the place's own; a disclosure with the citation, licence and source file; a line for a place inland of the grid. The marine heatwave line: in one or not, since when, for how many days and how strong, against 1982-2011, or why there is no state. No block for a place with no position or for a dataset not cleared | Record count, protection and bottom temperature; the evidence drawer |
| Home, "The ocean lately" (`home/OceanToday.svelte`) | Route 1 | The anomaly, the temperature and the share of the ocean in a marine heatwave, with its baseline and a link to the baselines article; a link to Pulse | No chart of the record |
| Pulse, figures (`pulse/Figures.svelte`) | Route 1 | The same two figures, each with its baseline where it has one | Any third or fourth figure |
| Pulse, chart (`pulse/SeriesChart.svelte`) | Route 2, `sst_anomaly_global` or `sst_global` | 30 days, 1 year (the default) or since 2020, of the anomaly (the default) or the temperature, chosen by `range` and `series` in the address. Since 2020 asks from 2020-01-01; the others ask for no window, and 30 days is cut in the browser. Preliminary data and an unfinished month are drawn lighter | The globe picture, whose place the chart takes; the baseline switch; "This month in the ocean"; the method block |
| Pulse, heatwaves (`pulse/ShareNow.svelte`, `pulse/SeriesChart.svelte`) | Route 1; route 2, `heatwave_area_share` | The share a week back with its baseline, and its days over the chart's range | The yearly means are served and not drawn |
| Pulse, strong areas (`pulse/StrongAreas.svelte`) | Route 4, open marine heatwaves | The areas alive on the shown day, largest first: the ocean region of its centre, the centre, since when, days, peak area and category, each leading to its event page; a line that moderate heatwaves are not listed | A map of the areas |
| An event's page (`atlas/EventView.svelte`, `atlas/EventDays.svelte`) | Route 5 | The ocean region of its centre, place, since, last day or still going, days, peak area, category, peak warmth, centre, baseline, method version, state and source; day by day, the area and the strongest category of its squares, an open event drawn to the shown day; the baseline switch, which leads to the counterpart or says that there is none | Verification and corrections |
| "See it now" of a science article (`science/SeeItNow.svelte`) | Route 1, only for a row whose label is exactly one of five: the temperature, the anomaly and the share of the ocean in a marine heatwave, 60°S to 60°N; the temperature off northern California; the anomaly off central Peru | Those five figures; under a coastal one, its area, how the coast is taken and, for Peru, that the box is not NOAA's Niño 1+2 region | Every other row is marked unavailable, with no value, and is a TODO of category data |

The two figures of a block are one `ui/LiveFigure.svelte` each, and they and the
chart show:

| State | A figure | The chart |
|---|---|---|
| Prerendered, or no script | The unavailable mark; on Home and Pulse also "OISST v2.1" | The unavailable mark and "OISST v2.1" |
| Loading | "Loading" | "Loading" |
| Error: no answer in time, an error status, or an answer of another shape | "Data unavailable"; one "Try again" for the block | "Data unavailable" and "Try again" |
| Current or late | Value, the change on a week earlier where served, date and the dataset's short name, which opens the evidence drawer; no word of the state | The line, date and datasets, with the citations in a disclosure |
| Unavailable | "No value is held." (also without the value's evidence record), or "No value is served." | "No values are held for this range." |

The loaders are `web/src/lib/server/`: `files.ts` reads the content folder
(§contracts/curated-files, "Where they are read from") once per build and fails on
a folder `kinds.json` does not list; `schema.ts` validates each file with Ajv; `content.ts`, `catalogue.ts`,
`editorial.ts`, `glossary.ts`, `media.ts` and `refs.ts` give the routes their
records; `manifests.ts` and `search-index.ts` make the generated pages and the
index from the same views. A picture whose record names a file that is not in
the media folder renders nothing. The route maps' dot positions are not in
`content/`: they are `web/src/lib/components/feature/route-maps.json`. The build
reads no file of the mock-up.

**What a live figure shows.** The value, its date, its state and the short name
of its dataset: `short_name` of the evidence record, or `dataset_id` where a
server sends none. `credit_text` and
`licence` are never printed beside a value; they are one press away, in the
evidence drawer or, where a block has none, in a disclosure (D206).

**The TODO notes.** What is not finished is printed as "TODO · category: action"
(UXS-003). The words are `web/src/lib/strings/todo.json`; the "See it now" rows
that a route serves are `web/src/lib/components/science/measured.json`. A
release build prints none (`ui/release.ts`, set by `vite.config.ts`).

**The TODO list.** `scripts/todo_list.py` (`make todo`) generates it from the
content, those two files and the word `TODO` written anywhere in the content,
`web/src/`, `ocean/bathys_ocean/` and `scripts/`. It is written to
`docs/wip/todo.md` of the content repository, and to `.build/todo.md` on the
sample. It is not edited by hand, and no check fails on it.

**The release flag.** `BATHYS_RELEASE=1` (`release.ts`; ADR-019) names no title
still to be written, and gives a science article, story or feature article with
no recorded review no page, link or search record.

One module calls routes (`web/src/lib/api.ts`), always on the page's own origin,
with an 8 s limit, and a failed call offers a "Try again" button. The calls for a
place's timeline and for an event send `baseline=1982-2011`, which route 5
checks and does not use. A place's timeline does not read the reader's choice
from the address: that is not built.

A file that breaks its schema, or a folder with no schema, fails the web build
(tests in `web/tests/build.test.ts` and
`web/src/lib/server/content.test.ts`; `make web-check`). The build does not
check sources or reviews (§contracts/curated-files). With scripts off the event
shell says it needs them, and a place's timeline is a heading over an empty
space.

| Address or behaviour | Rule |
|---|---|
| `/` and `/globe` | Home answers the root address; the Globe is at `/globe` (D2) |
| `/atlas/{kind}/{id}` | Every Atlas entry is a prerendered page of its own, shown as the panel (D3). A heatwave or other event comes from data: all events share one prebuilt page that is filled in the browser (D33) |
| `/atlas/{kind}/{id}/story` | The entry's feature article (D3) |
| A press on the Globe | Opens a small card (name, one line, one picture) whose button opens the same panel the Atlas uses, over the Globe; an event has a page and no panel (D6), so its button opens the page. There is no separate side panel (D17) |
| Science Lens | In V1 (D5): §components/science-lens |
| Craft models | A Model view on an asset's entry, at `/atlas/asset/{id}/model` (ADR-024): §components/craft-model |
| Heatwave baseline | Pulse, an event's page and the Globe's heatwave layer open on 1982-2011. The reader's choice of 1982-2011 or 1991-2020 is carried in the address as a query, as `lens=on` is, and the Globe follows it (D59). Proposed: the query is `baseline`, and the links on a page keep it |

Each event has a share picture, so that a shared link previews properly
(D33). Bathys's own extension makes the picture and the preview tags; the
platform's share-card seam cannot (D79; run and failed, step 14):
§contracts/event-share-picture.

A route says a block's state, current, late or unavailable (D35;
§contracts/route-table). A thing with no source or with unread terms is not
"unavailable": it is absent (D19).
A reader page says only where a value is unavailable; the data catalogue at
`/data` says each dataset's status, which route 21 works out.

Guided tours and their narration are not in V1; they come after it (D18;
RFC-008).

### dataset-status

Route 21 says of each dataset the day of its newest value (`newest_day`), whose
delay there is (`status`), how often its provider is asked (`asks`) and whether it is
slow (`slow`: its value is allowed more than 60 days, so the page words
its day "newest published:"). `status`
is `unavailable` with no newest value; else `delayed` when no run of the
dataset's jobs has succeeded in time, which is our delay; else `waiting` when
the value is older than allowed, which is the provider's; else `current`. A
value or a run exactly as old as allowed is on time. The page words them "up to
date", "waiting for" the provider, "update delayed" and "unavailable".

| Dataset | Feed | Value allowed | Run allowed | `asks` |
|---|---|---|---|---|
| OISST | `feed.temperature` | 11 days | 8 days | `weekly` |
| Argo profile index | `feed.floats` | 11 days | 8 days | `twice-weekly` |
| Sea Ice Index | `feed.sea-ice` | 11 days | 8 days | `weekly` |
| Coral Reef Watch | `feed.reef-heat` | 11 days | 8 days | `weekly` |
| Argo, mapped by month | `feed.deep-sea` | 80 days | 8 days | `weekly` |
| Sea level | `feed.sea-level` | 200 days | 8 days | `weekly` |
| Ocean heat content | `feed.ocean-heat` | 300 days | 95 days | `quarterly` |
| Surface CO2 at Station ALOHA | `feed.acidity` | 1000 days | 8 days | `weekly` |
| World Ocean Atlas | `feed.atlas` | no rule | no rule | `edition` |
| Any other: loaded once | none | no rule | no rule | null |

The daily sources follow RFC-001 §6. The others take their allowance from what
`sources-report` calls quiet and from their feed's pace, and `asks` is read from
`feeds.yaml`. The newest day of a dataset that is not daily is the day of its
newest number, where `period_end` can be the end of that number's year. With no
rule `status` is null and the page says the day alone.

### craft-model

The Model view of a research asset (ADR-024): a craft reconstructed from its sources, at
`/atlas/asset/{id}/model`. The page is prerendered with a still and the account of the model; its sources are a prerendered page of their own,
`/atlas/asset/{id}/model/sources`; its
geometry data is a second prerendered file, `/model/{id}.json`. V1 holds four craft models, the Trieste, the JIM
suit, DEEPSEA CHALLENGER and Alvin, each with all six views. Version 1.1 adds Shinkai 6500 (ADR-030). The viewer, `web/src/lib/model/scene/`, draws it
with Three.js, is reached by a dynamic import from the stage alone and reads data only: no craft's name or part is
in the code. A part is met by choosing it on the craft, by pointer or by the arrow keys on the stage, and its card
says what it is. Without WebGL 2 or with scripts off the still and the text stand. A list of every part and
the colouring by confidence are a writer's tools, built only with `BATHYS_MODEL_PARTS=1` and never into a release. A
model with a `scene` has a second view, its dive (`/atlas/asset/{id}/model/dive`), which follows the stops of the
figure it names, or its own, and is stepped through or played on the shared player (`components/player/`). The content is
§contracts/curated-files; how it is stored, loaded and drawn is RFC-021, draft; how it looks is UXS-011.

A site is a place that is walked round: several buildings, the reef about them and what lives there, at
`/atlas/mission/{id}/visit`, with its geometry in `/site/{id}.json` (RFC-024, draft). Conshelf Two is the first. It is
one more stage of the same viewer, in a chunk of its own that the viewer asks for when a visit opens, and draws a
craft that stands in it, and each building an asset shows, from that thing's own model. It holds films: shots on one clock that a reader takes hold of, fetched with their code when
started (RFC-024 §Films).

### science-lens

A way from any surface into the science behind what is shown (D5). Carried by
RFC-015 §4; built in commit `102ef95` (`web/src/lib/lens.ts`,
`web/src/lib/components/shell/ScienceLens.svelte`, `web/src/routes/lens/`).

- Its state travels in the address, `lens=on`. It is not stored, and the
  links on a page keep it.
- With it on, the first occurrence of each Lens term in the running text of a
  page, an open entry panel first, is marked. A mark opens a note with one line
  and a link to the science article, section or glossary term; Previous and Next
  move between the page's marks.
- Marks are matched in the browser, on whole words, never in a link, a heading
  or a credit line, never on a Science page, and never to a page a release
  withholds.
- What is marked comes from `content/lens.json`
  (§contracts/curated-files), 15 terms, through one prerendered file fetched only
  when the Lens is on.

Every page is to have at least one note before V1 (D43), and it does not: 32
pages have no mark and 21 entry pages have marks only behind the open panel,
both lists held by `web/src/routes/lens/coverage.test.ts`. The glossary has no
term for what most of those pages are about. The message for a page with nothing
to mark stays as a safety net.

### globe-engine

CesiumJS renders the globe and the seafloor and water explorer, with no
Cesium ion: terrain and imagery are self-hosted. Locked, ADR-001. The
terrain tile format is open (RFC-011).

In place: `cesium` 1.148.1 (Apache-2.0), pinned exactly. One module,
`web/src/lib/globe/engine.ts`, imports it, and only dynamically, so no other
page carries it. It sets no ion token. The engine's workers and data files are
copied into `static/cesium/{version}/` by `web/scripts/cesium-assets.mjs` and
loaded from there. The base map is the tiles held on the machine, read through
`/tiles/manifest.json`; without one the globe is a plain sphere and the day's
own land mask draws the coasts. It draws on request only, not at all while the
page is hidden, at a device pixel ratio of at most 2. A browser without
WebGL 2, a lost context or an engine that fails gives the globe's place to a
list of the places and a flat map of the day.

### day-file-reader

The browser's reader of §contracts/daily-map-files, `web/src/lib/dayfile/`:
it decompresses with the platform's `DecompressionStream`, reads the planes,
looks up a cell and paints the whole world with the colour scales it holds as
data. It uses no library and no map engine, and at most three decoded days are
kept. A test holds it to bytes the extension's encoder writes.

### tile-set

The Globe's ground: imagery, heights and land relief as static files
under a versioned path on the site's own origin, served by the web
server with long-lived cache headers, with a content delivery network in
front. Locked (owner, 2026-12-24; ADR-016, which carries ADR-010 forward). No extension route serves the
ground. Protected-area outlines are drawn into static tiles too, and the
shapes never reach the browser (D15). The prototype's four tile folders
hold 945,985 files (753,911 without the second sea imagery set; counted
in [RFC-011](../rfc/RFC-011-tiles.md) §9). A batch pipeline, carried from
prototype 01, cuts the ground from the raw store. Proposed (RFC-011): the
formats, the path scheme `/tiles/{set}/{version}/{z}/{x}/{y}`, the cache
rules and §contracts/tile-manifest.

### rendered-assets

Every other file Bathys renders from data or draws: renders, route maps,
illustrations, sized picture variants. They are static files with a
provenance record.

A day's map is one small data file per day, coloured in the browser; no picture
tiles are made per day, and the same file gives the value under the cursor
(D95, D96; ADR-016; §contracts/daily-map-files), for data whose terms allow
passing values on. The file built holds temperature, difference from normal,
error estimate and mask. Surface currents and chlorophyll are global daily
layers (D30), each when its source's terms are read (D19); whether their finer
grids fit such a file is not measured. The water column comes after V1 (D30).
The temperature and anomaly maps hold the days from 2020 (D93). Proposed
(RFC-011): the public server mounts the directory read-only, which is not
shown. Open: how any other file written after the site is built reaches the
origin (RFC-015).

Proposed here, before D95: the globe picture on Pulse is rendered by the daily
job from that day's map over the ground, and route 22 serves it. D95 has the job
draw nothing, so how that picture is made is open (O108). Home's globe picture
holds no daily data; it is a render of the ground, a file of the site, and
its pins come from files and route 4. RFC-011 asks how such a picture is
made.

The heatwave job's climatology, threshold and daily state grids are files
beside the raw store, not public and not in Postgres (BA-04 §14.3.1 keeps the
full grid out of it); §contracts/data-dictionary registers them (RFC-014).

A detection run goes on from a stored state. Beside the published run, `resume.npz` holds what the days up to 60
days before the newest one leave behind: the events being followed, the spell each cell is in and the figures
of the stored days. The next run computes the days after it and publishes the same files and rows as a run that
computes every day again. A day's values can still change while an input within 6 days of it can (five days above
the threshold, and a gap of two), so the state is used only when every new or changed input lies more than 6 days
after it. A full run is made when there is no state, when the code, the method version, a parameter, the
thresholds or the places differ from those it was made with, when it does not fit the published run, and with
`--full` or `--rebuild`. A full run reads and checks every input file, another only those it computes from. An
edit to a detection module is therefore followed by one full run.

### search-index

A static full-text index of the curated content, built with the site and matched
in the browser. It needs no route. Locked: V1 search is a static index (D7) and
it is full text (D27). As built (`web/src/lib/server/search-index.ts`,
`web/src/lib/search/`; RFC-012 stays open): one record per Atlas entry, feature
article, story, science section, full science article, glossary term and page,
with its name, aliases, one line, address and group; `/search/names.json`, eight
word files `/search/words/{n}-{hash}.json` chosen by a hash of the whole word,
and one passage file per record, `/search/passages/{hash}.json`. Opening the
dialog fetches the names and then every word file; a passage file is fetched for
a result shown. No request carries the query and nothing is stored. No record is
made for a data source, and the index has no locale. `/data` has a page record
whose text is the page's opening line alone: no name, provider or licence in its
table is searchable. The line indexed (`data.sources.line`) is the one the page
shows with a dataset snapshot; a build without one shows a shorter line. A build
of commit `42c6b58` gives names of 33 KB (12 KB gzipped), words of 346 KB in 8
files (116 KB) and passages of 328 KB in 181 files (155 KB). No real phone has
been tried.

Platform search over places and events that come from data follows when
the platform can index an extension's content. By a reading of the
platform, not run, it indexes podcast items, news items and storylines
(`search/two_tier_rows.py:254-262`, `:661-665`, `:433`) and has no way in
for an extension's own records. An extension's route can call the
platform's search (`server/app.py:315-316`, `search/capability.py:34`).

### picture-ladder

`scripts/picture_ladder.py`, run by `make pictures-sizes` when a picture is
added or changed. Beside each picture a record names, in the pictures folder, it
writes WebP copies 320, 480, 960, 1200 and 1600 pixels wide, never wider than
the picture, at quality 80, and in `img/ladder.json` the picture's SHA-256, its
size and the widths made. Every size is made once and kept with the pictures
(D221). A build encodes nothing: `web/scripts/pictures.mjs` copies the pictures
and their sizes to `web/static/media/` and writes
`web/src/lib/pictures.gen.json`, and needs no Pillow. A picture whose sizes are
missing, or whose checksum is no longer the recorded one, is named by the build
step and faulted by the content check, and the site shows the original. The
components name the copies in `srcset` and give every `img` its width and
height; the one main picture of a page loads first. The picture itself is the
`src` and is not changed. A copy carries the credit and licence of its picture:
it is the same picture, resized and re-encoded. In the public repository the
copies and the index are ignored by git. In place.

### content-store

`scripts/content_store.py`, run as four make targets (RFC-019, slices 3 and 4).
It reads the addresses of the content, pictures and masters repositories and the
sibling folders they are cloned into from `.content-store.env`, which git
ignores, or from the environment; `.content-store.env.example` names the
settings. With no address set there is no store.

| Command | What it does |
|---|---|
| `make content-pull` | Clones the content and pictures repositories where absent; fast-forwards the content; brings the pictures to the tree the content records; checks each served file against its record. Refuses uncommitted work and unpushed pictures. Never touches the masters |
| `make content-push` | Checks the records, the stored files and the content on this machine, then pushes masters (with `git lfs push`, asking the LFS batch interface for every master a record names), pictures, and content with the pictures tree |
| `make content-verify` | Clones the pictures repository afresh, compares its tree and every checksum with the content, and asks for every master without downloading it |
| `make pictures-remake` | Replaces the history of the pictures repository on the remote with one commit of the current files, pushed in parts to a side branch before `main` moves |

The line that fixes the served files is `pictures.tree` in the content folder:
the git tree id of `img/` in the pictures repository, written by the push.
Content, source packs, the mock-up and pictures are written in those
repositories, which are private; this one holds none of them (RFC-019, slice
7). A build and a check read the clones as they stand and never pull.

### translation-step

A step that translates authored text into fourteen locales through the
owner's own translation service, with the glossary as fixed terms;
Serbian in Cyrillic. No translation runs at page view and no translated
prose enters the database. Locked (ADR-002, ADR-012). V1 goes public in
English; the other thirteen follow once it is stable (D1). Proposed
(RFC-013): the command runs before the build on the author's machine, its
output is committed and the build calls no service; each unit is recorded
as in §contracts/translated-unit; which fields of a kind are text is
stated in the kind's descriptor. A language's address is `/{locale}/...`,
with English unprefixed, and "stable" is one month public with no change
beyond corrections (D52). Names of seas and common names of animals are
translated where an official one exists, the scientific name always beside
an animal; names of ships and expeditions are never translated; no page says
whether its translation was reviewed (ADR-032).

### decompression-engine

Client-side TypeScript modules in the web app (ZHL-16C, VPM-B, RGBM,
Haldane 1908), independent of the platform, stateless, validated
against published profiles. Locked (BA-04 §5). The decompression
simulator and dive planning come after V1 (D4), and the simulator waits
for the validation of the reference engine (owner, 2026-12-23, OQ-13). It
is one of the Lab engines.

### lab-engines

The Lab's tools run in the browser from constants in the code and call
no route: light at depth and pressure at depth in V1, and after V1 the
decompression simulator (D4). In V1 the two instruments sit in the science
sections on light and on pressure (D60), and the top bar has no Lab item; the
Lab returns with the simulator (D44). Constants: §contracts/sourced-constants.
How each tool is tested: RFC-018.

### raw-store

Immutable, checksummed raw provider files on disk or object storage.
Everything derived rebuilds from it. Locked (BA-04 §14.3). No provider
data is committed to the repository.

### stack-folder

`stack/`: the local stand-in for the public edge, a Caddy configuration and
its compose file (run, step 8). No product code. The platform commit is
pinned in `PLATFORM_REF` at the repository root (D72). `stack/tests/` holds
three browser checks of the built site behind the server and the web server,
run by `make stack-test`. Proposed (BA-04 §13.1; RFC-016): a lock file in the
folder; none exists. The
public edge forwards only the extension's routes of
the platform (owner, 2026-12-24; §contracts/public-posture).

### docs-site

The MkDocs Material site built from `docs/`, checked by `make
docs-check` and published to GitHub Pages by the Docs workflow. In
place.

### gates

Make targets say whether a change is good: `format-check`, `lint`, `secret-scan`, `ci-fast` and `ci` among them;
`check-touched` checks what a branch changed. GitHub runs everything, on every branch: the Checks workflow (Python
lint, the extension's tests, the content check, the web app's checks, tests and build, the browser and stack tests,
the documents), the secret scan and the real content; the Docs workflow publishes the documents. There is no type
check of the Python code and no `lighthouse` target (§stack; RFC-016).

## contracts

The data shapes that cross a component boundary. A change to one is an
RFC or an ADR.

### page-head

What a search engine and a link preview read of a page, and the one setting it needs (RFC-020; proposed).

`PUBLIC_BATHYS_CONTACT` (`web/.env.example`) is the one address a reader writes to, an email address or an https
address, empty by default: the Colophon then says that one is coming.

`PUBLIC_BATHYS_SITE_URL` (`web/.env.example`) is the site's origin, empty by default. Every page has one title,
one description of 20 to 300 characters from the record's own line, else the site's, `og:type`, and the words
for a preview. With the origin set, an indexable page also has its canonical address, with no query, and a
share picture; the build writes `sitemap.xml`, which lists the built pages that are not `noindex`, and
`robots.txt`. The not-found page and the shell of every event are `noindex`.

A share picture is a card of 1200 by 630 with its credit drawn into it: of the piece's own first picture whose
file is there, whatever its licence, at `/share/p/{id}.jpg`, the picture whole above the credit and the site's
name. Otherwise, and for a drawing on a transparent ground, it is the site's card, `/share/default.png`. Both
are drawn by the build; with the origin set, the build needs Pillow (RFC-020).

### extension-entry-point

The `ocean` package registers in the platform's extension entry-point
group and exposes one `EXTENSION` object. The group name is
`podcast_scraper.extensions` (`extensions.py:39`); the code adapts in
one commit when the platform's rename lands (owner decision D3,
2026-12-23). Locked (BA-04 §13.2). Run, step 1: the extension is in the
loaded list.

### evidence-record

Every Observation and Event has at least one evidence record; a record
without evidence is not shown. The evidence panel also shows the provider's
error estimate for a value, and only the evidence panel: the main figure
stays clean (D36). Two locator shapes: observation (dataset,
product version, variable, time, area) and record (provider, record id,
retrieval time, checksum of the raw file). Every evidence record also
carries `product_state` (`preliminary` or `final`) where a source has
both. The rule is locked; the shapes are proposed (BA-04 §13.5, BA-06
§3.5) and follow the platform's RFC-141 §4 where it defines a field.

A route returns the evidence inline, once per response, and each value
points to it by `evidence_id`. There is no separate evidence route. Run, steps
6, 9, 11 and 13, with the fields of the table below. `short_name`,
`credit_text` and `licence` come from `ocean_dataset`, joined on `dataset_id` alone, since
evidence names no provider: two providers with one `dataset_id` would double a
record (§contracts/open-points).
Proposed (RFC-002): one evidence record may serve every record taken from
one raw file; `provider_record_id` is then null and the record's own `id`
names it at the provider.

`Evidence` in the route table means:

| Field | Type |
|---|---|
| `id` | int |
| `kind` | `observation` or `record` |
| `dataset_id`, `dataset_version` | string |
| `short_name` | string |
| `dataset_doi` | string, nullable |
| `credit_text`, `licence` | string |
| `variables` | string[] , empty for a record |
| `period_start`, `period_end` | date, nullable |
| `bbox` | string, nullable (`west,south,east,north`) |
| `provider_record_id` | string, nullable |
| `file_name`, `source_url` | string |
| `product_state` | `preliminary` or `final`, nullable |
| `retrieved_at` | datetime |
| `size_bytes` | int |
| `sha256` | string |

The error estimate is stored from the first load (D36). It belongs to a
value and not to a file, and one evidence record serves many values, so it
is no field of `Evidence`: a route returns it beside the value, as `err`
(§contracts/route-table), and the page draws it in that value's evidence
panel (RFC-003). Null means that no estimate is held, never zero. The day file
carries it beside the value (D95, D96), which serves D36 for the value under
the cursor once a page reads it. `oisst-fetch` and `days-load` write it as
`err_mean` of `ocean_observation`, with `variables` `sst,anom,err`; a day
stored before that has a null until `days-load` reads it again.

A value made from many files has an evidence record of its own: `file_name` is
a manifest that lists each input's file and SHA-256, `source_url` the
provider's folder, `retrieved_at` the newest of the inputs', `period_start` and
`period_end` the first and last day used, and `product_state` `preliminary` if
any input is. The heatwave thresholds and the monthly values of a region are
such records.

### read-api

The internal contract between the platform and Bathys's own pages
(owner, 2026-12-23: Bathys is not an API hub, so no public data API).
The web app reads through the platform's app plane, where the `ocean`
routes mount under `/api/app/ocean` (`server/app.py:303-323`;
`extensions.py:49`). On that plane an extension's router mounts with no
authorisation gate added (`server/app.py:315-316`). Locked as a surface
(BA-04 §16.1). Errors, caching headers and versioning are open
(RFC-002); what the served routes send is in §contracts/route-table. Today only
Bathys's own pages call it; whether anyone else may
is decided later (OQ-15). The mount is run; in the public posture it answers
only under one platform setting (§contracts/public-posture).

The routes cannot be made private: what a page can fetch, a script can
fetch. The limits are by design (D13): no cross-origin access; every
route capped by window and count; no route returns everything; data whose
licence forbids passing it on is never returned raw; answers are cached;
a limit per address at the edge. There is no token and no bot challenge
in V1.

### route-table

Every route of the `ocean` extension that a page calls. Routes 5, 8, 14, 17
and 25 are served (run), routes 1, 2, 10, 21, 26, 27, 28 and 29 are served (built,
not run by the spike), route 7 in part; the others are Proposed: their paths and
shapes follow the mock-up and RFC-002 may rename them. All are
`GET`, under `/api/app/ocean`, and called at run time from the browser.
No page needs a route at build time (§constraints/hermetic-build). The
numbers are stable: 12, 13, 15 and 16 are in the waiting list below, 3, 18, 19
and 20 are retired (the pilot's picture-tile routes, removed by D96), 29 is
the newest, and no number is reused. Every Globe data layer comes from a
route, except that protected-area outlines are static tiles (D8, D15). A
day's map is a data file from route 25 (D95, D96). Which days are held is
route 26's answer, and a day's evidence reaches the page through route 27. A day served is from 2020 (D93). A
part of a page that is served from files has no route: articles,
Science, glossary, Atlas card text, pictures and links between curated
entries, species cards, stories, organizations, the Lab, Credits, Colophon
and Library. One block of a science article is the exception: the figures of
"See it now" are filled at run time (D63), all from route 1: the figures of the
global band, the share of ocean area in a marine heatwave and the two coastal
figures (§contracts/route-table, "The coastal figures").

Rules for every route:

- `bbox` is `west,south,east,north` in decimal degrees; west and south are
  inclusive, east and north exclusive; west greater than east crosses the
  antimeridian. `zoom` is the Globe's integer zoom level. A day is
  `YYYY-MM-DD` in UTC, a datetime RFC 3339 with `Z`; `from` and `to` are
  inclusive days.
- No route pages and none returns everything. Each answer is bounded by a
  window, a count or a list of ids the caller names; a limit has a default
  and a maximum fixed in code, and a larger value is a 422 (D13; RFC-002).
- A call without `from` and `to` gets the route's default window, never the
  whole record (RFC-002). Route 9 without `place_id` answers for every
  curated place, up to a count fixed in code: its list holds Bathys's own
  counts, one per place, and is never longer than the curated places
  (Proposed, RFC-002).
- Routes 4, 10 and 11 say that the cap cut the list with `truncated`.
- A record or value of a dataset whose `show` is `no` or `to_verify` is
  never returned (§constraints/rights-never-inferred).
- A picture (22) and the day file (25) carry no evidence in their answer. A
  value read from a day file is shown only with its evidence
  (§constraints/every-number-has-evidence): the page asks route 27 for the day's
  revision and evidence, then route 25 for the file with that `rev`. Route 27
  takes `rev` and `evidence_id` from one read of the day's `current.json`, never
  the evidence from the database alone, so the two cannot disagree while the day
  is written again.
- A route that returns a dated value says its `state`: `current`, `late` or
  `unavailable` (D35). The rule and its thresholds are RFC-001's, Proposed.
  `unavailable` is the state of a value whose source is in V1 and did not
  answer (D35): no value is held that may be shown, and the value is null or
  the list empty. A source that is not in V1, none chosen or its terms unread,
  is absent: no field, no state and no card (D19). It is never reported as
  unavailable.
- `baseline` on routes 1, 4, 5, 6, 7 and 8 is the baseline marine heatwaves
  are detected against, `1982-2011` or `1991-2020` (D37). Without it the
  answer is for `1982-2011` (D59), and routes 6, 7 and 8 name events of the
  baseline the reader chose. Proposed (RFC-002): any other value is a 422.
  Every figure names its own. The anomaly maps and series keep the provider's
  1971-2000, which is not used for detection.

Type notation: `?` means nullable, `[]` a list. A response that carries
values also carries `evidence: Evidence[]`
(§contracts/evidence-record).

Cache column: how often the answer can change. Headers are RFC-002's.

| # | Path | Called by | Reads | Changes | State |
|---|---|---|---|---|---|
| 1 | `/today` | Pulse headline figures; home, "The ocean lately" | `ocean_region_value`, `ocean_float_count`, `ocean_dataset`, `ocean_evidence`, `ocean_run`; proposed also `ocean_event` | daily | Built in part |
| 2 | `/series/{series_id}` | Home record since 2020 (D93); Pulse, the range control of the map section | `ocean_region_value`, `ocean_detection_day` (the share), `ocean_dataset`, `ocean_evidence`, `ocean_run` | daily | Built |
| 4 | `/events` | Pulse, strong heatwave areas; Globe events, heatwave and bleaching layers; home pin | `ocean_event`, `ocean_event_day`, `ocean_detection_day`, `ocean_event_place`, `ocean_curated_relation` | daily | Built in part |
| 5 | `/events/{event_id}` | Event page | `ocean_event`, `ocean_curated_relation`; proposed also `ocean_event_day`, `ocean_event_status`, `ocean_correction`, `ocean_region`, `ocean_climatology` | daily | Run in part, step 13 |
| 6 | `/changes` | Home, "Changed in the data" | `ocean_run`, `ocean_event`, `ocean_region`, `ocean_event_status`, `ocean_correction` | daily | Proposed |
| 7 | `/places/{place_id}/today` | The entry panel, Overview tab: today's values | `ocean_curated_record`, the day's file and `current.json`, `ocean_evidence`, `ocean_dataset`, `ocean_run`, `ocean_place_heatwave`, `ocean_detection_day`; proposed also `ocean_protected_area` | daily | Built in part |
| 8 | `/places/{place_id}/timeline` | The entry panel, "Timeline" tab | `ocean_event`, `ocean_curated_record`, `ocean_curated_relation` | daily | Run, step 6 |
| 9 | `/places/records` | The entry panel, Overview tab: the record count; Atlas index, "Records" column | `ocean_place_record` | weekly | Proposed |
| 10 | `/layers/floats` | Globe Argo floats layer, off when the Globe opens (D105; no page calls it yet) | `ocean_float`, `ocean_evidence`, `ocean_dataset`, `ocean_run` | daily | Built |
| 11 | `/layers/sightings` | Globe biodiversity layer | `ocean_sighting` | weekly | Proposed |
| 14 | `/protected-areas/at` | A press on the Globe's protected-areas layer | `ocean_protected_area` | monthly | Run, step 11 |
| 17 | `/release` | The deploy check that site and rows come from one commit | `ocean_import` | on import | Run, step 6 |
| 21 | `/datasets` | Sources, the "Freshness" column and how often we ask | `ocean_dataset`, `ocean_evidence`, `ocean_run` | daily | Built |
| 22 | `/maps/{variable}/{day}/{rev}/globe.png` | Pulse's globe picture | rendered files | never under one `rev` | Proposed |
| 23 | `/month` | Pulse, "This month in the ocean": the strip of six sources (D34) | `ocean_month_item`, `ocean_event`, `ocean_run` | daily | Proposed |
| 24 | `/events/{event_id}/card.png` | A link preview: the event's share picture (D79) | `ocean_event`, `ocean_evidence`, `ocean_dataset` | when the event changes | Proposed |
| 25 | `/day-files/{day}` | The Globe's daily layers and the value under the pointer | the day's files, `ocean_evidence`, `ocean_dataset` | when a day is written again | Run (D95) |
| 26 | `/days` | The day controls of the Globe's daily layers and of Pulse's map | the days' files, `ocean_evidence`, `ocean_dataset`, `ocean_run` | daily | Built |
| 27 | `/days/{day}` | The evidence and state of a day's file, asked before route 25 | the day's `current.json`, `ocean_evidence`, `ocean_dataset`, `ocean_run` | daily | Built |
| 28 | `/interactive/{id}` | The series of an interactive figure drawn from daily temperature, the Pulse page's numbers (`pulse`, which also says while `sea-under` is served) (RFC-022) or a data product of RFC-023 (`sea-ice`, `reef-heat`, `sea-under`, `sea-slices`, `sea-this-month`, `sea-heat`, `sea-level`, `sea-acidity`) | the figure's bundle, `ocean_evidence`, `ocean_dataset` | when the bundle is built again | Built |
| 29 | `/interactive/{id}/frames/{year}` | A year of that figure's map frames | the bundle | never under one `rev` | Built |
| 30 | `/interactive/{id}/layers/{name}` | A layer of a product's slices or maps | the bundle | never under one `rev` | Built |
| 31 | `/watch` | "What we watch": each product's answer of its newest day (RFC-023) | the products' bundles, `ocean_evidence`, `ocean_dataset`, `ocean_run` | when a product is built again | Built |
| 32 | `/watch/{id}` | A product's page: its answer, history since 2020, small map, citation and method | as route 31 | when a product is built again | Built |
| 33 | `/watch/{id}/map` | A product's small map as a grid | the bundle | never under one `rev` | Built |

What the served routes share (run, steps 6 and 9; route 25 as the code has it):

- only a record of a dataset whose `show` is `yes` is returned; no row,
  `to_verify`, `no` and `conditional` are left out;
- the JSON answers carry `ETag` and `Cache-Control` and answer 304 to
  `If-None-Match`, route 17 excepted (`no-store`). Daily is
  `public, max-age=300, s-maxage=900`;
- a 404 or 503 says `no-store`. A 422 the platform writes, for a parameter
  of the wrong type, carries no cache header;
- the extension compresses nothing, except that route 25 sends its file as
  stored, gzip; no rate limit; `HEAD` is answered 405
  (§contracts/public-posture).

#### Response shapes

| # | Parameters | Response fields |
|---|---|---|
| 1 | `baseline`? | Served: `baseline` string; `figures[]`: `key` (`sst`, `sst_anomaly`, `heatwave_area_share`, `sst_california_coast`, `sst_anomaly_peru_coast`, `argo_floats_30_days`) string, `value` number?, `unit` string, `baseline` string? (the period the value is measured against, `1971-2000` for the anomaly, null for the temperature), `delta` number?, `delta_basis` (`week`)?, `err` number?, `as_of` date?, `window` (`first` date, `last` date; the count's only), `state` string, `dataset_id` string, `evidence_id` int[] (the value's record, then that of the day seven days earlier when there is a `delta`); `evidence[]`. A figure with no cleared source is left out (D19). `heatwave_area_share` is the share of the area from 60° S to 60° N in a marine heatwave under `baseline`, in `%`, on the day a week before the newest detected one; `events_open` int? counts the strong areas alive on that day. `sst_california_coast` and `sst_anomaly_peru_coast` are the coastal figures (below), absent when not held. Proposed, not served: the keys `bleaching_alerts` and `arctic_ice_extent`, `delta_basis` `climatology` |
| 2 | path `series_id` (`sst_global`, `sst_anomaly_global`, `heatwave_area_share`); `from` date?, `to` date?; `baseline`? (the share's) | `series_id` string, `variable` (`sst`, `anom`) string, `unit` string, `climatology` string? (null for the temperature), `step` (`day` or `month`), `state` string, `points[]`: `day` date, `value` number, `err` number?, `product_state` string?, `evidence_id` int, `days` int (a month's point only: the days its value is the mean of); `evidence[]`. Without `to`, the window ends at the newest day held; without `from`, it is the 365 days that end at `to`. A window of at most 366 days has one value a day, a longer one a stored value for each calendar month it touches, dated its first day and covering the whole month held. `heatwave_area_share` has `unit` `%` and `climatology` the baseline; it ends on the day a week before the newest detected one; a month is the mean of its days; it alone has `years[]`: `year` int, `value` number (the mean daily share of the year's detected days, to the newest), `days` int, `last_day` date, `product_state` string, `evidence_id` int. A mean carries the evidence of its last day |
| 4 | `status` (`open` or `all`)?, `kind`?, `day` date?, `baseline`? | `baseline` string, `state` string, `count` int, `truncated` bool, `open_on` date? (with `status` `open` once a day is detected), `events[]`: `id` string, `baseline` string? (null for an event that no heatwave baseline applies to), `kind` (`marine_heatwave`, `bleaching_alert`, `tropical_cyclone`), `region_id` string?, `region_name` string? (the ocean region the centre lies in: the seas and oceans of IHO S-23 by name, in rectangles of Bathys's own, no file of outlines; null with no position), `place_id` string?, `lon` number, `lat` number, `since` date, `until` date?, `day_count` int? (of an open heatwave, to its last day in the event), `area_km2` number? (the largest it has been), `severity_level` int?, `status` (`detected`, `confirmed`, `retracted`), `evidence_id` int. A marine heatwave is open when it is alive on the shown day: `day`, else the day a week before the newest detected one; any other kind is open while it has no `until`. The largest `area_km2` first |
| 5 | path `event_id`; `baseline`? | Served: `id` string, `baseline` string?, `kind` string, `region_id` string?, `place_id` string?, `lon` number?, `lat` number?, `since` date, `until` date?, `day_count` int? (of an open event, to its last day in the event), `severity_level` int?, `status` string, `evidence_id` int, `state` string, `counterpart_id` string? (the event under the other baseline; RFC-014), `peak_anomaly` number?, `peak_day` date?, `area_km2` number?, `method_version` string, `merged_into` string?, `split_from` string?, `evidence[]`. Also served: `region_name` string? (the ocean region the centre lies in; null with no position), `shown_day` date? (a week before the newest detected day; null with nothing detected), `as_of` date?, `climatology_evidence_id` int?, and `days[]` from 2020, the lead-in first: `day` date, `anomaly` number, `threshold` number, `err` number?, `in_event` bool, `area_km2` number? (null in the lead-in), `category` int? (1 to 4, the highest of any sea square of the area that day, read from detection's day grids; null where they hold none), `evidence_id` int. Proposed, not served, as their tables do not exist: `verification[]`: `at` date, `status` string, `source` string?; `corrections[]`: `at` date, `field` string, `old` string, `new` string, `reason` string |
| 6 | `limit` int?; `baseline`? | `baseline` string, `state` string; `changes[]`: `baseline` string?, `at` datetime, `kind` (`ingest`, `event_detected`, `correction`), `dataset_id` string?, `source_period` string?, `count` int?, `event_id` string?, `region_name` string?, `day_count` int?, `status` string? |
| 7 | path `place_id`; `baseline`? | Served: `baseline` string, `as_of` date?, `surface_temperature` number?, `surface_anomaly` number? (the day file's cell at the place's position, so the panel and the cursor agree), `surface_climatology` string?, `surface_err` number?, `surface_state` string, `surface_dataset_id` string, `surface_evidence_id` int?, `surface_cell` (`lon`, `lat`: the centre of the cell read)?, `surface_offset_km` number? (null for the place's own cell), `surface_reason` (`inland`)?, `evidence[]`. `heatwave`? (absent while nothing is detected under `baseline`): `state`, `baseline`, `as_of` date? (the newest detected day), `in_heatwave` bool?, `since` date?, `days` int?, `category` int? (on `as_of`), `highest_category` int?, `offset_km` number? (null for the place's own cell), `evidence_id` int? (its record is in `evidence[]`), `reason` (`no_sea_cell`, `not_computed`)?. Proposed, not served: `bottom_temperature` number?, `bottom_state` string?, `bottom_evidence_id` int?, `protected` bool?, `protected_state` string?, `protected_evidence_id` int?, `event_ids` string[]. A block with no source or unread terms has none of its fields (D19) |
| 8 | path `place_id`; `baseline`? | `baseline` string, `state` string; `entries[]`: `day` date, `kind` string (`event`, or the kind of the curated record, as `mission` or `asset`), `ref_id` string, `evidence_id` int? (null for a curated entry), `precision` (`year`, the only value; the field is absent when `day` is a day); on a marine heatwave's entry also `severity_level` int? (the category at its warmest), `day_count` int? (of one still on, to its last day in the event), `until` date? (null while it is still on), `peak_anomaly` number? (the area's mean on its warmest day), `reached_on` date? (the first day the area was over the place; null where only a region ties the two), all of them the whole area's figures and absent from every other entry; `evidence[]` |
| 9 | `place_id` string[]? (capped) | `places[]`: `place_id` string, `records` int, `as_of` date, `state` string, `evidence_id` int[] |
| 10 | `bbox` string? | `state` string; `floats[]`: `platform_id` string, `profiled_at` datetime, `lon` number, `lat` number, `evidence_id` int; `truncated` bool; `evidence[]`. Proposed, not served: `zoom` int? and `cells[]`, as no zoom below which floats are grouped and no cell size is fixed; `max_depth_m` number?, as the profile index carries no depth |
| 11 | `bbox` string?, `zoom` int?, `species_id` string? | `state` string; `sightings[]`: `id` string, `species_id` string?, `scientific_name` string, `lon` number, `lat` number, `depth_m` number?, `observed_on` date?, `evidence_id` int; `truncated` bool; `cells[]` |
| 14 | `lat` number, `lon` number (both required, in range) | `state` string; `areas[]`: `id` string, `name` string, `iucn_category` string?, `evidence_id` int; `evidence[]`. No geometry |
| 17 | none | `commit` string? (null for content outside a git checkout), `imported_at` datetime, `counts[]`: `kind` string, `records` int |
| 21 | none | `datasets[]`: `provider` string, `dataset_id` string, `short_name` string, `retrieved_at` datetime, `period_end` date?, `state` string, `newest_day` date?, `status` string?, `asks` string?, `slow` bool. Only datasets whose `show` is `yes` and that hold evidence |
| 22 | path `variable`, `day`, `rev` | `image/png`; 404 for an unknown `rev`. Proposed here |
| 23 | none | `items[]`: `source` string, `kind` (`expedition_dive`, `new_species`, `red_list_change`, `protected_area_change`, `vessel_position`), `on` date, `label` string, `old` string?, `new` string?, `lon` number?, `lat` number?, `url` string, `atlas_kind` string?, `atlas_id` string?, `evidence_id` int; `sources[]`: `source` string, `state` string, `as_of` date?; `truncated` bool. The sixth source, Coral Reef Watch, has no item here: its alerts are events of route 4. Only a source that is in V1 is listed in `sources[]` or has items; the others are absent and have no card (D19). Proposed, and provisional until each provider's record is read (RFC-014) |
| 24 | path `event_id` | `image/png`, naming the baseline of any figure it prints (D37). Proposed (D79; §contracts/event-share-picture) |
| 25 | path `day`; `rev`? | `application/octet-stream`, `Content-Encoding: gzip`: the day file (§contracts/daily-map-files). No JSON and no evidence |
| 26 | `from` date?, `to` date? | `state` string, `first_day` date?, `last_day` date? (the first and last day held in the window), `missing` date[] (the days between them that are not held). A window is at most 366 days; a longer one, or a `to` before `from`, is a 422. With only one of the two, the window is the 366 days that start at `from` or end at `to`; with neither, the 366 days that end at the newest day held. No evidence: the answer carries no value |
| 27 | path `day` | `day` date, `rev` string, `evidence_id` int, `product_state` string?, `state` string, `evidence[]` (the one record `evidence_id` names) |
| 28 | path `id` | `rev` string; `data` object: `id`, `first`, `last`, `one-day-in` int, `dates` date[], `series` (name to number?[]), `preliminary` date[] and, for a figure with a map, `map`; `evidence[]` (the one record, the bundle's manifest) |
| 29 | path `id`, `year`; `rev` | `application/octet-stream`, `Content-Encoding: gzip`: one byte a cell in classes, the year's frames one after the other, rows from the north. No JSON and no evidence |
| 31 | none | `answers[]` of `Today` (RFC-023, "The answer a product publishes") |
| 32 | path `id` | `today`, `history`, `map`?, `citation`, `method` (RFC-023) |
| 33 | path `id`; `rev` | `application/octet-stream`, `Content-Encoding: gzip`: one byte a cell, rows from the north. No JSON and no evidence |

#### The served routes

As the code serves them. A 404 body is `{"detail": ...}`.

| # | Behaviour |
|---|---|
| 1 | The newest day held of the band `global-60`. `delta` is that value less the value seven days earlier, null when that day is not held. `baseline` is checked (another value is 422) and echoed, and chooses nothing. With the dataset not cleared, `figures` is empty; cleared and with no day held, each figure has a null `value` and `state` `unavailable`. `state` is RFC-001's rule for daily sources, asking the runs of `oisst.aggregate` (`series-build`), the job that writes the series. `argo_floats_30_days` (§the count of Argo floats) does not depend on the temperature dataset |
| 2 | An unknown `series_id`, or the dataset not cleared, is 404; `to` before `from` is 422. No point gives `state` `unavailable`. A window that holds the newest day has the state of that day, `current` or `late`; a window wholly before it is `current`. A day's answer carries one evidence record for each point, about 650 bytes a day. `heatwave_area_share` with nothing detected is answered with no points, `unavailable` |
| 5 | `baseline` is checked (another value is 422) and chooses nothing: an event's id carries its baseline, so a shared link works without it. A retracted event is answered, `status` `retracted`. An id that is unknown, or whose dataset is not cleared, is 404. `state` is always `current`: `late` waits for a run record (RFC-001). `place_id` is the first place by id that has a relation to the event's region, which differs from §contracts/curated-import; see there |
| 7 | The surface group of the newest day held, read from that day's file. A place on a sea cell of the grid reads its own cell. One on a land cell reads the sea cell whose centre is nearest its position, within 30 km, and says how far in `surface_offset_km`; with none within 30 km `surface_state` is `unavailable`, `surface_reason` `inland` and every value null. No day held is `unavailable` with a null `surface_reason`. A place with no position, or the dataset not cleared, is answered with `baseline` and an empty `evidence[]` and no other field. An unknown id is 404. `state` is RFC-001's rule for daily sources, asking the runs of the jobs that write day files, as routes 26 and 27 do. `baseline` is echoed and chooses the `heatwave` group, read from the place's row of `ocean_place_heatwave`; `state` there is RFC-001's rule on the newest detected day, asking the runs of `heatwave.detect`. Daily class, `ETag` and 304; 503 when the database or the day file cannot be read |
| 8 | A curated entry is every record with a relation to the place. Its day is the relation's `on`, else the record's `date_start`, which is 1 January of its `start_year`; an entry dated from a year carries `precision: "year"`, and no other entry has the field (D91). With neither it is not listed. Every mission and asset file carries a `start_year` (§contracts/curated-files). An event is one whose `region_id` is a region the place has a relation to, of the chosen baseline or none, not retracted, of a cleared dataset; `other_region_ids` and `merged_into` are not read, and the vocabulary has no relation from a place to a region, so no real event is listed either. At most 200 entries, the newest kept, with no `truncated` field. 404 for an id with no place record; 503 when the database is unreachable. `state` is always `current` |
| 10 | Each float held, at the position of its latest profile: the newest in the index last loaded, within the 30 days that end at that index's newest profile. Without `bbox`, the whole world. A `bbox` that is not four numbers in range, with `south` below `north` and `west` other than `east`, is a 422 with `no-store`. At most 6,000 floats, newest profile first, with `truncated`; the fleet is about 4,000 (BA-03 §1.5). `evidence[]` is the one record of the index file, and empty where the box holds no float. With the dataset not cleared, or no float held, `floats` is empty and `state` `unavailable`. Otherwise `state` is RFC-001's rule for daily sources on the newest profile held, wherever the box is, asking the runs of `argo.index` (`argo-index`). Daily class, `ETag` and 304; 503 as route 26 |
| 14 | §contracts/point-lookup. At most 50 areas, lowest id first, with no `truncated` mark. `state` is `unavailable` when no area of a cleared dataset is held at all, else `current`, so an empty list means no area here only where there are areas to look in. `public, max-age=3600, s-maxage=86400` |
| 17 | The newest import run that `succeeded`; a failed run also leaves a row and is skipped. 404 when none has succeeded. `no-store` |
| 21 | One entry per dataset row whose `show` is `yes` and that has evidence, ordered by `provider` and `dataset_id`; any other dataset is absent. `retrieved_at` is the newest of its evidence, `period_end` the latest `period_end`, or `obs_date` where a record has none. `state` is RFC-001's rule for daily sources for the two datasets that have a daily job here, each on its `period_end`: OISST asks the runs of `oisst.daily`, the Argo profile index (`argo-gdac-profile-index`) those of `argo.index` (`argo-index`). No job is named for any other dataset, so its `state` is `current` while it is held. `newest_day`, `status`, `asks` and `slow` are §contracts/dataset-status's. Daily class, `ETag` and 304; 503 with `no-store` when the database is unreachable |
| 25 | The day's newest file (`ETag` the revision, daily class); with `rev`, that file (`public, max-age=31536000, immutable`). 304 to `If-None-Match`. 404 with `no-store` for a day not written, a `rev` that is not 16 hex digits or not on disk, a dataset whose `show` is not `yes`, or a day whose evidence record is gone; 503 when the file cannot be read |
| 26 | A day is held when its `current.json` names a revision that is on disk and the evidence of that day, of a dataset whose `show` is `yes`; any other day is not held, and a `current.json` that is absent or malformed is no error; one that exists and cannot be read is 503 with no caching. With no day held in the window, `state` is `unavailable`, the days are null and `missing` is empty. A window whose last held day is the newest day held has the state of that day under RFC-001's rule for daily sources, asking the runs of both jobs that write day files, `oisst.daily` (`days-load`) and `dayfile.write` (`day-file`), and taking the newest success of either; an earlier window is `current`. Daily class, `ETag` and 304; 503 when the database is unreachable or the folder of day files cannot be listed |
| 27 | Held as for route 26, else 404 with `no-store`. `rev` and `evidence_id` are what one read of `current.json` names, and `product_state` is that record's, so a later record of the day in the database changes nothing until its file is written. A past day is `current`; the newest day held is `current` or `late`. Daily class and never immutable, as a final file replaces a preliminary one; `ETag` and 304; 503 as route 26 |
| 28 | 404 with `no-store` for an unknown figure, one with no bundle, or a dataset not cleared to show |
| 29 | As route 28; 404 also for an unknown `rev` or year. Under its `rev` it is `immutable` |
| 31 | A product not built, or whose dataset is not cleared, is left out |
| 32 | 404 with `no-store` for a product not built or not cleared |
| 33 | As route 32; 404 also for another `rev` or a product without a map. Under its `rev` it is `immutable` |

For routes 10 and 11, proposed (RFC-002) and built for neither: below a zoom that
measurement sets, `cells[]` is given in place of the records, each
`lat0` number, `lon0` number, `cell_deg` number, `count` int,
`evidence_id` int[].

#### The count of Argo floats

`argo_floats_30_days` is the row of `ocean_float_count` with the latest
`window_last`, of two that end on the same day the one retrieved later, of a
dataset whose `show` is `yes`. `value` is its count, in `floats`; `as_of` is
`window_last`; `baseline`, `delta`, `delta_basis` and `err` are null.
`evidence_id` names the record of the index file, and `state` is RFC-001's rule
for daily sources, asking the runs of `argo.index`. The figure is absent from
`figures[]`, never zero, when no row is held or the dataset is not cleared.
Profiles that arrive late raise the count of past days.

#### The coastal figures

Route 1 works out two figures from the day files when it is asked, as route 7
reads a place. No table holds them and no job makes them.

| Key | Value | Box, sea cells only | Distance from the coast | Baseline |
|---|---|---|---|---|
| `sst_california_coast` | Sea surface temperature | 38° N to 42° N, 130° W to 122.5° W | 100 km | none |
| `sst_anomaly_peru_coast` | The provider's anomaly, `anom` of the day file | 10° S to 15° S, 85° W to 74° W | 200 km | `1971-2000`, NOAA's climatology |

A cell is in a region when its centre lies in the box and within the distance
of the centre of a land cell of the day file's own mask. The longitudes hold the
Pacific side of each coast. The value is the mean over the cells that hold one,
each weighted by the cosine of its latitude, and `err` is the same mean of the
cells' error estimates. `as_of` is the newest day file held, held as route 26
holds a day, and `delta` is against the day file seven days before, absent when
that one is not held. `evidence_id` names the records of those day files, whose
`product_state` says whether a day is preliminary. `state` is RFC-001's rule for
daily sources, asking the runs of the jobs that write day files. A figure is
absent from `figures[]`, never zero, when no day file with its evidence is held,
the dataset is not cleared or the region has no value on the day. A day file
that cannot be read makes the whole route answer 503. The coast rule is not a
locked decision (RFC-015, open question 9).

#### Waiting for a source

Nobody has read the records these routes would serve, so they have no shape,
no table and no job here. A shape is written when its provider's record is
read; until then the layer or block is absent from V1 and stays in the plan
(D19).

Routes 12 and 13 are after V1 (D29): V1 shows the wrecks, reefs and vents
that have entries, as highlights and Atlas entries from files. The bulk
record layers, and walk-around 3D models made by others and placed on the Globe,
come after V1, each when its source and licence are read. Bathys's own craft
reconstructions on Atlas pages are not these: they are in V1 (ADR-024,
§components/craft-model).

| # | Path | Called by | Waits for |
|---|---|---|---|
| 12 | `/layers/wrecks` | Globe wreck records, after V1 (D29) | After V1; a wreck record source (RFC-014) |
| 13 | `/layers/vents` | Globe vent records, after V1 (D29) | After V1; a vent record source whose licence is read (RFC-014) |
| 15 | `/layers/vessels` | Globe research vessels layer; home vessel pin | A vessel position source (OQ-32) |
| 16 | `/assets/{asset_id}/track` | The asset's panel, "Where it has been" | A track source (OQ-32) |

#### Open points of the routes

| Routes | Open |
|---|---|
| 2 | What the ranges "30 d", "1 y" and the mock-up's "Since 1981" draw on the map section, now that the days held start in 2020 (D93). A range longer than 366 days is monthly values (RFC-002). Open: O110 |
| 4, 5 | The open numbers of the method are in RFC-014. Heatwaves and bleaching carry a point only; whether a layer draws extents is RFC-014's |
| 7 | No source is chosen for bottom-water temperature; the value is absent until one is (D19) |
| 8 | The mock-up's timeline entries are authored sentences. Rows hold no prose, so the text of a `mission` entry comes from its file; whether authored entries live in the place file instead is open |
| 7, 9 | What counts as inside a place that is only a point (§contracts/point-lookup settles the test itself) |
| 7, 14 | The protected-areas layer, and `protected` of route 7, are absent until the provider's current terms are read in full and the reading is written down (D51) |
| 22, 25 | How long a superseded `rev` stays for a page that holds the old one |

Shown in the mock-up and without a route:

- The water-column view on the Globe: after V1 (D30). Surface currents and
  chlorophyll are daily maps (D30); route 25 serves one file a day, of sea
  surface temperature only (D95).
- The "Expeditions over time" chart on the Atlas index: no source is
  named, so it is absent from V1 until one is (D19).

V1 has no error-report path (D9): no "Spot an error?" route exists.

### event-share-picture

The picture a shared link to an event shows (D33) and the preview tags that
name it. Bathys's own extension makes both (D79), one per event.

The platform's share-card seam cannot (run, step 14, at `096aa54ef223`): its
card kinds and their builders are a fixed set of seven (`server/og/build.py:33`,
`:83-91`), a contribution only feeds data to the platform's own cards
(`extensions.py:143-152`, `:215`), its card route is registered before any
extension's (`server/app.py:296`, `:299`) and it tags only its own two-segment
paths (`server/spa.py:44-51`, `:157-163`). The card address answered 404 and
the event page carried no preview tag. Asking the platform to accept card
kinds from an extension is a later convenience and not a V1 dependency (D79).

Proposed, none of it built:

- **The picture** is route 24, `/events/{event_id}/card.png`, under the prefix
  the edge already forwards. It is drawn with Pillow (approved, D78; no package
  declares it since the tile code was removed), and a font whose licence is read first. It names the baseline of
  any figure it prints (D37), and its cache rule lets a correction or a
  retraction through.
- **The tags** reach the HTML answered at `/atlas/event/{id}`, before any
  script runs, by one of two ways: a route of the extension at that address
  reads the built shell, adds the tags from the row and answers it (the edge
  forwards the address to the server, and the page then needs the server up);
  or the web server includes a fragment that a route of the extension returns
  into the static shell. A test route at that address answered 200 directly on
  the server; neither way has been tried. Which one is open
  (§contracts/open-points).

### data-dictionary

The extension's tables. Twenty are built by sixteen migrations; nine of the tables
are run (steps 5, 6, 7, 11 and 13). The migrations are `ocean_0001_oisst` (evidence, observation), `ocean_0002_curated`
(import, curated record and relation), `ocean_0003_events` (event, dataset, and
the record kind of evidence), `ocean_0004_run`, `ocean_0005_area`,
`ocean_0006_map`, `ocean_0007_drop_map_day`, which drops the table the sixth
made (D96), `ocean_0008_err` (`err_mean` of an observation),
`ocean_0009_climatology`, `ocean_0010_series` (the regions and their
values, with the row `global-60`), `ocean_0011_floats`, `ocean_0012_detection`,
`ocean_0013_place_heatwave`, `ocean_0014_dataset_short_name`,
`ocean_0015_float_count` and `ocean_0016_series_and_records`. The others are Proposed and have no table.
The downgrades from the last back to `ocean_0009_climatology` have been run, on
a test database. Tables are named with the module prefix and no schema, and are reached
through SQLAlchemy Core only (`extensions.py:153-170`). Columns follow the
platform's RFC-141 shapes where it has one, so rows can move without changing
ids (ADR-033). `oisst.daily`, `dayfile.write`, `oisst.aggregate`,
`heatwave.climatology` and `argo.index` are the job names the code writes; the
others are proposed (RFC-014). Every attempt of a job writes a run record of the
platform (D54); `ocean_run` holds beside it what Bathys's routes read (RFC-001).
`curated-import` and `dataset-show` write no `ocean_run` row (`curated-import`
records itself in `ocean_import`); whether they are jobs is open
(§contracts/open-points).

The plane is `player`, one only (run, step 12). The module names it
(`planes=("player",)`), where the platform's default is both
(`extensions.py:171`), and the extension's history is checked at start on that
plane only (`db/engines.py:181-194`). The server, the worker and every command
open the plane of `PODCAST_DB_PLANE`, `player` when unset. A process started on
another plane is not stopped at start: the server started and its first
database route answered 500. A second plane would hold separate rows and buys
one Bathys deployment nothing.

| Table | Holds | Written by | Read by routes | State |
|---|---|---|---|---|
| `ocean_evidence` | Where each value came from | every job | every route with values | Built |
| `ocean_dataset` | One row per data product or record set, with its rights | `day-file` and `days-load` add the OISST row at `to_verify`; only `dataset-show`, the operator's command, sets `show` | every served route, for credit and rights; 21; the export | Built |
| `ocean_observation` | Daily values per 5° cell | `oisst.daily`, `oisst-fetch`, `days-load` | no served route | Built |
| `ocean_region` | Named seas, reef regions, global and Arctic areas. Built with one row, the global band `global-60` (all sea cells from 60° S to 60° N) | the migration writes `global-60`; `regions.load`, proposed, the others | 4, 5 | Built |
| `ocean_region_value` | Daily and monthly values per region | `oisst.aggregate` (`series-build`); proposed also `heatwave.detect`, `crw.daily`, `seaice.daily` | 1, 2 | Built |
| `ocean_event` | Heatwaves, under each baseline; bleaching alerts, storms | `heatwave.detect`, `crw.daily`, `ibtracs.update`; today only test data | 1, 4, 5, 7, 8, 23, 24 | Built |
| `ocean_event_day` | An event day by day, with its lead-in | `heatwave.detect` | 4, 5 | Built |
| `ocean_climatology` | The mean and threshold grids of each baseline, one row per day of year (RFC-014), computed from the baseline years, fetched once (D94; what of them is kept: RFC-003 §4; O104) | `heatwave.climatology` (`heatwave-climatology`) | 5 | Built |
| `ocean_detection_day` | One detected day under one baseline: the share of the ocean in a heatwave, its area and the count of strong areas alive; the state and label grids are files (RFC-014) | `heatwave.detect` | 1, 2, 4, 5, 7, 8, and the next day's detection | Built |
| `ocean_event_place` | The places a detected heatwave was found at | `heatwave.detect` | 4, 5, 8 | Built |
| `ocean_place_heatwave` | Each place's own cell on the newest detected day, under each baseline | `heatwave.detect` | 7 | Built |
| `ocean_event_status` | Verification history | jobs, operator | 5, 6 | Proposed |
| `ocean_correction` | Corrections shown on a record | operator | 5, 6 | Proposed |
| `ocean_curated_record` | Keys of curated records | `curated-import` | 8; 7 and the record-count step | Built |
| `ocean_curated_relation` | Links between records by id | `curated-import` | 4, 5, 8 | Built |
| `ocean_import` | One row per import run, failed runs included | `curated-import` | 17 | Built |
| `ocean_float` | The latest position and profile time of each Argo float seen in the index's last 30 days; no history | `argo.index` (`argo-index`) | 10 | Built |
| `ocean_float_count` | How many floats sent a profile in the 30 days to the newest one of each index file read, with or without a position (D270) | `argo.index` (`argo-index`) | 1 | Built |
| `ocean_sighting` | Species occurrence records, in Darwin Core terms | `obis.occurrences` | 11, and the record-count step | Proposed |
| `ocean_place_record` | Record count per curated place | `obis.occurrences` | 9 | Proposed |
| `ocean_protected_area` | Protected-area outlines | `wdpa.monthly`; today no job, only test data | 7, 14, and the job that draws the tiles | Built |
| `ocean_month_item` | The strip's items: structured records and their short text (§constraints/structured-records-no-text-stages) | `expeditions.update`, `vessels.update`, `worms.new`, `redlist.changes`, `wdpa.monthly` | 23 | Proposed |
| `ocean_run` | What a run did for one source period, beside the platform's run record | every job | 6, and every route that says a `state`; read by 1, 2, 10, 21, 26 and 27 | Built |
| `ocean_series_value` | The numbers by period of the sources that hold theirs here: sea level, ocean heat, acidity and the sea ice extents, whose pages' bundles are made of them, and reef heat's yearly maxima and the warmest and coolest of the upper ocean along the Equator by month, kept beside their bundles. Temperature stays in its own tables; grids, maps and raw files stay files | `slow-records`, `sea-ice`, `reef-heat`, `sea-this-month` | no served route | Built |
| `ocean_record` | The sentence computed for a source's new period, which the platform stores as an item (ADR-033) | `records-write` | no served route; read by the transport `ocean_records` | Built |

#### Columns

A key is in bold. `evidence_id` always refers to `ocean_evidence.id` and is a
foreign key in the built tables. In a built table `?` marks a nullable column
and every other column is not null. A proposed table's row is a proposal.

| Table | Columns: name (type, meaning) |
|---|---|
| `ocean_evidence` | **`id`** (int). `dataset_id`, `dataset_version` (text), `dataset_doi` (text?), `variables` (text?, comma list), `obs_date` (date?), `file_name`, `source_url` (text), `product_state` (text?), `retrieved_at` (timestamptz), `size_bytes` (bigint), `sha256` (text), `kind` (text, `observation` or `record`, default `observation`), `provider_record_id` (text?), `period_start`, `period_end` (date?), `bbox` (text?), `method_version`, `climatology` (text?), `supersedes_id` (int?). Unique on `file_name`, `sha256`. The four columns that record evidence has no value for (`dataset_doi`, `variables`, `obs_date`, `product_state`) are nullable since `ocean_0003_events`; its downgrade deletes record evidence |
| `ocean_dataset` | **`provider`, `dataset_id`** (text), `title`, `doi`, `landing_url`, `licence_url`, `show_basis`, `cadence` (text?), `licence`, `credit_text`, `short_name` (text), `show` (text, `yes`, `conditional`, `no` or `to_verify`, default `to_verify`) |
| `ocean_observation` | **`obs_date`** (date), **`cell_id`** (text, south-west corner, `+10-030`), `lat0`, `lon0` (smallint), `sst_mean` (float), `anom_mean` (float?), `n_valid` (int), `coverage` (float), `evidence_id` (int). A day's rows are replaced in one transaction, so every row of a day names one file, and a final day is never replaced by a preliminary file. `err_mean` (float?; D36; the name is RFC-003's) is the mean of the source's error estimate over the cell's points, null where none is held. Proposed and not built: the minimum, maximum and maximum anomaly that BA-04 §14.3.1 lists |
| `ocean_region` | **`region_id`** (text), `scheme`, `code`, `name` (text; a provider's name, or Bathys's own for `scheme` `bathys`), `geometry` (json, GeoJSON), `min_lon`, `min_lat`, `max_lon`, `max_lat` (float), `evidence_id` (int?; null for a region Bathys defines itself) |
| `ocean_region_value` | **`region_id`**, **`day`** (date; the first of the month for a month), **`step`** (`day` or `month`), **`variable`** (text, `sst` or `anom`; `heatwave_area_share` proposed), **`baseline`** (text; the heatwave baseline of a value that depends on one, D37; empty otherwise), `mean`, `min`, `max` (float?), `coverage` (float?), `err_mean` (float?, D36), `product_state` (text?), `days` (smallint, the days the row is made from, 1 for a day), `evidence_id` (int). The evidence is no part of the key: a day's row names its day file's record, a month's the record of its manifest (§contracts/evidence-record), and a rebuild replaces the row and keeps the older record. Over the band, the mean and `err_mean` weigh each cell by the cosine of its latitude; `err_mean` is the mean of the cells' estimates, an upper bound and not the error of the mean (RFC-003 §2), and the anomaly's is the temperature's. `coverage` is the share of the band's 508,178 sea cells that hold a value. A month is the mean of its daily values and the least and greatest of its daily ones. The anomaly is the provider's own (1971-2000). No `is_current` column: nothing keeps a superseded row. The coastal figures of route 1 are rows of no table: their two regions are in `regions.py` and their values are worked out from the day files (§contracts/route-table) |
| `ocean_event` | **`baseline`** (text; empty where no heatwave baseline applies, D37), **`event_id`** (text, unique across baselines), `kind` (text), `region_id` (text?), `other_region_ids` (json?), `started_on` (date), `ended_on` (date?), `severity_level` (smallint?), `status` (text), `peak_anomaly` (float?), `peak_on` (date?), `area_km2`, `lon`, `lat`, `min_lon`, `min_lat`, `max_lon`, `max_lat` (float?), `merged_into`, `split_from`, `counterpart_id` (text?), `method_version` (text), `evidence_id` (int). Proposed (RFC-014): the region is a name, not part of the key, `counterpart_id` is the event under the other baseline, and ids are assigned once, in lower-case letters, digits and hyphens; no job assigns any yet |
| `ocean_event_day` | **`event_id`**, **`day`**, `anomaly`, `threshold` (float), `in_event` (bool; false in the lead-in), `area_km2` (float?), `err_mean` (float?, D36), `evidence_id` |
| `ocean_climatology` | **`method_version`**, **`baseline`** (text, D37), **`doy`** (smallint, 1 to 366 in a leap year's numbering, so 29 February is 60), `percentile` (smallint), `file_name`, `sha256` (text; the smoothed grids that detection reads), `unsmoothed_file_name`, `unsmoothed_sha256` (text?; the grids before smoothing, null for day 60, which has none), `built_at` (timestamptz), `evidence_id` (int). One row holds both stages, so the key stays one day of one baseline and another smoothing width rewrites only the smoothed pair |
| `ocean_detection_day` | **`method_version`**, **`baseline`** (text, D37), **`day`** (date), `product_state` (text?), `file_name`, `sha256`, `area_km2`, `share_percent` (float, over 60° S to 60° N), `events_open` (int), `evidence_id` |
| `ocean_event_place` | **`event_id`**, **`place_id`**, `first_day`, `last_day` (date) |
| `ocean_place_heatwave` | **`place_id`**, **`baseline`**, **`method_version`**, `as_of` (date), `started_on` (date?; null when not in a heatwave), `days` (int), `category`, `highest_category` (smallint?), `offset_km` (float), `evidence_id` |
| `ocean_event_status` | **`id`**, `event_id`, `at` (timestamptz), `status`, `source` (text?), `evidence_id` (int?) |
| `ocean_correction` | **`id`**, `subject_kind`, `subject_id` (text), `at` (timestamptz), `field`, `old`, `new`, `reason` (text) |
| `ocean_curated_record` | **`kind`** (the folder), **`id`** (the file's slug), `subkind` (text, the file's `kind`), `lon`, `lat` (float?), `geometry` (json?), `min_lon`, `min_lat`, `max_lon`, `max_lat`, `depth_m` (float?), `position_precision` (text?), `date_start`, `date_end` (date?), `record_hash` (text), `import_id` (int, the run that last wrote the row), `external_id` (text?, to match a provider's record). The platform's id, a second key (D41; `platform_id` in the file), gets a column when a query reads it, and none does yet (RFC-004). `date_start` and `date_end` are 1 January of the file's `start_year` and 31 December of its `end_year`; `date_end` is null where the entry is running or states `end_year_unknown`. Every mission and asset file carries a `start_year`; no import of those files has been run since they were added (not verified on any database). A place with `position` gets `lon` and `lat`. `depth_m` holds an asset's `depth`, what it is rated for, where it is meant as how deep a place lies |
| `ocean_curated_relation` | **`from_kind`, `from_id`, `relation`, `to_kind`, `to_id`** (text), `on` (date?). `on` is not in the key (§contracts/curated-files, "Dates"). Proposed (RFC-004): `to_kind` may be `region`, which is where the `place_id` of routes 4, 5 and 7 comes from; the vocabulary has no such relation yet |
| `ocean_import` | **`id`** (int), `commit` (text?), `imported_at` (timestamptz), `status` (text, `succeeded` or `failed`), `counts` (json) |
| `ocean_float` | **`platform_id`** (text, the float's number as the index's file path gives it), `profiled_at` (timestamptz), `lon`, `lat` (float; `lon` from -180 to below 180), `evidence_id` (int; the record of the index file). One row per float, and a load replaces them all in one transaction. Proposed and not built: `max_depth_m`, which the profile index does not carry. Whether floats are also kept from 2020 is open (O109); until it is decided only the latest position is held |
| `ocean_float_count` | **`evidence_id`** (int; the record of the index file, and the row goes with it), `window_first`, `window_last` (date; 30 calendar days that end on the day of the file's newest dated profile), `floats` (int; distinct floats with a dated profile in them), `without_position` (int; those of them with no position on any profile of those days). One row per index file |
| `ocean_sighting` | **`id`** (provider's occurrence id), `scientific_name`, `species_id` (text?, curated id), `lon`, `lat`, `depth_m` (?), `observed_on` (date?), `evidence_id` |
| `ocean_place_record` | **`place_id`**, `records` (int), `as_of` (date), `evidence_ids` (json) |
| `ocean_protected_area` | **`id`** (provider's id, text), `name` (text), `iucn_category` (text?), `geometry` (json, GeoJSON), `min_lon`, `min_lat`, `max_lon`, `max_lat` (float), `evidence_id` (int). No index on the bounds |
| `ocean_month_item` | **`source`**, **`id`** (the provider's record id), `kind`, `on` (date), `label` (text), `old`, `new` (text?), `lon`, `lat` (float?), `url`, `atlas_kind`, `atlas_id` (text?), `evidence_id`. Proposed, and provisional until each provider's record is read |
| `ocean_run` | **`id`** (int), `job` (text), `dataset_id` (text?), `scheduled_for` (timestamptz), `attempt` (int), `started_at` (timestamptz), `finished_at` (timestamptz?), `status` (text, `running`, `succeeded`, `failed` or `stale`, checked by the table), `source_period` (text), `records_written` (int, default 0), `error` (text?), `newest_value_day` (date?, the newest day of the job's own data held when the run ended, null for a job with no dated values; for the `state` of D35), `platform_run_id` (text?). Unique on `job`, `scheduled_for`, `attempt`, `source_period`. Which columns stay when the job moves to the platform's worker is decided then: what its record does not carry (§contracts/scheduled-jobs) |
| `ocean_series_value` | **`series_id`**, **`period`** (text; a year, a day, a month or a year and fraction, as the source dates it), `value` (float), `fetched_at` (timestamptz, when the series was last stored). A series is replaced whole by what the provider now states; one that holds more than three periods fewer than before replaces nothing and fails, until it has come on seven days, which `{series}:shorter` counts |
| `ocean_record` | **`natural_id`** (text, `item:{type}:{source}:{period}`), `content_type`, `source`, `period` (text), `period_start`, `period_end` (date?, the days the record speaks of, given to the platform under the same names), `title`, `text` (text), `figures` (jsonb, the numbers the sentence rests on), `url` (text, the dataset's page), `published_at` (timestamptz, when Bathys wrote it), `first_seen_at` (timestamptz). Written once and not rewritten |

Listed here and backed by no table: `ocean_event_status`,
`ocean_correction`, `ocean_sighting`, `ocean_place_record` and
`ocean_month_item`.

V1 has no report table (D9). Proposed (RFC-014): the licence of each
contributing OBIS dataset is stored, as a column of `ocean_sighting` or as
one `ocean_dataset` row per dataset, so non-commercial records can be
marked and removed (D16).

### point-lookup

Routes 7, 9 and 14 ask whether a point is inside an outline. `geometry` is
GeoJSON in a JSON column with its bounds beside it, the bounds narrow the
rows, and the extension's own code tests the point
(`ocean/bathys_ocean/geometry.py`; run, step 11, for route 14). No spatial
database extension is used, and the platform's database image carries none
that could be (`postgres:18` offers no PostGIS; step 11). Proposed: the job
computes route 9's counts when it writes.

- A `Polygon` or `MultiPolygon` only; another geometry is an error.
- A point on an edge or a corner is inside, within 1e-9 degrees.
- A point in a hole is outside; a point on a hole's edge is inside.
- An outline that crosses the 180° meridian is stored cut in two there
  (RFC 7946 §3.1.9), and whatever loads real outlines does the cutting. An
  uncut one is read the other way round the world and answers wrongly, with no
  error. The bounds of a cut outline span -180 to 180 and narrow nothing.
- Longitude and latitude are read as plane coordinates, so an edge is straight
  in degrees; an outline around a pole is not handled.
- Route 14 returns at most 50 areas (D13).

One stored polygon was looked up. The times of step 11 say nothing about
thousands of real outlines.

### curated-import

How curated files reach the database. The command is `curated-import
--content DIR [--verify]` (run, step 5). The six rules come from path to build
§3.3 and RFC-004 carries them as constraints. A row holds only what a query
needs: id, kind, relations, geometry, dates. Names, text and credits
stay in files.

1. One direction: files to rows, never back. Nobody edits an imported
   row.
2. Rows hold keys, not prose.
3. A full reconcile, not an upsert: an entry deleted from the files
   disappears from the rows.
4. The import verifies: it compares counts and a hash per record with
   the files and fails on a mismatch.
5. One content commit for both: the site build and the import read the same
   commit of the content, and route 17 reports which.
6. One id authority: the file's slug is the key and the address, and stays
   the address when the platform gives the object an id of its own (D41;
   §contracts/atlas-id).

As built (run, step 5):

- A command of the extension (`cli_commands`, `extensions.py:220`). It reads
  the folders of the content folder; the folder name is the kind. With
  `schema/kinds.json` present, a folder it does not list fails the run and the
  folders of written kinds are left out. No descriptor exists, so the fields it
  reads are fixed in the importer. It refuses a folder that holds no record, so a
  mistyped `--content` does not delete every row, and reads the vocabulary from
  `schema/relations.json`.
- **The canonical form** is the parsed file written again as JSON with sorted
  keys, separators `,` and `:` and no ASCII escaping, in UTF-8. `record_hash`
  is the SHA-256 of those bytes, over the whole file, so a change to prose
  alone updates the row. A number is written as Python writes it, so `1.0` and
  `1` differ. It is not RFC 8785.
- The reconcile is a difference in one transaction: a row is inserted,
  updated or deleted only where it differs from the files, so a second run
  changes nothing.
- **Verification compares every column** of every record, `import_id` apart,
  and every relation with its `on`, not the hash alone. After the write a
  difference rolls the transaction back. `--verify` compares with the files on
  disk, writes nothing and exits 1 naming each difference. A re-import repairs
  a row changed by hand.
- A relation is stored when the vocabulary marks it `imported`; one the
  vocabulary does not list, the same relation twice in one file, an id that is
  not the file's name or a missing key fails the run. The import does not
  validate against the schemas.
- **A deleted record's own relations go with it. Relations that other files
  state to it stay**, as do relations to something with no file; the run counts
  them by target kind
  (`relations_without_record`). `scripts/content_check.py` is what rejects
  such content.
- **A failed run leaves a row** in `ocean_import` with `status` `failed` and
  the error in `counts`, so route 17 reads the newest `succeeded` row.
- `commit` is `HEAD` of the checkout that holds the content, and null outside
  one. It is not the content: uncommitted changes keep the same value, so a
  deploy check needs a clean tree or a hash of the content.
- Two imports at once have not been tried; no lock is taken.

A region is not a curated record. Proposed here: the ids and names of the
region set are a committed file (§contracts/curated-files), which the check
of relations and `regions.load` both read. A route gives an event a
`place_id` only when exactly one place entry relates to its region; with none
or several it gives none, and the Place cell is plain text. The served route 5
does otherwise: it gives the first such place by id, so with several it names
one arbitrarily. The rule stands and the code is to be changed
(§contracts/open-points).

### curated-json

Authored content and attribution as structured files in the content
repository, reviewed by commit. Curated entries win over platform
records on a conflict. Locked (BA-04 §9; BA-06 §3; ADR-004).

### curated-files

Authored files live in `content/` of the content repository, which is
private, and their schemas in `schema/` of this one. Every
entry is shown only when every fact in it has a source (ADR-011; what a build
and a release each do about it is §constraints/every-fact-has-a-source).
Sourced means **per fact in the catalogue, per piece in writing** (D83): each
fact of a catalogue entry names its source; a science article, a story or a
feature article carries one source list, and its review record is the proof
that each statement was checked. The files are the only home of what has moved
(D84, D101): the mock-up is unchanged by a move and is no longer the source of
those records. The converter from the mock-up and `_schema/external-ids.json`
are removed.

#### Where they are read from

The site, the checks, the scripts, the import and the tests take five folders from
one helper per language (`web/scripts/roots.mjs`,
`ocean/bathys_ocean/roots.py`, which `scripts/roots.py` loads), and a test
holds the three to one answer. The schemas are `schema/` of this repository.
Each other folder is, in this order: the one its own setting names; else the one
in the sibling clone of the content or pictures repository, as the store's
settings name it (§components/content-store), where that folder exists; else the
made-up sample's. A relative setting is read from the repository root. A build
or a check says first which body it works on: `content: the content repository
at` with its place beside this repository, or `content: the sample`. A release
build (`BATHYS_RELEASE=1`, `make release-build`) refuses the sample, its
placeholder pictures and a content clone with work that is not committed and
pushed, and writes the pair into `release.json`.

| Setting | Holds | In the clones | On the sample |
|---|---|---|---|
| `BATHYS_CONTENT_DIR` | The curated files | `content/` of the content clone | `sample/content/` |
| `BATHYS_SCHEMA_DIR` | Their schemas, `kinds.json` and the relation vocabulary | `schema/` of this repository | `schema/` |
| `BATHYS_RESEARCH_DIR` | The source packs and reviews | `docs/research/` of the content clone; the content check, unset, looks for `docs/research/` beside the content folder | `sample/docs/research/` |
| `BATHYS_PICTURES_DIR` | The picture files, before `web/scripts/pictures.mjs` copies them to `web/static/media/` | the pictures clone | `.build/sample-pictures/`, drawn by `make sample-pictures` |
| `BATHYS_MOCKUP_DIR` | The mock-up's pages and data | `web/mockup/` of the content clone | none |

`BATHYS_MEDIA_DIR` is another thing: the served folder in which the loaders look
for a picture, `web/static/media/` unless set.

#### The layout

`schema/kinds.json` names the two families of kinds, and a folder of
`content/` is one of them or the build fails (D101):

| Family | Kinds | Shared schema | Imported into rows |
|---|---|---|---|
| Catalogue entries | `mission`, `asset`, `place`, `organization`, `species` | `entry.schema.json` | Yes |
| Written pieces | `science-section`, `science-article`, `story`, `feature-article`, `model`, `interactive` | `written.schema.json` | No |

Eight single files stand at the root, each with a schema: `glossary.json`,
`pictures.json`, `graphics.json`, `order.json`, `lens.json`, `standing.json`,
`data-views.json` and `science.json`. The import reads none of them; the check and the web build
read those that exist.
Beside them stand two files of the content store (§components/content-store):
`pictures.exempt.json` and, once a push has written it, `pictures.tree`.

| Shape | Place under `content/` | Today, 2026-12-26 | A fact, for D11, is |
|---|---|---|---|
| Mission | `mission/{id}.json` | 11 files | one item of `facts`; the prose is covered by the file's source list |
| Asset | `asset/{id}.json` | 32 files | as a mission |
| Organization | `organization/{id}.json` | 24 files; `uaf` has none (O98) | as a mission |
| Place | `place/{id}.json` | 21 files; the mock-up's sample heatwave record did not move | as a mission |
| Species | `species/{id}.json` | 7 files | as a mission |
| Picture records | `pictures.json` | 60 records | the credit and licence |
| Graphics records | `graphics.json` | 55 records | what the drawing shows, checked against `reference` |
| Glossary | `glossary.json` | 40 terms, reviewed | the definition; the file has one source list |
| Science section | `science-section/{id}.json` | 11 files; 7 have a 101, each reviewed | the piece: one source list; the review record is the proof (D83) |
| Science article | `science-article/{id}.json` | 60 files: 8 full and reviewed, 52 titles to write | as a section |
| Story | `story/{id}.json` | 6 files, reviewed | as a section |
| Feature article | `feature-article/{id}.json` | 8 files; 1 records its review | the piece; its sources are its place's |
| Interactive figure | `interactive/{id}.json` | None until the first is reviewed | the piece; each depth also stands in words in the piece it links to |
| Reading order, Lens words, data views | `order.json`, `lens.json`, `data-views.json` | In place | none |
| Sentences true only for now | `standing.json`: list of `{piece, says}` with `{again, look}` or `{always}` ([recipe](../recipes/standing-sentences.md)) | In place | none |
| Craft model | `model/{id}.json`, `{id}` the asset's | none yet | the piece: one source list, and each part's citations; the review record is the proof (D83) |

The written pieces moved on 2026-12-25 (D84). The statement-by-statement tie of
a written piece to a source is in the source pack and the review in
`docs/research/`, not in the file.

#### Catalogue entries

The fields the mock-up's records hold, by kind, kept as the account of where
each file came from. The shape of the build is "The entry as a file".

| Kind (mock-up source) | Required | Optional | Links by id |
|---|---|---|---|
| Asset (`assets-data.js`) | `id`, `name`, `kind` (`ship`, `hov`, `rov`, `auv`, `habitat`, `tow`), `type`, `org`, `status` (`active`, `retired`, `historic`, `commissioning`), `years`, `curio`, `lede`, `specs` [label, value], `depth` (m or null), `links` [label, url, kind], `missions` [names], `v` | `about` [], `depthNote`, `dived`, `service`, `serviceLabel`, `track`, `aboard`, `aboardNote`, `gallery` [credit ids], `videos` [title, credit, licence, source, embed, poster] | `org` to an organization; `aboard` to an asset. `missions` holds names, not ids |
| Mission (`missions-data.js`) | `id`, `name`, `kind` (`exp`, `cruise`, `prog`), `type`, `org`, `status` (`historic`, `complete`, `running`), `years`, `curio`, `lede`, `specs`, `assets` [], `links`, `v` | `orgs` [], `runBy`, `pic`, `story`: `art` [path, alt, credit], `beats` [when, title, text], `note` | `assets` to assets; `pic` to a picture credit record, not an asset; `org`, `orgs` to organizations |
| Organization (`orgs-data.js`) | `id`, `org`, `name`, `kind` (`igo`, `gov`, `inst`, `found`, `net`, `co`), `type`, `status` (`active`, `historic`), `years`, `curio`, `lede`, `specs`, `links`, `v`; a colour in `assets-data.js` | `pic`, `short` | `pic` to a picture credit record |
| Place (`places-data.js`) | `kind` (`wreck`, `reef`, `seamount`, `migration`, `range`, `vent`, `deep`, `water`, `now`, `instrument`, `ashore`; `ridge` and `sea` in the catalogue only), `name`, `where`, `photo` [path, caption, credit], `curio`, `lede`, `facts` [label, value], `sources` [label, url], `science`, `related` | `why`, `at`, `data`, `sensitive`, `tiers`, `model`, `fleet` [], `dives` [year, name, text, asset id], `heat`, `spark`, `chart`, `dots`, `column`, `photoKey`, `sample`; for a route: `route`, `phases`, `callouts`, `mapLabels`, `size`, `months`, `pts`, `labels`, `segs` | the record's key is its id; `fleet` and `dives` to assets |
| Species (`species-data.js`) | `id`, `name`, `kind` (`fish`, `shark`, `whale`, `reptile`), `type`, `v`, `curio`, `lede`, `about` [], `specs`, `gallery`, `articles` [id, title], `links` | none | `articles` to feature articles |

`v` marks an entry whose facts are verified. It is a gate of the build,
not a label on a page. One source of any kind is enough and a primary
source is preferred; nothing in the mock-up is dropped, so a missing
source fails the release build (D11, D99). The schemas hold no `v`.

Species are curated cards only: one for each species an article, place
or story names (owner, 2026-12-24). There is no on-demand long tail.

#### The entry as a file

As built (RFC-004 §2 to §5). One JSON file per entry, in a folder per kind,
named by its `id`. A record is named by `(kind, id)`; an id is unique
within its kind only. Ids are lower-case letters, digits and hyphens. A schema
rejects a field it does not list.

| Field, every catalogue kind | Shape |
|---|---|
| `id`, `name`, `kind` (the sub-kind), `curio`, `lede` | required strings |
| `sources` | required list of `{id, label, url, kind, checked?}`; `url` starts `http`; `kind` is a free string; `checked` is the date (`YYYY-MM-DD`) the source was last opened and read, which no page shows (D211). A written piece's sources have the same shape, `kind` optional. The mock-up's `links` are these |
| `facts`, replacing `specs` and `facts` | required list of `{key, label, value, sources[]}`; only the `key` is referenced; `value` is a string |
| `card` | required list of fact keys, what the card shows |
| `relations` | required list of `{relation, to_kind, to_id, on?, note?}`, stored on one side and derived on the other |
| `checked`, replacing `v` | optional `{on, by}` |
| `aliases` | optional string[] |
| `corrections` | optional list of `{at, field, reason}`; no page shows them, or when the entry was checked |
| `platform_id` | optional string: the platform's id, a second key beside the file's slug (D41) |

| Kind | Required besides | Optional besides |
|---|---|---|
| Mission | `type`, `status` (`historic`, `complete`, `running`), `years`; one of a `run_by` relation, `person_operators` or `no_operator` (why there is none) (D82, D85, D263) | `pic`, `maps`, `videos`, `story` `{art {path, alt, credit}, beats [{when, title, text}], note}`, `start_year`, `end_year`, `end_year_unknown` |
| Asset | `type`, `status` (`active`, `retired`, `historic`, `commissioning`), `years`, `depth` (number or null), one of an `operated_by` relation or `person_operators` (D263) | `about`, `depthNote`, `dived`, `service`, `serviceLabel`, `track`, `gallery`, `videos`, `external_id`, `start_year`, `end_year`, `end_year_unknown` |
| Organization | `type`, `status` (`active`, `historic`), `years`, `colour` | `short`, `about`, `pic`, `position` |
| Species | `type` | `scientific_name` `{value, sources}`, `about`, `gallery`, `external_id` |
| Place | none | see "Place" |

**Maps** (ADR-026). A place and a mission may carry `maps`, a list of one or two different ids of
`pictures.json`, in the order the panel shows them. A map's record has `map: true`, `marks` (the ids of the places it
marks or outlines as a spot), `own: true`, `alt`, its text alternative, and `caption`, which names the data it was
drawn from. A map that shows a region and marks no point has `region_only: true`. The content check holds, in every
build: an id in `maps` has such a record; `marks` is listed, is empty only with `region_only`, names places and names
none with `no_position`, whoever names the map; a place with `no_position`, and a mission related to one by a
relation on either side, names only `region_only` maps; no `pic`, gallery or `hero` names a map, and no map is
recorded under an asset's id. What `marks` leaves out no check finds. A map is credited as every picture is.
A map's record may hold `narrow` (ADR-028), a second file of the same map for a narrow screen, with `file`, `sha256`,
`bytes`, `master` and perhaps `alt`; it is stored, sized and checked as any picture.
The record of a stored chart, which is no map, has `chart: true` and `own: true`; the pages link it at full size as
they do a map, and Credits lists it under Bathys charts.

**Interactive figures** (ADR-027). A figure is written content: `type` (`column`, `section`, `years` or `map`), `title`,
`line`, `still` (a picture or graphic id), `alt` and perhaps `still-alt` for the still alone, its words, `sources`
and `reviewed`. A part of a science article, a mission or a story may name one in `interactive`, and then shows its
still, its line and a link. A depth column lists `items`, each with the piece it links to (`ref`), its `depth-m`, its `line`, the words it
`quoted` and perhaps a `drawing` of `graphics.json`; its zones, facts, pressure rule and floor quote in the same
way. The content check holds, in every build:

1. Every `ref`, still and drawing exists, and a `ref` is a catalogue entry or a written piece, never a term or a view.
2. Every `quoted` string stands whole in a field of the piece that a page shows, never as the tail of a longer
   figure, in an address or in a source.
3. Every figure written in a line, a zone, a fact, the floor or the pressure note is in the quoted words, a length
   with its unit.
4. `depth-m` of an item and of the floor is a length of the words, its deeper end or its middle where `placed` says
   so; a fact stands at such a length or inside a quoted span; a zone below the surface begins at one.
5. A drawing's `subject` is named, as whole words, in its own record and in the item or its piece.
6. No science section takes the id `figures`.

A release also refuses a figure with no review and one that quotes a piece it withholds. No rule reads the `title`,
`line` of the figure, `intro`, `alt`, `still-alt`, `notes`, `floor.note` or an item's `name`: the independent review
does (ADR-018). Nor does a rule read whether the quoted words support the sentence. Keys use hyphens.

**The sea year by year** (`years`) lists its `seas`, each with its axis and its `says`: every sentence with the
`claim` that `interactive-build` proves from the series. The content check holds that a claim is of its own sea and
that a sentence says no figure but a year or a date. A sentence writes `{years}` or `{year}` where it names years,
which the bundle holds under `named`; its claim states what stands there on the file's `to`, the day of the still,
for a page without the values, and the build holds that to the series too. `otherwise` is the sentence for one year
that stands alone. The content check holds that each naming sentence leaves its place and states its years. A
sentence writes `{to}` where it runs to the last day held. The values come from route 28 when the page is open; the
page without them shows the still and the sentences. The web build's data limit does not count them.

**A map played week by week** (`map`) names its `under` and `over` pictures, its `place-names`, the `boxed` stretch
of coast and its `editions`, each a run of years with its `tab`, `heading` and `says`. A sentence may carry a `claim`
that `interactive-build` proves from the series, or the `source` it rests on; the content check holds that the source is
listed, the two pictures exist and a sentence says no figure but a year, a date or its claim's `value`. The frames come
from routes 28 and 29: one day in seven, a byte a cell for its class of difference from the usual, drawn at two cells to
a cell of the quarter-degree source so that the edges run smooth, which the page says.

**A dive on a section** lists its `stops` once, in order, each with its `minute` from `start`, a `title`, a `text`,
perhaps a `clock`, a depth in `feet` and one `quote`, and what it is `held` to; with the `timeline` of depth over
minutes, the `levels`, the sea floor's `profile`, the `plan` and the `craft`. The stops are the one home of what
happened when, and any other view of the dive reads them. A stop is held to a piece, or to a source whose passages
stand word for word in the figure's `source-pack` under `docs/research`, each source with how it was found free to
read. The content check holds, in every build: a quotation stands in a passage of its source; no quotation stands in a
stop's text; every figure and time of day in a stop's title and text is in the quoted words; a clock is its minute, and
it and a depth in feet are in the words unless marked as `worked` out; a depth agrees with the timeline; a level's
depth and every figure in a level or a note is in its words or is one the profile gives; the profile runs from zero
past the landing and agrees with the two depths recorded from the grid. Each stop's `bar` is the figure's one rule of pressure at its depth on the timeline, so that any view reads it and
none works out its own: 1 bar at the surface and 1 for every `metres-per-bar`, with the denser deep water where
`pressure.deepest` gives it in quoted words; both figures use this rule. The `plate-note` is held as a level is. A metric figure followed in brackets by the account's own, in feet, inches or `a foot`, is taken as quoted when the
bracketed figure is in the words and the conversion holds to within 4 per cent. A Celsius figure beside its quoted
Fahrenheit is taken as quoted, and a note's `worked` times are its own reckoning. No rule reads whether the words support the
sentence.

**The split of the shared entry** is built: `entry.schema.json` asks none of
`type`, `status` and `years`, and each kind's schema asks what it needs.

`checked` is the reviewed state of an entry: the day its sources were last
checked, which the reader sees (D42). A story's beats need the same scientific
review (catalogue recipe), and no field records it.

#### Place

As built (`place.schema.json`; 21 files). `kind` is one of `wreck`, `reef`,
`seamount`, `migration`, `range`, `vent`, `deep`, `water`, `bay`, `now`,
`instrument`, `ashore`, `ridge`, `sea`. Whether a heatwave, a float and an institute are
places is open (O50).

| Field | Type |
|---|---|
| `where` | string, a region in words. A release asks for it |
| `position` or `geometry` | `{lon, lat, precision, sources}`; GeoJSON (§contracts/point-lookup). Optional while the site is built; a release asks for one of them or for `no_position` (D98, D108). 19 of the 21 files have a position |
| `no_position` | string, why the place has no position (withheld to protect a wreck; a moving object); never beside `position` or `geometry`. The page says it, and the place has no pin (D108) |
| `depth_m` | number, how deep the place lies |
| `pic` | picture record id |
| `gallery` | optional list of one to four ids of `pictures.json`, beside a `pic`, which stays the main picture. The content check refuses an id with no record, a map, and a picture the place names twice |
| `why`, `sensitive`, `data` | string: why it is so; what must not be exposed; what data exist and may be shown |

A place of kind `migration` or `range` also has the route its article draws,
all optional in the schema and written as the recipe has them:

| Field | Type |
|---|---|
| `route` | string, the key of its map and projected points |
| `months` | object, month number (1 to 12) to a sentence; only months with a published record |
| `labels` | string[], one per route point |
| `pts` | int[][], the months the subject is at each point |
| `segs` | `[from, to]` or `[from, to, "dash"]` list; `dash` marks an inferred leg |
| `phases` | `[name, colour, months]` list |
| `callouts` | `[point, title, text, dx, dy]` list, at most two |
| `mapLabels` | `[x, y, text, type]` list, x and y in percent of the map |
| `size` | `[length in metres, name]`, for the scale figure; the schema also takes a mark between the two |

Relations: `see_also` (the mock-up's `related`); a science article states
`explains` to the place (the mock-up's `science`); assets state `dived_at` and
missions `visited` (the mock-up's `dives` and `fleet`). A relation's `on` takes
a full date. The Globe's fields are those of "The Globe's authored fields".
The mock-up's "Tier now" fact is not carried (D104).

#### Organization

As built (`organization.schema.json`; 24 files). Every organization that
operates has a file, a partnership included (D40); one operator key, `uaf`, has none
(O98). A mission run jointly by many countries names no operator and says why
(D82, D85). The mock-up's repeated "Kind" fact is not carried (D104). `kind` is
`igo`, `gov`, `inst`, `found`, `net`, `co` or `community` (a body that
represents a people or a community); a value for a person is not
decided (RFC-004). Assets state `operated_by` and missions `run_by` or
`no_operator`; the organization's side is derived. A person who ran an asset or a
mission is named on the entry instead, in `person_operators`: one or more of
`{person, sources}`, each with at least one source id of the entry, with no file,
page or register row (D263).

#### Species

As built (`species.schema.json`; 7 files). Curated cards only: one for each
species an article, place or story names. `kind` is `fish`, `shark`, `ray`,
`whale`, `seal`, `sea-cow`, `bird`, `reptile`, `invertebrate`, `plant` or `alga`. `scientific_name` carries its own
sources and is shown beside the common name (D53); each of the seven names a source. A
species keeps its own copy of the facts it shares with a place, with their
sources (D101), and states `lives_at` to a place. Its feature articles are
derived from the article's `about`.

**Dates.** Every mission and asset carries a start year and an end year, and
the timeline shows them at year precision (D91). The schemas hold them as
`start_year` and `end_year`, each `{year, sources}`, and `end_year` is `null`
for an entry that is still running (D101): allowed only where `status` is
`running` (mission) or `active` or `commissioning` (asset). Where no source
gives the end year, `end_year_unknown` `{reason, sources}` says why, and
`end_year` is then absent (D107): the entry's page shows the reason, and the
import reads it as no end date. `sources` is empty where the reason is that no
page read states the year. A release asks for `start_year`, and for `end_year`
or `end_year_unknown`. `years`, free text, is still required.
Open: whether `years` stays beside the two fields (O106), and what a place's
timeline lists from them, since they say when the mission or asset existed and
not when it was at the place (O107). `on` of a relation takes a full date and is
not in the relation's key, so one asset that dived twice at one place cannot be
two rows: open.

#### What the checks ask

`scripts/content_check.py` checks every file against its schema and every link
by id against its record, in the files and in a text's `[words](kind:id)`
links. With `--no-source-check`, as `make content-check` runs it, that is all.
Without it, as `make release-check` runs it, the **release check** also refuses
(D83, D98, D99):

- a fact, an entry or a value (`start_year`, `end_year`, `position`,
  `scientific_name`) with no source;
- a video marked sample;
- a place with no `where`, or with none of `position`, `geometry` and
  `no_position`;
- a mission or asset with no `start_year`, or with neither `end_year` nor
  `end_year_unknown`;
- a species with no `scientific_name`;
- a written piece or the glossary with no recorded review, and, a feature
  article apart, with no source list (ADR-018);
- a picture by others without `sha256`, `source_page_url` or, where the licence
  asks attribution, `licence_url`;
- a graphic's label with no position.

A planned science article and a science section with no 101 are not asked for a
review.

With the source check on or off, the script also holds the content to what its
own `checks.json` declares, where it has one: a least number of records of a
kind, the values of named fields, the verdicts of each story and the like. These
are facts of one body of content and not of every valid one, so no test states
them (RFC-019).

#### The sample and the two bodies of content

`sample/` is a body of made-up content laid out as a content checkout is, with
no picture file: `web/scripts/sample-pictures.mjs` draws placeholders. A
coverage test (`scripts/tests/test_sample_coverage.py`) walks the schemas and
fails when a kind, a property or a listed value never appears in it, or an
optional property is never absent. The test suite runs on the real content and on the sample, each found as above; a test takes the records it
needs by what they are, and what is true of one body only is in its
`checks.json`. The fixtures of tests that plant a fault are copies of the
sample. The CI workflows of this repository run on the sample. The real content is
checked by the Real content workflow (`.github/workflows/real-content.yml`,
RFC-019, D223): it brings the content and the pictures with read-only keys, runs
the content check, the release check and the web app's checks, tests and build in
parts side by side, and prints only pass or fail, since its log is public; a failed step of the web tests also
prints the file, line, kind and time of each failed test, and nothing of what it said. It runs
on a push to any branch of this repository, nightly and by hand, never on a pull
request, and a newer run of a branch cancels the one under way.

The Checks workflow (`.github/workflows/checks.yml`) runs `make content-check`,
with the source check off, on the sample, on every push, on a pull request to
`main` and when started by hand. A release check of the sample fails on purpose, so the
release check runs in `real-content.yml`, in `make ci` and in `make
content-push` (D142). `make release-build` runs it before a web build with
`BATHYS_RELEASE=1` (ADR-019), and no workflow runs that target. The number of
faults is not written here: the script prints it, with the files and facts it
read, as the last line of each run.

**What a fact has a source means in practice** (D83). In the catalogue, each
fact, and each `start_year`, `end_year`, `position` and `scientific_name`,
names the ids of sources of its file; the check sees that an id is named and not
that the page says it. That is the sourcing method's work: an independent
reviewer opens every cited page
([the catalogue recipe](../recipes/catalogue-entry.md)). Where good sources
disagree the citation comes off and the owner decides (D106). In writing, a
piece names its sources once and its review record is the proof that each
statement was checked (ADR-018).

Proposed (RFC-004): each kind has one descriptor, a data file: its name,
sub-kinds, schema, the facts its card shows, its tabs, which fields are
translatable text and which the import reads. None is written. One vocabulary
file, `schema/relations.json` (built), names each relation, the kinds it
joins, its two phrases and whether it is imported: `operated_by`, `run_by`,
`used`, `carried_by`, `dived_at`, `visited`, `lives_at` (imported), `about`,
`explains`, `see_also` (not). Every organization that operates is an
organization entry, a partnership included (D40); a person who operated is no
relation (`person_operators`, D263). Open: whether a heatwave, a float
and an institute are places (O50, set aside by the owner); whether a mission
names its places by a relation or by a `places[]` field
(§contracts/open-points).

#### Files that drive the site

| File | Shape, as the schema has it |
|---|---|
| `order.json` | `sections` (science section ids, in order), `lead_story`, `collections` (`{id, title, line, stories[]}`) |
| `lens.json` (§components/science-lens) | list of `{term, match[], target?}`: a glossary id, the words that mark it, an optional `{kind, id}` |
| `data-views.json` | list of `{id, name}` |
| `science.json` | `intro` (paragraphs of the Science landing), `reviewed` (`false`, or `{on, file}` as on a written piece) |
| Regions (§contracts/curated-import), proposed here, no schema | list of `{region_id, scheme, code, name}` |

#### The Globe's authored fields

Proposed (RFC-010). A `highlights` file: `id`, the Atlas `kind` and `id`,
layer, the card's one line and picture (D17), one link. A map block on an
entry: layer, `tier_max`, track stops, `on_land`.

#### Written pieces

As the schemas have them, and as the files in `content/` hold them (D84). Every
piece has `id` and may carry
`reviewed`, `checked` `{on, by}` and `sources` (the entry's shape; `kind` is
optional). `reviewed` is `false` or `{on, file}`, the review's date and its file
in `docs/research/`. A link is by id, never by page address; the build makes the
address, fails on a name that does not resolve, and derives the other direction
(D63).

| Piece | Required | Optional |
|---|---|---|
| Science section | `name`, `line`, `tool` (`light`, `pressure`, `sound` or null), `articles` (ids, in reading order) | `opener`, its 101, two paragraphs |
| Science article | `section`, `title`, `state` (`full` or `planned`); a full one also `line`, `short` (3), `parts` (5 to 7), `terms`, `more` (2 to 4), `sources`, `reviewed` | `hero` `{picture, alt, caption}`, `figs` (at most 3, at most 2 of them generated explainers), `live` `{h, rows, links, note?}`, `relations` |
| Story | `title`, `question`, `dek`, `collection` (an id of `order.json`), `published`, `evidence` (key to `{claim, observed, source_text, sources}`), `chapters`, `follow` `{atlas, science, data}`, `sources`, `reviewed` | `hero` |
| Feature article | `kicker`, `title`, `dek`, `body` (blocks, at most two quotes), `relations` (`about` its place), `reviewed`; its `id` is the place's | `hero` |

A `planned` article holds `id`, `section`, `title`, `state` and perhaps `line`;
it is hidden in a release, and the mock-up's short texts are not carried (D101).
A story chapter is `{id, h, ps, note?, verdicts?, figure?, exhibit?}`, `figure`
being `{picture, alt, caption}`, a stored chart or map; a verdict
`{idea, word, scope}` with `word` one of `Holds`, `Weakened`, `Open`,
`Not found` or `Ruled out`; an exhibit is `bars`, `line`, `table` or
`scorecard`. In a paragraph `{ev:key}` places an evidence marker. A chart or
table of our own sums says "our arithmetic on" the source, with the data set,
its version and the date read (D76). No story is filed under Cousteau (D90);
whether the index keeps a Cousteau row is open (O105). V1 needs twelve stories
(ADR-017). A feature article has no source list of its own: its facts, route
and sources are the place entry's (D83). A figure and its date in "See it now"
come from a route, never from the file; which route is open.

#### Craft models

A model's `scene` is `{figure | stops, reviewed, still, missions, note, water, floor, silt, snow, view, moments?, window?,
cabin?, hatch?, lamps?, coral?, bottom?}` (`lamps` light that is not the craft's, `coral` stalks on the floor whose rings of
light run where a moment says `rings`): `figure` an interactive figure of a section; or `stops`, the scene's own day, each
`{id, title, text, feet, lamps, citations, minute?, clock?, bar?, signs?, quote?}` with `citations` the model's sources
and times given for every stop or for none (with none the dive shows no clock and is not played); `water` `[feet, colour, daylight]` from the surface down,
`moments` by stop id. `bottom` is a drawn sea floor in place of the flat one: the depth of the landing point, the
floor's cliff and rises, the chimneys, the things laid on it, the animals by place and number, the camera and the words
of each stop on it, and the one line that says what is ours. It names stops of the day, has one chimney that breaks
and cites the model's sources. The content check asks that the figure, the still, each mission, each part and each stop named
exist and that the water is listed downward; a release asks for the scene's own review.

A craft model is `model/{id}.json`, with `{id}` the id of the asset it shows, and the asset names it:
`"model": "{id}"` (`model.schema.json`). It holds `name`, `full_name`, `as_on`, `configuration`, `line`, `still`
(a picture id), `reviewed`, `sources` `{id, short, label, url, kind?, checked?}`, the disclosure
`{note, about_title, counts, about}`, the view's words,
the frame and bounds, the colours, the camera presets, the finishes, the paint schemes, the lettering, the groups and
the parts, and `principal`, the ids of the parts named where no model is drawn. A part carries its confidence word, `measured`, `maker`, `drawn`, `seen`, `eye` or `unknown`, its citations
`{key, page?, what?}` against the file's sources, its shape and that shape's parameters; the pages its material
comes from are citations of their own, `material_citations`. Everything in the file
reaches the browser, so it holds nothing that no page renders. The content check asks that every citation resolves,
that a part is cited unless its confidence is `unknown`, that every id and finish named exists, that no string
names a file, that the account holds no count and a material no page, that the still has a record, and that each
model and its asset name each other.

#### The glossary

`glossary.json` holds `reviewed`, `sources` and `terms`, each
`{id (gl- and a slug), t, d, short?, see? (term ids)}`. BA-00 §7 is canonical
for the words.

Proposed (RFC-013): every block of a feature article, a science article and a
story's chapter has a stable `id`; only a story's chapters have one today.
The file shapes of guided tours belong to RFC-008, after V1.

#### Records about pictures and graphics

| Record (mock-up source) | Required | Optional |
|---|---|---|
| Picture record (`content/pictures.json`), keyed by picture id | `file`, `title`, `author_or_credit`, `licence`, `licence_id` (normalised), `source_page_url`; for a release, `licence_url` where the licence asks attribution and `sha256` of the fetched file for a picture by others (D24) | `own`, `licence_url` otherwise, `non_commercial` and `no_derivatives` (each set by hand where the basis is a decision; else derived from `licence_id`), `image_url`, `caption`, `description`, `subject`, `focal` [x, y], `score`, `model_score`, `picked`, `why`, `reason`, `rejected` [page, score, reason] (ADR-007) |
| Video, on an asset or a mission, one at most | `title`, `credit` (the channel), `licence`, `source` (https) | `licence_id`, `date`, `length_s`, `poster` (an id of a picture of ours), `embed`, `non_commercial`, `no_derivatives` |
| 3D model made by others, for the Globe (after V1, D29; no file; a craft model is not one, ADR-024) | `id`, `file`, `title`, `author_or_credit`, `licence`, `licence_id`, `licence_basis`, `source_page_url` | `licence_url`, `non_commercial`, `no_derivatives` |
| Graphics, served (`content/graphics.json`; see "Graphics record"), keyed by graphic id | `file`, `aspect`, `style`, `date`, `tool`, `reference` | `name`, `sci`, `look`, `labels`, `note`, `length_m`, `focal`, `modifications` (ADR-008) |
| Graphics, not served (`docs/recipes/house-graphics-records.json`, beside the recipe), keyed by graphic id | `prompt` (the brief), `check` (the check note), `checked_by` (the checker), `model`, `job_id` (the job), `modifications`, `reference` | none |

#### Stored files

Every picture and drawing record also says what is stored (RFC-019, slice 3).
The fields are optional in the schemas; where the pictures folder holds the
index of the stored sizes and the content holds `pictures.exempt.json`, the
content check requires them.

| Field | Type | What it is |
|---|---|---|
| `sha256` | 64 hex characters | The served file's checksum |
| `bytes` | integer | The served file's size |
| `master` | `{sha256, bytes, kind}` | The master's checksum, which is also its LFS object id, its size, and `camera-original`, `site-largest`, `source-download` or `generated` |
| `no_master` | string | In place of `master`: why there is none |

A record has `master` or `no_master`, never both. A file under `img/` in the
pictures folder has a record or an entry in `pictures.exempt.json`, keyed by its
path, with `class` (`render`, `mock-up` or `unused`) and `reason`; an entry
names a file that is there. The sizes and their index need neither. The check
also faults a record whose file is absent, a checksum or size that differs, and
stored sizes that are missing or stale. Without a pictures folder of that kind
it says `not checked: no pictures` and passes these rules over.
A body of content whose `checks.json` declares `records_complete` has these
fields asked of every record with or without the files, and one that declares
`pictures_exempt` fails without its list; the real content declares both.

#### Graphics record

Two records under one graphic id (D12, D49; house-graphics recipe). The served
one is `graphics.json`; the other is
`docs/recipes/house-graphics-records.json` of the content repository, and no
page reads it.

| Served field | Required | Type |
|---|---|---|
| `file` | yes | string, the picture's path |
| `aspect` | yes | number, width over height |
| `style` | yes | a style of the recipe; in use: `flat silhouette`, `ink and wash`, `ink and wash diagram`, `blueprint`, `logbook`, `luminous cross-section`, `encyclopedia cutaway` |
| `date` | yes | date |
| `tool` | yes | string, the generic words `image model`, naming no product |
| `reference` | yes | `{file, url?, licence?}`, strings: what it was checked against, its source |
| `name`, `sci`, `look`, `note` | no | string |
| `focal` | no | `[x, y]` as fractions of the sides: the point a crop keeps in view, as on a picture record |
| `labels` | no | list of `[x, y, title, text]`, x and y in percent, or of `[title, text]`. A label needs no position: the page shows it as a titled line above the drawing (D113) |
| `length_m` | no | number |
| `sha256`, `bytes`, `master`, `no_master` | no | See "Stored files" |
| `modifications` | no | string[]. The recipe puts it in the served record; no served record has it, and RFC-007 §6 does not list it |

The record beside the recipe holds `prompt`, `check`, `checked_by`, `model`,
`job_id` (strings), `modifications` (string[]) and, where there is one,
`reference`. `checked_by` is the reviewed state of a drawing. The recipe calls
a picture that has not passed its check a placeholder, and no field marks one.
The marks and keys of a science article's explainer are in the article
(`figs`), not in this record.

`sha256` is what the fetch command checks a picture by others against (D24;
§constraints/hermetic-build). All 60 records of `pictures.json` carry it, six
are marked `own`, and the release check finds no licence field missing. The credit of the owner's own
photographs keeps the owner's name (D103).

`licence_id`, `non_commercial` and the model record carry D16: a picture or
model under a non-commercial licence is shown, marked on its credit line
and recorded so all can be removed in one pass. A non-commercial video, and a
picture whose licence forbids derivatives, are shown like any other, and a
crop for layout is display (D48); `no_derivatives` records the second beside
`non_commercial`, so either can be found and removed (RFC-007 §3, which also
says what is refused). The served record of a drawing holds the fields of "Graphics
record" and no others. The brief, the check note, the checker, the model and
the job are in the record beside the recipe and are never served (D12, D49);
the Colophon makes one statement per section (D49). Five of our renders have no
picture record, since no licence is stated for them.

The Credits, Colophon and Library pages are made at build from these records
and the pages (`web/src/lib/server/manifests.ts`); no manifest file is written.
RFC-007 proposes manifest files (`images`, `links`, `sources`,
`original-work`).

### dataset-snapshot

`datasets.json`, exported by a command of its own, before the build and not
by it (§constraints/hermetic-build), so CI needs no running platform.
`datasets-export --out FILE` writes it: a list with one entry for each data
product and record set, whatever its `show` says, ordered by `provider` and
`dataset_id`, with `provider`, `dataset_id`, `title`, `short_name`, `licence`,
`licence_url`, `credit_text`, `landing_url`, `cadence`, `show`,
`show_basis`, `show_decided_on` and `retrieved_at`, the UTC day of the
newest retrieval. Where `show` is not `yes`, only `provider`, `dataset_id`,
`title` and `show` carry a value and every other field is null: the site build
reads the file, `show_basis` is the operator's own free text, and nothing of
an uncleared dataset's terms or retrievals leaves the database. A value not
held is null; `show_decided_on` is always
null, since no column records when `dataset-show` was run. The same rows
give the same bytes, so the file carries no time of export. No snapshot is
committed. Decided that it is
generated, not edited (owner, 2026-12-23, OQ-51; BA-04 §4.1, §9). The
platform has no dataset records yet, so it is exported from
`ocean_dataset`. Proposed (RFC-016): the export is committed to the
repository. A committed date is as old as the export, so the Sources page
takes freshness from route 21 (`web/src/routes/data/`). It reads the snapshot
when a build has one, keeps the entries whose `show` is `yes` and of each the
fields its table and citations show. It shows no date of the file: a dataset the route does
not answer for reads unavailable.

### texture-route

Ground tiles and protected-area tiles are static files under a versioned
path on the site's origin, with no route (§components/tile-set; ADR-016, which
supersedes ADR-010; D15). A day's map is no texture tile set: it is a data file
from route 25, under an address that carries a revision (D95, D96;
§contracts/daily-map-files). The globe picture of route 22 follows the revision
rule (Proposed; O108).

### daily-map-files

One file holds one day's map (D95, D96; ADR-016; `ocean/bathys_ocean/dayfile.py`;
[findings](../research/findings/day-file.md)). RFC-011 keeps what is not settled.

| Part | As built |
|---|---|
| File | `$OCEAN_DATA_DIR/maps/day/{day}/{rev}.bin.gz`, a gzip stream |
| Header | 32 bytes, little-endian: `BSST`, version 1, header size, columns 1440, rows 720, day as YYYYMMDD, 100 units per degree, missing value -32768, first cell's latitude and longitude, cell size |
| Planes | `sst`, `anom`, `err`, each int16 hundredths of a degree, rows from the south, columns eastward from 0°; then a mask of one byte a cell: 255 land, else ice cover in percent |
| Coding | Each value is the residual against its west, south and south-west neighbours, zigzag coded, all low bytes then all high bytes; nothing is lost against the source |
| Revision | 16 hex digits of SHA-256 of the file's own bytes. A file is never overwritten; older revisions stay and stay served |
| Newest of a day | `current.json` beside the files: the revision and its evidence record's id |
| Writing | From a stored day's raw file, final before preliminary: `days-load` for a range, a step of `feed.temperature`, under the run row of `oisst.daily`, or by hand `day-file --day`, with one `ocean_run` row under `dayfile.write` |
| Source | OISST only; a dataset is served when its `show` is `yes` |

A day measured 0.93 MB (the median of 30 days, D96). It was measured on a
laptop; no phone has read one. The public server only reads `maps/`, and a
deployment mounts it read-only; that it cannot write there is not shown.
Values are passed on only where a dataset's terms allow it (D95): no field of
`ocean_dataset` records that apart from `show`.

### scheduled-jobs

The jobs are the platform's job definitions and write its run records (D54).
Each source is a feed, one data job of the platform's (ADR-033). The schedule is
`ocean/bathys_ocean/feeds.yaml`, in UTC unless the deployment says otherwise:

    podcast_scraper jobs run --schedule ocean/bathys_ocean/feeds.yaml --corpus-root DIR

| Job | Runs at | Steps |
|---|---|---|
| `feed.ocean-heat` | 1 February, May, August and November 09:15 | `slow-records --only` its record, then `records-write` |
| `feed.sea-level`, `feed.acidity` | Mondays 09:00, 09:30 | `slow-records --only` its record, then `records-write` |
| `feed.atlas` | Mondays 10:00 | `sea-slices`; nothing to fetch while the edition held stands |
| `feed.deep-sea` | Mondays 10:30 | `sea-this-month`, `sea-under`, `records-write` |
| `feed.floats` | Mondays and Thursdays 12:00 | `argo-index`, `ocean-floats` |
| `feed.temperature` | Mondays 13:00 | `days-load`, `series-build`, `ocean-temperature`, `el-nino`, `seas`, `heatwave-detect` for both baselines, `marine-heatwaves`, `places-today`, `raw-prune`, `detection-prune`; then, each whether or not another failed, `interactive-build` for `el-nino-peru`, `sea-surface-years` and `pulse`, and `records-write` for the sea surface, marine heatwaves and El Niño |
| `feed.sea-ice` | Mondays 16:00 | `sea-ice`, `records-write` for both poles |
| `feed.reef-heat` | Mondays 16:30 | `reef-heat`, `records-write` |
| `ocean.items` | daily 18:00 | `items-store`, in a process of its own: the platform's ingest over the records of every source |
| `ocean.report` | daily 20:00 | reads the lines of `sources-report`, sends a `feed_status` event for each, and fails naming each feed that is late or quiet |

`ocean.report` sends one `feed_status` event for each of those lines, whether or
not anything is wrong, so that an alert in the observability stack also notices
that none came: `feed`, `late` and `quiet` (true or false), `status` (`ok`,
`late` or `quiet`, late first), `last_good_run` and `newest_day` (ISO 8601, or
`none`). Lateness is told there and not on a reader page.

A feed has 3 attempts 1800 s apart and `ocean.items` 3 attempts 600 s apart. A
step that fails ends its feed, the figures and records of the temperature feed
apart, and what was published before stays served. A step whose lock another
process holds fails the feed, which is tried again. A feed refuses to run without
`OCEAN_DATA_DIR`. The World Ocean Atlas and the float positions make no records,
and the comparison record of 1982 to 2019 is no step of a feed: it is made once.
The sources of the records are in audience `review`, which no reader sees. The
commands run by hand too.

The platform provides (its RFC-141 §7 phase 1a): the seam
`Extension.data_jobs`; a `jobs` command with no port, a heartbeat and a clean
SIGTERM, with its own schedule file, which exits non-zero with no scheduling
library, no enabled job or no database engine; `max_attempts` and `backoff_s`
per job; a UTC slot and a run id handed to the job. Run records stay in
`corpus.ingestion_runs`, marked by `job_kind` (a row without it is a pipeline
run), with the natural id `job:{entry name}:{slot as UTC ISO-8601}:{attempt}`,
claimed by insert-or-nothing; the sweep at start marks stale only the worker's
own job rows. One worker for each schedule for each database is supported, and
a restart loses the interrupted slot and any waiting retry until the next one
(RFC-001).

`argo.index` is a data job (`ocean/bathys_ocean/data_jobs.py`): 2 attempts,
600 s apart, the code path of `argo-index`, refused without `OCEAN_DATA_DIR`.
Its `ocean_run` row names the platform's row in `platform_run_id`. It stays
declared and the schedule does not name it. `oisst.daily` is still a job kind.

The wrapper in `runs.py` (a lock per job, stale marking, `ocean_run`, the
platform's `record_run`, 3 attempts 30 s apart) stays, and a feed's steps run
through it (RFC-001). The trigger of the spike, `worker.py` (`jobs-run`, the
platform's `SchedulerService` in a process of ours), is deleted. Step 7 showed: nothing fires in the public posture;
the trigger fires each slot; a failed attempt is retried as attempt 2; a killed
run's rows read `stale` after a restart; the same day run twice changes no
count; a stopped worker reports a missed slot and does not run it. The
platform's scheduler records nothing for an extension's job
(`server/scheduler.py:612-620`): the platform row exists because the wrapper
writes it (`db/ingestion_runs.py:72`), under its own key
`ocean:<job>:<entry>:<slot>:<period>:<attempt>`, with no summary and only with
`PODCAST_DATABASE_PIPELINE_RW_URL` set. Both lines are read at `e7f64d117a61`.
The one-shot `oisst-fetch`, `day-file`, `days-load`, `series-build` and
`heatwave-climatology` go through the same wrapper.

### public-posture

What a public deployment needs (run, steps 8 and 12, at `096aa54ef223`;
`stack/Caddyfile` is the local stand-in).

**The server** runs with `PODCAST_SERVE_APP_ONLY=1` and
`PODCAST_CORPUS_SERVED_FROM_ROWS=1`. Without the second, every route of the
extension answers 503: a platform guard for its own corpus covers every path
under `/api/` and `/og/` but health, version and account paths
(`server/files_listener_guard.py:30-46`, `:71-82`; `server/app.py:895`), and an
extension cannot opt out. The setting states that a corpus cut-over happened,
which means nothing for Bathys. With it, `/api/health` logs two warnings while
`PODCAST_DATABASE_CORPUS_RO_URL` is unset.

**One plane**, `player`, for server, worker and commands
(§contracts/data-dictionary).

**The web server does what the platform does not:**

- forwards `GET` under `/api/app/ocean/` and answers 404 to every other path
  under `/api/` and `/og/`: the schema, account, health, version and metrics
  addresses answer directly on the server. The local edge also lets `HEAD`
  through, which the platform answers 405;
- strips every `Access-Control-*` header: the platform grants `localhost` and
  other local origins (`server/app.py:583-586`, `:591-606`, `:622-624`).
  `Vary: Origin` still leaves;
- compresses: the platform compresses nothing (a 255 KB answer left as 33 KB);
- answers every address under `/atlas/event/` with the one event shell, until
  the tags of §contracts/event-share-picture change that rule;
- says how long each static file may be kept: a year and `immutable` for the
  files whose address changes with their content (`/_app/immutable/`,
  `/search/words/`, `/search/passages/`, and the Globe engine's files under
  `/cesium/{version}/`); an hour, and a day more while it asks again
  (`stale-while-revalidate`), for `/media/`, `/fonts/` and the base map's
  tiles; `no-cache` for everything else. The API's own cache headers
  pass through unchanged;
- serves the `.br` and `.gz` copies the build writes beside each text file;
- answers an unknown address with status 404 and the site's `404.html`.

The local stack sets no limit per address, no TLS and no shared cache.

### tile-manifest

Proposed (RFC-011). One file at a fixed address that the Globe reads at run
time. Per tile set: `name`, `version`, `format`, `min_zoom`, `max_zoom`,
`regions[]` (rectangle, `max_zoom`), `datasets[]` (`dataset_id`,
`release`, `credit_text`, `licence`, input `sha256`), `built_at`, `commit`.

### translated-unit

Proposed (RFC-013). Per translated unit: `locale`, unit key, hash of the
English source, term-file version, how it was made, tool, whether reviewed.
A unit whose hash differs from its English is stale and is not shown.

### sourced-constants

Proposed (RFC-018). Each constant the Lab uses sits beside its citation,
and Science and the Lab read one set.

### atlas-id

An Atlas object that exists in the platform uses the platform's stable
id; a Bathys-only scheme is added only for objects the platform has no
kind for and never contains the platform's repo name. Locked (BA-04
§7.1, §13.4 rules). Curated records are keyed by their file's slug
(§contracts/curated-import, rule 6). The two agree while the platform
has no kind for a curated record. When it gains one, the Bathys address stays
for ever, and the platform's id is stored beside the entry as a second key
(D41).

Atlas kinds: place, species, asset, mission, organization, person, event
(owner, 2026-12-24). Person and event are reserved kinds with no catalogue
in V1 (D6): people are named inside entries and articles; events are on
Pulse and their own page.

### open-points

Questions that change a contract and are not decided. An O-number is a row
of the owner's decisions; the others are not in that register.

| Question | Register |
|---|---|
| A heatwave, a float and an institute as places | O50 |
| What sources a science section's 101 needs; D83 does not name it, and a release asks a list of a section that has a 101. The glossary is sourced as one file (D101) | not listed |
| The review of catalogue entries' drafted prose: no field records it (ADR-018) | not listed |
| No workflow runs the release build; the release check runs in `make ci` and the Real content workflow (D99, D142; ADR-019) | not listed |
| 14 pages have no Lens note and one has a note only behind the panel, accepted for V1 (§components/science-lens; D139) | D43 |
| The folder the site reads pictures from, `web/static/media/`, is ignored and filled by hand with `web/scripts/pictures.mjs` from the pictures folder. No picture is in this repository: a build without the pictures clone shows none of the site's (§constraints/hermetic-build; D24, D56) | not listed |
| The line of the Sources page says Bathys "never redistributes" (`web/src/lib/strings/data.ts`), though values are passed on where a dataset's terms allow it (D95) | not listed |
| Which of the two sea imagery sets ships, after a side-by-side comparison (D55) | O95 |
| The operator key with no organization entry, `uaf`, and whether `cameron` is the person or his partnership. The two missions of the former key `intl` name no operator (D82) | O98 |
| Whether OISST's terms are read again, and by whom, before any map is shown publicly. BA-03 §1.3 records them as read on 2026-12-23 and showable; the spike set `show` to `yes` on the development database on that record | O99 |
| What an ongoing mission or asset carries as its end year, and whether `years` stays (D91; §contracts/curated-files) | O106 |
| What a place's timeline lists from a mission's or asset's years, and how route 8 answers a year (D91) | O107 |
| Which of the two ways adds an event's preview tags (§contracts/event-share-picture) | not listed |
| A relation from a place to a region; a relation from a place to a region; `on` in a relation's key | not listed |
| Route 5's `place_id` with several places: the code gives the first, the rule gives none | not listed |
| Whether `curated-import` and `dataset-show` are jobs, which would write a run record (D54) | not listed |
| `ocean_evidence` has no provider, so the join for credit is on `dataset_id` alone | not listed |
| The error estimate in the rows and in evidence `variables` (D36); the day file carries it for the cursor (D95) | not listed |
| The removal of old revisions and the colour ramp's clipping (RFC-011) | not listed |
| Where it is recorded that a dataset's values may be passed on, beside `show` (D95) | not listed |
| Three vent positions come from a source whose licence, CC BY-NC-SA 4.0, bars commercial use | not listed |
| How Pulse's globe picture is made when the job draws nothing (D95; §components/rendered-assets) | O108 |
| What becomes of the raw files of 1982 to 2015 against §constraints/raw-files-immutable, and what a threshold's evidence names (D94) | O104 |
| Whether floats, sightings and record counts also start at 2020 (D93) | O109 |
| What the range controls and their labels offer on a record from 2020 (D93) | O110 |
| A read-only tile directory has not been shown (step 9) | not listed |
| A platform change that lets an extension's routes pass the files guard, or the setting for good (§contracts/public-posture) | not listed |
| The Python code has no type check; format and lint are in place (D88; RFC-016) | not listed |
| The heatwave method's remaining numbers, its category scale and its region set (RFC-014) | not listed |
| For V2: whether heatwaves are detected back to 1982. V1 detects from 2016 and shows from 2020 (RFC-014) | O97 |
| For V2: how far back currents, chlorophyll and the other layers are loaded. V1 loads from 2020 (D93; RFC-014) | O96 |
| A mission's places: relation `visited` (RFC-004) or a `places[]` field (findings on RFC-002 and RFC-017) | not listed |
| Whether counts of Bathys's own runs and events need evidence (`events_open`, `changes[].count`) | not listed |
| What the condition is for a source whose `show` is `conditional`; the served routes leave it out | not listed |
| Whether the pins of curated places, depth zones and dive sites come from files or routes (D8 names data layers) | not listed |
| SvelteKit 3 deprecates a route's `export const snapshot`, which keeps the place on Reefs and Slow changes (`web/src/lib/components/pulse/keep.svelte.ts`). A development server warns in the browser console; the build says nothing. The `snapshot` helper of `$app/navigation` replaces it | not listed |

## constraints

Non-negotiables. A constraint that feels limiting is probably right;
changing one takes a new ADR that supersedes the decision behind it.

### one-way-dependency

The extension imports the platform; the platform never imports the
extension. The web app talks to the platform over HTTP. (BA-04 §1.1.)

### public-only

Bathys depends on the public platform only. No dependency on a private
repository or package, and no private data in this repository.
(BA-04 §1.1, §13.1.)

### no-accounts

Bathys has no accounts and no sign-in; everything is open. The public
edge forwards only the `ocean` routes of the platform. (Owner,
2026-12-24; ADR-013.) It forwards `GET` under `/api/app/ocean/` and no
health, version or schema address (RFC-002; run, step 8;
§contracts/public-posture); an event's share picture is under that prefix
(D79). Proposed: the event's own address also reaches the server if the
extension adds the tags there, and on a line of its own the analytics
collector, which accepts writes and is limited per address and request size
(RFC-009). Three lines of their own forward fault reports and visit counts
(`/e/`, `/s/script.js`, `/s/api/send`; ADR-023).

### every-fact-has-a-source

An entry is shown only when every fact in it has a source. One source of
any kind is enough, a primary source preferred. Nothing in the mock-up is
dropped, the 25 facts of D104 apart. **While building, pages show unsourced
entries and nothing is at a public address; a release build fails on any
unsourced fact** (D99), and on what else the release check asks
(§contracts/curated-files, "What the checks ask"). Sourced is per fact in the
catalogue, with an independent check of each citation, and per piece in writing,
with the review record as the proof (D83). A place states a position or why it
has none (D98, D108). A layer or figure with no source, or with unread
terms, is absent from V1 and never shown with sample data; it stays in the
plan. (Owner, 2026-12-24, D11 and D19; ADR-011, ADR-019.) The gate is the
release check, `make release-check`, which `make release-build` runs first and
the Real content workflow runs on the real content (D142).
`make content-check` runs the same script with the source check off, and the web
build checks schemas and not sources.

### hermetic-build

The build of a commit makes no network call and gives the same output each
time. What it needs from elsewhere is brought by a separate command run
before it. Proposed here. The entry pages built with no platform and no
network attempt (run, step 3); that two builds give the same bytes is not
compared.

The content, the source packs, the mock-up and the pictures are not in this
repository (RFC-019). Where they are wanted, the pull comes before the build:
`make content-pull` clones or updates the content and pictures repositories
beside this one (§components/content-store). Without them the build is of the
sample.

Pictures (D24, D56): our own drawings, the owner's photographs, finished
pictures we rendered for a page and other people's pictures are stored in the
pictures repository after their rights are checked, a render with its sources
credited, each served file against the checksum its record holds
(§contracts/curated-files). Tile sets and data grids are never committed
(§constraints/no-provider-data-in-repo).

D24 and D56 cover pictures only. The dataset snapshot is exported by its own
command; committing it is RFC-016's proposal (§contracts/dataset-snapshot).

### no-provider-data-in-repo

No provider data, tile sets, data grids or data textures, and no screenshots
of other sites, are committed. A finished picture we rendered for a page from
a provider's data is ours to commit, to the pictures repository, with its
sources credited, after their rights are checked (D56;
§constraints/hermetic-build). A file that matches an
ignored pattern is added on purpose, after its rights are checked.
(BA-03 §0.2.)

### no-machine-made-text

No claim, entity, event or number about the ocean is extracted from
text by a model; numbers come from data by code, and every claim is
backed by a record or a cited source. Machine translation through the
owner's own service and text drafted with a language model are allowed.
The release gate for drafted text is the independent scientific review; the
owner's own review of each piece is not required (D102; ADR-018). Each
translated or drafted text records how it was made in its provenance
record, and the Colophon alone says that Bathys is made with AI: no other
page carries a line about drafting or review. (BA-04 §15, §17; ADR-002,
ADR-018, ADR-032.)

### structured-records-no-text-stages

Expedition updates, new species, Red List changes and protected-area
changes are structured records. They go through ingest, validate and
derive only; their short text is stored and searchable. (Owner decision
D1, 2026-12-23.) The import of curated keys stores no text
(§contracts/curated-import).

### every-number-has-evidence

A value without a stored evidence record, retrieval time and raw-file
checksum is not shown and not served. (BA-04 §13.5, §14.3; BA-06 §1.)
Proposed (RFC-011): the depth the engine reads from a heightmap takes its
source from the tile manifest.

### raw-files-immutable

Raw files are stored unchanged with a checksum. A preliminary file is
never overwritten; the final file is stored beside it. (BA-04 §14.3,
§14.3.1.)

### idempotent-jobs

Every ingestion job is idempotent on re-run for the same source and
period, writes the raw file first and the derived records second, and
records its run. (BA-04 §14.2.)

### own-origin-only

The browser calls its own origin and no third party: pages, routes,
tiles and analytics all answer there, and the delivery network sits in
front of that origin without changing an address. Provider tokens stay
server-side. Fault reports go to `/e/`, and the visit counter is
`/s/script.js` sending to `/s/api/send`; the web server forwards each to the
address its setting names (`BATHYS_ERRORS_UPSTREAM` with
`BATHYS_ERRORS_PATH`, `BATHYS_STATS_UPSTREAM`; `stack/.env.example`), with no
cookie either way, and forwards nothing where none is set. The pages hold
neither unless built with `PUBLIC_BATHYS_ERRORS=1` or
`PUBLIC_BATHYS_STATS_SITE` (`web/.env.example`; ADR-023). (BA-04 §4.1; ADR-013, ADR-016.) One exception is allowed: a video
in a gallery may play in an embedded player, which loads when the reader
chooses it (owner, 2026-12-24; ADR-013). No player is built: a video's tile
is a link to its own site (§contracts/curated-files), and nothing is asked
of that host.

### no-browser-storage

The web app uses no cookies and no localStorage, and no code of its own
writes sessionStorage. The quality tier is detected again on each visit.
Locked (owner, 2026-12-23; BA-04 §4.1, §20). One exception is accepted
(owner, 2026-12-26; D141): the framework's client router writes three keys
to `sessionStorage` that hold the scroll position of the open tab. They
say nothing about the person and are gone when the tab closes. The build's tests fail when a built file
holds `document.cookie` or `localStorage`. A second exception is accepted
(owner, 2026-12-26 and 2026-12-27; D190, D238, ADR-023): the key
`umami.disabled` in `localStorage`, written only by the visitor's "Do not
count my visits" on `/privacy` and read by that page, the tracker and the
fault report; while it is there, the browser sends neither a visit nor a fault
report. The build tests hold for a build with counting and fault reports off;
the error report's library is held to no storage in a build with it on.

### rights-never-inferred

A source's `show` value and credit are "to verify" until the provider's
terms are read. Bathys shows a source only where the field allows it. It
offers no downloads, no public data API and no dataset releases (owner,
2026-12-23). A provider's values are passed on to the browser, as the day file
does, only where that dataset's terms allow it, dataset by dataset (D95);
where they forbid it the values are never returned raw (D13). (BA-03 §0.2;
BA-04 §16.) Pictures,
models and records licensed for non-commercial use are shown, marked and
recorded so they can be removed in one pass (D16; BA-04 OQ-47).

### webgl2-with-fallback

WebGL 2.0 is required for the globe and the explorer. A browser without
it gets the 2D equivalent of every scene; every other surface works
without WebGL. (BA-04 §10.1.)

### performance-gate

The mobile Lighthouse score is the gating performance metric. The
gating device is a mid-range Android phone in Chrome. The globe module
is lazy-loaded and capped at 1.5 MB gzipped. (BA-04 §10.2; ADR-001.) On
2026-12-26 the built engine chunk is 1.03 MB gzipped, and 1.31 MB with the
workers and data files a first visit loads; no check holds the cap.

A model page has its own limits (RFC-021). The build (`web/scripts/model-chunks.mjs`) holds two: the Three.js and
viewer code at most 250 KB gzipped and fetched by model pages only, and one craft's data file at most 100 KB
gzipped. The tests hold the other two, at most 800,000 triangles and 1,000 draw calls in any one frame:
`web/tests/model.test.ts` bounds them from the model, and `stack/tests/model.spec.mjs` counts each frame in a
browser. All are loose, and are set again when turning a craft has been measured on a mid-range Android phone, at 30
frames a second or better.

### decompression-tests

Decompression modules have unit tests against published dive profiles;
a deviation fails the suite. (BA-04 §5.2.)

### rtl-from-day-one

Layout uses CSS logical properties so right-to-left languages need no
layout work later (BA-04 §12.4). Fourteen locales are translated
(ADR-012). V1 goes public in English; the other thirteen follow once it is
stable (D1; BA-04 §12.1).

## stack

The technology choices. Status: Locked means an accepted ADR or an
owner-locked row of BA-04 §20; Proposed means no ADR decides it.
Versions are pinned at scaffold time, starting from the Orrery pins in
BA-04 §2.

| Area | Choice | Status | Record |
|---|---|---|---|
| Globe and explorer engine | CesiumJS, no Cesium ion: `cesium` 1.148.1, Apache-2.0, pinned exactly (`web/package.json`) | Locked; in place | ADR-001 |
| Craft model engine | Three.js: `three` 0.164.1, MIT, pinned exactly, on model pages only; `@types/three` 0.164.1 at build time (`web/package.json`) | Locked; in place | ADR-024 |
| Web framework | SvelteKit 3.7 with its static adapter 4.0, Svelte 5.63, its Vite plugin 7.4, Vite 8.4, TypeScript 6.0: the stack of the sister project Orrery, no longer at its major versions (`web/package.json`, which asks for Node 22.17 or later of the 22 line, 24, or 26 and later; CI runs Node 24). The spike ran on SvelteKit 2.70 and Vite 5.4 | Locked (framework); in place | BA-04 §2.1; D23, D89; RFC-017 steps 3 and 4 |
| Client state | Svelte runes; display modes as an attribute on the root element | Locked | BA-04 §2.4 |
| Page rendering | Prerendered from authored files; panels call own-origin routes | Locked | ADR-013 |
| Content source | Files in the web repository, reviewed by commit | Locked | ADR-004 |
| Data store | Tables the `ocean` extension owns, in the platform's Postgres; computed records as platform items of two content types of the extension's | Locked | ADR-033 |
| Platform language | Python extension on the platform (Python 3.12) | Locked | BA-04 §13.2 |
| Platform pin | Commit `6963412a0a0a` of the platform's `main` branch, in `PLATFORM_REF` | Locked (branch); run | D72 |
| Image library | Pillow, approved; no package declares it. It makes the stored sizes of the pictures and, in a build with the site's address set, the share cards | Locked (approval) | D78, D96 |
| Ground and protected-area tiles | Static files on the site's origin behind a delivery network | Locked | ADR-016 |
| Daily maps | One data file per day, coloured in the browser; no picture tiles per day | Locked | ADR-016; D95, D96 |
| Protected areas | Static tiles; the shapes never reach the browser | Locked | ADR-016; D15 |
| Scheduling | One data job of the platform's jobs worker for each source, on `ocean/bathys_ocean/feeds.yaml`; no Prefect | Locked | ADR-033; D54, D77 |
| Server observability | The platform's error tracking (`sentry` extra) and tracing (`otel` extra), with the OpenTelemetry instrumentations of FastAPI, SQLAlchemy and psycopg; the pipeline's run event names | In place; off until a destination is set | D186 to D188; `ocean/pyproject.toml` |
| Raw data layout | Raw provider files, region aggregates in Postgres | Locked (raw, Postgres); Proposed (grids) | BA-04 §14.3 |
| Web server, local | Caddy (the image `caddy:2.11.9`, `stack/compose.yml`) in `stack/`: the built site, the forwarded routes, compression | In place | D78; RFC-017 step 8 |
| Web server, deployment | nginx serving the static build and the tiles; whatever serves must do what §contracts/public-posture lists | Proposed | BA-04 §8 |
| Search | Static full-text index built with the site, matched in the browser, no library; platform search after V1 | Locked (V1); in place | D7, D27; RFC-012 |
| Translation | The owner's translation service at build time, fourteen locales | Locked | ADR-012 |
| Internationalisation library | Paraglide-js | Proposed | BA-04 §12.2 |
| Lint and format, web app | ESLint `eslint` 10.17.0, `eslint-plugin-svelte` 3.24.1, `@eslint/js` 10.0.1, `typescript-eslint` 8.77.0, `eslint-config-prettier` 10.2.0, `globals` 17.15.1; `prettier` 3.10.3, `prettier-plugin-svelte` 3.5.2 | In place | D81; `web/package.json` |
| Type check, web app | `svelte-check` 4.8.2, `@types/node` 24.19.5, `typescript` 6.0.3 | In place | D81, D89; `web/package.json` |
| Unit tests, web app | `vitest` 5.1.2; `npm audit` reported no findings after the upgrade (commit `cb2ba98`) | In place | D81, D89; `web/package.json` |
| Schema check in the web build | Ajv (`ajv` 8.20.0) | In place | D81; `web/package.json` |
| Browser tests and screenshots | `@playwright/test` 1.66.1 | In place | `package.json` |
| Format and lint, Python | black (`>=26.5.1,<27`; 26.12.0 installed), isort (`>=8.0.1,<9`; 8.0.1), flake8 (`>=7.3.0,<8`; 7.5.0), on `ocean/` and `scripts/` | In place | D88; `ocean/requirements-lint.txt` |
| Type check, Python | No tool is installed or approved | Open | RFC-016 |
| Secret scan | gitleaks 8.30.1, in CI and `make secret-scan` | In place | D88; `.github/workflows/secret-scan.yml` |
| Performance check | No `lighthouse` target exists | Open | RFC-016 |
| CI | GitHub Actions, four workflows: checks, docs, secret scan, real content | In place | RFC-016; §components/gates |
| 2D analytical maps | CesiumJS 2D, MapLibre with deck.gl, or none | Open | OQ-34 |
| Charts | D3 or Observable Plot | Open | BA-04 §2.2 |
| Image delivery | Build-time image pipeline, sized WebP and AVIF, served through Cloudflare | Proposed (CDN chosen by the owner, 2026-12-23) | BA-04 §4.3 |
| Analytics | Self-hosted Umami on Bathys's own origin: its tracker script, page views only; off until set. The event list of RFC-009 is not built | Locked (tool, storage exception); in place | ADR-023; D190; RFC-009 |
| Browser error reports | `@sentry/browser` 11.29.0, MIT, pinned exactly; errors only, fetched at the first fault, sent to the own origin; off until set | Locked; in place | ADR-023; D189, D192 |
| Licences | Code MIT; Bathys's own text, stories and illustrations CC BY 4.0; the owner's photographs all rights reserved, shown with the photographer's permission (D202) | Proposed (content licence chosen by the owner, 2026-12-23) | BA-04 §10.3, `CONTENT-LICENSE.md` |
| Documentation | MkDocs Material, strict build, GitHub Pages | In place | `docs/requirements.txt` |

## map

The state board for the tech plane. When an RFC closes into an ADR, six
places change in the same commit: the new ADR file; the RFC's header
status; the RFC row below; the ADR row below; §stack if the ADR locks a
stack entry; and [the RFC index](../rfc/index.md) and [the ADR
index](index.md), which mirror these tables. `make docs-check` compares
them.

### RFCs

V1 is one release, built after the spike in three parts (D20): part 1 the
static site, part 2 the data side, part 3 the Globe. An RFC's closing slice
is the part whose gate produces its evidence; [ADR-011](ADR-011-v1-scope.md)
says what each part holds, and the assignment of RFCs to parts is a proposal. RFC-005 is not
used.

| RFC | Title | Status | Closes into | Closing slice | Questions |
|---|---|---|---|---|---|
| RFC-001 | Scheduled jobs of the extension and their run record | Draft v0.18 | ADR (pending) | Part 2, the data side; first evidence at the spike | OQ-07 |
| RFC-002 | The pages' API: conventions, errors, paging, caching, versioning | Draft v0.10 | ADR (pending) | Part 2, the data side | OQ-39 |
| RFC-003 | Observation uncertainty: stored and shown | Draft v0.8 | ADR (pending) | Part 2, the data side | OQ-40 |
| RFC-004 | The content model: kinds, relations, file schemas, the import and its rules, how a new kind is added | Draft v0.15 | ADRs (pending); ADR-019 settles layout and release | Part 1, the static site; first evidence at the spike | OQ-14, OQ-43, OQ-50 |
| RFC-006 | MCP: explain, not export (deferred) | Draft v0.2 | ADRs (pending) | After V1 | OQ-16, OQ-17 |
| RFC-007 | Provenance manifests, the licence allowlist, and the Credits, Colophon and Library pages | Draft v0.14 | ADRs (pending) | Part 1, the static site | none |
| RFC-008 | Guided tours and narration | Draft v0.7 | ADRs (pending) | After V1 | none |
| RFC-009 | Usage analytics | Draft v0.7 | ADR (pending) | Part 1, the static site | none |
| RFC-010 | Places of interest on the Globe | Draft v0.10 | ADRs (pending) | Part 3, the Globe | none |
| RFC-011 | Tiles: format, pipeline, versioned paths, cache rules | Draft v0.11 | ADR (pending) | Part 2 (daily maps) and Part 3 (ground and protected-area tiles) | OQ-33 |
| RFC-012 | Search: the static index, the platform's search, and what each covers | Draft v0.11 | ADR (pending) | Part 1, the static site | none |
| RFC-013 | Translation at build time | Draft v0.6 | ADR (pending) | After V1 | none |
| RFC-014 | Sources: each dataset, what is fetched, how often, into which table | Draft v0.21 | ADR (pending) | Part 2, the data side | OQ-26, OQ-28 to OQ-32, OQ-47 |
| RFC-015 | The web application: prerendering, routing, the shell, the globe's loading | Draft v0.14 | ADR (pending) | Part 1, the static site; first evidence at the spike | none |
| RFC-016 | Development and operations | Draft v0.15 | ADR (pending) | Part 1, the static site; first evidence at the spike | none |
| RFC-017 | The spike: one kind end to end, with an exit test of measured results | Closed v0.8 | ADR-015 | The spike itself: run, step 10 apart; step 2 fails on one line and step 14 fails (D79) | none |
| RFC-018 | The Lab's engines: the instruments inside Science, and how they are tested | Draft v0.6 | ADR (pending) | Part 1, the static site | OQ-13 (decided) |
| RFC-019 | The content store: where content, media and masters live, and how a build gets them | Closed v0.9 | ADR-020 | Part 1, the static site | none |
| RFC-020 | Sharing and search: the head of a page, share pictures, the sitemap | Draft v0.4 | ADR-022 (pending) | Part 1, the static site | none |
| RFC-021 | Craft models: how they are stored, loaded and drawn | Draft v0.11 | ADR-025 (pending) | S2, the review and publication of the first craft | none |
| RFC-022 | Data for interactive figures: how it is built, served and refreshed | Draft v0.7 | ADR (pending) | The time map's gate | none |
| RFC-023 | Data products: one place for each number, one daily job, published with its inputs | Draft v0.7 | ADR (pending) | The first chain on a running worker | none |
| RFC-024 | A site is visited: its shape, loading and views | Draft v0.4 | ADR (pending) | The review and publication of the first site | none |
| RFC-025 | Ship models | Draft v0.2 | ADR (pending) | The review and publication of the first ship | Where ships stand; levels of detail |

### Questions closed by a part of the build or a test

The questions of BA-04 §21.3 that a build or a measurement settles, and
those that wait on the platform. An ADR then records the result.

| Closing point | Questions |
|---|---|
| The mock-up | OQ-04 (Science Lens), OQ-34 (2D analytical maps), OQ-58 (atmosphere shader, depth-gradient material, Globe HUD) |
| Part 2, the data side | OQ-26 for OISST (storage), measured against BA-04 §14.3.1 |
| Part 3, the Globe | OQ-01 (Copernicus current field format), OQ-44 (what to keep of the water column) |
| The terrain spike | OQ-33 (terrain tile format), OQ-21 (Meshopt or Draco), OQ-23 (Gaussian splats) |
| Device tests at the first app build | OQ-57 (GPU particles), OQ-59 (phone behaviour of the explorer) |
| The source review of each source | OQ-28 to OQ-32, OQ-05 (WDPA tolerance), OQ-26 for the other sources |
| After the design tokens exist | OQ-60 (contrast audit and colour-vision tests) |
| An external dependency | OQ-48 and OQ-49 (the platform's RFC-141) |

### ADRs

| ADR | Title | Status |
|---|---|---|
| ADR-001 | CesiumJS renders the globe and the seafloor and water explorer | Accepted |
| ADR-002 | Machine translation and AI-drafted text are allowed and disclosed; claims about the ocean still come from data | Accepted; the owner's review superseded by ADR-018, where disclosure stands by ADR-032 |
| ADR-003 | Pages are prerendered from authored files; the browser calls its own origin only; there are no accounts | Superseded by ADR-013 |
| ADR-004 | Curated content is written as files in the web repository and reviewed by commit | Accepted; where the files sit amended by ADR-020 |
| ADR-005 | Data lives in tables the `ocean` extension owns, shaped to the platform's accepted design for non-text content | Superseded by ADR-014 |
| ADR-006 | One card-and-panel pattern for every Atlas kind; the feature article is the only exception | Accepted |
| ADR-007 | A picture is chosen from scored candidates: a hero aims at 4 of 5, and a real photograph at 3 stays | Accepted |
| ADR-008 | Bathys draws in fixed house styles, and says "generated" once, on the Colophon | Accepted; D200 lets a science article open on a photograph, the drawn styles unchanged |
| ADR-009 | A feature article runs about 2,000 words and passes an independent scientific review before it is published | Accepted |
| ADR-010 | Tiles are static files beside the site, on the same origin, behind a delivery network | Superseded by ADR-016 |
| ADR-011 | V1 is everything the mock-up shows, built in one pass, and shows only sourced entries | Accepted; the number of stories superseded by ADR-017, the build's source rule by ADR-019; amended for craft model views by ADR-024 |
| ADR-012 | Fourteen languages, translated at build time by the owner's own service | Accepted |
| ADR-013 | Pages are prerendered from authored files, the browser calls its own origin only, there are no accounts, and an event's share picture is the extension's | Accepted |
| ADR-014 | Data lives in tables the `ocean` extension owns, and nothing is scheduled until the platform's data jobs land | Superseded by ADR-033 |
| ADR-015 | Bathys builds on the platform's extension seams as the spike ran them | Accepted |
| ADR-016 | A day's map is one data file coloured in the browser; the ground stays static tiles on our origin | Accepted |
| ADR-017 | V1 needs twelve stories, and Cousteau's material is told as feature articles | Accepted; the schemas it names under `content/_schema/` are in `schema/` |
| ADR-018 | The independent scientific review is the release gate for machine-drafted text | Accepted |
| ADR-019 | Content is files in two families, and a release is a stricter build of the same files | Accepted; its consequence that no workflow runs the release check overtaken by D142; the schemas it names under `content/_schema/` are in `schema/`; where the files sit amended by ADR-020 |
| ADR-020 | The public repository holds code; content, pictures and masters live in private repositories | Accepted |
| ADR-021 | Fault reports and visit counts go through the own address; the opt-out flag is the one storage exception | Superseded by ADR-023 |
| ADR-023 | Fault reports and visit counts go through the own address, and one choice stops both | Accepted |
| ADR-024 | Craft models are a view on the Atlas asset, drawn with Three.js, and are part of V1 | Accepted; the number of craft models changed by ADR-029 |
| ADR-026 | A map is its own field of an entry and is shown whole | Accepted |
| ADR-027 | V1 holds the map plates, four interactive figures and three craft models | Accepted; the number of craft models changed by ADR-029 |
| ADR-028 | A map may hold a narrow file for phones | Accepted |
| ADR-029 | Alvin is the fourth craft model of V1 | Accepted |
| ADR-030 | Shinkai 6500 is the fifth craft model, in version 1.1 | Accepted |
| ADR-031 | That Bathys is made with AI is said once, on the Colophon | Superseded by ADR-032 |
| ADR-032 | No page says how or when a text was drafted, reviewed or checked | Accepted |
| ADR-033 | Each source is a feed, with its own tables and content types shared by sources of a kind | Accepted |

### External dependencies

Work in the platform repository that Bathys depends on. These have no
RFC row here.

| Dependency | State | Needed by | Questions |
|---|---|---|---|
| Platform RFC-141, non-text content types: datasets, evidence, artefacts, items, places and events | Accepted 2026-12-23, not built in full: data items without text (phases 1b to 1d) are not there. Extension tables are the bridge (ADR-033). Requirements: `docs/research/findings/2026-12-23-platform-data-types-requirements.md` | Moving `ocean` tables onto the platform | OQ-48, OQ-49 |
| Platform RFC-141 phase 1a: data jobs, the worker process and run records | Built in the platform (issue 2836; D77) and present at the pinned commit; Bathys's feeds are declared on it (ADR-033) | The schedule; the run records (D54; RFC-001) | OQ-07 |
| Card kinds contributed by an extension | Not there (run, step 14) | Nothing in V1: a later convenience (D79) | none |
| An extension's routes outside the files guard | Not there; one setting answers it (§contracts/public-posture); no issue opened | Nothing while the setting is used | none |
| Platform search over an extension's own records | Not available: the platform indexes podcast items, news items and storylines (`search/two_tier_rows.py:254-262`, `:661-665`, `:433`); an extension's route can call search (`search/capability.py:34`). Read, not run (RFC-012) | Search after V1 | none |
| Platform rename, which changes the extension group name | Not landed | One commit in the extension when it lands (D3) | none |
| The platform's MCP server and tools in the public platform | Not there: the platform's proposal for the move has status Draft (`docs/rfc/RFC-140-mcp-server-in-the-platform.md:3`) | RFC-006 | OQ-16 |

## Changelog

- v1.04 · 2027-01-02 · §contracts/scheduled-jobs: `feed.temperature` runs `detection-prune` after `raw-prune`: each
  baseline keeps its published heatwave run and the newest before it.
- v1.03 · 2027-01-02 · §contracts/scheduled-jobs: `feed.temperature` ends with `raw-prune`, which moves the raw
  temperature months more than 120 days old to the cold archive, once the current code has published both baselines and
  the archive holds each file at its size; `raw-restore` fetches them back before a full recompute (`ocean/README.md`,
  "Raw files").
- v1.02 · 2027-01-01 · §contracts/curated-files: a place takes an optional `gallery` of one to four pictures beside
  its `pic`.
- v1.01 · 2027-01-01 · §contracts/scheduled-jobs: every source is asked once a week, the floats twice and ocean heat four times a year. A value is late after 11 days,
  or 8 with no good run. No reader page says so: `ocean.report` sends a `feed_status` event for each feed. §contracts/dataset-status is new: route 21 gives `newest_day`, `status` and `asks`. `map`: RFC-023 v0.7.
  §contracts/dataset-status: route 21 also gives `slow`, true where a value is allowed more than 60 days.
- v1.00 · 2027-01-01 · §contracts/curated-files: `standing.json`, the sentences that are true only for now.
- v0.99 · 2027-01-01 · ADR-033 supersedes ADR-014: each source is a feed on the platform's worker.
  §components/platform and ocean-extension, §contracts/data-dictionary (`ocean_series_value`, `ocean_record`),
  §contracts/daily-map-files and §contracts/scheduled-jobs (`ocean.items`, `ocean.report`; `worker.py` deleted), §stack. `map`: ADR-033, ADR-014, RFC-001 v0.17,
  RFC-004 v0.15, RFC-011 v0.11, RFC-014 v0.20, RFC-016 v0.15, RFC-022 v0.7 and RFC-023 v0.6.
- v0.98 · 2026-12-31 · §components/craft-model: the village is a chunk of its own; `map`: RFC-024 v0.4.
- v0.97 · 2026-12-31 · `map`: RFC-024 v0.3.
- v0.96 · 2026-12-31 · `map`: RFC-025 v0.2 and RFC-021 v0.11.
- v0.95 · 2026-12-31 · §components/craft-model: a site's films; `map`: RFC-024 v0.2. No page shows when an entry was
  checked; `map`: ADR-032, RFC-004 v0.14, RFC-007 v0.14.
- v0.94 · 2026-12-31 · §components/craft-model: a site that is visited; `map`: RFC-024 v0.1.
- v0.93 · 2026-12-31 · ADR-031: §constraints/no-machine-made-text and §components say that disclosure stands on the
  Colophon alone. `map`: ADR-031, RFC-008 v0.7, RFC-013 v0.6.
- v0.92 · 2026-12-30 · §contracts/curated-files: a scene may draw the bottom of its dive (`bottom`).
- v0.91 · 2026-12-30 · §components/ocean-extension Commands: `el-nino`, `seas`, `places-today` and `ocean-floats`.
  `map`: RFC-023 v0.5.
- v0.90 · 2026-12-30 · §components/ocean-extension: one file of named areas and the commands `comparison-record`,
  `ocean-temperature` and `marine-heatwaves`; routes 31 to 33; the pages `/data/watch` and `/data/watch/{id}`.
  `map`: RFC-022 v0.6 and RFC-023 v0.4.
- v0.89 · 2026-12-30 · The commands `sea-ice`, `reef-heat`, `sea-slices`, `sea-this-month`, `sea-under` and
  `slow-records`, the pages `/pulse/ice`, `/pulse/reefs` and `/pulse/slow-changes`, route 28 for their products and
  route 30. The sea year by year: its sentences name whole years from the bundle. §contracts/open-points: the
  deprecated snapshot export. §contracts/curated-files: the job on the real content names a failed test's place. ADR-030: version 1.1
  adds a fifth craft model, Shinkai 6500.
  `map`: ADR-030, RFC-025 (ship models), RFC-014 v0.19, RFC-021 v0.10, RFC-022 v0.5 and RFC-023 v0.4.
- v0.88 · 2026-12-30 · ADR-029: V1 holds four craft models, Alvin the fourth; `map` ADR-029.
- v0.87 · 2026-12-30 · §contracts/open-points: V1 detects heatwaves from 2016 and shows them from 2020. `map`:
  RFC-014 v0.18 and RFC-016 v0.14.
- v0.86 · 2026-12-30 · The Pulse bundle: §components commands and route 28; old revisions of a bundle are removed
  (RFC-022).
- v0.85 · 2026-12-30 · The server keeps the raw files from 2016: §contracts/data-dictionary, §contracts/scheduled-jobs,
  §contracts/open-points. `map`: RFC-001, RFC-003, RFC-014 and RFC-023 versions.
- v0.84 · 2026-12-30 · `map`: RFC-023 v0.2.
- v0.83 · 2026-12-30 · `map`: RFC-023, data products; RFC-001 v0.15.
- v0.82 · 2026-12-30 · §contracts/curated-files: a scene may carry its own stops.
- v0.81 · 2026-12-29 · §contracts/curated-files: the `map` figure.
- v0.80 · 2026-12-29 · §components/craft-model and §contracts/curated-files: a model's `scene` and its dive. `map`:
  RFC-021 v0.8.
- v0.79 · 2026-12-29 · §contracts/curated-files: a dive's metres beside the account's feet.
- v0.78 · 2026-12-29 · The year chart: §contracts/curated-files the `years` figure.
- v0.77 · 2026-12-29 · Routes 28 and 29, the data of the figures drawn from daily temperature (RFC-022).
- v0.76 · 2026-12-29 · §contracts/curated-files: a science article holds at most three figures, two of them
  generated explainers at most; a story chapter may hold a `figure`; a stored chart's record has `chart: true`.
- v0.75 · 2026-12-29 · §contracts/curated-files: a mission may carry a video, as an asset does.
- v0.74 · 2026-12-29 · ADR-028: §contracts/curated-files gains `narrow` of a map's record; `map` ADR-028.
- v0.73 · 2026-12-29 · The dive on a section: §components/web-app; §contracts/curated-files the `section` figure and the
  cards on missions and stories.
- v0.72 · 2026-12-29 · §components/craft-model: the colouring by confidence is a writer's tool. `map`: RFC-021
  v0.7.
- v0.71 · 2026-12-29 · §contracts/curated-files: a video's fields, and its tile is a link; §constraints/own-origin-only:
  no player is built.
- v0.70 · 2026-12-29 · §components/gates, §contracts/curated-files and §stack: one Checks workflow on every
  branch in parts side by side; the real content is checked on every branch. `map`: RFC-016 v0.13.
- v0.69 · 2026-12-29 · ADR-027 and interactive figures: §components/web-app gains `/science/figures/{id}`;
  §contracts/curated-files the `interactive` kind; `map` RFC-022 and ADR-027.
- v0.68 · 2026-12-29 · §contracts/curated-files: a craft model's `counts` and `material_citations`. `map`:
  RFC-021 v0.6.
- v0.67 · 2026-12-29 · §components/web-app: the missions and research assets catalogues are searched and filtered in
  the browser, with the choices in the address.
- v0.66 · 2026-12-29 · §components/craft-model: a model's sources are a page of their own. `map`: RFC-021 v0.5.
- v0.65 · 2026-12-29 · ADR-024: §components/craft-model and its row in §components/web-app; §contracts/curated-files:
  the craft model file, the asset's `model` field and `model` among the written kinds; §stack: Three.js;
  §constraints/performance-gate: a model page's limits; the walk-around models that wait for after V1 are those of
  others on the Globe. V1 holds three craft models. `map`: RFC-021, ADR-024, ADR-011 amended.
- v0.64 · 2026-12-29 · `map`: RFC-012 v0.11, a page that holds the word asked for comes before a name that only
  begins with it.
- v0.63 · 2026-12-29 · §contracts/data-dictionary: a species may be of kind `plant`, `alga` or `sea-cow`, and an
  organization of kind `community`.
- v0.62 · 2026-12-29 · ADR-026: §contracts/curated-files gains the `maps` field of a place and a mission, and `alt`,
  `map`, `marks` and `region_only` of a picture record (ADR-026).
- v0.61 · 2026-12-28 · §contracts/data-dictionary: a species may be of kind `invertebrate` (krill, squid, corals),
  beside the seven kinds it had.
- v0.60 · 2026-12-28 · §contracts/route-table and §contracts/data-dictionary: route 1 serves the count of Argo
  floats of the last 30 days, from the table `ocean_float_count`; the counts of tables and revisions. The platform's
  data jobs are no longer called unbuilt: §contracts/scheduled-jobs, §components and §stack say that `argo.index`
  is a data job and nothing is scheduled. `map`: RFC-001 v0.14.
- v0.59 · 2026-12-28 · §contracts/route-table: route 1 serves two coastal figures, the temperature off northern
  California and the anomaly off central Peru, worked out from the day files; §contracts/data-dictionary says that
  no table holds them; §components/web-app: "See it now" reads them. `map`: RFC-015 v0.14.
- v0.58 · 2026-12-28 · §contracts/curated-files: a graphics record may carry `focal`.
- v0.57 · 2026-12-28 · §contracts/curated-files: a person may be the operator of an asset or a mission
  (`person_operators`, D263). `map`: RFC-004 v0.13.
- v0.56 · 2026-12-28 · ADR-023 supersedes ADR-021: the reader's one choice stops fault reports too.
  §constraints/no-browser-storage, §stack and §map follow. `map`: RFC-009 v0.7 and RFC-020 v0.4.
- v0.55 · 2026-12-28 · §contracts: a seventh single file, `science.json`, the introduction on the Science landing.
- v0.54 · 2026-12-27 · `map`: RFC-012 v0.10, RFC-015 v0.13 and RFC-020 v0.3, the glossary's own page and the tree
  of Science.
- v0.53 · 2026-12-27 · The platform pin moves to `6963412a0a0a` on the platform's `main`: the opening note,
  §stack and the open-question row on data jobs, which the platform now has and Bathys does not yet use.
- v0.52 · 2026-12-27 · RFC-020 v0.2: §contracts/page-head, the share picture is a card with its credit;
  §components/web-app, the cards in the build and the share control; §stack, Pillow's use.
- v0.51 · 2026-12-27 · RFC-020, sharing and search: §contracts/page-head; §components/web-app names the head,
  the site's card, the sitemap and the check of the built pages; §map.
- v0.50 · 2026-12-27 · §components/web-app: the baseline switch on an event's page, by `counterpart_id`.
- v0.49 · 2026-12-27 · §open-points: the two DOIs for OISST are closed. The stored credit cites version 2.1,
  `10.25921/RE9P-PT57`, the DOI that `dataset_doi` and the file's metadata give. §components/web-app and
  §contracts/dataset-snapshot: the Sources page prints each cleared dataset's citation (D236).
- v0.48 · 2026-12-27 · §components/ocean-extension: `heatwave-detect` goes on from a stored state and says in its
  run events whether a run was full or incremental, and why.
- v0.47 · 2026-12-27 · §components/web-app: Pulse's baseline switch (`?baseline=`), the names of strong areas, the
  day chart of an event and the sentences of a place's timeline. §contracts/route-table: `region_name` is filled on
  routes 4 and 5; route 5 serves `shown_day` and each day's `area_km2` and `category`; route 8 serves a heatwave
  line's `severity_level`, `day_count`, `until`, `peak_anomaly` and `reached_on`.
- v0.46 · 2026-12-27 · ADR-021: fault reports and visit counts. §constraints/own-origin-only names the paths and
  settings, §constraints/no-browser-storage the opt-out flag; §stack and §map.
- v0.45 · 2026-12-27 · §map: RFC-019 closed into ADR-020; notes on ADR-004 and ADR-019.
- v0.44 · 2026-12-27 · The cutover (RFC-019, slice 7; D226): content, source packs, the mock-up and pictures are
  in private repositories and not in this one. §contracts/curated-files: each folder is its setting's, else the
  sibling clone's, else the sample's. §constraints/hermetic-build names the pull. §web-app: `release.json` names the
  pair. §components/gates and §stack: the Real content workflow.

- v0.43 · 2026-12-26 · §contracts/curated-files: the made-up sample under `sample/`, its coverage test, the one
  suite on two bodies of content and the `checks.json` of each (RFC-019, slice 5).
- v0.42 · 2026-12-26 · §components/picture-ladder: the sizes are made once and stored beside the pictures, and a
  build encodes nothing (D221). §components/content-store: the four commands. §contracts/curated-files: the stored
  checksums, sizes and masters, the exemption list and the pictures tree (RFC-019, slices 3 and 4).
- v0.41 · 2026-12-26 · §contracts/curated-files: the five settable folders content, schemas, source packs and
  pictures are read from, defaults unchanged (RFC-019, slice 2); the schemas move from `content/_schema/` to
  `schema/`. §contracts/curated-import and §components/web-app follow. §map: ADR-017 and ADR-019 name the old path.
- v0.40 · 2026-12-26 · §map: RFC-019 is the content store, draft v0.3 (D217).
- v0.39 · 2026-12-26 · §map: RFC-019, the media store.
- v0.38 · 2026-12-26 · A dataset holds a short name (`short_name`, migration `ocean_0014`): the evidence record, route
  21, the dataset snapshot and the `ocean_dataset` table carry it, and a live figure prints it (D206).
- v0.37 · 2026-12-26 · §contracts/curated-files and §constraints/every-fact-has-a-source: the Content workflow runs the
  content check and then the release check (D142); the dated fault count is gone. §map: notes on ADR-008 (D200) and
  ADR-019 (D142).
- v0.36 · 2026-12-26 · §components/web-app: what a live figure shows (D206), the TODO notes and the generated TODO
  list (D213, D209). §contracts/curated-files: a source records the day it was checked (D211).
- v0.35 · 2026-12-26 · The owner's photographs are all rights reserved (D202): the licence row of §stack, and RFC-007 v0.13.
- v0.34 · 2026-12-26 · A place may be a `bay`; "See it now" reads the heatwave share as well.
- v0.33 · 2026-12-26 · The Globe is built: §components/globe-engine names the engine's version and how it is used,
  §components/day-file-reader is new, §contracts/route-table routes 25 to 27 are called, §stack and
  §constraints/performance-gate carry the pin and the measured size.
- v0.32 · 2026-12-26 · Marine heatwaves as three layers (D163, D175): the command `heatwave-detect`; the table
  `ocean_place_heatwave`, with `ocean_detection_day`, `ocean_event_day` and `ocean_event_place` marked built;
  `heatwave_area_share` on routes 1 and 2, `open_on` and `area_km2` on route 4, the day count of an open event on
  routes 4 and 5, the `heatwave` group on route 7; what Home, Pulse, an event's page and "Here today" show.
- v0.31 · 2026-12-26 · §components/picture-ladder: smaller WebP copies of the served pictures and the manifest of
  their sizes.
- v0.30 · 2026-12-26 · §contracts/public-posture: cache lifetimes, the build's compressed copies and the
  not-found page.
- v0.29 · 2026-12-26 · §components/web-app lists `/about` and `/privacy`; §constraints/no-browser-storage names
  the test that holds it.
- v0.28 · 2026-12-26 · §components/ocean-extension and §stack: the server and the data commands report through the
  platform (D186 to D188).
- v0.27 · 2026-12-26 · Built in part: route 7 and "Here today" on a place's panel. The route serves the surface group,
  adds `surface_temperature`, `surface_dataset_id`, `surface_cell`, `surface_offset_km` and `surface_reason`, and reads
  the nearest sea cell within 30 km for a place on a land cell.
- v0.26 · 2026-12-26 · §contracts/curated-files: a species may be a ray, a seal or sea lion, or a seabird (the
  pieces of D170 and D171 need them).
- v0.25 · 2026-12-26 · §contracts and §contracts/curated-files: eleven science sections and 60 science article files,
  with the coral reef section (D173, D177).
- v0.24 · 2026-12-26 · §contracts/open-points: the release check runs in CI (D142), the Lens gap is 14 pages and one
  panel (D139), our own drawings are tracked (D143, D160).
- v0.23 · 2026-12-26 · §constraints/no-browser-storage accepts the router's scroll position in `sessionStorage`
  (D141); the open point leaves §contracts/open-points.
- v0.22 · 2026-12-26 · §components/web-app follows the pages that read live routes: Home's "The ocean today", the
  first half of `/pulse` and two rows of "See it now", with what each shows in each state; which calls send a baseline.
- v0.21 · 2026-12-26 · Brought to the code: route 21 names the job of each of its two daily datasets; route 10 is
  in the served list and reads `ocean_run`; the counts of tables, revisions and routes; `argo-index` in the
  commands and `argo.index` in the job names; how the Sources page reads route 21 and the snapshot; what search
  holds of `/data`.
- v0.20 · 2026-12-26 · Built: the table `ocean_float`, the command `argo-index` and route 10, which no page calls
  yet. The route serves no `max_depth_m`, `zoom` or `cells[]`.
- v0.20 · 2026-12-26 · §contracts/dataset-snapshot: an entry whose `show` is not `yes` carries only its
  provider, id, title and `show`.
- v0.20 · 2026-12-26 · Built: route 26 (the days held) and route 27 (a day's revision and evidence), which no page
  calls yet. A window given by one end is 366 days from that end; `product_state` of route 27 can be null, as in the
  evidence record. The two open rows about them are gone.
- v0.20 · 2026-12-26 · Built since: `days-load` and `heatwave-climatology`, which write `err_mean` and the
  thresholds; `ocean_region` with the one row `global-60` and `ocean_region_value`, keyed without the evidence,
  with `product_state` and `days` and without `anom_mean`, `anom_max` and `is_current`; `series-build`; routes 1
  and 2 for the global band, without any heatwave figure.
- v0.20 · 2026-12-26 · The data side's first contracts. Built: `err_mean` of `ocean_observation` and the
  table `ocean_climatology`, with their migrations. Proposed: route 26 (the days held) and route 27 (a day's
  revision and evidence). Corrected: route 1 does give the share of ocean in a heatwave, and a run row's
  newest day is that of its own job's data. Built: route 21 and the command `datasets-export`; the snapshot
  lists every dataset with its `show`, the basis of that decision and a null date of it.
- v0.19 · 2026-12-26 · §components/web-app as Part 1 built it: routes, loaders, the generated Sources pages and the
  release flag; search as built; the written pieces as files; the release check and what it reports, and why CI runs
  with the source check off; what a source means per fact and per piece (D83, D99); a label needs no position (D113);
  years and scientific names are in the files. ADR-019. Open: `sessionStorage`, the mock-up file the build reads, the
  Sources page's line. The open row O102 is gone.
- v0.18 · 2026-12-25 · §contracts/curated-files: a mission or asset states
  `end_year_unknown` where no source gives its end year (D107), and a place
  states `no_position` where it has none (D108). The Azores ridge segment is
  removed.
- v0.17 · 2026-12-25 · ADR-016 (day file; supersedes ADR-010), ADR-017 (twelve stories) and ADR-018 (the
  independent review is the release gate, D102). The picture-tile routes 3 and 18 to 20, their table and Pillow are
  gone and the day file is route 25 (D95, D96). The curated files as they are: two families, `kinds.json`, the
  converter and `external-ids.json` gone, years as `{year, sources}` (D101), the release check (D98, D99, D83). The
  timeline's `precision` (D91). Floats a layer off by default (D105). Values passed on only where a dataset's terms
  allow it (D95). D94's reading is confirmed by the owner.
- v0.16 · 2026-12-25 · V1 is an MVP on data from 2020 and the long record is V2 (D93): ranges, `first_day` and routes
  stated from 2020. A day's map is one data file coloured in the browser (D95): routes 18 to 20 and the daily tiles
  marked to be replaced, pending the proof. Heatwave baseline years read once (D94, unconfirmed reading). Hand runs for
  the release too (D92). Start and end years on missions and assets, fields proposed (D91, closes O100). No story is
  filed under Cousteau (D90). The build tools' major versions (D89, closes O101). Open rows O104 to O111.
- v0.15 · 2026-12-25 · Consolidation (D82 to D85, D88): the prototype route
  `/oisst/{day}`, removed in commit `52b7d36`, is taken out of §contracts; the
  job `tiles.render` is named; `curated-import` and `dataset-show` write no run
  row, and whether they are jobs is open. A mission names an operator or says
  why it has none (D82, D85); sourced means per fact in the catalogue and per
  piece in writing (D83); the files are the only home of the 43 entries (D84).
  §stack and the new §components/gates hold Python format and lint, the secret
  scan and the six workflows (D88).
- v0.14 · 2026-12-25 · §contracts/curated-files holds the shapes Part 1 builds
  first, marked built, mock-up only or proposed: science section and science
  article (D60 to D63), story (D68 to D76), feature article (D73), glossary
  term, organization (D40), species (D53), the graphics record (D12, D49), and
  the shared entry split so that a place fits it (spike step 2, step 6). What a
  fact is for each (D11), the draft rule, and the place of each file.
  "Science chapter" becomes "science article" and "science section" (D60), the
  Lens vocabulary points to a science article, and §route-table names the one
  run-time block of a science article (D63). The `map` shows RFC-004 v0.7 and
  ADR-014 under its corrected title.
- v0.13 · 2026-12-25 · ADR-013 and ADR-014 supersede ADR-003 (D79) and ADR-005
  (D77, D80), and ADR-015 closes RFC-017; `map` and the references follow. The
  toolchain is built: §stack holds its tools and versions (D81) and the pinned
  web server image, §components says the web build validates schemas and the
  stack has browser checks, and two open points close. Who makes a platform
  change takes D77.
- v0.12 · 2026-12-25 · The spike's findings are folded in (RFC-017, steps 0 to
  14), with D72 to D80. §contracts says what was run and what is still
  proposed: the ten built tables and their nullability, the eight served routes
  and the prototype's `/oisst/{day}`, the curated files and the import as built,
  the daily map files, the point lookup, the plane and the public posture. New:
  route 24, an event's share picture made by the extension (D79); scheduled jobs
  as the platform is to provide them, with nothing scheduled until then (D77,
  D80). Corrected: `pic` names a picture and not an asset. Open points: the
  plane, the spatial test and the run record closed; O99 to O101 and the
  spike's other points added.
  `map` updated after it, with no new TA version: RFC-001, RFC-002 and RFC-016
  are v0.5, RFC-011 v0.4, RFC-015 v0.7 and RFC-017 v0.6.
- v0.11 · 2026-12-25 · `map`: RFC-004 is v0.4 and RFC-015 is v0.6, after
  Science became an encyclopedia of science sections and science articles
  (D60 to D66). The nine changes they propose to `contracts` are listed in
  the findings of revision 6 and are not made here.
- v0.10 · 2026-12-25 · 1982-2011 is the default baseline and the reader's
  choice travels in the address; routes 6, 7 and 8 take `baseline` too (D59).
  `unavailable` told apart from a source that is absent (D19, D35). Curated
  files gain `platform_id` (D41) and `no_derivatives` (D48); the served and
  unserved drawing records stated as they are (D12, D49). Open points: the
  default baseline closed; O96 and O97, what D31 does not settle.
- v0.9 · 2026-12-25 · D29 to D57 where they touch the data side. New: route
  23 and `ocean_month_item` for the six-source strip (D34); a `state` on
  dated values (D35); `err` beside values (D36); the heatwave baseline as a
  parameter of routes 1, 4 and 5 and in the keys of the event, climatology
  and detection tables (D37); the event's share picture (D33). Changed: jobs
  are the platform's definitions and write its run records (D54); routes 12
  and 13 after V1 (D29); currents and chlorophyll as daily maps, the water
  column after V1 (D30); the whole record (D31); finished renders committed,
  tiles and grids never (D56); the Lab's instruments in Science (D44); open
  points closed by D40 to D43, D48, D49, D51 to D53.
- v0.8 · 2026-12-25 · The web framework is Orrery's stack (D23); pictures:
  ours committed, others fetched, checked against a stored `sha256` and kept
  beside the repository, and the credit record gains that field (D24); search
  is full text (D27).
- v0.7 · 2026-12-24 · After the independent review, with D17 to D20. New:
  the Science Lens component (D5), the hermetic-build constraint, the Lens
  vocabulary and region files, routes 21 (dataset freshness) and 22 (Pulse's
  globe picture), and the tables `ocean_climatology`, `ocean_detection_day`
  and `ocean_place_record` for the heatwave method (RFC-014) and the record
  counts. Changed: routes 1, 4, 5, 6, 7, 9 and 20 agree with the data
  dictionary; an event's key no longer holds its region; geometry, and the
  database plane as a day-one setting. Routes 12, 13, 15 and 16 wait for a
  source and lose their shapes and tables (D19). Guided tours are after V1
  (D18). The map names each RFC's part (D20).
- v0.6 · 2026-12-24 · The reference takes the owner's decisions D1 to
  D19 and the changes the draft RFCs ask for. Routes: 3 is now the daily
  map frame and 14 a point lookup with no geometry; 18 to 20 serve map
  tiles, the value under the cursor and the days held; rules for
  parameters, caps and rights. Data: `ocean_map_day`, run statuses, job
  names. New contracts: tile manifest, translated unit, sourced constants,
  open points; proposed file shape of an entry; records for video, 3D
  model and drawing. Constraints: a missing source fails the build, the
  embedded video player, non-commercial marking, English first. RFC-001
  closes at the spike. Items marked "Proposed" with an RFC are not
  decided.
- v0.5 · 2026-12-24 · The reference is brought to the decisions of
  2026-12-23 and 2026-12-24. Added: the tile set, search index,
  translation step and Lab engines; the route table, data dictionary,
  curated import and curated file shapes; the "no-accounts" and
  "every-fact-has-a-source" constraints. Tiles are static files, not an
  extension route. `map` lists RFC-001 to RFC-018 and ADR-001 to
  ADR-012; the unnumbered planned ADRs are removed; closing slices are
  parts of the one build.
- v0.4 · 2026-12-24 · ADR-002 rewrites §constraints/no-machine-made-text (machine translation and drafted text allowed, disclosed). RFC-007 (provenance manifests, licence allowlist, Credits and Colophon) RFC-008 (guided tours) RFC-009 (usage analytics) and RFC-010 (places of interest on the Globe) added to `map`.
- v0.3 · 2026-12-23 · Owner decision: Bathys is not an API hub. RFC-005
  (dataset releases) is removed; RFC-002 is re-scoped to the internal
  API contract for Bathys's own pages; RFC-006 becomes "MCP: explain,
  not export". The "read-api" component and the "rights-never-inferred"
  constraint are reworded.
- v0.2 · 2026-12-23 · After the owner's walk-through of the open
  questions: the "no-browser-storage" constraint, the image-delivery and
  licence stack rows, and the table of questions closed by a slice or
  a test. The RFC backlog is unchanged; every §21.1 question names its
  RFC.
- v0.1 · 2026-12-23 · Created from BA-04. Components, contracts,
  constraints and stack drafted from the concept package; ADR-001 is
  the only accepted ADR; the initial RFC backlog is derived from the
  "likely RFC" questions of BA-04 §21.1.
