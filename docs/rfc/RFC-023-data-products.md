# RFC-023 — Data products

> **Status** · Draft v0.7  
> **TA anchor** · TA §components/ocean-extension · TA §contracts/scheduled-jobs · TA §contracts/route-table ·
> TA §constraints/every-number-has-evidence · TA §constraints/idempotent-jobs · TA §constraints/rights-never-inferred  
> **Related** · PRD-009, PRD-002, PRD-007, RFC-001, RFC-002, RFC-014, RFC-022, [ADR-033](../adr/ADR-033-each-source-is-a-feed-with-its-own-tables-and-shared-content-types.md)  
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

A **data product** answers one question, once. One command builds it each day, and it has a versioned method, checks before publishing, an
address of its own and a history. A page shows a product's numbers and works none of them out. Surfaces, Pulse first,
are views of products.

## Use cases

- A reader meets the same number on Pulse, in a science article and on a figure.
- A reader asks how a number is made, how old it is and how to cite it (PRD-009).
- The provider replaces a preliminary day. Every number made from it follows.
- A job fails at night. Yesterday's numbers stay under their date, and nothing half made replaces them.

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
| Ocean temperature | How warm is the sea now, and how has it been since 2020? | OISST daily files from 2020 | `ocean-temperature`, head | `region-mean-v2` | daily | `/data/watch/ocean-temperature` |
| Marine heatwaves | Where is the sea in a heatwave, and how much of it? | OISST, thresholds of two baselines, places | `marine-heatwaves`, after temperature | `hobday2016-v1-draft` | daily; the share a week behind | `/data/watch/marine-heatwaves` |
| El Niño watch | How warm is the sea off Peru and along the Equator, and how does it stand beside 1997? | OISST from 2020, one set of thresholds, the comparison record | `el-nino`, after temperature | `interactive-v3`, until it has its own | daily | `/data/watch/el-nino` |
| The seas | How warm is each named sea beside its usual? | OISST | `seas`, after temperature | new | daily | `/data/watch/seas` |
| Places today | What is the sea doing at our places? | OISST, heatwave state, curated places | `places-today`, after heatwaves | new | daily | `/data/watch/places` |
| Reef heat | How long have our reefs been too warm? | Coral Reef Watch's daily files, our reef places | `reef-heat`, a head of its own | Coral Reef Watch's measure | daily | `/data/watch/reef-heat` |
| Sea ice | How much sea ice is there, and where is less than usual? | NSIDC Sea Ice Index: daily and regional extent, daily concentration maps | `sea-ice`, a head of its own | `sea-ice-v1` | daily | on Pulse |
| Sea slices | What is the sea like from the surface to the floor along any line? | World Ocean Atlas 2023; ETOPO1 sea floor | `sea-slices`, a head of its own | `sea-slices-v2` | with a new edition | on Pulse |
| Sea this month | How does the sea below the surface differ from usual? | Argo floats mapped by Roemmich and Gilson | `sea-this-month`, a head of its own | `sea-month-v1` | monthly | on Pulse |
| Slow records | How have the heat, level and acidity of the sea changed? | NOAA NCEI, University of Colorado, Hawaii Ocean Time-series | `slow-records`, a head of its own | `slow-records-v2` | as each provider adds | on Pulse |
| The cut along the Equator | How much warmer or cooler than usual is the water under the Equator? | Argo floats mapped by Roemmich and Gilson | `sea-under`, on `sea_month`'s reading | `sea-under-v2` | monthly | on Pulse |
| Ocean floats | Where are the floats that reported lately? | Argo profile index | `argo.index`, a head of its own | new | daily | `/data/watch/ocean-floats` |

