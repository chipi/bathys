# RFC-014 — Sources: each dataset, what is fetched, how often, into which table

> **Status** · Draft v0.21  
> **TA anchor** · TA §components/ocean-extension · TA §components/raw-store · TA §contracts/data-dictionary · TA §contracts/route-table · TA §contracts/dataset-snapshot · TA §constraints/rights-never-inferred  
> **Related** · [RFC-001](RFC-001-scheduled-jobs-and-run-record.md), [RFC-002](RFC-002-pages-api-conventions.md), [RFC-007](RFC-007-provenance-manifests-and-credits.md), [RFC-011](RFC-011-tiles.md), [RFC-017](RFC-017-the-spike.md), [ADR-011](../adr/ADR-011-v1-scope.md)  
> **Closes into** · ADR (pending)  
> **Closing slice** · Part 2, the data side  
> **Why this is an RFC** · The mock-up shows figures and layers whose sources are not chosen, whose terms are unread or whose method the record cannot support, and each has more than one honest answer.

## The question

The mock-up shows numbers, events, layers and ground from about twenty
datasets. For each one the build needs to know where it comes from, how
often, which job fetches it, which table holds it, which route serves it
and whether its terms let Bathys show it. [BA-03](../concept/BA-03-data-catalog.md)
holds the catalogue and the rights; TA §contracts holds the tables and the
routes. This RFC joins them for V1 and sets out what is missing.

D-numbers label the owner's decisions,
O-numbers the open questions.

The mock-up's values are samples. "Real data in V1" means a source is
chosen, its terms allow showing it, and a table and a way to the page
exist.

## Use cases

- Pulse opens with four figures, each dated and sourced.
- A reader turns on a Globe layer and expects it to be what its label
  says.
- A provider changes its terms, and one dataset leaves every page.

## Goals

1. One row per dataset that a page depends on.
2. No dataset shown whose rights are "to verify".
3. Every job idempotent, raw file first
   (TA §constraints/idempotent-jobs).
4. Every method names the baseline it uses.
5. The marine heatwave method written down once, because it is the one place
   Bathys makes its own claim about the ocean.

## Constraints

- A source is shown only where its `show` field allows it; redistribution
  is never inferred (TA §constraints/rights-never-inferred).
- Every number has evidence
  (TA §constraints/every-number-has-evidence).
- Nothing added to the mock-up is dropped; an unsourced item is given a
  source (owner decision D11).
- A dataset with no source, or with unread terms, is absent from V1 until its
  terms are read, is never shown with sample data, and stays in the plan
  (D19).
- Every Globe data layer comes from a route (D8); a day's map is one data file
  per day, coloured in the browser (D95, replacing D14 for data that may be
  passed on); protected areas are tiles (D15).
