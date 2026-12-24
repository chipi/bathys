# RFC-014 — Sources: each dataset, what is fetched, how often, into which table

> **Status** · Draft v0.1  
> **TA anchor** · TA §components/ocean-extension · TA §components/raw-store · TA §contracts/data-dictionary · TA §contracts/route-table · TA §contracts/dataset-snapshot · TA §constraints/rights-never-inferred  
> **Related** · [RFC-001](RFC-001-scheduled-jobs-and-run-record.md), [RFC-002](RFC-002-pages-api-conventions.md), [RFC-007](RFC-007-provenance-manifests-and-credits.md), [RFC-011](RFC-011-tiles.md), [RFC-017](RFC-017-the-spike.md), [ADR-011](../adr/ADR-011-v1-scope.md)  
> **Closes into** · ADR (pending)  
> **Closing slice** · The part of the build that makes each source's job (not yet named)  
> **Why this is an RFC** · The mock-up shows figures and layers whose sources are not chosen, whose terms are unread or whose method the record cannot support, and each has more than one honest answer.

## The question

The mock-up shows numbers, events, layers and ground from about twenty
datasets. For each one the build needs to know where it comes from, how
often, which job fetches it, which table holds it, which route serves it
and whether its terms let Bathys show it. [BA-03](../concept/BA-03-data-catalog.md)
holds the catalogue and the rights; TA §contracts holds the tables and the
routes. This RFC joins them for V1 and sets out what is missing.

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

## Constraints

- A source is shown only where its `show` field allows it; redistribution
  is never inferred (TA §constraints/rights-never-inferred).
- Every number has evidence
  (TA §constraints/every-number-has-evidence).
- Nothing added to the mock-up is dropped; an unsourced item is given a
  source (owner decision D11).
- Every Globe data layer comes from a route (D8); daily maps are picture
  tiles (D14); protected areas are tiles (D15).
- One anomaly baseline in V1, 1971–2000, always named (owner, 2026-12-23,
  BA-04 OQ-10).

## Proposed approach

### The sources

Job names are proposals; `oisst.daily` is the one that exists, in
prototype 02. "Route" numbers are those of TA §contracts/route-table.
"Rights" repeats BA-03.

| Dataset | Fetched from | How often | Job | Table | Route | Rights as BA-03 records them | Real data in V1 |
|---|---|---|---|---|---|---|---|
| Sea surface temperature, NOAA OISST v2.1 | NCEI daily NetCDF files | Daily; preliminary after about 2 days, final after about 2.5 weeks | `oisst.daily`, then `oisst.aggregate` | `ocean_observation`, `ocean_region_value` | 1, 2, 3, 7; map tiles (RFC-011) | Show: yes, with the NOAA CDR credit | Yes |
| Marine heatwaves, derived from OISST | Nothing fetched | Daily | `heatwave.detect` | `ocean_event`, `ocean_event_day`, `ocean_event_status` | 1, 4, 5, 7, 8 | "Follows the inputs: to verify" (§4.3); the one input is read and showable | Yes, once the baseline is settled and the baseline years are stored |
| Bleaching heat stress, NOAA Coral Reef Watch 5 km v3.1 | NOAA STAR NetCDF files | Daily | `crw.daily` | `ocean_region_value`, `ocean_event` | 1, 4, 5 | Show: yes, "NOAA Coral Reef Watch" | Yes, once reef regions are chosen |
| Tropical cyclones, NOAA IBTrACS | NCEI files; access to verify | To verify; the mock-up says weekly | `ibtracs.update` | `ocean_event` | 4, 5 | To verify (terms unclear) | No, until the terms are read |
| Arctic sea ice extent, NSIDC Sea Ice Index | To verify | Daily | `seaice.daily` | `ocean_region_value` | 1 | To verify | No, until the terms are read |
| Named seas, Marine Regions IHO sea areas | One load of the provider's file | Rarely | `regions.load` | `ocean_region` | 4, 5 (names) | Derived values with credit; the shapes are not offered | Yes |
| Argo float positions | Global profile index, Ifremer GDAC | Daily | `argo.index` | `ocean_float` | 10 | Show: yes, with the acknowledgement and DOI | Yes |
| Species occurrences, OBIS | OBIS API v3 | Weekly in the mock-up; "on demand" in BA-03 | `obis.occurrences` | `ocean_sighting` | 9, 11 | Conditional, per dataset. Non-commercial records are shown with the licence named (owner, 2026-12-24, BA-04 OQ-47) | Yes, licence stored per dataset |
| Species names, WoRMS | WoRMS REST, when a card is written | On edit | None in V1 | None; names live in the species files | None | Names: yes with credit. Images: non-commercial, share-alike | Yes, as a cited source |
| Protected areas, WDPA | Monthly bulk download | Monthly | `wdpa.monthly` | `ocean_protected_area`, then tiles | 7, 14; tiles (RFC-011) | Shown on the globe only, never redistributed; no commercial use without written permission | Yes |
| Water temperature, salinity and currents at depth, Copernicus Marine physics | Copernicus Marine toolbox, registered account | Daily | `cmems.physics` | None | None | Show: yes, with the credit and DOI | Rights yes; the way to the page is open |
| Chlorophyll and oxygen at depth, Copernicus Marine biogeochemistry | The same | Daily | `cmems.bgc` | None | None | Show: yes, with the credit and DOI | Rights yes; open |
| Surface chlorophyll, NASA Ocean Colour | NASA Earthdata | To verify | `colour.daily` | None | None | To verify | No, until the terms are read |
| Seafloor, GEBCO 2026 grid | Provider download | Yearly release | Tile build | None | Static tiles | Show: yes, with citation and no-navigation notice | Yes |
| European seabed, EMODnet DTM 2024 | ERDDAP, at build | Periodic releases | Tile build | None | Static tiles | Show: yes, CC BY 4.0 | Yes |
| Land colour, NASA Blue Marble | Provider files, once | Static | Tile build | None | Static tiles | Show: yes, "NASA Earth Observatory" | Yes |
| Land colour, EOX Sentinel-2 cloudless 2016 | EOX tile service, once | Static | Tile build | None | Static tiles | Composites only, CC BY 4.0; BA-03 says ask EOX before production use | Yes, with OQ-61 open |
| Coast, OpenStreetMap land polygons | Provider download | As used | Tile build | None | Static tiles | ODbL; only rasterised tiles are shown | Yes |
| Research vessel positions and tracks | Not chosen | To verify | `vessel.positions` | `ocean_vessel_position` | 15, 16 | To verify | No source |
| Wreck records | Not chosen | On refresh | `wrecks.load` | `ocean_wreck` | 12 | None read | No source |
| Vent records | Not chosen; the InterRidge database is a candidate ([backlog](../wip/2026-12-24-build-backlog.md) §7) | On refresh | `vents.load` | `ocean_vent` | 13 | Licence to read | No source |
| Bottom-water temperature | Not chosen | Unknown | None | None | 7 | None read | No source |