| Product | Surfaces | State today | Missing |
|---|---|---|---|
| Ocean temperature | Home, Pulse, science "See it now", the Globe's daily layers, the year chart | Built: day files, the global band by day and month (routes 1, 2, 25 to 27). Database rows from 2020; the figures read raw files from 1982 on every build | One home for the daily global mean, worked out three times over; a published revision; checks; a page |
| Marine heatwaves | Pulse, event pages, Home, science "See it now" | Built: detection for both baselines, strong areas, the share, place states. The map of the day's categories and the shares since 1982 exist only in the Pulse builder | Map moved into the product, the shares before 2020 into the comparison record; page |
| El Niño watch | Pulse, the map played week by week | Built twice: the figure's bundle and the Pulse builder. A third box in "See it now" | One product; the choice of box; page |
| The seas | Pulse, the year chart | Begun: daily anomaly of five areas in the Pulse builder, temperature of two seas and the band in the year chart. No range of usual is worked out | A definition of each sea and of its usual range; page |
| Places today | A place's panel and its timeline (routes 7 and 8) | Built, worked out when asked from the newest day file and the stored heatwave state | A published revision that names its inputs; page |
| Reef heat | Pulse, reefs | Built, a step of `feed.reef-heat` (below) | A job of its own; a reef's own page |
| Sea ice | Pulse, sea ice | Built, a step of `feed.sea-ice` (below) | A job of its own; its page |
| Sea slices | Pulse, slow changes | Built, `feed.atlas` (below) | A job of its own; its page |
| Sea this month | Pulse, slow changes | Built, a step of `feed.deep-sea` (below) | The same |
| Slow records | Pulse, slow changes | Built, one step each of `feed.ocean-heat`, `feed.sea-level` and `feed.acidity` (below) | The same |
| Ocean floats | The count in "See it now" (route 1); route 10 serves positions | Built, a step of `feed.floats`: latest positions, the whole index each time | History of the count; a page that draws the positions; page |

### Sea ice, the first product

The command `sea-ice` (`sea_ice.py`, with its sums in `sea_ice_data.py`) keeps the contract below, without the
platform's job of its own; `feed.sea-ice` runs it (ADR-033).

- One run fetches the provider's six tables and the two maps of the newest day that every table reaches, keeps each
  file unchanged with its digest, and publishes one bundle, served by routes 28 and 29 under `sea-ice`.
- The usual ice of a day of the year is counted from the maps of that day in 1981 to 2010, 30 for each pole, fetched
  once, when the date is first shown, and kept with their digests. The provider's median lines have gaps at the coast,
  so they are not used.
- The dates fill as they come: a run a day fills the year in a year, about a minute and 38 MB for each new date, and
  29 February waits for a leap year. A date no run fell on is counted when it next comes round.
- Where a date's maps cannot be fetched, or fewer than 25 of its 30 are held, the run fails and publishes nothing:
  the page keeps the last published day under its own date. The next run takes up the maps already fetched.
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
platform's job of its own; `feed.reef-heat` runs it (ADR-033).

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

Three commands keep the contract below. The feeds run them (ADR-033), with no job of a product's own. Route 28 serves each bundle and route 30 its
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
   none differs it makes no new revision and succeeds; it may record and name the current one again. Where one differs
   it rebuilds. A correction that arrives after a slot, or a run by hand of an upstream job, is picked up by the next
   daily run.
5. **Checks, then publish.** The inputs are complete to the day claimed, the sea cells counted are the expected ones,
   values lie in a plausible range, the newest day does not go backwards, and every claim the words make holds
   (RFC-022). A failed check fails the run.
6. **The pointer moves last.** A revision is written whole, its evidence recorded, and only then named as current.
   Until then the one before it stands.
7. **State.** Each result carries its "as of" day and is served as current, late or unavailable (D35; RFC-001 §6);
   a page says only where it is unavailable. A run
   that finds nothing new counts as a success for this.
8. **History.** The values by day from the product's first day, all made by one method version. The temperature and
   heatwave products, and what follows from them, begin on 1 January 2020. A change of method rebuilds the history and
   says so on the page. Kept revisions of the published bundle are not the history.
9. **Rights.** A product whose dataset is not cleared is absent (D19).