- The anomaly maps and series keep the provider's 1971–2000 anomaly (owner,
  2026-12-23, BA-04 OQ-10; D37). Marine heatwaves are detected against
  1982–2011 and 1991–2020, and a reader switches between them (D37, which
  widens OQ-10's one baseline). Every figure names its own.
- V1 is an MVP on real data from 2020 only, and the long record is V2 (D93,
  replacing D31 for V1). That answers, for V1, how far back the other layers
  are loaded (O96) and from when heatwaves are detected (O97). Both stay open
  for V2.
- Marine heatwaves stay in V1 (D94). The coordinating session's reading, which
  the owner confirmed, is that the baseline years, 1982 to 2011 and 1991
  to 2020, are fetched once and reduced to thresholds
  ([RFC-003](RFC-003-observation-uncertainty.md) §4). The server keeps the raw daily
  files from 1 January 2016, which a full detection run reads, and a comparison
  record of 1982 to 2019 is kept ([RFC-023](RFC-023-data-products.md); decided on
  30 December 2026).

## Proposed approach

Decided since (ADR-033): each source is run by a feed, a data job of the platform's, on the schedule in
`ocean/bathys_ocean/feeds.yaml` (TA §contracts/scheduled-jobs), and numbers by period are held in
`ocean_series_value`. Job names below that no feed runs are proposals.

### The sources

Job names are proposals; `oisst.daily` is the one that exists, in
prototype 02. "Table" names are those of TA §contracts/data-dictionary and
"Route" numbers those of TA §contracts/route-table, where a number marked
"waiting" is in the list "Waiting for a source". "Rights" repeats BA-03.

| Dataset | Fetched from | How often | Job | Table (TA §contracts/data-dictionary) | Route (TA §contracts/route-table) | Rights as BA-03 records them | In V1 |
|---|---|---|---|---|---|---|---|
| Sea surface temperature, NOAA OISST v2.1 | Daily NetCDF files from NOAA's public cloud copy, the bucket `noaa-cdr-sea-surface-temp-optimum-interpolation-pds` | Weekly, every day since the last run; preliminary after about 2 days, final after about 2.5 weeks | `oisst.daily`, then `oisst.aggregate` | `ocean_observation`, `ocean_region_value`; the day files | 1, 2, 7, 22, 25 | Show: yes, with the NOAA CDR credit | Yes, from 2020 (D93); the baseline years read once (D94) |
| Marine heatwaves, derived from OISST | Nothing fetched | Weekly, day by day | `heatwave.climatology` once, then `heatwave.detect` | `ocean_climatology`, `ocean_detection_day`, `ocean_event`, `ocean_event_day`, `ocean_event_status`, `ocean_region_value` | 1, 4, 5, 6, 7, 8 | "Follows the inputs: to verify" (§4.3); the one input is read and showable | Yes, from 2020 (D93, D94), under both baselines (D37), once the method's open numbers are settled |
| Bleaching heat stress, NOAA Coral Reef Watch 5 km v3.1 | NOAA STAR NetCDF files: daily, monthly and annual | Weekly | `reef-heat` | Files and a published bundle | 28, 29 | Show: yes, "NOAA Coral Reef Watch" (read again 30 December 2026, below) | Built for our reefs; alerts by region are not |
| Tropical cyclones, NOAA IBTrACS | NCEI files; access to verify | To verify; the mock-up says weekly | `ibtracs.update` | `ocean_event` | 4, 5 | To verify (terms unclear) | Absent until the terms are read (D19) |
| Sea ice of both poles, NSIDC Sea Ice Index version 4 (G02135) | The provider's HTTPS tree of daily tables, regional tables and daily GeoTIFF maps | Weekly | `sea-ice` | Files and a published bundle | 28, 29 | Show: yes, with the citation the provider asks (read and decided 30 December 2026, below) | Yes |
| Ocean climatology, NOAA World Ocean Atlas 2023 | NCEI's data server, one field at a time | With a new edition | `sea-slices` | Files and a published bundle | 28, 30 | "Openly available to the public", acknowledgement asked (below) | Built |
| Relief for the cuts, NOAA ETOPO1 | An ERDDAP server of NOAA | Once | `sea-slices` | The same | 28, 30 | Public domain | Built |
| Argo mapped by Roemmich and Gilson | The files of the Scripps site | Monthly | `sea-this-month`, `sea-under` | Files and a published bundle | 28, 30 | Argo data free without restriction, acknowledgement asked (below) | Built; shown only where `dataset-show` says yes |
| Ocean heat content, NOAA NCEI | The basin series files | Quarterly and yearly | `slow-records` | Files and a published bundle | 28 | No licence named. To verify | Built; shown only where `dataset-show` says yes |
| Global mean sea level, University of Colorado | The newest release's file named on its home page | A few times a year | `slow-records` | The same | 28 | No licence named. To verify | The same |
| Surface carbon at station ALOHA, Hawaii Ocean Time-series | The data product file | Yearly | `slow-records` | The same | 28 | No licence named, citation asked. To verify | The same |
| Named seas, Marine Regions IHO sea areas | One load of the provider's file | Rarely | `regions.load` | `ocean_region` | 4, 5, 6 (names) | Derived values with credit; the shapes are not offered | Yes |
| Argo float positions | Global profile index, Ifremer GDAC | Twice a week | `argo.index` | `ocean_float` | 10 | Show: yes, CC BY 4.0, with the programme's sentence and the DOI (below) | Yes; on the Globe a layer off by default (D105) |
| Species occurrences, OBIS | OBIS API v3 | Weekly in the mock-up; "on demand" in BA-03 | `obis.occurrences` | `ocean_sighting`, `ocean_place_record` | 9, 11 | Conditional, per dataset. Non-commercial records are shown with the licence named (D16; BA-04 OQ-47) | Yes, licence stored per dataset |
| Species names, WoRMS | WoRMS REST, when a card is written | On edit | None in V1 | None; names live in the species files | None | Names: yes with credit. Images: non-commercial, share-alike | Yes, as a cited source |
| Protected areas, WDPA | Monthly bulk download | Monthly | `wdpa.monthly` | `ocean_protected_area`, then tiles | 7, 14; tiles (RFC-011) | Shown on the globe only, never redistributed; no commercial use without written permission | Absent until the provider's current terms are read in full and the reading is written down (D51) |
| Surface currents, Copernicus Marine physics (top level) | Copernicus Marine toolbox, registered account | Daily | `currents.daily` | Day files, format not measured | Not designed | Show: yes, with the credit and DOI | Yes, a global daily layer (D30) |
| Surface chlorophyll, NASA Ocean Colour | NASA Earthdata | To verify | `colour.daily` | Day files, format not measured | Not designed | To verify | A global daily layer (D30); absent until the terms are read (D19) |
| Water temperature, salinity and currents at depth, Copernicus Marine physics | The same as surface currents | Daily | None in V1 | None | None | Show: yes, with the credit and DOI | After V1 (D30) |
| Chlorophyll and oxygen at depth, Copernicus Marine biogeochemistry | The same | Daily | None in V1 | None | None | Show: yes, with the credit and DOI | After V1 (D30) |
| Seafloor, GEBCO 2026 grid | Provider download | Yearly release | Tile build | None | Static tiles | Show: yes, with citation and no-navigation notice | Yes |
| European seabed, EMODnet DTM 2024 | ERDDAP, at build | Periodic releases | Tile build | None | Static tiles | Show: yes, CC BY 4.0 | Yes |
| Land colour, NASA Blue Marble | Provider files, once | Static | Tile build | None | Static tiles | Show: yes, "NASA Earth Observatory" | Yes |
| Land colour, EOX Sentinel-2 cloudless 2016 | EOX tile service, once | Static | Tile build | None | Static tiles | Composites only, CC BY 4.0; BA-03 says ask EOX before production use | Yes, with OQ-61 open |
| Coast, OpenStreetMap land polygons | Provider download | As used | Tile build | None | Static tiles | ODbL; only rasterised tiles are shown | Yes |
| Coast of the pages' maps, Natural Earth 1:110m land | The provider's official repository, tag v5.1.2 | Once | None; `scripts/maps_base.mjs`, run by hand | None | None; the derived files are in the repository | Show: yes, public domain (BA-03 §1.15) | Yes |
| Research vessel positions and tracks | Not chosen | To verify | None until a record is read; `vessels.update` for the strip | `ocean_month_item` for the strip; none yet for a layer | 23; 15, 16 (waiting) | To verify | Absent until a source (D19) |
| Wreck records | Not chosen | On refresh | None until a record is read | None yet | 12 (waiting) | None read | After V1 (D29) |
| Vent records | Not chosen; the InterRidge database is a candidate | On refresh | None until a record is read | None yet | 13 (waiting) | Licence to read | After V1 (D29) |
| Bottom-water temperature | Not chosen | Unknown | None | None | 7 (the field is left out) | None read | Absent until a source (D19) |

### The sea ice terms

Read on 30 December 2026.

| Page | What it says |
|---|---|
| [The data set](https://nsidc.org/data/g02135/versions/4) | "As a condition of using these data, you must cite the use of this data set." |
| [Citation policies](https://nsidc.org/about/data-use-and-copyright) | "You may download and use photographs, imagery, or text from our web site" unless a page states limits; NSIDC "requests that authors include a data citation" |
| [Data policies](https://nsidc.org/data/data-policies) | "Most of the data held by NSIDC are government-funded and in the public domain"; where data carry restrictions, the data set's documentation states them |
| [User guide](https://nsidc.org/sites/default/files/documents/user-guide/g02135-v004-userguide.pdf) | No restriction found in its text |

No page read names a licence, and none speaks of showing maps and figures worked out from the data. Decided on 30
December 2026: they are shown, with the citation the provider asks. The dataset's row starts as `to_verify` like
every other, and `dataset-show --dataset nsidc-g02135-v4 --show yes` is run at the release. The credit is the
citation the data set's page
asks: Fetterer, F., Knowles, K., Meier, W. N., Savoie, M., Windnagel, A. K. & Stafford, T. (2025). Sea Ice Index.
(G02135, Version 4). [Data Set]. Boulder, Colorado USA. National Snow and Ice Data Center.
<https://doi.org/10.7265/a98x-0f50>.

The provider's help page shows scripted download with `wget` and tells it to set `robots=off`, while the file server's
`robots.txt` disallows all crawling. The job is no crawler: it asks by name for eight files a day, and once for each
day's maps of the baseline, with a pause between requests.

### The reef heat terms

Read on 30 December 2026.

| Page | What it says |
|---|---|
| [How to cite](https://coralreefwatch.noaa.gov/satellite/docs/recommendations_crw_citation.php) | "All content on this website is considered to be in the public domain and may be distributed freely"; "Credit and courtesy should be given to \"NOAA Coral Reef Watch\"" |
| The files' own `license` attribute | Available for use without restriction, relying on the ethics of the user to cite |

The credit is the provider's recommended form for the product: NOAA Coral Reef Watch. 2018, updated daily. NOAA Coral
Reef Watch Version 3.1 Daily Global 5km Satellite Coral Bleaching Degree Heating Week Product. College Park, Maryland,
USA: NOAA Coral Reef Watch. <https://coralreefwatch.noaa.gov/product/5km/index.php>. The dataset's row
(`noaa-crw-5km-v3.1`) starts as `to_verify` like every other, and `dataset-show` is run at the release.

### The terms of the slow changes

Read on 30 December 2026.

| Source | Page | What it says |
|---|---|---|
| World Ocean Atlas 2023 | The files' own `license` attribute | "These data are openly available to the public. Please acknowledge the use of these data" |
| ETOPO1 | [The record](https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=gov.noaa.ngdc.mgg.dem:316) | Not subject to copyright within the United States; not for navigation; citation given |
| Roemmich and Gilson | [The climatology](https://sio-argo.ucsd.edu/RG_Climatology.html) and [Acknowledging Argo](https://argo.ucsd.edu/data/acknowledging-argo/) | Cite the 2009 paper and the Argo statement and DOI; Argo data are free without restriction. No licence of the mapped product itself was found |
| NCEI ocean heat | [The product](https://www.ncei.noaa.gov/access/global-ocean-heat-content/) | No licence or citation terms found |
| University of Colorado sea level | [The home page](https://sealevel.colorado.edu/) | No licence or terms found; "© Regents of the University of Colorado" |
| Hawaii Ocean Time-series | [The product's readme](https://hahana.soest.hawaii.edu/hot/hotco2/HOT_surface_CO2_readme.pdf) | "please cite as adapted from" Dore and others (2009); no licence named |

The operator accepted on 30 December 2026 that the four records without a named licence, NCEI ocean heat, the
Colorado sea level, station ALOHA and the mapped Argo floats, are shown with their citations on the page. The datasets of NCEI ocean heat, of the Colorado sea level and of station ALOHA start as `to_verify`, as every
dataset does, and their rows and figures are absent until `dataset-show` says yes. The NOAA altimetry laboratory's
series has clear terms but ends in February 2025, so the Colorado series, which reaches December 2026, is read.

What the view says beside its numbers, and where it rests: the deep water sinks in the far North Atlantic, flows
south and east round Antarctica and rises in the Indian and Pacific oceans
([NOAA](https://oceanservice.noaa.gov/education/tutorial_currents/05conveyor2.html)); it carries oxygen down, which
is used on the way, so that the Pacific's deep water holds much less than the Atlantic's
([Webb, Introduction to Oceanography 9.8](https://rwu.pressbooks.pub/webboceanography/chapter/9-8-thermohaline-circulation/));
the Arabian Sea holds one of the largest low-oxygen waters
([doi:10.1038/s43247-025-03112-4](https://doi.org/10.1038/s43247-025-03112-4)); tuna and sharks are sensitive to low
oxygen and some squid cope with it, warmer water holds less and mixes less, and about 2% has been lost since the
1950s ([IUCN](https://www.iucn.org/resources/issues-brief/ocean-deoxygenation)); below about 60 µmol/kg, near 2 mg a
litre, many fish cannot live ([Vaquer-Sunyer and Duarte 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2556360/));
higher seas push storm surges inland ([NOAA](https://oceanservice.noaa.gov/facts/sealevel.html)); more acid water
makes shells harder to build ([NOAA](https://oceanservice.noaa.gov/facts/acidification.html)).

The heat of the sea is said beside all the energy supplied to people in 2025, a little over 0.6 × 10²¹ J by the
Energy Institute's Statistical Review of World Energy 2026, taken as 0.6 and said to one figure. The loss of oxygen
drawn from 1960 to 2010, with a margin of about 1 to 3 per cent, is Schmidtko, Stramma and Visbeck (2017, the
abstract read at Europe PMC, <https://europepmc.org/article/MED/28202958>). The two marks on the sea level rest on NASA's accounts of
[2023](https://www.nasa.gov/missions/jason-cs-sentinel-6/sentinel-6/nasa-analysis-sees-spike-in-2023-global-sea-level-due-to-el-nino/)
and of [2025](https://science.nasa.gov/photojournal/nasa-analysis-shows-la-nina-limited-sea-level-rise-in-2025/). That
91 per cent of the extra heating went into the sea from 1971 to 2018 is the IPCC's Sixth Assessment, Working Group I,
chapter 7 (by the science article on the ocean’s heat).

### The Argo credit

The credit is the programme's own sentence, followed by the DOI, as its page
"Acknowledging Argo" asks (read 2026-12-26; D130): "These data were collected
and made freely available by the International Argo Program and the national
programs that contribute to it. (<https://argo.ucsd.edu>,
<https://www.ocean-ops.org>). The Argo Program is part of the Global Ocean
Observing System." The DOI is 10.17882/42182, and its landing page at SEANOE
states the licence, CC BY 4.0. SEANOE's own page words the sentence
"international Argo project"; the programme's page is the one used. The
positions come from the live index, which carries no snapshot key, so the bare
DOI is given with the index's date. The pages as read are in
[the terms note](../research/2026-12-26-argo-and-oisst-terms.md).

### Where the daily temperature files come from

NCEI's file server asks automated readers, in its `robots.txt`, to stay out of the folder that holds them. NOAA gives
the same files for open use in a public cloud bucket, so that is the one address asked, and nothing falls back to the
file server when the bucket is behind. On 1 January 2027 all 16,411 final files of 1981 to 7 December 2026 in the
bucket had the size of the file held from the server, and 400 taken at random had its checksum. A day that is not in
the bucket yet is taken by a later run; five days in a row missing, all over 21 days old, fail the feed.

Ocean heat has no other address than that server's, which its product page links to. It is asked four times a year, as
often as it changes, for its few small files by name.

The sea ice files are read by script from the address NSIDC's own help page gives for it.

### How the Argo positions are read

The one file read is the profile index of the Global Data Assembly Centres,
`ar_index_global_prof.txt.gz` at the Ifremer centre: a header and one comma
separated line per profile (Argo user's manual, "Index of profiles"). No
profile file and no trajectory is read, so no depth, temperature, salinity or
track is held. `argo-index`, a step of `feed.floats` (ADR-033) or run by hand, downloads it, or reads a copy given
with `--file`; either way the file is kept unchanged with a manifest line. The whole index is downloaded once in 28
days. In between, the centre's own `ar_index_this_week_prof.txt`, the lines changed in the last seven days, is read over
it, and its lines replace the index's for the same profiles. From
each line come the float's number, in the file path, and the profile's time and
position. A line without a position (blank, or the fill value 99999) places no
float; a line with an impossible date or position is counted and skipped, and
so is a date after the one the index says it was written.

Each float keeps its newest placed profile, if that is within the 30 days that
end at the newest profile in the index. The window is anchored on the data and
not on today, so that one file gives the same rows whenever it is loaded; the
age of the rows is the route's `state`. A load replaces the floats held, so
nothing is a record from 2020: that is the default until O109 is decided.

The index's terms are recorded above. The wording of the acknowledgement is not
recorded in this RFC, so the stored credit is the table's words until it is;
[BA-03](../concept/BA-03-data-catalog.md) §1.5 quotes its opening.

### "This month in the ocean": the six sources

V1 carries the strip of
[BA-02 §4](../concept/BA-02-project-concept.md), six structured sources
(D34), each shipping when its terms are read (D19). The sixth, Coral Reef
Watch, feeds the bleaching alerts and outlooks and has no item of its own in
the strip. Job, table and route names are proposals (TA route 23,
`ocean_month_item`). "Terms" says what has been read in this repository.

| Source | Strip item | Job | Terms | State in V1 |
|---|---|---|---|---|
| Expeditions: NOAA Ocean Exploration, Schmidt Ocean Institute, Ocean Exploration Trust (BA-03 §4.4) | Expeditions now at sea and their latest dives | `expeditions.update` | NOAA: the site calls its information public domain unless noted (Research ships: Okeanos Explorer, Nautilus, Falkor (too), OceanXplorer (kept with the content), read 2026-12-24); the rights check of 2026-12-23 found no reuse statement, and no structured record was read. Schmidt: read; short facts and links only (owner, 2026-12-23). Trust: no open licence found, footer "All rights reserved" | Each operator ships on its own when its record and terms are read |
| Research vessel positions (BA-03 §4.4.4) | Where the major research ships are | `vessels.update` | No provider chosen; nothing read | Absent |
| WoRMS new species (BA-03 §3.4) | Species described this month | `worms.new` | Terms of use read: text CC BY, images non-commercial share-alike. How new species are listed is not verified (OQ-29) | Ships once that listing is read |
| IUCN Red List changes (BA-03 §3.3) | Marine species whose status changed | `redlist.changes` | Not read | Absent |
| WDPA changes (BA-03 §2.1) | New or changed marine protected areas | `wdpa.monthly`, comparing releases | Read as recorded in BA-03 and the rights check | Proposed: waits for the reading in full that D51 asks of the layer |
| Coral Reef Watch (BA-03 §1.11) | No item of its own: the alerts and outlooks above the strip | `crw.daily` | Read: show with "NOAA Coral Reef Watch" | Ships, once reef regions are chosen |

Each item opens its evidence, the feed record behind it, and links to its
Atlas page where there is one (BA-02 §4). A job stores structured fields and
short text only; log and highlight text is not copied (BA-03 §4.4).

"Absent" in the table means no card, no item and no state in the answer of
route 23 (D19). It is not "unavailable", which is the state of a source that is
in V1 and did not answer (D35; TA §contracts/route-table).

Sources that a page names and a job does not fetch (pictures, curated
missions and places, articles, their citations) are files and belong to
RFC-004 and RFC-007.

### What each job writes first

Every job stores its raw file with a checksum, then its rows with an
evidence record (TA §contracts/evidence-record), then anything rendered
(RFC-001). Its dataset is a row of `ocean_dataset`, whose `show` only the
operator's command sets (TA §contracts/data-dictionary). A route answers
nothing from a dataset that is not allowed (RFC-002).

### The global series

The home page draws the global anomaly since 2020 (D93) and Pulse the current
year. Both come from OISST, so no new source is needed: `oisst.aggregate`
writes an area-weighted mean over 60°S to 60°N, the band the mock-up's
method block names, under a region of its own. The days from 2020 are loaded
before release (D93; [RFC-001](RFC-001-scheduled-jobs-and-run-record.md) §5);
the OISST record starts on 1 September 1981
([research note](../research/2026-12-25-heatwave-baselines.md) §4), and the
years before 2020 are V2. A window longer than 366 days is answered
with stored monthly values (TA §contracts/route-table; RFC-002). The share of ocean area in heatwave
is the detection job's figure, written to the same table (see the method
below).

The "Freshness" column of the Sources page is, per dataset, the state and the
end of the period held, or the newest retrieval time where the evidence names no
period, all served by route 21. A source that no job fetches shows the date its
card or file records.

### The heatwave baseline

A reader switches between 1982–2011 and 1991–2020; detection runs against
both; every figure names its baseline; the anomaly maps keep the provider's
1971–2000 (D37). The facts below are from the
[research note on baselines](../research/2026-12-25-heatwave-baselines.md).

- The anomaly in the daily OISST files is measured against **1971–2000**,
  the provider's own climatology (§2 of the note). It is what the anomaly
  maps and series show. **It is not used for detection.**
- No percentile threshold can be computed over 1971–2000 from OISST: the
  record starts on 1 September 1981 (§4).
- A complete 30-year baseline from the record can be 1982–2011 or 1991–2020,
  among others (§4). The Marine Heatwave Tracker offers these two, 1982–2011
  selected (§2); 1991–2020 is the current climate normal of the World
  Meteorological Organization (§5).
- Hobday et al. (2018) recommend a fixed baseline, because moving it changes
  the categories of past events, and suggest 1983–2012 where possible (§1).
  Neither of Bathys's two is that period.

| Figure | Measured against |
|---|---|
| Anomaly maps, series and a place's surface anomaly | 1971–2000, the provider's |
| Heatwaves: events, their threshold, their day-by-day anomaly and peak, the share of ocean in heatwave | The reader's choice, 1982–2011 or 1991–2020, computed by Bathys |
| Bleaching alerts | Coral Reef Watch's own; the switch does not change them |

An event's page therefore gives an anomaly that differs from the map's for
the same water, and says which is which.

Pulse, an event's page and the Globe's heatwave layer open on 1982–2011. The
reader's choice is carried in the address, and the Globe follows it (D59);
routes 6, 7 and 8 name events of that baseline (RFC-002).

Both climatologies are computed from the baseline years, fetched once for this
(D94; [RFC-003](RFC-003-observation-uncertainty.md) §4, which says what of them is
kept). Heatwaves are
detected from 2016, under both baselines, and shown from 2020, and the share of
ocean has a record from 2020. A heatwave already running on the first day shown
keeps its true start where that lies in 2016 or later. Detecting them back to
1982 is V2 (D93). An event
record carries its method version and its baseline, so a later change of
either is a new method version, not a silent rewrite.

### One heatwave under two baselines

The two baselines give two sets of detections and two sets of events. A warm
patch can be one event under one, two under the other, or none. The
proposal:

- each baseline has its own events, detected and followed from day to day
  independently, each with its own start, days, area, category and status;
- an id is unique across both and carries the first year of its baseline, as
  `mhw-1982-20261209-01`, so a shared address says which reading it is;
- each event holds a `counterpart_id`: the event under the other baseline
  that shares the most cell-days with it, or none. It is a pointer for the
  switch, not an identity, and need not point back;
- on an event's page the switch goes to the counterpart, and with none says
  that there is no heatwave there under the other baseline (TA route 5);
- a retraction or correction applies to the events of one baseline.

The alternatives:

- **One id for both, with a row per baseline.** One address, and the switch
  only changes figures. Set aside: it needs a one-to-one match that splits
  and merges do not give, and an event with no counterpart still needs an id.
- **Events of one baseline, re-measured under the other.** One list. Set
  aside: D37 has detection run against both, and the second baseline could
  then never have an event of its own.
- **No link between them.** Simplest. Set aside: the switch on an event's
  page would lead nowhere.
- **The baseline only in a column, ids unaware of it.** Shorter ids. Set
  aside: an address would not say which reading it is, and the two detection
  runs would have to share one sequence.

### The heatwave method

A proposal; the alternatives are in the section below. It follows the marine
heatwave definition of Hobday et al. (2016) and the categories of Hobday et
al. (2018), as the research note read them (§1; the 2016 paper as its
accepted manuscript): water above the 90th percentile for its place and day
of year, for at least five days. The pages ask for more than the point
definition: a connected area, a box, an area in km², a share of the ocean, a
category, and a day-by-day line with a threshold that starts before the event
does.

The papers are read and set beside this section in the
[note on the two papers](../research/2026-12-26-hobday-papers-read.md) (the 2016 one as its accepted manuscript;
the published, typeset text is not read). Where the papers are silent, the job follows a public implementation and
says which: Oliver's `marineHeatWaves` (Python) or heatwaveR (R). What neither gives is Bathys's own.

**Grid.** Detection runs on each ocean cell of the 0.25° OISST grid, 1,440 by 720 cells of which 691,150 are
ocean, the same cells in every file of 1982 to 1990. The 5° cells of `ocean_observation` are not used: a mean over
5° hides the warm water the method looks for, and gives no usable area or box.

**What the papers fix.**

- The mean and the 90th percentile of each day of the year come from all values in an 11-day window centred on
  that day, pooled over the baseline's years (2016, section 2 and Table 2).
- A heatwave is at least five days in a row above the 90th percentile; two such spells with two days or less
  between them are one event, the days between counting in its duration (2016, section 2).
- The 2016 paper says smoothing may be needed and names a 30-day moving window (section 4).
- Intensity is measured against the climatological mean (2016, Table 2).
- Categories are multiples of the local difference between the mean and the 90th percentile: I moderate (1 to 2),
  II strong (2 to 3), III severe (3 to 4), IV extreme (more than 4). Days inside a gap have no category (2018).

**What is convention.**

| Choice | Rule | Source |
|---|---|---|
| The baseline's two ends | The window takes no day outside the baseline's years | heatwaveR. Oliver's code cuts only at the ends of the series it is given. The 2016 paper says a bootstrapping procedure against bias at these ends "might be employed"; Bathys does not use it |
| The window beside 29 February | 11 consecutive calendar days | Oliver |
| 29 February | The mean of the values of 28 February and 1 March, before smoothing | Oliver. Both papers say nothing on leap years |
| Smoothing | A uniform, centred mean of 31 days, wrapping the year, of the mean and the threshold alike | Oliver. The paper's 30 days cannot be run by the code, whose window must be odd; the code states no reason for 31 |
| Percentile | Linear interpolation | The reference code's default |
| Above | Strictly; a value equal to the threshold is not above | 2016 Table 2 to start an event; Oliver for equality |
| Exactly 2, 3 and 4 multiples | The higher category, also when float32 rounding leaves the value a hair short: within half a float32 step of each term it counts as the multiple | Oliver; the allowance for rounding is Bathys's own |
| Threshold not above the mean, as beside sea ice | A day above the threshold is category I | Bathys's own |

For a cell and a day above its threshold the category is `floor(1 + (sst - p90) / (p90 - mean))`, at most 4.

**Climatology and threshold.** `heatwave.climatology` builds them in two stages for each baseline, as grid files
registered in `ocean_climatology` (TA §contracts/data-dictionary):

1. For each day of the year but 29 February, the unsmoothed mean and 90th percentile, computed in float64 from the
   raw files, both baselines in one pass.
2. From those files alone: 29 February is filled, both curves are smoothed, and the 366 final files are written.
   Another width costs this stage only.

A stage 1 file is kept only while what decides its values is unchanged: its inputs, the baseline's years, the
percentile, the window, the interpolation, the rules for 29 February and the baseline's ends, and a revision number
of the computation. A change to any of them computes it again. Stage 2 writes its files as a new set beside the
old ones, reads them back against their checksums and only then points the rows and the baseline's manifest to
them, so an interrupted run leaves the earlier set whole. No set is removed.

Both stages store float32, not 16-bit hundredths: a rounded threshold moves the days that tie with it. Measured on 26
December 2026 on the development machine, building the thresholds of both baselines took 48 minutes and their files
hold 5.6 GB ([findings](../research/findings/2026-12-26-real-load.md)). Each baseline has one evidence record, whose file
lists every input with its size, checksum and retrieval time.

**The method version** is `hobday2016-v1-draft` until the method's ADR is accepted. A draft may be rebuilt in
place, and nothing under it is a published figure. The ADR issues `hobday2016-v1`; after that a change of a number,
a convention or an input is a new version.

**A cell in heatwave.** A cell is in heatwave from its first day above the threshold, once it has stayed above for
five days. A gap of two days or less, followed by another spell of five days or more, joins the two into one.
Spells join in a chain, as in Oliver's code. Because a day qualifies only afterwards, and a gap closes only
afterwards, a new day changes the days before it, and an event starts before the day it is detected.

**What a new day can change.** The flag of a day depends on the days up to 6 away: a gap of two days, then the five
days above the threshold that make the spell beyond it. A run therefore goes on from a state stored behind the
newest day, computes the days after it, and publishes what a run over every day publishes (TA
§components/ocean-extension).

**From cells to an event.** On each day, cells in heatwave that touch by an
edge or a corner, across the antimeridian too, form one area. An area below a
minimum size is not an event; the size is open and is set from measured days.

**Identity from day to day.** An area continues the event whose cells of the
day before it shares.

- No shared cell: a new event.
- Two events join: the one that started first keeps its id (the larger area
  on a tie). The others end, and point to it with `merged_into`.
- One event splits: the part sharing most area keeps the id. Each other part
  is a new event with `split_from`.
- No area shares a cell with an event: the event ends.

These rules run once for each baseline. An id is assigned once and never
computed again: `mhw`, the baseline's first year, the start day and a
sequence number, as `mhw-1982-20261209-01`. A run over a final file that replaces
a preliminary one matches events by shared cells first, so addresses hold. An
event that the final data does not support takes the status `retracted`.
`ocean_detection_day` keeps each day's state and label grids, so a rerun
gives the same result.

**Figures of an event** (routes 4 and 5).

- Area: the sum of the areas of its cells on the day.
- Box: the bounds of those cells, returned in the evidence record's `bbox`.
- Evidence: the event's own record names the input file of the peak day and
  carries the box, the period, the method version and the climatology; each
  day of `days[]` points to the record of its own file.
- Point: the cell of the event nearest the centre of its area.
- `days[]`: the area-weighted mean over the day's cells of the anomaly
  against the event's baseline, computed by Bathys, never the file's `anom`,
  and of the threshold on the same scale. The lead-in
  days before the start use the first day's cells, and carry `in_event`
  false. Their number is fixed in code.
- Peak: the day with the highest of those means.
- Category: each cell has the category of its day, as above. How one category
  is given to an area of many cells is open.

**Share of the ocean** (route 1). The area of all cells in heatwave on the
day, small areas and moderate heatwaves included, divided by the ocean area, over 60°S to 60°N, the band of the
global series; the figure names its band. It is written to `ocean_detection_day`, once for each baseline, and
shown for the day a week back (D163).

**What V1 shows** (D175). Three layers, each named for what it is: that share; the strong heatwave areas, the
connected areas of category II and above of at least 100,000 km², listed while they are alive on the shown day,
with a line that moderate heatwaves are not listed; and at each place the state of its own cell on the newest
detected day. The method version stays `hobday2016-v1-draft`.

**Name and region.** An event is named for the region of TA
§contracts/curated-import's region list that holds the largest share of its
area on its first day, and keeps that name; the other regions it touches are
`other_region_ids`. The region is not part of the id. The list is that of
the Marine Regions IHO sea areas. The mock-up's "Sargasso Sea" may not be one
of them (not checked); whether Bathys draws a region list of its own is open.

### Sources the mock-up names and TA has no way to serve

Each is absent from V1 until it has a source with terms that are read, and
stays in the plan (D19); wrecks and vents as layers, and the water column,
are after V1 whatever is read (D29, D30).

Surface currents and chlorophyll have a way to the page: they are global daily
layers, each once its source's terms are read (D30), served as the daily maps
are (D95; [RFC-011](RFC-011-tiles.md) §3), where their terms allow passing
values on; whether their grids fit a day file is not measured, and no route
for them is designed. Currents come from the top level of
the Copernicus Marine physics product, whose terms are read (BA-03 §1.2); it
is a model's analysis and is labelled as one, and its map shows speed and draws
no moving particles. Surface chlorophyll comes from NASA Ocean Colour (owner,
2026-12-23), whose terms could not be read. Both are loaded from 2020 (D93);
whether each provider's data reaches back that far is to be checked.

**Bottom-water temperature** (a place's "Here today").

- A Copernicus Marine model value at the deepest model level, labelled a
  model. The model has 50 levels to 5,728 m.
- The nearest Argo profile's deepest value. Floats reach about 2,000 m,
  and not at every place or day.
- A figure from a cited publication, as a curated fact with its date, not
  "today".

**Wrecks and vents** (routes 12 and 13). After V1 (D29): V1 shows the wrecks,
reefs and vents that have entries, from files, as highlights and Atlas
entries. The bulk record layers, and walk-around 3D models, come after V1,
each when its source and licence are read.

**Research vessel positions and tracks** (routes 15 and 16, waiting).

- Past cruise navigation from an archive (the backlog names R2R, which
  calls its products evaluation-only, and NOAA NCEI for *Okeanos
  Explorer*). It gives tracks, not "where the ship is now".
- A live feed from an operator or an AIS vendor. None has been read, and
  BA-03 expects AIS vendors to refuse.
- A position stated as of a date from a public report, curated.

**The water column.** After V1 (D30). Which areas, depths and days it then
keeps is BA-04 OQ-44.

**Expeditions over time** (the Atlas index). No source is named, so the
chart is absent from V1 until one is (D19). Either it counts the missions in Bathys's catalogue and says so, or a source of
expeditions since 1872 is found.

### Shown by neither

Sea ice and sea level as Globe layers are decided (BA-04 OQ-62) and are
not in the mock-up's layer panel. This RFC gives them no job until the
two agree.

## Alternatives considered

- **One series per named region against a regional percentile.** One event
  per region, cheap, and it fits a key made of region and start. Set aside:
  it gives no connected area, box, km² or share of the ocean, which the pages
  show, and a warm patch inside a large sea disappears into the mean.
- **Detection on the 5° cells the tables hold.** No new store. Set aside: the
  threshold would be of a mean over a large area, and the areas would be
  blocks.
- **Areas connected through space and time at once**, computed over the whole
  record. Merges and splits need no rules. Set aside: each new day can change
  the ids of past events, and an event has an address.
- **Threshold grids as rows in Postgres.** One store. Set aside: BA-04
  §14.3.1 keeps the full grid out of Postgres.
- **A name from every region an event touches.** Nothing is left out. Set
  aside: the name changes as the event moves.
- **Feeds taken as they are by the browser.** No jobs. Set aside: the
  browser calls its own origin only (ADR-013), and a value needs stored
  evidence.
- **One job that fetches everything daily.** One schedule. Set aside: the
  cadences differ, and one failure hides the others.
- **Heatwaves against 1971–2000 using another temperature record.** It
  keeps one baseline. Set aside: the thresholds and the daily values would
  come from different products, and no such daily record at this
  resolution is catalogued.
- **One detection baseline.** One set of events, half the storage and one
  number per question. Set aside by D37: the reader switches.
- **A threshold as the 1971–2000 mean plus a spread taken from later
  years.** Set aside: a method of Bathys's own with no published
  definition.
- **Move the maps to a detection baseline too.** One baseline on every page.
  Set aside by D37: the maps keep the provider's anomaly.
- **Ice extent computed from OISST's `ice` field.** No new source, terms
  already read. Not set aside: it is the fallback if NSIDC cannot be
  shown, and it has to be labelled as Bathys's own figure, which will not
  equal NSIDC's.

## Trade-offs

- What the mock-up draws without a source is absent from V1 until one is
  found (D19).
- Detection per cell needs a threshold store and each day's grids, and its
  identity rules are Bathys's own, not the definition's.
- A load from 2020 before release (D93), and one fetch of the baseline years
  before the first heatwave (D94); the server keeps their files from 2016 on.
- Three baselines to explain, and two sets of climatologies, detections and
  events to compute, store and keep true.
- A link to a heatwave names one baseline's reading of it.
- Each provider is a job that breaks when the provider changes.

## Open questions

1. Reef regions for bleaching: Coral Reef Watch's reef mask, or the Allen
   Coral Atlas, whose terms are to verify?
2. Bottom-water temperature: which option?
3. Which vessel source, and may a past track stand where the mock-up says
   "where it has been"?
4. A heatwave has a point in route 4. Do heatwave and bleaching layers
   draw extents, and from what geometry?
5. Who reads IBTrACS's Resolution 40, NSIDC's, NASA Ocean Colour's and the
   strip's unread terms, and by when in the build?
6. The heatwave method's open numbers and choices: the smallest area that is
   an event, the lead-in's length, whether the draft's 31-day smoothing stands,
   how an area takes one category, the band of the share figure, and the region
   list.
7. For V2: are heatwaves then detected back to 1982, under both baselines
   (O97; V1 detects from 2016 and shows from 2020)?
8. For V2: how far back are currents, chlorophyll and the other layers loaded
   (O96; V1 loads from 2020, D93)?
9. Do records that carry their own dates, float positions, species sightings
   and record counts, also start at 2020? Open: O109.
10. What happens to the baseline's raw files, and what a threshold's evidence
    names (open: O104).

## Closing evidence

From the spike ([RFC-017](RFC-017-the-spike.md), step 7): `oisst.daily`
storing a day with its evidence under a worker.

From Part 2, the data side: a real period stored and served for every row
marked "Yes"; a second run that changes nothing; the
rights of every dataset recorded with what was read and when; the measured
size of each source's storage (BA-04 §14.3.1, OQ-26); the days from 2020
loaded (D93) and the baseline years read once, with the measured time and size
(D94); the events of one year under both baselines, with their
counts and how many have a counterpart (D37); and a heatwave
detected over stored baseline years and compared, by eye and by dates,
with a published account of the same event, with the measured number of
events a day at several minimum areas and the measured size of the grids.

## How this closes

- ADR: the V1 sources, their jobs and cadences.
- ADR: the heatwave method, its two baselines and event identity across
  them.
- ADRs: one for each open way to the page once chosen. TA
  §contracts and §map change in the same commit.

## Links

- [BA-03](../concept/BA-03-data-catalog.md),
  [TA](../adr/BA_TA.md)
- `docs/research/2026-12-23-rights-check.md`
- BA-04 §3.1, §14.3; OQ-05, OQ-10, OQ-26, OQ-28 to OQ-32, OQ-44, OQ-47,
  OQ-61, OQ-62

## Changelog

- v0.21 · 2027-01-01 · Less is asked of the providers: the Argo index whole once in 28 days and the week's list in
  between, a final temperature file only from its fourteenth day, every source once a week, the
  floats twice, ocean heat four times a year. The temperature comes from NOAA's public cloud copy, never from the folder closed to automated readers.
- v0.20 · 2027-01-01 · Each source is run by a feed on the platform's worker, and its numbers by period are held in
  `ocean_series_value` (ADR-033; TA §contracts/scheduled-jobs).
- v0.19 · 2026-12-30 · Sea ice: the source, its terms as read, and the job `sea-ice`. Reef heat: the files read, the job
  `reef-heat` in place of `crw.daily` for our reefs, the terms read. Slow changes: their sources, the terms as read, and
  what the view's words rest on. The job `sea-under` reads the mapped floats too.
- v0.18 · 2026-12-30 · §2 and the open questions: heatwaves are detected from 2016 and shown from 2020, as the
  code does.
- v0.17 · 2026-12-30 · Of the baseline years, the server keeps the raw files from 2016 and a comparison record of 1982
  to 2019 is kept, besides the thresholds (decided).
- v0.16 · 2026-12-28 · The sources table: the Natural Earth coastline of the maps drawn by code.
- v0.15 · 2026-12-27 · A run goes on from a stored state: what a new day can change, and that the result is that of
  a run over every day.
- v0.14 · 2026-12-26 · V1's three heatwave layers (D175): the share with every heatwave, a week back and in
  `ocean_detection_day` (D163); the strong areas; each place's own cell. "Open" is alive on the shown day.
- v0.13 · 2026-12-26 · The Argo credit: the programme's sentence and the DOI, CC BY 4.0 (D130, and the owner's
  choice of the programme's wording).
- v0.12 · 2026-12-26 · The measured time and size of the thresholds in place of the trial's projection; the
  Freshness column as the Sources page draws it.
- v0.11 · 2026-12-26 · How the Argo positions are read: the profile index alone, the latest placed profile of each
  float within 30 days of the index's newest, and nothing from the profile or trajectory files.
- v0.10 · 2026-12-26 · After an independent review of the threshold build: the 2016 paper's bootstrapping
  procedure for the baseline's ends is named as not used, and no reason is given for the code's 31 days. An exact
  multiple takes the higher category despite float32 rounding. The stage 1 files are computed again when anything
  that decides them changes, and stage 2 writes a new set beside the old one.
- v0.9 · 2026-12-26 · The two papers are read: the method states what they fix and names the source of each
  convention, 29 February and the baseline's ends among them. Thresholds are float32, built in two stages, and the
  method version is a draft until its ADR.
- v0.8 · 2026-12-25 · The daily map is the day file, route 25; the tile table and routes are gone (D96, ADR-016). Argo
  floats stay in V1's data, a Globe layer off by default (D105). The owner confirmed the reading of D94.
- v0.7 · 2026-12-25 · V1 loads from 2020 and the long record is V2 (D93, replacing D31 for V1); heatwaves stay, with
  the baseline years read once for thresholds, the coordinating session's unconfirmed reading (D94); a day's map is a
  data file (D95). O96 and O97 are answered for V1. Open: O104, O109.
- v0.6 · 2026-12-25 · Consolidation: the rule for `ocean_dataset` and its `show`
  is cited from TA, not restated. No decision changes.
- v0.5 · 2026-12-25 · References repointed: ADR-013 supersedes ADR-003 (D79).
- v0.4 · 2026-12-25 · `1982-2011` is the default baseline and the reader's
  choice travels in the address (D59); D31 read as the sea surface temperature
  record, with the other layers (open: O96) and past heatwaves (open: O97)
  stated as open; a source not in V1 is absent, not unavailable (D19, D35).
- v0.3 · 2026-12-25 · Two detection baselines a reader switches between, the
  method's window, gap and categories from the research note, and identity
  across baselines proposed (D37); the whole record since 1981 (D31); surface
  currents and chlorophyll as daily layers and the water column after V1
  (D30); wreck, reef and vent layers and 3D models after V1 (D29); the six
  sources of the strip with their state (D34); protected areas wait for their
  terms (D51).
- v0.2 · 2026-12-24 · The heatwave method is written, with its alternatives:
  detection per 0.25° cell, connected areas, identity, figures, naming; its
  tables are in TA §contracts/data-dictionary. A dataset with no source or
  unread terms is absent from V1 until then (D19). Wreck, vent and vessel
  records point to TA's waiting list; freshness comes from route 21; D16 is
  cited for non-commercial records. Closing slice: Part 2, the data side
  (D20).
- v0.1 · 2026-12-24 · First draft, from the mock-up's Sources, Pulse,
  Globe and event pages and BA-03.
