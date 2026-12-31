# RFC-023 — Data products

> **Status** · Draft v0.4  
> **TA anchor** · TA §components/ocean-extension · TA §contracts/scheduled-jobs · TA §contracts/route-table ·
> TA §constraints/every-number-has-evidence · TA §constraints/idempotent-jobs · TA §constraints/rights-never-inferred  
> **Related** · PRD-009, PRD-002, PRD-007, RFC-001, RFC-002, RFC-014, RFC-022, ADR-014  
> **Closes into** · ADR (pending)  
> **Closing slice** · The first chain on a running worker (step 12 below)  
> **Why this is an RFC** · One quantity is worked out in several places, and where it is worked out once, how that is
> scheduled and how a page learns that it is out of date each have more than one honest answer.

## The question

The pages work out numbers in several places. On the files held, for 25 December 2026, the sea off Peru stands 5.4 °C
above usual on the map played week by week and 5.7 °C above usual in "See it now" of a science article. Both are
right: the first is a box from 5° S to 15° S and 82° W to 76° W, the second the water within 200 km of the coast from
10° S to 15° S. A reader sees one place and two answers. The Pulse page, redrawn on a branch that is not yet in
`main`, works the first box out again in its own builder, and the share of the ocean in a marine heatwave with it,
beside the detection that publishes that share.

A **data product** answers one question, once. It has one daily job, a versioned method, checks before publishing, an
address of its own and a history. A page shows a product's numbers and works none of them out. Surfaces, Pulse first,
are views of products.

## Use cases

- A reader meets the same number on Pulse, in a science article and on a figure.
- A reader asks how a number is made, how old it is and how to cite it (PRD-009).
- The provider replaces a preliminary day. Every number made from it follows.
- A job fails at night. Yesterday's numbers stay, marked late, and nothing half made replaces them.

## Goals

1. One place works out each quantity.
2. A published result names the revision of every input it was built from.
3. A failed or skipped run never publishes, and the next good run repairs.
4. The look of Pulse does not change; only the source of its numbers does.
5. Most of the work lands without waiting for the platform.

## Constraints

No number without evidence; idempotent jobs; raw files immutable; a build that fetches nothing; no provider data in
the repository; a dataset shown only where its terms are read; no downloads, no public data API and no dataset
releases (TA §constraints/rights-never-inferred). One platform worker for each schedule and database (RFC-001).

## Proposed approach

### The catalogue

All jobs, method versions of new products and checks in this table are proposed unless the last column of the second
table says they exist.

| Product | Question | Inputs | Job (chain) | Method version | Freshness | Page |
|---|---|---|---|---|---|---|
| Ocean temperature | How warm is the sea today, and how has it been since 2020? | OISST daily files from 2020 | `ocean-temperature`, head | `region-mean-v1` | daily | `/data/products/ocean-temperature` |
| Marine heatwaves | Where is the sea in a heatwave, and how much of it? | OISST, thresholds of two baselines, places | `marine-heatwaves`, after temperature | `hobday2016-v1-draft` | daily; the share a week behind | `/data/products/marine-heatwaves` |
| El Niño watch | How warm is the sea off Peru and along the Equator, and how does it stand beside 1997? | OISST from 2020, one set of thresholds, the comparison record | `el-nino`, after temperature | `interactive-v3`, until it has its own | daily | `/data/products/el-nino` |
| The seas | How warm is each named sea beside its usual? | OISST | `seas`, after temperature | new | daily | `/data/products/seas` |
| Places today | What is the sea doing at our places? | OISST, heatwave state, curated places | `places-today`, after heatwaves | new | daily | `/data/products/places` |
| Reef heat | How long have our reefs been too warm? | Coral Reef Watch's daily files, our reef places | `reef-heat`, a head of its own | Coral Reef Watch's measure | daily | `/data/products/reef-heat` |
| Sea ice | How much sea ice is there, and where is less than usual? | NSIDC Sea Ice Index: daily and regional extent, daily concentration maps | `sea-ice`, a head of its own | `sea-ice-v1` | daily | `/data/products/sea-ice` |
| Sea slices | What is the sea like from the surface to the floor along any line? | World Ocean Atlas 2023; ETOPO1 sea floor | `sea-slices`, a head of its own | `sea-slices-v1` | with a new edition | `/data/products/sea-slices` |
| Sea this month | How does the sea below the surface differ from usual? | Argo floats mapped by Roemmich and Gilson | `sea-this-month`, a head of its own | `sea-month-v1` | monthly | `/data/products/sea-this-month` |
| Slow records | How have the heat, level and acidity of the sea changed? | NOAA NCEI, University of Colorado, Hawaii Ocean Time-series | `slow-records`, a head of its own | `slow-records-v1` | as each provider adds | `/data/products/slow-records` |
| The cut along the Equator | How much warmer or cooler than usual is the water under the Equator? | Argo floats mapped by Roemmich and Gilson | `sea-under`, on `sea_month`'s reading | `sea-under-v2` | monthly | `/data/products/sea-under` |
| Ocean floats | Where are the floats that reported lately? | Argo profile index | `argo.index`, a head of its own | new | daily | `/data/products/ocean-floats` |