Sources that a page names and a job does not fetch (pictures, curated
missions and places, articles, their citations) are files and belong to
RFC-004 and RFC-007.

### What each job writes first

Every job stores its raw file with a checksum, then its rows with an
evidence record, then anything rendered (RFC-001). A job registers its
dataset in `ocean_dataset` with `show` at `to_verify`; only the operator
command changes it. A route answers nothing from a dataset that is not
allowed (RFC-002).

### The global series

The home page draws the global anomaly since 1981 and Pulse the current
year. Both come from OISST, so no new source is needed: `oisst.aggregate`
writes an area-weighted mean over 60°S to 60°N, the band the mock-up's
method block names, under a region of its own. "Since 1981" needs the
full backfill; the first backfill is 365 days (BA-04 §14.3.1). Until the
record is loaded, route 2 returns what is stored and the chart's axis
starts where the data does. The share of ocean area in heatwave is the
same job's figure over the day's detections.

### The heatwave baseline

The event page of the mock-up measures a heatwave against 1982–2011. The
glossary (BA-00 §7), BA-04 §3.1 and BA-02 say 1971–2000. The two are not
the same kind of question for each product.

| Product | What it needs | 1971–2000 | 1982–2011 |
|---|---|---|---|
| Anomaly maps and series | A mean for each cell and day of year, already in the OISST file as `anom` | Supported: the provider computes it (BA-03 §1.3, §1.11) | Would be Bathys's own recalculation |
| Heatwave threshold | The 90th percentile of daily values for each cell and day of year, computed by Bathys from the daily record | **Not supported**: the record begins on 1981-09-01, so nearly eleven of the thirty years do not exist | Supported: the first thirty complete calendar years of the record |
| Bleaching alerts | Coral Reef Watch's published levels | Not Bathys's choice: CRW's own baseline | The same |

The proposal:

- heatwaves are detected against **1982–2011**, from the OISST record;
- the event's peak anomaly and its day-by-day line use the same years as
  its threshold, so one chart has one baseline;
- anomaly maps and series stay on **1971–2000**, the provider's;
- every figure names its own.

The reason is the data: a percentile cannot be computed over years the
record does not hold. The cost is that an event's page and the anomaly
map give different numbers for the same water. It also puts a second
baseline into V1, which the owner's decision of 2026-12-23 (OQ-10) leaves
for later, so the owner has to amend that decision. A heatwave job needs
the 1982–2011 daily files before its first detection, about 17 GB at the
measured file size.

The event record already carries its method version and climatology, so a
later change of baseline is a new method version, not a silent rewrite.

### Sources the mock-up names and TA has no way to serve

Each is open. Since nothing shown in the mock-up is dropped (D11), "leave
it out" is the owner's choice, not this RFC's.