The routes stay the site's own, limited ones (D13). The bundle and the two routes of RFC-022 carry a product as they
carry a figure; nothing new is offered to others.

### The answer a product publishes

One form for all seven. The pages (PRD-009) read it and work nothing out; their sentences are words of the page,
chosen by the values below. A field a product has nothing for is `null` or an empty list, never left out. A fact or a
mark a product cannot state yet is absent from its list, and the page leaves its sentence out.

| Route, under `/api/app/ocean` | Answers |
|---|---|
| `GET /watch` | `{"answers": [Today]}`, each with its `drawing`: one for each product that is built and cleared, in the catalogue's order; the overview needs no other request but its maps' grids |
| `GET /watch/{id}` | `{"today": Today, "history": History, "map": Map or null, "citation": Citation, "method": Method}`; 404 for a product not built or not cleared |
| `GET /watch/{id}/map?rev=` | `rev` is `today.revision`. The small map's grid: `application/octet-stream`, gzip, one byte a cell, rows from the north; `immutable` under its `rev` |

`id` is one of `ocean-temperature`, `marine-heatwaves`, `el-nino`, `seas`, `places-today`, `reef-heat`,
`ocean-floats`. Days are `YYYY-MM-DD`. Temperatures are in °C (`degC`), shares in per cent (`%`), counts in `count`, degree
heating weeks in `weeks`.

**Today.**

| Field | Type | Meaning |
|---|---|---|
| `id`, `question` | string | The product and its question |
| `value`, `unit` | number, string | The one number |
| `of` | integer or null | For a count, out of how many |
| `subject` | string | What the number is of: "the ocean from 60° S to 60° N", "The sea off Peru", "The Caribbean" |
| `day` | day | The day the value is of |
| `newest_input_day` | day | The newest day of what it was built from |
| `last_loaded` | day | The day the newest of its inputs was fetched |
| `lag_days` | integer | How far `day` is behind `newest_input_day` by design (heatwaves 7, else 0) |
| `state` | `current` or `late` | Judged on `newest_input_day`, never on `day`: late when it is more than 3 days old, or the product's run has not succeeded in 2 days (RFC-001 §6) |
| `preliminary` | boolean | Whether the value can still change |
| `provider`, `provider_delay_days` | string, integer | Who measures, and how many days their file usually comes after its day |
| `facts` | `[{key, value, unit, day, subject, source}]` | Every other number a sentence uses, each with its day; `value` is a number, a string or null; `source` is null but where a number is not the product's own |
| `revision`, `method_version` | string | The bundle's revision and its method |
| `published_at` | time | When the revision was written |
| `evidence` | list | The evidence records, as other routes give them (TA §contracts/evidence-record) |

**Drawing**, in `/watch` alone: `null`, or `{"kind": "line", "lines": [{key, name, first, values}]}` with `values` one a
month from `first` (`YYYY-MM`), or `{"kind": "map", "info": Map}`, whose grid is asked from `/watch/{id}/map`. The
line of the temperature is `sst` beside `usual` since 2020; of El Niño the sea off Peru this year beside 1997, the
latter only where the record is held; of the seas each sea through this year.

**History.** `{"series": [Series], "preliminary": [day], "marks": [Mark]}`, the whole span in one answer. A series is
`{key, name, choice, unit, step, first, values, usual, error, source}`: `values` run from `first`, one each `step` (`day` or
`year`) with none left out, `null` where nothing is held; `usual` and `error` are lists of the same length or null.
`choice` groups the series a page draws together (a measure, a baseline). `error` is a half-width: the value lies
within it on each side. `source` is as a fact's. A mark is `{key, series, value, day}`.

**Map.** `{columns, rows, west, north, south, day, classes: [{code, word}], sentence, points: [{lon, lat, code,
name}]}`. `points` are places drawn on the map, each with its class, 0 for none; the list is empty where a map has
none. Columns run eastwards from
`west`; rows from `north` to `south`. A cell is 0 for nothing to colour, a `code` of `classes`, or 255 for land.