| Product | Surfaces | State today | Missing |
|---|---|---|---|
| Ocean temperature | Home, Pulse, science "See it now", the Globe's daily layers, the year chart | Built: day files, the global band by day and month (routes 1, 2, 25 to 27). Database rows from 2020; the figures read raw files from 1982 on every build | One home for the daily global mean, worked out three times over; a published revision; checks; a page |
| Marine heatwaves | Pulse, event pages, Home, science "See it now" | Built: detection for both baselines, strong areas, the share, place states. The map of the day's categories and the shares since 1982 exist only in the Pulse builder | Map moved into the product, the shares before 2020 into the comparison record; page |
| El Niño watch | Pulse, the map played week by week | Built twice: the figure's bundle and the Pulse builder. A third box in "See it now" | One product; the choice of box; page |
| The seas | Pulse, the year chart | Begun: daily anomaly of five areas in the Pulse builder, temperature of two seas and the band in the year chart. No range of usual is worked out | A definition of each sea and of its usual range; page |
| Places today | A place's panel and its timeline (routes 7 and 8) | Built, worked out when asked from the newest day file and the stored heatwave state | A published revision that names its inputs; page |
| Reef heat | Pulse, reefs | Built as a command run by hand (below) | The data job and its schedule; a reef's own page |
| Sea ice | Pulse, sea ice | Built as a command run by hand, the first product (below) | The data job, its schedule and its page |
| Sea slices | Pulse, slow changes | Built as a command run by hand (below) | The data job, its schedule and its page |
| Sea this month | Pulse, slow changes | Built as a command run by hand (below) | The same |
| Slow records | Pulse, slow changes | Built as a command run by hand (below) | The same |
| Ocean floats | The count in "See it now" (route 1); route 10 serves positions | Built as a data job: latest positions, the whole index each time | History of the count; a page that draws the positions; page |

### Sea ice, the first product

The command `sea-ice` (`sea_ice.py`, with its sums in `sea_ice_data.py`) keeps the contract below, without the
platform's schedule.

- One run fetches the provider's six tables and the two maps of the newest day that every table reaches, keeps each
  file unchanged with its digest, and publishes one bundle, served by routes 28 and 29 under `sea-ice`.
- The usual ice of a day of the year is counted from the maps of that day in 1981 to 2010, 30 for each pole, fetched
  once, when the date is first shown, and kept with their digests. The provider's median lines have gaps at the coast,
  so they are not used.
- The dates fill as they come: a run a day fills the year in a year, about a minute and 38 MB for each new date, and
  29 February waits for a leap year. A date no run fell on is counted when it next comes round.
- Where a date's maps cannot be fetched, or fewer than 25 of its 30 are held, the run fails and publishes nothing:
  the page keeps the last published day under its own date, and says the data is late once that is more than three
  days old. The next run takes up the maps already fetched.