**Bottom-water temperature** (a place's "Here today").

- A Copernicus Marine model value at the deepest model level, labelled a
  model. The model has 50 levels to 5,728 m.
- The nearest Argo profile's deepest value. Floats reach about 2,000 m,
  and not at every place or day.
- A figure from a cited publication, as a curated fact with its date, not
  "today".

**Wrecks and vents** (routes 12 and 13). The mock-up's Globe has no wreck
layer and no vent layer: its wrecks and vents are curated places.

- V1 shows them as places, from files, and the two routes and tables wait.
- A records source is chosen and its terms read, and a layer is added to
  the mock-up first. The build backlog §5 names both layers.

**Research vessel positions and tracks** (routes 15 and 16).

- Past cruise navigation from an archive (the backlog names R2R, which
  calls its products evaluation-only, and NOAA NCEI for *Okeanos
  Explorer*). It gives tracks, not "where the ship is now".
- A live feed from an operator or an AIS vendor. None has been read, and
  BA-03 expects AIS vendors to refuse.
- A position stated as of a date from a public report, curated.

**Currents, chlorophyll and the water column.** D8 says from routes; TA
has none.

- Picture tiles and a value call, as for the daily maps (RFC-011). It
  suits surface chlorophyll; it does not draw moving particles.
- A route returning a packed grid for one area, day and depth. Prototype
  01's three areas pack to 1.6 MB together. A global surface field of two
  current components at 1/12° is about 70 MB a day as 32-bit numbers, so
  a whole-globe answer needs coarsening.
- A section or volume rendered by the job for chosen places only.

Which areas, depths and days are kept is BA-04 OQ-44.

**Expeditions over time** (the Atlas index). No source is named. Either
it counts the missions in Bathys's catalogue and says so, or a source of
expeditions since 1872 is found.

### Shown by neither

Sea ice and sea level as Globe layers are decided (BA-04 OQ-62) and are
not in the mock-up's layer panel. This RFC gives them no job until the
two agree.

## Alternatives considered

- **Feeds taken as they are by the browser.** No jobs. Set aside: the
  browser calls its own origin only (ADR-003), and a value needs stored
  evidence.
- **One job that fetches everything daily.** One schedule. Set aside: the
  cadences differ, and one failure hides the others.
- **Heatwaves against 1971–2000 using another temperature record.** It
  keeps one baseline. Set aside: the thresholds and the daily values would
  come from different products, and no such daily record at this
  resolution is catalogued.
- **A threshold as the 1971–2000 mean plus a spread taken from later
  years.** Set aside: a method of Bathys's own with no published
  definition.
- **Move everything to 1982–2011.** One baseline on every page. Set aside:
  it replaces the provider's anomaly with Bathys's recalculation and
  overturns OQ-10 further.
- **Ice extent computed from OISST's `ice` field.** No new source, terms
  already read. Not set aside: it is the fallback if NSIDC cannot be
  shown, and it has to be labelled as Bathys's own figure, which will not
  equal NSIDC's.

## Trade-offs

- Four things the mock-up draws have no source, and V1 shows them empty,
  relabelled or not at all until one is found.
- A full backfill before the first heatwave.
- Two baselines to explain.
- Each provider is a job that breaks when the provider changes.

## Open questions

1. The baseline amendment above.
2. Reef regions for bleaching: Coral Reef Watch's reef mask, or the Allen
   Coral Atlas, whose terms are to verify?
3. Bottom-water temperature: which option?
4. Do wreck and vent layers belong to V1?
5. Which vessel source, and may a past track stand where the mock-up says
   "where it has been"?
6. Which way do currents, chlorophyll and the water column reach the
   page?
7. A heatwave has a point in route 4. Do heatwave and bleaching layers
   draw extents, and from what geometry?
8. Who reads IBTrACS's Resolution 40, NSIDC's and NASA Ocean Colour's
   terms, and by when in the build?

## Closing evidence

From the spike ([RFC-017](RFC-017-the-spike.md), step 7): `oisst.daily`
storing a day with its evidence under a worker.

From the part of the build that makes each job: a real period stored and
served for every row marked "Yes"; a second run that changes nothing; the
rights of every dataset recorded with what was read and when; the measured
size of each source's storage (BA-04 §14.3.1, OQ-26); and a heatwave
detected over stored baseline years and compared, by eye and by dates,
with a published account of the same event.

## How this closes

- ADR: the V1 sources, their jobs and cadences.
- ADR: the heatwave method and its baseline.
- ADRs: one for each open way to the page once chosen. TA
  §contracts and §map change in the same commit.

## Links

- [BA-03](../concept/BA-03-data-catalog.md),
  [TA](../adr/BA_TA.md)
- `docs/research/2026-12-23-rights-check.md`
- BA-04 §3.1, §14.3; OQ-05, OQ-10, OQ-26, OQ-28 to OQ-32, OQ-44, OQ-47,
  OQ-61, OQ-62

## Changelog

- v0.1 · 2026-12-24 · First draft, from the mock-up's Sources, Pulse,
  Globe and event pages and BA-03.