**Citation.** `{text, credit_line, provider_url, licence, retrieved_at}`. `text` gives the value and its day, and holds
`{read}` where the page puts the day it is read and `{address}` where it puts its own address. A heatwave number names
the temperature maps' source and Hobday and others (2016, 2018), the definition and the strengths. `credit_line`, for a saved picture, names Bathys, the method's version and the data.

**Method.** `{version, history_from, sources: [{name, url, says}], changes: [{date, from_version, to_version,
what}]}`. `sources` are the method's own papers and the provider's description of its data, not the dataset's address alone.
An empty `changes` reads "no change recorded". The steps of the path and the limits are words of the page,
tied to `version`.

**What each product states.** Keys of `facts`, series and marks. What is marked (R) comes from the comparison record:
its `source` says so, and it is absent where the server holds no record it can read, so the page leaves it out.

| Product | `value` | `facts` | Series (`key`, by `choice`) | Marks |
|---|---|---|---|---|
| `ocean-temperature` | The band's mean temperature | `anomaly`, `usual`, `error`, `change-week`, `rank-since-2020` (1 is warmest; `rank-of` how many years), `rank-since-1982` (R) | `sst` (`temperature`, with `usual` and `error`), `anomaly` (`anomaly`) | `highest`, `furthest-above-usual`, `year-before`, `next-warmest-same-day` |
| `marine-heatwaves` | The share of the ocean in a heatwave, 1982 to 2011 | `moderate`, `strong`, `severe`, `extreme`, `share-1991-2020`, `strong-areas` | `share-1982-2011` (`1982-2011`), `share-1991-2020` (`1991-2020`) | For each series `highest`, `lowest`, `year-before` |
| `el-nino` | The anomaly off Peru | `equator` (the Niño 3.4 box), `under-way` (1 or 0), `since` (the day it began), `mean-13-weeks`, `first-warm-peru`, `first-warm-nino34` (days), `same-week-1997` (R) | `peru` (`anomaly`), `nino34` (`anomaly`), `peru-1997` (`compare`, 1997 and 1998 day by day) (R) | `highest` |
| `seas` | The named sea, the Caribbean or the Mediterranean, furthest from its usual | `peru`, `med`, `carib`, `nino34`, `ocean`: each sea's anomaly | The same five keys (`anomaly`) | `highest` of each |
| `reef-heat` | Reefs at 8 heat weeks or more, `of` all our reefs | `reef-at-eight`, one a reef at 8 or more (`subject` the reef's id), `share-tropics` | By year from 1986: `at-four`, `at-eight` (`all`, counts of reefs) and one a reef (`reef`, keyed by its id, named by its short name, in `weeks`) | none |
| `places-today` | Places in a marine heatwave on the settled day, `of` those with a state | `not-worked-out` (places with a position and no state), `newest-day-unsettled` (the count of the newest day, under its own day) | `in-heatwave` (`count`, by day) | `highest`, `year-before` |
| `ocean-floats` | Floats with a profile in the 30 days to `day` | `without-position` (no position in the window), `older-position` (drawn at an older position, as the newest report has none) | `floats` (`count`, by day) | `highest`, `year-before` |

The map of the places has a point a place (classes 1 in a heatwave, 2 not; 0 not worked out). The floats' map has a
point each float with a position, named by its number; in the drawing of the overview the points are left out and the
grid holds the dots. Reef heat's map has a point a reef. A range of usual for the seas is not decided, so `usual` is null there. The `usual` of the temperature is each day's
mean less its mean anomaly.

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

The command `comparison-record` builds it (`comparison.py`), with the functions the figures and the Pulse builder work
their values out with.

- It takes every day from 1 January 1982 to 30 January 2020, the last of them for the shares of late 2019, and writes
  `comparison/{rev}/` under the data directory. A day that is missing or preliminary, a file that is not what its
  manifest records, a band without the expected sea cells and a value outside its range each stop the run; nothing is
  then written.
- The manifest names each input file with its SHA-256, the method versions of the figures and of the heatwave
  detection, the threshold set, the areas and how a frame is drawn. The revision is its digest; a run that would build
  the same one stops there. The evidence record is the manifest, and `current.json` names the revision last.
- A reader takes it through `comparison.load`, which refuses a record of another method or a file that is not the one
  written. `comparison-record --check` does the same and names the days whose listed files are no longer the inputs.
  Both need the manifests of the raw files and the thresholds, not the files of 1982 to 2015.

A reader that can do without it asks `comparison.reading`, which answers nothing where the record is not held or not
one `load` takes. The temperature's rank since 1982 and El Niño's same week of 1997 are read so, and name the
record's revision among their inputs. Pulse and the two figures cannot do without it (step 8).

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

One thing is open. Read in this repository:

| Holds | Where |
|---|---|
| A day file's revision is the hash of its bytes, and `current.json` names it with its evidence | `dayfile.py`, `days.py` |
| `series-build` redoes a day whose rows name other evidence than the day file's pointer, and a month whose input digest differs | `series.py` |
| `heatwave-detect` records each input's SHA-256, compares them on the next run and computes in full when one behind its stored state changed, or the thresholds, places, parameters or code | `detect.py`, `resume.py` |
| A figure's revision is the digest of a manifest of every input's SHA-256, the areas and the method version | `interactive_build.py` |
| The Pulse builder keeps each year's share and temperatures beside a digest of the files they were found from, and finds the year again when a file of them changes, however old the year | `pulse_build.py` |
| The Pulse bundle's revision is the digest of a manifest of the daily files, the threshold set, the areas, the kept years, the evidence of the detection's share and events, and the events listed | `pulse_build.py` |
| Code cannot change the bytes of a bundle under one method version unseen: bundles of a made-up record are held, byte for byte, to what was recorded for the version | `tests/test_method_version.py` |

| Does not hold | Consequence |
|---|---|
| `days-load` asks again only for days that are missing, unfinished or preliminary | A provider's change to a final file is not seen at all. Finding it needs a separate check, which is open |

The guard of the code is a test, so it holds what the made-up record exercises and no more, and it says nothing of a
change in a library. A kept year is trusted as long as its files and method are the same.

### The job chain

**As built** ([ADR-033](../adr/ADR-033-each-source-is-a-feed-with-its-own-tables-and-shared-content-types.md)), the products are steps of the feeds, one data job for each source, on the
schedule in `ocean/bathys_ocean/feeds.yaml`. The order of a feed's steps gives what a chain would: temperature
before El Niño, the seas, heatwaves and places. `after` is not used. The numbers of the slow records and of sea ice
are held in `ocean_series_value` and their bundles are made of them.

**Proposed here**, and not built: each product is one data job of the platform's, one entry in the schedule.
`ocean-temperature` has the cron and `catch_up`; the rest name one upstream with `after`, so the chain is a tree:
heatwaves, El Niño and the seas follow temperature, places follow heatwaves. Reef heat and floats have crons of their
own. An entry has one upstream, so no job waits for two, and Pulse needs no job: the page reads each product it
shows.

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

The pages are a catalogue called "What we watch" under Data, at `/data/watch`, with a page for each product at
`/data/watch/{id}` (PRD-009). The prerendered page holds no provider value: the value
and the small picture are asked in the browser, as Pulse asks, and without an answer the page stands with its words.

### The steps

Each lands alone. Steps 1 to 9 need nothing from the platform; their commands run in the feeds and in `make refresh`.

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
| 9 | The pages under `/data/watch`, after their UXS and its prototype |

Reef heat shows Coral Reef Watch's own measure for our reefs; how a reef's value is taken from it is set out in
"Reef heat" above. Its own steps need no platform release either.

#### Step 1, built

Every area a number is worked out over is defined in `named_areas.py`, and the builders of the figures, of Pulse, of
the global band, of the coastal figures and of the share read it from there. No number changes. Two places still hold
two things under one name, both outside this step:

- the box that names a heatwave area "Mediterranean Sea" and parts it off among Pulse's five oceans is not the
  Mediterranean whose temperature Pulse and the year chart draw;
- the science article's words do not yet name the coast of central Peru as a measure of its own (step 5).

#### Step 2a, built

The command and its checks are as "The comparison record" says. Built from the files held, on a development laptop
on 30 December 2026: 13,879 days of values in about 18 minutes, with another heavy job beside it, and 3.5 MB kept
(0.66 MB of values, 0.39 MB of frames, a 2.5 MB manifest). A run with nothing new takes 2 seconds. Every value of
1982 to 2019 that the year chart, the El Niño figure and the Pulse bundle hold, built from the same files by the code
before these steps, is the same in the record, and the frames of 1997 and 1998 are the same bytes.

#### Step 2, built

The three gaps of the revisions are closed, as "Whether the revisions in the code are enough" sets out. Every figure's
and the Pulse bundle's revision changes once with the fuller manifest, and no number with it. The first Pulse build
after it finds every year's share and temperatures again, because the years kept before name no files.

#### Step 3, built but for one home of the global mean

The command `ocean-temperature` (`temperature.py`) publishes, from 2020, each day's mean temperature of the band, the
Mediterranean and the Coral Sea box and the mean anomaly of the band, the sea off Peru, the Mediterranean, the
Niño 3.4 box and the Caribbean box, worked out from the raw daily files as the figures work theirs out. It reads only the days whose files changed, checks before publishing, and the year chart and the
Pulse page take their days from 2020 from it, naming its revision. No number changes. `make refresh` runs it before
the figures.

#### The range a value has to lie in

**Values outside the range NOAA's file declares valid are left out of every number.** The daily file declares it for
each variable: the temperature from −3 to 45 °C, the anomaly from −12 to +12 °C, the error estimate from 0 to 10 °C.
On 9 February 2026, 21 cells off eastern North America hold an anomaly of −12 to −16 °C; they are in no mean.

The figures, Pulse and the product read the raw files that way. The routes, the coast figures and a place's values
read a day file, which holds every value of its source, through `dayfile.read_valid`, which does the same; the global
band is worked out in single precision, as the files scale their values, so that route 1, route 2 and the product
give one number. They are still worked out in two places, `series-build` and `ocean-temperature`, held equal by a
test, until step 8. The method is `region-mean-v2`, and the temperature's answer lists the change.

#### Step 5, built

The command `el-nino` (`el_nino.py`) publishes, from 2020 and from the daily anomalies of `ocean-temperature`, whether
an El Niño is under way and since when, the first days two degrees above usual, the Pacific along the Equator, the
weekly frames of the map played week by week and the answer for "What we watch". Pulse and that map read it; the 1997
line of both is still worked out from the raw files until step 8. No number changes.

#### Step 6, built but for the range of usual

The command `seas` (`seas.py`) publishes each named sea's anomaly from 2020, taken from `ocean-temperature`, with the
sea's definition, and Pulse reads it. No number changes. Which range is "usual" for a sea is not decided, so it holds
none. Pulse's mean anomaly by latitude is in no product yet.

#### Step 7, built

The command `places-today` (`places_today.py`) counts, day by day from 2020, the places in a marine heatwave against
1982 to 2011. It works no heatwave out: a place's cell is the detection's, and each day's state at it is read from the
day grids of the detection's published run. It refuses a newest day that differs from the states the detection wrote
for the places.

A heatwave is five days, so the newest days undercount. What the product shows (its number, map and chart) ends seven
days before the newest detected day, the day the heatwaves' and Pulse's share is of, by the one constant
`SHOWN_BACK`; the newest day's count stands beside it as `newest-day-unsettled`. A place on the edge of a cell, as
three of them are, takes the cell the site's one rule gives it, the north-eastern, which the detection writes too.

The command `ocean-floats` (`ocean_floats.py`) counts, day by day from 2020, the floats with a dated profile in the 30
days to the day, from the newest index `argo-index` kept, with that command's reading and window; the newest day is
refused where it is not that command's number. A past day's number rises as late profiles arrive. Its map holds the
counted floats that have a position. Route 10 also serves positions from one day further back, which is why it lists a
few floats more.

On the files held: 50 of 94 places in a heatwave on 18 December 2026, the settled day of files to the 25th, and 4,410 floats to 27 December, 4,390 of them
with a position.

#### Reef heat in the answer's form

The `reef-heat` run writes its answer for "What we watch" beside the view's own files, as `watch.json` and a small map,
from the values and the day's file it already reads: the view's `data.json`, its frames and its revision are as they
were. A reef's marks on the small map are 4, 8 and 12 heat weeks. Its provider's usual delay is taken as one day, from
the one run measured; it is not a figure the provider states.

#### Step 8, built for the builders

The Pulse builder, the year chart and the El Niño figure take the days from 2020 from the products and the days before
from the comparison record. A run of any of them needs the record: `comparison-record` is run once, on a machine that
holds the files from 1982, before the first of them, or it is refused. With the products and the record the Pulse
builder opens no daily file and detects nothing, which a test holds, and the mean anomaly by latitude, which it alone
worked out, is in `ocean-temperature`. On the files held no number of Pulse or of either figure changes.

Each year's mean of the temperature and the order of the newest day's date among the years are `ocean-temperature`'s,
the heatwaves' share by year `marine-heatwaves`', and off Peru in 1997 and 1998 `el-nino`'s: each is worked out
where the product is built, with the record, and stored in its bundle. The Pulse builder takes them, and the year
chart's page takes each year's mean from the figure's bundle. A product built before the record was held is refused
with the two commands to run. A test holds that the Pulse builder averages, adds and ranks nothing, and that the year
chart is given its means.

The `pulse` bundle stays: the Pulse page reads it. Outside this: the Slow changes view still works out its fitted
trends and fastest ten years in the browser, from the records that view holds.

#### One module for the products

Every product is written, recorded, named as current, run and read through `products.py`; none keeps a copy of those
steps. Every product and the comparison record is in the method guard (`test_method_version.py`,
`test_method_watch.py`, `test_method_products.py`): built from made-up grids or a made-up provider, its bytes are held
to what was recorded for its method version. The move changed no number: the bytes recorded from the code before it
hold after it, and on the files held each of the seven products of "What we watch" that is built and the comparison
record come out as before. Those that fetch from a provider were compared on made-up inputs, reef heat on its held
files as well.

These need the platform's next release. It has no date; the platform names its tag.

| Step | What lands |
|---|---|
| 10 | The pin moves to the release tag; one data job per product, each recording outcomes per day; `JobSkipped` for unmet preconditions |
| 11 | The schedule file, `feeds.yaml` in the extension, with an entry for each product: cron and `catch_up` on the heads, `after` on the rest, one worker |
| 12 | Observed on that worker: a killed run, a missed day, a failed head and its repair. Then `oisst.daily` as a job kind is deleted |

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
- **A platform content type for each product.** Set aside: sources of a kind share two types, whose items are computed
  sentences and not products (ADR-033).

## Trade-offs

- Seven jobs and seven published bundles to watch instead of one command.
- A page that reads several products can show two "as of" days side by side.
- A correction reaches a dependent up to a day late.
- Comparing input revisions reads each manifest on every run, and the server holds the raw files from 2016.
- Two sources for one chart, the record and the product, that have to stay of one method.
- One method version per history means a change of method rebuilds years of values.

## Open questions

1. **Who finds a provider's change to a final file**, and how often.
2. **The Globe and the values outside the range: settled** (owner, 30 December 2026). The Globe leaves them empty, as
   it leaves a missing value, and pointing at one says "no valid value". The browser applies the range as it reads a
   day file (`web/src/lib/dayfile/valid.ts`), and a test holds it equal to `dayfile.VALID`. The day files hold what
   they held, so no stored day is written or painted again.
3. **The range of usual of a sea**: which years, over how many days around the date, and which percentiles.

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
[ADR-033](../adr/ADR-033-each-source-is-a-feed-with-its-own-tables-and-shared-content-types.md), [TA](../adr/BA_TA.md).

## Changelog

- v0.7 · 2027-01-01 · No page says that a product is late (owner). The temperature question asks how warm the sea is now.
- v0.6 · 2027-01-01 · The products are steps of the feeds, on a schedule file in the extension (ADR-033); `after` is
  not used. The slow records' method is `slow-records-v2`, as the code has it.
- v0.5 · 2026-12-30 · Step 8: the products hold the years' means and order; the first filling.
- v0.5 · 2026-12-30 · The Globe leaves values outside the declared range empty.
- v0.5 · 2026-12-30 · Step 8 built for the builders: Pulse and the two figures read the products and the record.
- v0.5 · 2026-12-30 · Reef heat answers What we watch.
- v0.5 · 2026-12-30 · One module for every product, all of them in the method guard.
- v0.5 · 2026-12-30 · Step 7 built: our places today and ocean floats.
- v0.5 · 2026-12-30 · Steps 5 and 6 built: El Niño watch and the seas; two facts read from the comparison record.
- v0.5 · 2026-12-30 · The answer's form, changed once for the pages: `drawing`, `provider`, points on a map, the line of 1997, reef
  heat's series and facts, what `rev`, `error` and `credit_line` are, and the method's sources.
- v0.5 · 2026-12-30 · Method `region-mean-v2`: values outside the range NOAA's file declares valid are left out, for
  the routes as for the figures and the product. Route 1 and route 2 change in digits past those shown, and on these
  days from 2020 the anomaly of the global band changes at two decimals (°C):

  | Day | Before | After |
  |---|---|---|
  | 2021-08-18 | 0.4352 | 0.4349 |
  | 2021-08-22 | 0.4450 | 0.4447 |
  | 2022-08-18 | 0.4151 | 0.4147 |
  | 2023-01-01 | 0.365 | 0.365, rounding the other way |
  | 2024-07-07 | 0.6950 | 0.6948 |
  | 2025-07-22 | 0.6151 | 0.6150 |
  | 2025-07-25 | 0.6251 | 0.6249 |
  | 2026-06-30 | 0.7351 | 0.7349 |
  | 2026-07-03 | 0.7450 | 0.7448 |
  | 2026-08-06 | 0.8252 | 0.8249 |
  | 2026-08-10 | 0.8351 | 0.8348 |

  No month's value changes at two decimals.
- v0.5 · 2026-12-30 · Steps 1, 2, 2a and, but for one home of the global mean, 3 built: one file of named areas,
  input revisions, the comparison record, ocean temperature. Rule 4: no new revision where no input differs. New:
  the answer a product publishes; the pages at `/data/watch`.
- v0.5 · 2026-12-30 · Step 4 built: marine heatwaves, and the routes of the answer.
- v0.4 · 2026-12-30 · The first products built, sea ice, reef heat, those of the slow changes and the cut along the
  Equator, `sea-under`: the catalogue and a section for each, with the check of the reef thresholds and of a reef's
  value against the provider's pages and station series.
- v0.3 · 2026-12-30 · Decided: the comparison record is kept, and the server keeps the raw files from 2016.
- v0.2 · 2026-12-30 · Decided: no downloads; the box off Peru; histories from 2020, with earlier years in a comparison
  record (new section and step 2a); Coral Reef Watch's measure for reef heat. New: what the server holds.
- v0.1 · 2026-12-30 · First draft.