- The usual, the figure and the band of the season's chart alike, is taken from the provider's daily table by
  calendar date, a gap filled from the days on each side as the provider fills it. The provider's daily climatology
  file counts days of the year, a day behind in leap years (0.06 million km² around Antarctica on 29 December), so
  only the check of the maps reads it.
- Its revision is the digest of every input's SHA-256, so a run that finds nothing new publishes nothing.
- It publishes only where each map's extent equals the table's published value to 0.005 million km², the area usually
  ice by the maps is within 0.3 million km² of the table's median, and the newest day does not go backwards.
- The provider's tables of earlier days change now and then; each run reads them whole, so the history follows.
  It has no comparison record of its own.

Measured on 30 December 2026, for 29 December: the first run took 62 s and fetched about 50 MB, of which 38 MB are
the 60 maps of the usual; it keeps 10 MB of the provider's files and 40 KB of the counted usual. A later run takes
about 8 s and fetches about 11 MB. Every day of the year, counted as each comes, is about 22,000 maps and 14 GB
fetched over the first year, and some 15 MB kept. That is arithmetic, not a measurement.

### Reef heat

The command `reef-heat` (`reef_heat.py`, with its sums in `reef_heat_data.py`) keeps the contract below, without the
platform's schedule.

- The reefs are the content's places of kind `reef` that carry a position, but for those whose record says
  `warm_water_corals: false`. A place whose position is withheld carries none. A record may give a `short_name`.
- One run reads the annual maxima of degree heating weeks since 1986, the monthly maxima of the current year, each
  day of the current month, and the newest day's degree heating weeks and bleaching alert. A file is fetched once,
  read at the reefs and removed; its digest and values are kept, so a run takes up where it stopped. A new reef has
  the old files fetched again. A year or a month without its own file yet is read from its months or days.
- It publishes only where every reef has sea about it in every file, each day's file is of the day its name says, no
  reef's day is above its year and the newest day does not go backwards. Its revision is the digest of every input
  and of the reefs.
- The global bleaching events are written in the job with the provider's page they come from. A new one is added by
  hand.

**What the thresholds say.** From the provider's
[method page](https://coralreefwatch.noaa.gov/product/5km/methodology.php), read on 30 December 2026: a degree
heating week adds up, over 12 weeks, a seventh of every day's HotSpot of 1 °C or more above the warmest usual month;
that month is of a climatology of 1985 to 1990 and 1993. "DHWs over 4 °C-weeks have been shown to cause significant
coral bleaching; values over 8 °C-weeks have caused severe bleaching and significant mortality", and by 8
"reef-wide coral bleaching with mortality of heat-sensitive corals can be expected". These are correlations with
field observations, not observations of our reefs. The alert levels of the same page call 4 to 8 heat weeks a "Risk
of Reef-Wide Bleaching", so the page says risk and not expectation; from 12 and from 20 it takes the words of the
[degree heating week page](https://coralreefwatch.noaa.gov/product/5km/index_5km_dhw.php). Whether the water is still
warm enough to add heat is read from the alert of the day: under Bleaching Warning, no day of the last seven reached
1 °C above the warmest usual month.

**A reef's value** is the 90th percentile of the sea within five cells (about 25 km) of its published point, on the
day, and for a year or month the same percentile of each cell's highest. It is not how the provider works out its
[Regional Virtual Stations](https://coralreefwatch.noaa.gov/product/vs/description.php): a station takes the 90th
percentile HotSpot of the reef pixels of a whole jurisdiction, with a 20 km buffer, and adds that series up. Doing
the same for 40 years needs every day's HotSpot, far more than the job may fetch, and our points carry no reef mask.
Beside the station series of five places, 1986 to 2025, yearly highest:

| Reef | Ours less the station's, mean, heat weeks | Years at 8 or more, ours / station | Years on the same side of 8 |
|---|---|---|---|
| Bermuda | -0.1 | 8 / 9 | 39 of 40 |
| Johnston Atoll | 0.0 | 0 / 0 | 40 of 40 |
| Rock Islands, Palau | -0.4 | 2 / 5 | 37 of 40 |
| Chagos | -1.2 | 1 / 3 | 38 of 40 |
| Phoenix Islands | -1.4 | 10 / 14 | 36 of 40 |

The stations of Chagos and the Phoenix Islands cover whole archipelagos; ours is the water round one atoll. In all
five our value is on average at or under the station's. The page names the value as our summary.

The percentile is a choice, and a high one: half of the water can be well below it. With the middle value instead, the
science review of 30 December 2026 counts 1 reef at 8 or more on 29 December (2 as built), 13 in 2024 (19), and 2, 4,
12 and 52 for the four decades (5, 5, 25 and 79). The 90th percentile stands until decided otherwise.

A year is the calendar year, so a warm season that runs over New Year, as in the southern hemisphere, is divided
between two years. A past year's most comes from the provider's annual file, the current year's from the months and
days, which can be a little lower.

Measured on 30 December 2026, for 29 December: the first run took 120 s and fetched about 660 MB in 82 files, all but
5 MB removed once read; it keeps the newest day's two files, about 5 MB, and the values read. A run with nothing new
takes about 1 s. The bundle is 12 KB of numbers and 120 KB of map.

### The products of the slow changes

Three commands keep the contract below, without the platform's schedule. Route 28 serves each bundle and route 30 its
layers.

- `sea-slices` (`sea_slices.py`) takes oxygen, temperature and salt of the World Ocean Atlas 2023 at 31 depths, and
  the temperature of 1955 to 1964 and 2015 to 2022 with the count of observations behind each, one value a degree.
  The change is shown only where both periods were measured nearby, with a soft edge. The sea floor is the deepest
  value of each tenth of a degree from NOAA ETOPO1: every second arc-minute, and every arc-minute where the sea is
  deeper than 6,000 m, so that a trench keeps its depth. It publishes only where the oxygen lies in a plausible range
  and the floor holds a trench deeper than 10,500 m.
- `sea-this-month` (`sea_this_month.py`, reading with `sea_month.py`) takes the newest month of the floats' mapped
  temperature against the same month of 2004 to 2018, counted once from the provider's record of 695 MB, which is
  removed once reduced. The mapping overshoots where few floats reported: under a surface of 25 °C or more no level
  reads warmer than the surface. A warm patch that is high from the surface down stays. For the cut along the
  Equator it also counts the warmest and the coolest of the mean from 2° south to 2° north, down to 400 m, the box of
  "Under the surface", so that one month has one number.
- `slow-records` (`slow_records.py`) publishes `sea-heat`, `sea-level` and `sea-acidity`, each with its own evidence,
  so that each is shown only where its provider's terms allow. A year of sea level counts once it holds its January
  and its December. The finer records, heat by quarter and every measurement of the sea level, are a layer of their
  bundle named `detail`, holding JSON, fetched only when a reader opens the chart.

### The cut along the Equator

The command `sea-under` (`sea_under.py`) reads the mapped floats and the usual of each month through `sea_month.py`
and publishes the twelve newest months of the cut from 130° E to 79° W, 2° S to 2° N, down to 400 m, served by routes
28 and 29 under `sea-under`. Its warmest and coolest points are those `sea_this_month.py` counts, so that one month has one number in both
views, and it shares that product's dataset row and its showing. It publishes only where all twelve months are held, each holds a value in nine tenths of
the surface of the cut and no cell is 20 °C or more from its usual, and where the newest month does not go back. Its
revision is the digest of every input's SHA-256. Measured on 30 December 2026 with the usual already counted and one
month held: 6 s, 11 months of about 6.7 MB each fetched, a bundle of 27 KB of figures and 21 KB of frames.

### The contract every product keeps

1. **One home.** One module works the quantity out. Routes, figures and pages read the result.
2. **Named areas.** Each box or coast strip has one definition, with one name, in one file. "The sea off Peru" is the
   box from 5° S to 15° S and 82° W to 76° W. The coast strip of "See it now" is a second measure of the same product,
   under a name of its own.
3. **Input revisions.** A published result lists, for every input, the revision it was built from: the SHA-256 of
   each raw file, the revision of each day file, the revision of an upstream product, the threshold set, the places
   and the method version.
4. **The job decides by inputs, not by the slot.** A run compares the recorded revisions with the current ones. Where
   none differs it publishes nothing and succeeds. Where one differs it rebuilds. A correction that arrives after a
   slot, or a run by hand of an upstream job, is picked up by the next daily run.
5. **Checks, then publish.** The inputs are complete to the day claimed, the sea cells counted are the expected ones,
   values lie in a plausible range, the newest day does not go backwards, and every claim the words make holds
   (RFC-022). A failed check fails the run.
6. **The pointer moves last.** A revision is written whole, its evidence recorded, and only then named as current.
   Until then the one before it stands.
7. **State.** Each result carries its "as of" day and reads current, late or unavailable (D35; RFC-001 §6). A run
   that finds nothing new counts as a success for this.
8. **History.** The values by day from the product's first day, all made by one method version. The temperature and
   heatwave products, and what follows from them, begin on 1 January 2020. A change of method rebuilds the history and
   says so on the page. Kept revisions of the published bundle are not the history.
9. **Rights.** A product whose dataset is not cleared is absent (D19).

The routes stay the site's own, limited ones (D13). The bundle and the two routes of RFC-022 carry a product as they
carry a figure; nothing new is offered to others.

### The comparison record

Pulse keeps its drawing, and it shows years before 2020, as do the year chart and the comparison with 1997. Those
years are no product's history. They come from one **comparison record**: built once from the raw files, with its own
revision and method version, and read by Pulse and the two figures beside the products' values from 2020.

| It holds, for 1982 to 2019 | Read by |
|---|---|
| The daily mean temperature of the band, the Mediterranean and the Coral Sea box | The year chart; Pulse's year lines, stripes and same-day ranking; the claims of a figure's words |
| The daily anomaly off Peru | Pulse's comparison with 1997; the map played week by week |
| The weekly map frames of 1997 and 1998 | The map played week by week |
| The daily share of the ocean in a heatwave against 1982 to 2011 | Pulse's yearly shares |

This list is read from `pulse_build.py` on the Pulse branch and from `interactive_build.py`. Pulse's other views are of
the current year or from 2020.

- Its revision is a manifest of every input file's SHA-256, the threshold set and the area definitions, and it is an
  input revision of whatever reads it (rule 3).
- Its method version is that of the products at the boundary. A change to an area, a threshold set or a sum rebuilds
  it, on a machine that holds the old files; a product whose method version has moved on refuses it until then.
- The share of a day depends on the days around it, so its last weeks of 2019 are built with the first of 2020.
- It is derived from provider data and lives in the data directory, never in a repository.
- It is kept, beside the thresholds, as one of the things made from the baseline years (RFC-003 §4).

### What the server holds

Read from `load.py`, `series.py`, `detect.py`, `resume.py`, `cells.py`, `climatology.py` and the Pulse builder; not
run on a server.

| Run | Raw files it opens |
|---|---|
| `days-load` | The days it fetches: new, preliminary and unfinished, from 2020 |
| `series-build` | None; it reads day files |
| `heatwave-detect`, resumed | About the last 90 days: the state is held 60 days behind the newest, with a 30-day lead-in. It lists every day since 2016 from the manifests without opening it |
| `heatwave-detect`, in full | Every day from 1 January 2016 (`detect_from`). This is what a change behind the stored state, or of the code, the parameters, the thresholds or the places, costs; an import of content that changes a place is one |
| El Niño, the seas | The current year, and the recent days they average |
| Places today, floats | None of OISST's: a day file, and the Argo index |
| Thresholds | Read as built grids and a manifest. Building them again opens every file of 1982 to 2020 |
| The comparison record | Every file from 1982, once, not on the server |

So the server keeps the raw files from 1 January 2016, their manifest lines, the two threshold sets, the published
detection runs and the record. The files of 1982 to 2015 are needed only where the thresholds or the record are built.
At the sizes measured in RFC-001 §5 (23.9 GB for 14,245 files; 5.6 GB for the thresholds), 2016 to 2026 is about
7 GB of raw files, growing by about 0.6 GB a year; that is arithmetic, not a measurement. The files of 2016 to 2019
are baseline years and stay on the server; `detect_from` and the heatwave method stand.

### Whether the revisions in the code are enough

Partly. Read in this repository and on the Pulse branch:

| Holds | Where |
|---|---|
| A day file's revision is the hash of its bytes, and `current.json` names it with its evidence | `dayfile.py`, `days.py` |
| `series-build` redoes a day whose rows name other evidence than the day file's pointer, and a month whose input digest differs | `series.py` |
| `heatwave-detect` records each input's SHA-256, compares them on the next run and computes in full when one behind its stored state changed, or the thresholds, places, parameters or code | `detect.py`, `resume.py` |
| A figure's revision is the digest of a manifest of every input's SHA-256 and the method version | `interactive_build.py` |

| Does not hold | Consequence |
|---|---|
| The Pulse builder keeps yearly shares and yearly temperatures in caches keyed by method and, for the shares, threshold set, not by input file. A year more than 400 days old is not worked out again | A changed file of an older year never reaches those series |
| The Pulse bundle's revision covers the raw files, the method and the listed events, not the detection run or the caches it read | A bundle cannot say which detection it shows |
| A figure's or the Pulse bundle's code can change without a change of `METHOD_VERSION`, and the revision stays | The same revision can name other bytes |
| `days-load` asks again only for days that are missing, unfinished or preliminary | A provider's change to a final file is not seen at all. Finding it needs a separate check, which is open |

The first steps below close the first three.

### The job chain

Each product is one data job of the platform's, one entry in the deployment's schedule file. `ocean-temperature` has
the cron and `catch_up`; the rest name one upstream with `after`, so the chain is a tree: heatwaves, El Niño and the
seas follow temperature, places follow heatwaves. Reef heat and floats have crons of their own. An entry has one
upstream, so no job waits for two, and Pulse needs no job: the page reads each product it shows.

Read at commit `a42ab06b4` of the platform's public repository, not at the commit Bathys is pinned to, and not run by
Bathys: `catch_up` runs an entry's newest missed slots at the worker's start (`jobs_worker.py:295-320`); `after` runs
a dependent once its upstream has succeeded **or been skipped**, and records it `skipped` when the upstream failed or
went stale (`jobs_worker.py:491-503`); a job records outcomes per unit and ends skipped by raising `JobSkipped`
(`extensions.py:76-116`).

Because a skipped upstream still starts its dependents, each job checks its own inputs. A job raises `JobSkipped`
only for an unmet precondition; "nothing new" succeeds. A failed upstream stops its dependents for the slot, and
every product keeps its last published revision, which reads late once its limit passes.

Stated by the platform on 30 December 2026, not tested by Bathys:

- Today a dependent runs once for each slot. When the head is run again or caught up, a dependent that already has a
  row for that slot does not run again, and one that succeeded stays as it is.
- Its next release (its batch 5): at the worker's start the latest interrupted slot of an entry runs again as its
  next attempt; when a run again or caught up upstream succeeds, each dependent that was skipped because of it runs
  as its next attempt; a dependent that had succeeded is left alone.

A dependent that succeeded on a day since corrected is therefore never re-run for that slot, by either behaviour.
Rule 4 covers it: the next day's run sees other input revisions and rebuilds. Until then the product shows the value
its recorded inputs give.

Redaction of a failed job's error text (platform issue 2842), opening an extension's database engine at start (2845)
and log options (2846) are expected with the same release and are not verified. A second worker (2843) is later;
until then there is exactly one.

### What the pages do

A page asks each product for its current revision and shows that product's own "as of" day. Pulse stays exactly as
drawn; its builder's sums move into the products and the comparison record, and the `pulse` bundle goes when the last
of them has. The
guard that keeps the map and the share on one day becomes one product, marine heatwaves, holding both.

Each product has a page at `/data/products/{id}` (PRD-009). The prerendered page holds no provider value: the value
and the small picture are asked in the browser, as Pulse asks, and without an answer the page stands with its words.

### The steps

Each lands alone. Steps 1 to 9 need nothing from the platform and run by hand, as `make refresh` does today.

| Step | What lands |
|---|---|
| 1 | One file of named areas, read by every builder; no number changes |
| 2 | Input revisions: the Pulse builder's caches keyed by input files, the manifest naming everything read, code changes guarded by the method version |
| 2a | The comparison record: its build, revision and checks; its values agree with what Pulse and the figures show today |
| 3 | Ocean temperature: one daily global mean and area means, with checks; route 1, the year chart and Pulse read it |
| 4 | Marine heatwaves: the day's category map and the shares from 2020 move from the Pulse builder into the product |
| 5 | El Niño watch: one product, read by Pulse and the map played week by week; the box of rule 2. The science article names the coast strip as the second measure, by its own name |
| 6 | The seas: the definitions, the range of usual, the product |
| 7 | Places today and ocean floats: published revisions that name their inputs |
| 8 | Pulse, the year chart and the comparison with 1997 read the products from 2020 and the comparison record before; the `pulse` bundle is removed; a test that no page or builder outside a product works a number out |
| 9 | The pages under `/data/products`, after their UXS and its prototype |

Reef heat shows Coral Reef Watch's own measure for our reefs; how a reef's value is taken from it is set out in
"Reef heat" above. Its own steps need no platform release either.

These need the platform's next release. It has no date; the platform names its tag.

| Step | What lands |
|---|---|
| 10 | The pin moves to the release tag; one data job per product, each recording outcomes per day; `JobSkipped` for unmet preconditions |
| 11 | A schedule file in the deployment, outside this repository: cron and `catch_up` on the heads, `after` on the rest, one worker |
| 12 | Observed on that worker: a killed run, a missed day, a failed head and its repair. Then `oisst.daily` as a job kind and `worker.py` are deleted |

## Alternatives considered

- **Leave each surface to work out its own numbers, and compare them in a test.** No new shape. Set aside: a test
  finds a difference after it is written; it does not say which number is right.
- **One daily job that builds every product.** One schedule entry, and everything from one day. Set aside: one failure
  stops all, one retry repeats all, and `after` now gives the order that was the reason to keep the chain in one job.
- **Separate jobs on staggered crons.** No need for `after`. Set aside: a late upstream lets the next run on the day
  before (RFC-001).
- **Work each number out when a route is asked.** Nothing to publish and always consistent with the files. Set aside:
  the long shares take about half an hour the first time, and a published revision is what can be checked and cited.
- **Keep Pulse's one bundle, assembled by a last job from the products.** The page changes least. Set aside: an entry
  has one upstream, so no job can wait for all of them, and it is a second copy of every number.
- **Trust the slot.** A job that succeeded for a day never looks again. Set aside: a slot says when a run was due,
  not what it read.
- **A platform content type for each product.** Set aside for now: the types are not built at the pinned commit
  (ADR-014).

## Trade-offs

- Seven jobs and seven published bundles to watch instead of one command.
- A page that reads several products can show two "as of" days side by side.
- A correction reaches a dependent up to a day late.
- Comparing input revisions reads each manifest on every run, and the server holds the raw files from 2016.
- Two sources for one chart, the record and the product, that have to stay of one method.
- One method version per history means a change of method rebuilds years of values.

## Open questions

1. **Who finds a provider's change to a final file**, and how often.

### Decided on 30 December 2026

| Asked | Decided |
|---|---|
| Whose measure of reef heat | Coral Reef Watch's own, for our reefs (BA-03 §1.11); its baseline differs from the OISST anomaly's, so the two never share a scale |
| Which area is "the sea off Peru" | The box from 5° S to 15° S; the coast strip is a second measure with its own name |
| How far back the temperature and heatwave histories go | To 2020. Earlier years that Pulse and the figures show come from the comparison record |
| The comparison record and the files of 2016 on | The record of 1982 to 2019 is kept; the server keeps the raw daily files from 1 January 2016; `detect_from` and the heatwave method stand |
| Downloads or a public address for others | Neither, for now. The decision of 23 December 2026 stands (TA §constraints/rights-never-inferred) |

### The terms, if downloads are asked again

| Behind a product | What the terms say | Status |
|---|---|---|
| NOAA OISST v2.1 | "no restrictions are placed upon their use"; shown with NCEI's citation, commercial use too (BA-03 §1.3; rights check of 23 December 2026) | Read. No named licence on the dataset record, and NOAA's general disclaimer page was not read ([terms note](../research/2026-12-26-argo-and-oisst-terms.md)) |
| Argo profile index | Freely available, acknowledgement requested; commercial use not addressed (BA-03 §1.5; rights check: ambiguous) | Redistribution not addressed explicitly. A later reading found CC BY 4.0 on the DOI record ([terms note](../research/2026-12-26-argo-and-oisst-terms.md)) |
| Coral Reef Watch | "public domain and may be distributed freely", with credit (BA-03 §1.11) | Read on 22 December 2026; not part of the rights check of 23 December |
| GEBCO, under Pulse's map picture | Public domain, with citation and the notice that it is not for navigation (BA-03 §1.1) | Read |
| NSIDC Sea Ice Index, version 4 | Citation required, no licence named; cleared to show with the citation (RFC-014, "The sea ice terms") | Read 30 December 2026 |
| Curated places | Bathys's own content; the content licence names texts, stories and drawings | To verify for the records themselves |

Derived values are Bathys's own work on these inputs. What licence they would carry is not decided.

## Closing evidence

At the closing slice, on a running worker: the chain fires from one cron and each entry leaves its row; a head made to
fail leaves every dependent `skipped` and every page on its last revision; a missed day and a killed run are caught up
as stated above, or the statement is corrected here; a day file corrected by hand is picked up by the next run in
every product built from it; and Pulse, drawn from products, matches Pulse drawn from the `pulse` bundle for the same
files. A full detection run also succeeds on a server holding the raw files from 2016 only, and Pulse reads the
comparison record for the years before 2020.

## How this closes

One ADR: what a data product is, its contract, and how the products are chained and published. TA
§components/ocean-extension, §contracts/scheduled-jobs and §map change in the same commit.

## Links

[PRD-009](../prd/PRD-009-data-products.md), [PRD-002](../prd/PRD-002-pulse.md),
[RFC-001](RFC-001-scheduled-jobs-and-run-record.md), [RFC-014](RFC-014-sources.md),
[RFC-022](RFC-022-data-for-interactive-figures.md),
[ADR-014](../adr/ADR-014-extension-owned-tables-nothing-scheduled.md), [TA](../adr/BA_TA.md).

## Changelog

- v0.4 · 2026-12-30 · The first products built, sea ice, reef heat, those of the slow changes and the cut along the
  Equator, `sea-under`: the catalogue and a section for each, with the check of the reef thresholds and of a reef's
  value against the provider's pages and station series.
- v0.3 · 2026-12-30 · Decided: the comparison record is kept, and the server keeps the raw files from 2016.
- v0.2 · 2026-12-30 · Decided: no downloads; the box off Peru; histories from 2020, with earlier years in a comparison
  record (new section and step 2a); Coral Reef Watch's measure for reef heat. New: what the server holds.
- v0.1 · 2026-12-30 · First draft.
