# Bathys — Data / Content Catalog

## BA-03 · Data / Content Catalog

> v0.11 · Draft · December 2026
> What changed in v0.11 (2026-12-30): the NSIDC Sea Ice Index may be shown (§1.9).
>
> What changed in v0.10 (2026-12-28): the Natural Earth coastline of the pages' maps (§1.15).
>
> What changed in v0.9 (2026-12-27): the OISST credit is the citation of version 2.1.
>
> What changed in v0.8 (2026-12-26): the owner's photographs are all rights reserved (D202).
>
> What changed in v0.7 (2026-12-26): what Bathys passes on (D95).
>
> What changed in v0.6 (2026-12-25): the consolidation; "science articles" replaces "Science
> chapters" (D60).
>
> What changed in v0.5 (2026-12-25): a private repository's name is left
> out.
>
> What changed in v0.4 (scope v0.4): the text corpus (old §5)
> and the incident sources (old §4.2) are removed, and `SourceDocument` is no longer an object
> type. Papers are cited sources only. Six ocean-specific structured sources are added, each with
> access, licence and redistribution marked "To verify": expeditions and vessel positions (§4.4),
> new species (§3.4), Red List status changes (§3.3) and protected-area changes (§2.1). Coral Reef
> Watch (§1.11) is the sixth source of scope v0.4; it was already specced and is unchanged here, so five entries are new. §0.3, §9 and §10 are updated. Section numbers are stable.
> Owner decision, 2026-12-23: Bathys is not an API hub. It offers no downloads and no public data API; a provider's values reach its own pages only where that dataset's terms allow it (D95; ADR-016). The Redistribution field now records what may be SHOWN and the credit required; §0.1, §0.2, §9 and §10 are updated, and the rights check of 2026-12-23 (`docs/research/2026-12-23-rights-check.md`) is applied to every source it verified.
> Earlier changes (v0.3): refocused on the ocean platform; ingest mode, cadence, status,
> redistribution and object types on every source; reference geometry split out as §2; surfaces
> Globe, Pulse, Stories, Atlas, Science, Lab and Data.

---

## 0. How to read this catalog

"The platform" is the intelligence platform MVP the operator already runs: the public
`podcast_scraper` repo (the name is changing). Bathys
adds its ocean sources to the platform through an installed extension (BA-04). This catalog says
what each source gives and what the platform must produce from it. It names no repo in any
schema, route or identifier.

### 0.1 Fields on every source

| Field | Values | Meaning |
|-------|--------|---------|
| **Ingest mode** | platform job / platform on demand / build-time | Who fetches it and when. Platform job: a scheduled ingestion job stores raw files and derived records. Platform on demand: an extension route fetches and caches on a reader's request (long-tail lookups). Build-time: processed once when the site is built. The browser never calls a third-party API (BA-04 §4.1). |
| **Cadence** | daily, weekly, monthly, annual, static, event-driven, on demand, or "to verify" | How often the provider publishes or changes data. |
| **Status** | live in OceanCanvas / specced in OceanCanvas / new | **Live in OceanCanvas**: working fetch and processing code exists in the OceanCanvas pipeline, to be copied without history into the Bathys extension. **Specced in OceanCanvas**: described in OceanCanvas OC-03 or `docs/data-sources.md`, no code yet. **New**: neither; a v0.2 Bathys source with no platform ingest yet, or a candidate from the operator's notes. |
| **Redistribution** | yes / conditional / no / to verify, with the credit line | What Bathys may SHOW (on a page, a chart or the globe) and the credit it must give (owner, 2026-12-23). Bathys offers no downloads and no public data API (BA-04 §16); a provider's values reach its own pages only where the terms allow it (D95). The field name is kept for continuity. Open access to read is not permission to show. |
| **Object types produced** | Observation, Place, Event, Entity | What the platform creates from the source. `Observation`, `Event` and emitted `Place` nodes do not exist in the platform yet; the `ocean` extension holds them in its own tables first (BA-04 §13.4) and platform ADRs follow from what ran. |
| **Bathys surfaces** | Globe, Pulse, Stories, Atlas, Science, Lab, Data | Where the content appears (BA-02). |

### 0.2 Rights rule

The Redistribution field (what may be shown, and the credit) is **to verify** unless the provider's terms were read for this catalog. As of 2026-12-23 the terms were read for: GEBCO (§1.1), Copernicus Marine (§1.2), NOAA Coral Reef Watch (§1.11), EMODnet Bathymetry (§1.12), the land imagery (§1.13), the OpenStreetMap land polygons (§1.14) and Marine Regions (§2.3). The rights check of 2026-12-23 (`docs/research/2026-12-23-rights-check.md`) added NOAA OISST, IBTrACS, Argo, Sentinel imagery, ESA CCI, WOA23 and WOD23, HadSST4, Global Fishing Watch, FAO, WDPA, MPA Atlas, OBIS, WoRMS, NASA, USGS and Schmidt Ocean Institute imagery, IFREMER and JAMSTEC. It could not read NASA Ocean Colour, GHRSST (dataset terms), EMODnet Chemistry, NSIDC, NOAA OSCAR and WW3, NDBC, SOCAT, Open-Meteo, the NGA World Port Index, Allen Coral Atlas, GBIF, IUCN Red List, FishBase, SeaLifeBase, NOAA Ocean Exploration, Ocean Exploration Trust, MBARI, Wikimedia Commons, the NOAA Photo Library, AIS vendors and research vessel positions; those stay "to verify". Quotes below come only from text the check extracted from the provider's page ("Raw" in that note); other findings are paraphrased.
Where a "License" row appears below, it repeats what v0.2 or OceanCanvas recorded; treat it as an
unverified note, not a grant. Every candidate source in this document is a candidate, not a
verified grant. The licensing decision matrix is BA-06 §4. Bathys shows a source only where its redistribution field allows it, with the credit the field names (owner, 2026-12-23).

### 0.3 MVP source rule

Start with one source in each of three slots, end to end (ingest, store, enrich, show, evidence),
before widening:

| Slot | Candidate | State |
|------|-----------|-------|
| One temperature anomaly product with a named climatology | NOAA OISST (§1.3) | Product live in OceanCanvas (regional `sst` via ERDDAP; slice 1 needs a new global NCEI fetch). Climatology: OISST `anom`, 1971–2000, the one baseline in V1, always named; a second baseline is a later decision (owner, 2026-12-23). |
| One authoritative storm-track feed | NOAA IBTrACS (§4.1) | Chosen (owner, 2026-12-23); terms to read before use. |
| One stable ocean-region geometry set | 5° grid, then Marine Regions IHO sea areas (§2.3) | Chosen for slice 1 (operator, 2026-12-22); terms read. |

---

## 1. Observations (gridded and point)

Observation series are stored as region aggregates and anomalies in the platform database. Full
grids stay as raw files with checksums (BA-04 §14.3). Sources with a v0.2 entry keep their
v0.2 fields; added fields follow §0.1.

### 1.1 GEBCO

| Field | Detail |
|-------|--------|
| **What it provides** | Global bathymetric grid: the seafloor of the 3D seafloor and water explorer (BA-04 §19), from the globe down to the seabed |
| **Resolution** | 15 arc-second grid (~460 m at the equator). Current release: GEBCO_2026 Grid (gebco.net gridded bathymetry page, read 2026-12-22), netCDF or GeoTIFF, 4 GB zipped, 7 GB uncompressed; also as eight 90° × 90° tiles or a user-defined area from the GEBCO download app. A Type Identifier (TID) grid (94 MB zipped) records per cell whether depth is measured or interpolated. |
| **Access** | Fetched by the pipeline (the grid as netCDF or GeoTIFF, 7 GB, or an area cut from the GEBCO download app; GEBCO's WMS returns images only, not heights), cut into terrain tiles and served from Bathys's own origin; the browser never calls GEBCO. OceanCanvas processes a regional NetCDF extract (450m) as static context. |
| **License** | Verified 2026-12-22 (gebco.net terms of use): public domain, free of charge; may be copied, published, adapted and commercially exploited, including inside other products. Conditions: acknowledge the source (citation with the release DOI; GEBCO_2026: doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa); do not imply GEBCO, IHO or IOC endorsement; do not misrepresent the grid; **not to be used for navigation or safety at sea**; provided as is. Map tiles and terrain meshes are not named, but adapted products are allowed. |
| **Characteristics** | Annual release. Grid spacing is not measured resolution: 28.7% of the seafloor is directly measured (Seabed 2030, April 2026; Appendix A); the rest is interpolated or estimated from satellite altimetry. The TID grid lets the UI show which terrain is measured and which is estimated. |
| **Ingest mode** | Prototype 01: build-time (scripts cut the tiles). V1: a platform job (BA-04 §19A: terrain tiles are cut by a platform job and served from Bathys's origin), including the annual refresh. |
| **Cadence** | Static; annual release |
| **Status** | Live in OceanCanvas (regional extract); global terrain tiles are new |
| **Redistribution** | Show: yes, with the citation and the no-navigation notice (terms above) |
| **Object types produced** | None as Observation series (static layer). Depth values attach to Place objects. |
| **Bathys surfaces** | Globe, Atlas (depth profiles), Science (Ocean Geology), Lab (site depth profiles) |

### 1.2 Copernicus Marine (CMEMS)

| Field | Detail |
|-------|--------|
| **What it provides** | The water column: temperature, salinity and currents at depth, for the 3D explorer (owner decision 2026-12-22). Also sea level (the sea-level anomaly is a Globe layer with the time scrubber; owner, 2026-12-23), mixed-layer depth, sea ice; other products cover chlorophyll. |
| **Product chosen** | Global Ocean Physics Analysis and Forecast, `GLOBAL_ANALYSISFORECAST_PHY_001_024` (checked 2026-12-22): 1/12° (~9 km) grid, 50 depth levels from 0.49 m to 5,727.92 m (measured with the toolbox's `describe` in prototype 01, 2026-12-22; the Challenger Deep floor is below the data); potential temperature, salinity, eastward and northward currents; updated daily at 12:00 UTC with a 10-day forecast (product page, read 2026-12-22). The page is inconsistent on history: its overview says "a two full year's time series sliding window", its temporal extent says 1 Nov 2020 to 1 Jan 2027. To check in the data itself. Older years come from a separate reanalysis product (not yet checked). |
| **Biogeochemistry product** | Global Ocean Biogeochemistry Analysis and Forecast, `GLOBAL_ANALYSISFORECAST_BGC_001_028`, DOI 10.48670/moi-00015 (prototype 01, 2026-12-23): 1/4° grid, the same 50 levels (0.49 to 5,727.92 m), daily, catalogue time range to 2026-12-31. Oxygen (`o2`) and chlorophyll (`chl`) were used in the prototype. The grid is coarse: a few columns wide at the three prototype areas. Chlorophyll is near zero below about 100 m. Decided (owner, 2026-12-23): it is the source of chlorophyll at depth in the explorer, labelled as a model; surface chlorophyll on the Globe comes from NASA Ocean Colour (§1.4; BA-04 §3.1). Same service licence and §2.4 credit as the physics product, with its own DOI. |
| **Alternative considered** | HYCOM ESPC-D-V02 (US Navy, 1/12°, from 2024-08-10, OPeNDAP/THREDDS, public release, no account; hycom.org/dataserver, read 2026-12-22). Not chosen: labelled a "demonstration product" with no guarantee of availability. |
| **Access** | The Copernicus Marine data services (the official toolbox or its subsetting API), from a platform job with a registered account. Only the cut needed (area, depths, variables, day) is fetched. Estimate, to measure: the global field is 4320 × 2041 cells × 50 levels × 4 variables in float32, about 7 GB a day uncompressed; a 10° × 10° cut is about 12 MB a day, the Mediterranean about 70 MB. v0.2's browser WMS calls are dropped (BA-04 §4.1). |
| **License** | Read 2026-12-22 on marine.copernicus.eu/user-corner/service-commitments-and-licence (rendered in a browser). Free account (created by the owner 2026-12-22). §2.1 free of charge; §2.2 worldwide, non-exclusive, royalty-free, perpetual licence to (b) "modify, adapt, develop, create and distribute Value Added Products or Derivative Work ... for any purpose" and (c) "redistribute, disseminate any Copernicus Marine Service Product in their original form via any media". §2.4: credits "clearly visible on the home page of the Licensee's website or at least on the page allowing to access to the products": derived work and pictures "Generated using E.U. Copernicus Marine Service Information" plus DOIs; redistributed data "E.U. Copernicus Marine Service Information" plus DOIs; publications "This study has been conducted using E.U. Copernicus Marine Service Information" plus DOIs. §2.6: keep records of use, available on request, passed on to descending licences. §3.1: rights stay with the EU. Product DOI (physics): 10.48670/moi-00016. |
| **Ingest mode** | Platform job (needs a registered account) |
| **Cadence** | Daily, with a 10-day forecast |
| **Status** | New (not in OceanCanvas) |
| **Redistribution** | Show: yes, with the §2.4 credit and DOI; derived images and tiles may be shown (§2.2b) |
| **Object types produced** | Observation |
| **Bathys surfaces** | Globe (including the seafloor and water explorer: temperature and currents at depth), Pulse, Science (Ocean Physics, Climate) |

### 1.3 NOAA OISST

| Field | Detail |
|-------|--------|
| **What it provides** | Daily global sea surface temperature at 0.25° resolution. Time series back to 1981. The base for temperature anomalies. |
| **Access** | Bathys: NCEI's daily NetCDF files (`oisst-avhrr-v02r01.YYYYMMDD.nc`, with `_preliminary` files first), about 5× smaller than ERDDAP subsets and carrying `anom` (BA-04 §14.3.1). OceanCanvas reads `sst` only, cropped to a North Atlantic region, from a CoastWatch ERDDAP instance. |
| **License** | Read 2026-12-23: NOAA CDR Program Use Agreement. "the CDR data sets are non-proprietary, publicly available, and no restrictions are placed upon their use." Slice-1 blocker cleared. |
| **Ingest mode** | Platform job |
| **Cadence** | Daily. Preliminary file about 2 days after the date, replaced by a final file about 2.5 weeks after (NCEI directory, 2026-12-22) |
| **Status** | Live in OceanCanvas |
| **Redistribution** | Show: yes, commercial use too. Credit: "Sea surface temperature: NOAA OISST v2.1, a NOAA Climate Data Record. Huang, B., Liu, C., Banzon, V. F., Freeman, E., Graham, G., Hankins, W., Smith, T. M. and Zhang, H.-M. (2020): NOAA 0.25-degree Daily Optimum Interpolation Sea Surface Temperature (OISST), Version 2.1. NOAA National Centers for Environmental Information. doi:10.25921/RE9P-PT57. Method: Huang, B. and others (2021), Journal of Climate 34, 2923-2939, doi:10.1175/JCLI-D-20-0166.1." The retrieval date stands with each value's evidence record. The wording is NCEI's citation of version 2.1 and the method paper its product page names, as read in `docs/research/2026-12-27-globe-still-and-providers-terms.md` §2.1; the examples in the CDR Use Agreement are for version 2 (`docs/research/2026-12-26-argo-and-oisst-terms.md`). |
| **Object types produced** | Observation (region aggregate and anomaly series; the anomaly needs a named climatology, §10 question 10). Anomalies feed Event candidates (marine heatwave). |
| **Bathys surfaces** | Globe (temperature overlay), Pulse (anomalies), Science (Climate, coral bleaching) |

NOAA ERDDAP also serves other products OceanCanvas lists as specced (currents, waves; §1.9).

### 1.4 NASA Ocean Colour

| Field | Detail |
|-------|--------|
| **What it provides** | Satellite-derived chlorophyll-a concentration, SST, primary production. Decided (owner, 2026-12-23): the source of surface chlorophyll on the Globe, an observation; Copernicus biogeochemistry (§1.2) supplies chlorophyll at depth, labelled as a model |
| **Access** | NASA Earthdata OPeNDAP and WMS endpoints |
| **License** | v0.2 note: public domain. To verify. The rights check of 2026-12-23 could not read the terms (the Earthdata page returned 403); no terms are assumed. |
| **Ingest mode** | Platform job |
| **Cadence** | To verify |
| **Status** | New. OceanCanvas specs ESA Ocean Colour CCI (§1.9), a different product. |
| **Redistribution** | To verify |
| **Object types produced** | Observation |
| **Bathys surfaces** | Globe (productivity overlay), Science (Ocean Biology, Climate) |

### 1.5 Argo Float Network (Argo GDAC)

| Field | Detail |
|-------|--------|
| **What it provides** | Temperature and salinity profiles from ~4,000 autonomous floats. Each dives to 2,000m every 10 days. |
| **Access** | Argo GDAC. OceanCanvas reads the global profile index from the Ifremer GDAC. v0.2 named the GDAC ERDDAP server. |
| **License** | v0.2 note: open, 30+ contributing nations. Read 2026-12-23 (Argo data policy, paraphrased): data are freely available without restriction, with an acknowledgement requested. Commercial use is not addressed. |
| **Ingest mode** | Platform job |
| **Cadence** | About every 10 days per float |
| **Status** | Live in OceanCanvas |
| **Redistribution** | Show: yes (no restriction stated), with the Argo acknowledgement ("These data were collected and made freely available by the International Argo Program" and its continuation on the Argo page) and the Argo DOI, 10.17882/42182. Commercial use not addressed: to verify if it matters. |
| **Object types produced** | Observation (profile points). Each float is an Entity (vessel-like instrument). |
| **Bathys surfaces** | Globe (Argo overlay), Atlas (float pages), Science (Ocean Technology) |

### 1.6 GHRSST

| Field | Detail |
|-------|--------|
| **What it provides** | Multi-sensor sea surface temperature products under a common specification (a candidate high-resolution alternative to OISST) |
| **Ingest mode** | Platform job |
| **Cadence** | To verify |
| **Status** | New (candidate) |
| **Redistribution** | To verify. Only the GHRSST website terms were read (2026-12-23); the dataset licence was not found. Each product, for example from PO.DAAC or CMEMS, carries its own licence. |
| **Object types produced** | Observation |
| **Bathys surfaces** | Globe, Pulse |

### 1.7 Sentinel and Copernicus imagery

| Field | Detail |
|-------|--------|
| **What it provides** | Satellite imagery (optical, radar) for coasts, algal blooms and sea ice. Candidate evidence for events. |
| **License** | Read 2026-12-23: Copernicus Sentinel Data legal notice. Users have "free, full and open access" to Copernicus Sentinel data, covering reproduction, distribution, adaptation and combination with other data. No commercial limit is set. |
| **Ingest mode** | Platform job for scenes tied to an event; images are large, so store references, not copies, until rights are known |
| **Cadence** | Event-driven |
| **Status** | New (candidate) |
| **Redistribution** | Show: yes. Credit: "Copernicus Sentinel data [Year]"; when adapted, "Contains modified Copernicus Sentinel data [Year]". |
| **Object types produced** | Evidence for Event (scene reference) |
| **Bathys surfaces** | Pulse (event evidence), Stories, Atlas |

### 1.8 EMODnet Chemistry

| Field | Detail |
|-------|--------|
| **What it provides** | European marine chemistry data (nutrients, contaminants, litter) |
| **License** | To verify. The rights check of 2026-12-23 could not read the terms (the EMODnet pages returned 403 or 404). |
| **Ingest mode** | Platform job |
| **Cadence** | To verify |
| **Status** | New (candidate) |
| **Redistribution** | To verify |
| **Object types produced** | Observation |
| **Bathys surfaces** | Science, Atlas (place pages), Pulse (pollution) |

### 1.9 Further observation sources specced in OceanCanvas

None has code in OceanCanvas. Terms of each are to verify; OC-03 records CC-BY for the ESA CCI products and the OceanCanvas site says "free, open", which is not a redistribution grant.

| Source | Provides | Ingest | Cadence (per OC-03) | Object types | Surfaces |
|--------|----------|--------|---------------------|--------------|----------|
| NOAA Coral Reef Watch | Promoted to its own entry, §1.11 | | | | |
| NOAA/NSIDC Sea Ice Index | Arctic and Antarctic ice extent and concentration, 25 km. A Globe layer with the time scrubber (owner, 2026-12-23) | Platform job | Daily | Observation | Pulse, Globe, Science |
| ESA Sea Level CCI | Sea level anomaly grids and global mean sea level, 1993 on | Platform job | Monthly | Observation | Science, Pulse, Stories |
| ESA SST-CCI | Gap-free SST 0.05°, 1981 on; better for long records than OISST | Platform job | About 2 weeks latency | Observation | Science, Globe |
| ESA SSS-CCI | Sea surface salinity, 50 km, 2010 on | Platform job | Weekly | Observation | Science, Globe |
| ESA Ocean Colour CCI | Chlorophyll-a, 4 km, 1997 on | Platform job | Monthly and daily | Observation | Science, Globe |
| NOAA ERDDAP OSCAR / WW3 | Surface currents; waves | Platform job | 1–5 days | Observation | Globe |
| NOAA NDBC buoys | About 1,800 stations: waves, wind, SST, pressure | Platform job | Hourly | Observation | Pulse, Globe |
| NOAA WOA23 | Climatology of temperature, salinity, oxygen, nutrients | Platform job | Annual | Observation (climatology; a candidate for §10 question 10) | Science |
| NOAA WOD23 | 18.6M historical profiles from 1772 | Platform job | Quarterly | Observation | Science, Stories |
| SOCAT | Ship-based surface CO₂, 1957 on | Platform job | Annual | Observation | Science |
| HadSST4 | UK Met Office SST anomaly record, 1850 on, 5° | Platform job | Annual | Observation | Science, Stories |
| Open-Meteo Marine | Waves, wind, swell, point queries, 1940 on | Platform job or platform on demand | Hourly/daily | Observation | Pulse, Globe |

Rights read 2026-12-23 (`docs/research/2026-12-23-rights-check.md`). The Redistribution column says what may be shown and the credit required. The NSIDC Sea Ice Index was read on 2026-12-30. Sources not listed here (NOAA ERDDAP OSCAR and WW3, NDBC, SOCAT, Open-Meteo Marine) could not be read and stay "to verify".

| Source | License | Redistribution (show, and credit) |
|--------|---------|-----------------------------------|
| NSIDC Sea Ice Index, version 4 | No licence named. "As a condition of using these data, you must cite the use of this data set" (read 2026-12-30; RFC-014) | Show: yes (owner, 2026-12-30), with the citation: Fetterer, F., Knowles, K., Meier, W. N., Savoie, M., Windnagel, A. K. & Stafford, T. (2025). Sea Ice Index. (G02135, Version 4). <https://doi.org/10.7265/a98x-0f50> |
| ESA CCI products | CCI Data Policy: "CCI data shall be made freely available without any restrictions on use." The OC-03 note "CC-BY" is not what the policy says | Show: yes, unless a third-party licence prevents onward distribution; check each product's own licence. Credit: "Data from ESA Climate Change Initiative <ECV> project, <acronym>, are provided via the <data provider name>." |
| NOAA WOA23 and WOD23 | WOD page: "available for public use without restriction"; WOA is free of charge | Show: yes. Credit: "World Ocean Atlas 2023. NOAA National Centers for Environmental Information." |
| HadSST4 | Open Government Licence v3, Crown copyright | Show: yes, with the Met Office acknowledgement line: "(c) British Crown Copyright, Met Office [year of first publication], provided under an Open Government Licence" and the data citation |

### 1.10 Vessel activity and fisheries

| Source | Provides | Access conditions | Ingest | Cadence | Status | Redistribution | Object types | Surfaces |
|--------|----------|-------------------|--------|---------|--------|----------------|--------------|----------|
| Global Fishing Watch | Apparent fishing effort, vessel identity, events | CC BY-NC 4.0 for site content and data products (read 2026-12-23): "for Non-Commercial use only"; code is Apache 2.0. APIs need a token | Platform job | To verify | New (candidate) | Show: conditional, non-commercial only, with attribution and the GFW citation format. Flagged to the owner | Observation, Event, Entity (vessel) | Globe, Pulse, Atlas |
| AIS vendors | Vessel positions | Often commercial or restricted; no provider named, nothing read; assume not showable until terms are read | Platform job | To verify | New (candidate) | To verify (expect no) | Observation, Entity (vessel) | Globe, Atlas |
| FAO fisheries statistics | Catch and production statistics by country and area | CC BY 4.0 plus additional terms (read 2026-12-23): datasets "shall not be used for or in conjunction with the promotion of a commercial enterprise"; third-party series need the original provider's consent | Build-time or platform job | Annual (to verify) | New (candidate) | Show: yes, with the credit "FAO. [YYYY]. [Database: dataset]. [Accessed on ...]. [URL] Licence: CC-BY-4.0." Third-party series excluded; the commercial-promotion clause is the owner's call | Observation | Science, Stories |

### 1.11 NOAA Coral Reef Watch

Checked against Coral Reef Watch's own pages on 2026-12-22 (5 km
product page, 5 km methodology, Four-Month Outlook page, the CRW
citation page and its 2011 citation recommendations PDF, the NOAA/NESDIS
STAR product disclaimer).

| Field | Detail |
|-------|--------|
| **What it provides** | Daily global 5 km heat stress, Version 3.1 (released 2018-08-01): SST (CoralTemp), SST anomaly, HotSpot, Degree Heating Week (DHW), single-day and 7-day-maximum Bleaching Alert Area, 7-day SST trend, plus 365-day maximum alert and year-to-date composites. Record from 1985. The Four-Month Coral Bleaching Heat Stress Outlook, Version 5 (released 2018-03-27): 0.5° grid, built from NCEP CFSv2 ensembles (112 members for weeks 1–5, 49 for weeks 6–12, 28 for weeks 13–36), published as 60% and 90% chance maps and as probability maps per stress level. CRW labels the Outlook experimental. |
| **Access** | NetCDF4 over HTTPS and FTP from NOAA STAR (`www.star.nesdis.noaa.gov/pub/socd/mecb/crw/data/5km/v3.1_op/nc/v1.0/daily/`; Outlook under `.../crw/data/outlook/v5/nc/v1/outlook`). Also NCEI (HTTP, FTP, THREDDS) and ERDDAP (CoastWatch West Coast `NOAA_DHW`; PacIOOS `dhw_5km`). Daily alert statistics as CSV. |
| **License** | Public domain. CRW's citation page: "All content on this website is considered to be in the public domain and may be distributed freely." It relies on users to cite and credit the source. The NOAA/NESDIS STAR disclaimer adds: free to use "as long as credit is given to the NOAA / NESDIS Center for Satellite Applications and Research." |
| **Ingest mode** | Platform job |
| **Cadence** | Daily (5 km products); weekly for the Outlook, usually Tuesday afternoon US Eastern. CRW advises caution beyond 20 weeks of lead time. |
| **Status** | Specced in OceanCanvas (OC-03; no code). Candidate second Globe layer after OISST, as its own Bleaching Alerts layer. |
| **Redistribution** | Show: yes (public domain, "may be distributed freely"). Credit line: "NOAA Coral Reef Watch". Record both quotes and the access date in the dataset record (BA-06 §3.2). |
| **Object types produced** | Observation (DHW and alert level per reef region; Outlook chance per region). Event candidates: bleaching alert at Alert Level 2 or higher. |
| **Bathys surfaces** | Globe (heat stress overlay), Pulse (bleaching alerts; past-and-forecast stories, BA-02 §5), Science (Coral bleaching), Atlas (reef places) |
| **Cite** | Data, in CRW's recommended form (IPY-based: author, publication date with update frequency, title with version, dates used, place, publisher, location, access date): "NOAA Coral Reef Watch. 2018, updated daily. *NOAA Coral Reef Watch Version 3.1 Daily Global 5km Satellite Coral Bleaching Degree Heating Week Product*, {dates used}. College Park, Maryland, USA: NOAA Coral Reef Watch. Data set accessed {date} at {URL}." Methods: Liu et al. 2014, *Remote Sensing* 6(11):11579; Skirving et al. 2020, *Remote Sensing*, doi:10.3390/rs12233856; climatology: Heron et al. 2015, NOAA Technical Report NESDIS 145, doi:10.7289/V59C6VBS. Outlook (CRW gives no data-citation sample; it names the papers): Liu et al. 2018, *Front. Mar. Sci.* 5:57, doi:10.3389/fmars.2018.00057; Liu et al. 2017, *Reef Encounter* 45, 32(1):39–45. |

**Citation rule for Bathys.** CRW's form fits every dataset, not only
CRW's, and Bathys adopts it for all method-block sources: author,
publication year with update frequency, title with version, dates
used, publisher, location or DOI, access date. An update to a series
is not a new version; a version change goes in the title.

**Thresholds (CRW methodology, table updated December 2023).** DHW
over 4 °C-weeks "have been shown to cause significant coral
bleaching"; over 8 °C-weeks "have caused severe bleaching and
significant mortality". Levels from Warning up require HotSpot ≥ 1:

| Level | Condition | CRW's wording |
|-------|-----|---------------|
| Bleaching Watch | 0 < HotSpot < 1 | – |
| Bleaching Warning | 0 < DHW < 4 | Risk of possible bleaching |
| Alert Level 1 | 4 ≤ DHW < 8 | Risk of reef-wide bleaching |
| Alert Level 2 | 8 ≤ DHW < 12 | Risk of reef-wide bleaching with mortality of heat-sensitive corals |
| Alert Level 3 | 12 ≤ DHW < 16 | Risk of multi-species mortality |
| Alert Level 4 | 16 ≤ DHW < 20 | Risk of severe, multi-species mortality (> 50% of corals) |
| Alert Level 5 | DHW ≥ 20 | Risk of near complete mortality (> 80% of corals) |

The Outlook forecasts only up to Alert Level 2; a past-and-forecast
story compares like with like, so it uses Alert Level 2 (DHW ≥ 8) on
both sides. Use CRW's level names and wording, never Bathys's own.

**Baseline differs from OISST.** CRW's climatology uses 1985–2012
data re-centred to a 1985–1990 plus 1993 baseline; its anomaly is not
comparable with OISST's `anom` (1971–2000). Bathys never puts the two
anomalies on one scale, and every method block names the baseline
used.

Why second: it is derived from sea surface temperature, so it reuses
the OISST pipeline's shape, and coral bleaching is the anomaly story
most readers already understand. Reef locations for grouping come from
the Allen Coral Atlas (§2.5) or CRW's own reef pixel mask; which one is
to decide.

**What Bathys keeps (operator, 2026-12-22).** The 5 km grid is
7200 × 3600 cells, 25 times OISST's, with several daily products since
1985; a full raw archive of all five products is about 0.6 TB (measured, BA-04 §14.3.2). Bathys keeps
the raw global DHW and alert-area daily files for the full record
(~53–81 GB, as evidence and rebuild path), and derives reef-pixel
arrays (CRW's reef mask or the Allen Coral Atlas) and reef-region
aggregates from them (operator, 2026-12-22; BA-04 §14.3.2). Measured 2026-12-22: DHW 4.6 MB and alert area
0.69 MB per day; all five products ~38.9 MB per day (BA-04 §14.3.2).

### 1.12 EMODnet Bathymetry

New in prototype 01 (2026-12-23). Terms read 2026-12-23 on the EMODnet
terms-of-use page and the Bathymetry portal page.

| Field | Detail |
|-------|--------|
| **What it provides** | Seabed height at 1/16 arc-minute (about 115 m) for European seas: DTM 2024. Finer than GEBCO (about 460 m) where it exists. Prototype 01 used the Mediterranean, the North Sea, Channel and Celtic Sea, Iberia and Biscay, and the Azores and the ridge; GEBCO stays in charge elsewhere and on land. |
| **Access** | ERDDAP griddap dataset `bathymetry_dtm_2024` (variable `elevation`). Fetched in chunks at build time; the browser never calls EMODnet. |
| **License** | CC BY 4.0 ("data products created by EMODnet are owned by the EU and therefore licensed under Creative Commons CC-BY 4.0"). Credit: "This data product was created by EMODnet (<https://emodnet.ec.europa.eu/en/>), and is owned by the EU and licensed under the Creative Commons Attribution 4.0 International (CC BY 4.0) license." Citation: EMODnet Bathymetry Consortium (2024), EMODnet Digital Bathymetry (DTM 2024), doi:10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1. **Not to be used for navigation or safety at sea** (ERDDAP metadata). |
| **Characteristics** | Referenced to the lowest astronomical tide; GEBCO to mean sea level. The difference is not corrected in the prototype; it shows only in the 0 to 10 m tint steps. |
| **Ingest mode** | Build-time |
| **Cadence** | Static; periodic releases |
| **Status** | New |
| **Redistribution** | Show: yes, with the credit, the DOI and the no-navigation notice (CC BY 4.0). Derived tiles may be shown. |
| **Object types produced** | None (static layer) |
| **Bathys surfaces** | Globe (seafloor and water explorer) |

### 1.13 Land imagery (NASA Blue Marble and EOX Sentinel-2 cloudless)

New in prototype 01 (2026-12-23). The prototype blends two sources
into one land layer: Blue Marble everywhere, Sentinel-2 in four regions.

| Field | Detail |
|-------|--------|
| **What it provides** | Satellite colour for land. **NASA Blue Marble: Next Generation**, topography version, July 2004, 500 m per pixel. **EOX Sentinel-2 cloudless 2016** (layer `s2cloudless`), finer, used in four prototype regions (Adriatic, Azores, Gibraltar, Mariana). |
| **Access** | Blue Marble: eight JPEG files from NASA Earth Observatory, downloaded once. Sentinel-2: tiles from EOX's public WMTS endpoint, fetched once at build time, only tiles that touch land, at a slow rate (about 10 tiles a second; 49,241 tiles, 619 MB in the second run). Raw tiles are never served; only the composites. |
| **License** | Blue Marble: NASA's page asks "please credit NASA Earth Observatory"; NASA's media guidelines say its imagery is generally not subject to copyright in the United States, with NASA acknowledged and no implied endorsement (read 2026-12-22). Sentinel-2 2016: CC BY 4.0; credit "EOxCloudless <https://cloudless.eox.at> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)". EOX asks that the raw tiles are not resold or redistributed as a standalone dataset, and a Fair Use Policy applies (read 2026-12-23). Later EOX vintages (2018 on) are non-commercial or paid and are not used. |
| **Ingest mode** | Build-time |
| **Cadence** | Static |
| **Status** | New |
| **Redistribution** | Blue Marble: show, yes, with the credit "NASA Earth Observatory" (NASA's guidelines, read 2026-12-23: content "generally are not subject to copyright in the United States"; "NASA should be acknowledged as the source"). Sentinel-2 2016: composites only, never the raw tiles; **prototype only: ask EOX (`cloudless@eox.at`) before production use**. Open: whether the volume fetched for the prototype is acceptable to EOX. |
| **Object types produced** | None (static layer) |
| **Bathys surfaces** | Globe (seafloor and water explorer) |

### 1.14 OpenStreetMap land polygons

New in prototype 01 (2026-12-23). Terms read 2026-12-23 on the
osmdata.openstreetmap.de licence page.

| Field | Detail |
|-------|--------|
| **What it provides** | The coastline. Used only to rasterize the land fraction of each imagery tile. |
| **Access** | `land-polygons-split-4326.zip` from osmdata.openstreetmap.de (880,031 polygons; data date 2026-12-22). Downloaded once at build time. |
| **License** | ODbL; "Copyright OpenStreetMap contributors". Credit on screen: "© OpenStreetMap contributors", linked to openstreetmap.org/copyright. Files based directly on the data stay under ODbL. |
| **Ingest mode** | Build-time |
| **Cadence** | Updated on the provider's schedule; the prototype used one snapshot |
| **Status** | New |
| **Redistribution** | Show: only the rasterized tiles, which carry the credit. The polygons and any vector derivative are **not** published. Publishing the polygons, or vector tiles from them, would need the ODbL share-alike terms and the same credit; that has not been done. |
| **Object types produced** | None |
| **Bathys surfaces** | Globe (seafloor and water explorer) |

### 1.15 Natural Earth land (1:110m)

Terms read 2026-12-28 on the provider's terms of use page.

| Field | Detail |
|-------|--------|
| **What it provides** | A generalised world coastline: the base of the maps the pages draw by code. |
| **Access** | `ne_110m_land.geojson` from the provider's official repository, tag v5.1.2 (127 polygons; fetched 2026-12-28). |
| **License** | Public domain: "All versions of Natural Earth raster + vector map data found on this website are in the public domain", and "No permission is needed to use Natural Earth. Crediting the authors is unnecessary." |
| **Ingest mode** | Once; the derived file is committed |
| **Cadence** | Static |
| **Status** | New |
| **Redistribution** | Yes, in any form. Bathys keeps a rounded copy and a projected one in its public repository and names the source under each map. |
| **Object types produced** | None |
| **Bathys surfaces** | Maps drawn by code (science articles) |

---

## 2. Reference geometry

Geometry becomes Place objects, held in the `ocean` extension's own tables until a platform Place kind exists (BA-04 §13.4).

### 2.1 WDPA

| Field | Detail |
|-------|--------|
| **What it provides** | ~15,000 MPAs (WDPA count, shown with its as-of date) as polygon geometries with metadata |
| **Access** | Protected Planet API or bulk monthly GeoJSON download |
| **License** | v0.2 note "open with attribution" is wrong. Read 2026-12-23 (UNEP-WCMC terms, paraphrased): commercial use needs prior written permission; the data may not be redistributed or sub-licensed, including inside derivative works; publishing is allowed only while the data are not downloadable and the attribution is clearly visible. |
| **Ingest mode** | Platform job (monthly bulk) |
| **Cadence** | Monthly |
| **Status** | New (not in OceanCanvas) |
| **Redistribution** | Show on the globe only, never in downloads, an API or datasets (owner, 2026-12-23). Credit: UNEP-WCMC and IUCN (year), Protected Planet, in the form on the Protected Planet legal page. Commercial use: no, without written permission; the owner may ask UNEP-WCMC later. |
| **Object types produced** | Place (protected area) |
| **Bathys surfaces** | Globe (MPA layer), Atlas (MPA and Pristine Seas pages), Stories, Science (conservation) |

#### Protected-area changes (new in v0.4)

New or changed protected areas, compared between monthly WDPA releases, to show 30x30 progress. Terms of this use were not read.

| Field | Detail |
|-------|--------|
| **What it provides** | New, changed or removed protected areas between two releases, with the change date (to verify what WDPA exposes) |
| **Access** | To verify |
| **License** | To verify |
| **Ingest mode** | Platform job (a diff of two monthly releases; to verify) |
| **Cadence** | Monthly (to verify) |
| **Status** | New |
| **Redistribution** | Show only, never redistribute (owner, 2026-12-23); the same WDPA terms apply, so the changes are shown as facts with the credit above. Terms of this specific use are to verify. |
| **Object types produced** | Place (protected area, with a change record), Event (area added or changed; to verify it is derived from the data) |
| **Bathys surfaces** | Pulse, Globe (MPA layer), Atlas, Stories |

### 2.2 MPA Atlas

| Field | Detail |
|-------|--------|
| **What it provides** | Protection effectiveness layer on WDPA. Fully/highly/less protected classification. Blue Parks designation (34 awarded as of 2024). |
| **Access** | mpatlas.org API |
| **License** | v0.2 note: open. Not supported (rights check, 2026-12-23): the provider says its data is "intended for non-commercial use" and may be shared for commercial purposes on request. The full Data Use and Terms page was not found. |
| **Ingest mode** | Platform job |
| **Cadence** | To verify |
| **Status** | New |
| **Redistribution** | To verify; assume not showable until the Data Use and Terms are read. Non-commercial only. Flagged to the owner. |
| **Object types produced** | Place (protection-level attribute on WDPA places) |
| **Bathys surfaces** | Globe (MPA quality tier), Atlas |

### 2.3 Marine Regions and VLIZ boundaries

| Field | Detail |
|-------|--------|
| **What it provides** | Stable named ocean-region and EEZ geometries; the region set the MVP aggregates observations into |
| **Ingest mode** | Platform job (one-time load, rare refresh) |
| **License** | CC-BY: "Marine Regions' products have been licensed under CC-BY since Maritime Boundaries version 11 (2019)" (marineregions.org disclaimer, read 2026-12-22). Not for legal, resource-exploration or navigational use; the data "has no legal value". Users are asked to notify <info@marineregions.org> of use in products. |
| **Cadence** | Static; versioned releases (to verify) |
| **Status** | New. IHO sea areas chosen for slice 1, after the 5° grid (operator, 2026-12-22). |
| **Redistribution** | CC-BY: yes for derived values, with credit. No for the shapes: Marine Regions asks, outside the licence, that the products not be offered for download elsewhere, and Bathys honours the request. Releases carry derived values per region and link to Marine Regions for the shapes. |
| **Object types produced** | Place (region) |
| **Bathys surfaces** | Globe, Pulse, Atlas |

### 2.4 NOAA World Port Index

| Field | Detail |
|-------|--------|
| **What it provides** | Ports with location and characteristics |
| **Ingest mode** | Platform job (one-time load) |
| **Cadence** | Static; periodic revisions (to verify) |
| **Status** | New (candidate) |
| **Redistribution** | To verify (US government source; terms not read) |
| **Object types produced** | Place (port) |
| **Bathys surfaces** | Atlas, Globe |

### 2.5 Allen Coral Atlas

| Field | Detail |
|-------|--------|
| **What it provides** | Mapped shallow coral reef extent and benthic and geomorphic classes |
| **Ingest mode** | Platform job (one-time load) |
| **Cadence** | Static; periodic releases (to verify) |
| **Status** | New (candidate) |
| **Redistribution** | To verify |
| **Object types produced** | Place (reef) |
| **Bathys surfaces** | Globe, Atlas, Pulse (bleaching context), Science |

---

## 3. Species and biodiversity data

### 3.1 OBIS

| Field | Detail |
|-------|--------|
| **What it provides** | 100M+ ocean species occurrence records, 160,000+ species |
| **Access** | OBIS REST API (v3). OceanCanvas queries it without authentication. |
| **Record standard** | Occurrence records are stored in Darwin Core, matching OBIS and GBIF (owner, 2026-12-23). The export half of that decision is dropped: Bathys exports no data (owner, 2026-12-23). |
| **License** | CC BY 4.0 for most datasets (read 2026-12-23): "Most OBIS data are available under a Creative Commons Attribution (CC BY 4.0) License"; some datasets are CC BY-NC, CC BY-NC-ND or CC BY-SA. The ingest stores each dataset's licence. |
| **Ingest mode** | Platform job (bounded queries by species, as OceanCanvas does today; by region is new); platform on demand for the long tail |
| **Cadence** | On demand; records change continuously |
| **Status** | Live in OceanCanvas |
| **Redistribution** | Show: conditional, per dataset. CC BY with credit; CC BY-SA shown unmodified; CC BY-NC and CC BY-NC-ND shown, marked on the credit line, and each recorded so they can be removed in one pass if Bathys ever takes money (owner, 2026-12-24, D16). Credit: "Users must cite the original data sources and the OBIS database." |
| **Object types produced** | Observation (occurrence), Entity (species link) |
| **Bathys surfaces** | Globe (biodiversity hotspot layer), Atlas (species distribution maps) |

### 3.2 GBIF

| Field | Detail |
|-------|--------|
| **What it provides** | Global occurrence records, broader than OBIS; overlaps OBIS for marine taxa |
| **License** | To verify. The rights check of 2026-12-23 could not read the terms (the site blocked the request). |
| **Ingest mode** | Platform job |
| **Cadence** | On demand |
| **Status** | New (candidate) |
| **Redistribution** | To verify (records carry per-dataset licences) |
| **Object types produced** | Observation (occurrence) |
| **Bathys surfaces** | Atlas, Globe |

### 3.3 IUCN Red List API

| Field | Detail |
|-------|--------|
| **What it provides** | Conservation status, population trend, threats, conservation measures |
| **Access** | apiv3.iucnredlist.org, free API token |
| **License** | v0.2 note: free for non-commercial use with attribution. To verify. A token and a non-commercial note both suggest redistribution is restricted; to verify. |
| **Ingest mode** | Platform job (token must stay server-side; v0.2's browser call goes away) |
| **Cadence** | On demand; assessments change irregularly |
| **Status** | New |
| **Redistribution** | To verify |
| **Object types produced** | Entity attribute (status on species) |
| **Bathys surfaces** | Atlas (species cards), Globe (threatened species overlay), Science |

#### Red List status changes (new in v0.4)

Changes in the Red List category of marine species between assessments.

| Field | Detail |
|-------|--------|
| **What it provides** | Marine species whose Red List category changed, with the old and new category and the assessment date (to verify what the source exposes) |
| **Access** | To verify |
| **License** | To verify |
| **Ingest mode** | Platform job; any token stays server-side |
| **Cadence** | To verify (the Red List updates irregularly) |
| **Status** | New |
| **Redistribution** | To verify |
| **Object types produced** | Entity attribute (status history on a species), Event (status change; to verify it is derived from the data) |
| **Bathys surfaces** | Pulse, Atlas (species cards), Stories |

### 3.4 WoRMS

| Field | Detail |
|-------|--------|
| **What it provides** | Authoritative taxonomic register. Accepted names, synonyms, classification hierarchy. |
| **Access** | marinespecies.org/rest, no key |
| **License** | Read 2026-12-23 (WoRMS terms of use): "The text on the WoRMS pages is open-access under the terms of the Creative Commons Attribution License (CC-BY)." "Images are by default open-access under the terms of the CC BY-NC-SA license, unless stated otherwise." |
| **Ingest mode** | Platform job (name resolution for every species entity) |
| **Cadence** | On demand |
| **Status** | New |
| **Redistribution** | Show: names and taxonomic records yes, with credit "as requested on the WoRMS webpages"; WoRMS images only in non-commercial, share-alike, unmodified use. "Re-distribution of the entire database is not permitted, unless by prior written agreement", which Bathys does not do. Flagged. |
| **Object types produced** | Entity (species identity, synonyms) |
| **Bathys surfaces** | Atlas |

#### New species registrations (new in v0.4)

Marine species newly registered in WoRMS, for a "described this month" view.

| Field | Detail |
|-------|--------|
| **What it provides** | Newly registered accepted species names, with the registration or description date (to verify what WoRMS exposes) |
| **Access** | To verify |
| **License** | To verify |
| **Ingest mode** | Platform job |
| **Cadence** | To verify |
| **Status** | New |
| **Redistribution** | To verify |
| **Object types produced** | Entity (species), Event (new species described; to verify it is derived from the data) |
| **Bathys surfaces** | Pulse, Atlas, Stories |

### 3.5 FishBase

| Field | Detail |
|-------|--------|
| **What it provides** | 35,000+ fish species: morphology, ecology, behaviour, distribution, longevity |
| **Access** | fishbase.se/api |
| **License** | v0.2 note: open for non-commercial use. To verify. |
| **Ingest mode** | Platform job or build-time |
| **Cadence** | Static between releases (to verify) |
| **Status** | New |
| **Redistribution** | To verify (a non-commercial note suggests no) |
| **Object types produced** | Entity attributes |
| **Bathys surfaces** | Atlas (fish species; species at dive sites) |

### 3.6 SeaLifeBase

| Field | Detail |
|-------|--------|
| **What it provides** | 90,000+ non-fish marine species: invertebrates, reptiles, mammals, seabirds |
| **Access** | Same API structure as FishBase |
| **License** | v0.2 note: open for non-commercial use. To verify. |
| **Ingest mode** | Platform job or build-time |
| **Cadence** | Static between releases (to verify) |
| **Status** | New |
| **Redistribution** | To verify |
| **Object types produced** | Entity attributes |
| **Bathys surfaces** | Atlas (non-fish species) |

---

## 4. Events and ocean activity

Events are first-class objects with a verification status (BA-06 §3.11). Every event keeps its
evidence: a dataset, product version, variable, time and area, or a structured feed record. News
and agency text are not sources. The storm-track slot is filled by NOAA IBTrACS (§0.3, §4.1).

### 4.1 Storm tracks: NOAA IBTrACS

| Field | Detail |
|-------|--------|
| **What it provides** | Tropical cyclone best tracks and intensity from NOAA's International Best Track Archive for Climate Stewardship (IBTrACS) |
| **Decision** | The storm-track feed of the MVP (owner, 2026-12-23, OQ-09). Its terms are to read before use |
| **Access** | To verify (the files and formats NOAA NCEI publishes) |
| **License** | Read 2026-12-23: no licence named. The usage policy follows the World Data Center for Meteorology and uses WMO Resolution 40 as the guide for commercial use; Resolution 40 was not read, so the terms are unclear. |
| **Ingest mode** | Platform job |
| **Cadence** | To verify |
| **Status** | New |
| **Redistribution** | To verify (unclear). Credit: cite Knapp et al. (2010), BAMS 91, 363-376, doi:10.1175/2009BAMS2755.1, and the dataset, NCEI, DOI:10.7289/V5NK3BZP, with the access date. The owner reads Resolution 40 or writes to NCEI before commercial use. |
| **Object types produced** | Event (storm), Place, Observation (track points) |
| **Bathys surfaces** | Pulse, Globe, Atlas (event pages), Stories |

### 4.2 Incident sources

Removed in v0.4, and out of V1 (owner, 2026-12-23, OQ-27). No source covers the world cleanly, and regional sources would mislead on a global globe. A one-pass search recorded the candidates in `docs/research/2026-12-23-ocean-incident-sources.md`: NOAA IncidentNews (US spills, public domain), HELCOM detected spills (Baltic), EMSA CleanSeaNet (European satellite detections, unvalidated) and SkyTruth Cerulean (global, no licence confirmed). Incidents are revisited if SkyTruth publishes terms.

### 4.3 Derived events

| Field | Detail |
|-------|--------|
| **What it provides** | Marine heatwaves, detected by Bathys's own method from the observation series (§1.3, §1.9) against a named climatology. Bleaching alerts are not derived here: Coral Reef Watch's published alert levels are taken as they are (§1.11) and are *confirmed* events. Candidate heatwave method: Hobday et al. (2016), the widely used marine heatwave definition; the method used is stored on every event. |
| **Ingest mode** | Platform job (enrichment over stored Observation series) |
| **Cadence** | Daily, following the source series |
| **Status** | New (method to specify; the inputs are live or specced in OceanCanvas) |
| **Redistribution** | Follows the inputs: to verify |
| **Object types produced** | Event |
| **Bathys surfaces** | Pulse, Globe, Atlas, Science |

### 4.4 Expeditions and ocean activity (new in v0.4)

Four structured sources for what research ships and expeditions are doing now. None had its terms
read for this catalog: Access, License and Redistribution are "To verify" in every entry, and no
URL is given until one is checked. Only structured fields (dates, positions, vessel, site, links
out) are in scope; log and highlight text is not ingested as content.

#### 4.4.1 NOAA Ocean Exploration (*Okeanos Explorer*)

| Field | Detail |
|-------|--------|
| **What it provides** | Dive logs and highlights from *Okeanos Explorer* expeditions (to verify which fields are structured) |
| **Access** | To verify |
| **License** | To verify. The rights check of 2026-12-23 found only a site disclaimer on authorship, endorsement and links, with no reuse statement. |
| **Ingest mode** | Platform job |
| **Cadence** | Event-driven, during expeditions (to verify) |
| **Status** | New |
| **Redistribution** | To verify |
| **Object types produced** | Entity (expedition, dive), Place (dive site), Observation (dive position and depth, to verify) |
| **Bathys surfaces** | Pulse (expeditions now), Globe (vessel and dive markers), Atlas (expedition and vessel pages), Stories |

#### 4.4.2 Schmidt Ocean Institute (*Falkor (too)*)

| Field | Detail |
|-------|--------|
| **What it provides** | Expedition and cruise records for *Falkor (too)*: dates, area, dives and highlights (to verify which fields are structured) |
| **Access** | To verify |
| **License** | Read 2026-12-23 (terms of service, paraphrased): Schmidt Ocean Institute owns its photos, images and videos; they may not be used commercially, edited or republished without prior written consent. The v0.2 "CC-BY" note is not supported. |
| **Ingest mode** | Platform job |
| **Cadence** | Event-driven, during expeditions (to verify) |
| **Status** | New |
| **Redistribution** | Link only (owner, 2026-12-23): expeditions appear as short facts (dates, area, vessel) with links to Schmidt's pages. No copied text or images. Bathys asks Schmidt for permission when the expedition pages are built. |
| **Object types produced** | Entity (expedition, dive), Place (dive site) |
| **Bathys surfaces** | Pulse, Globe, Atlas, Stories |

#### 4.4.3 Ocean Exploration Trust (*Nautilus*)

| Field | Detail |
|-------|--------|
| **What it provides** | Expedition and dive records for *Nautilus* (to verify which fields are structured) |
| **Access** | To verify |
| **License** | To verify |
| **Ingest mode** | Platform job |
| **Cadence** | Event-driven, during expeditions (to verify) |
| **Status** | New |
| **Redistribution** | To verify |
| **Object types produced** | Entity (expedition, dive), Place (dive site) |
| **Bathys surfaces** | Pulse, Globe, Atlas, Stories |

#### 4.4.4 Research vessel positions

| Field | Detail |
|-------|--------|
| **What it provides** | Where the major research ships are now. The provider is not chosen; AIS vendors (§1.10) and operator position pages are candidates. |
| **Access** | To verify |
| **License** | To verify (AIS data is often commercial or restricted) |
| **Ingest mode** | Platform job |
| **Cadence** | To verify |
| **Status** | New |
| **Redistribution** | To verify (expect no for AIS vendors) |
| **Object types produced** | Observation (vessel position), Entity (vessel; links to the vessel records in §6.1) |
| **Bathys surfaces** | Globe, Pulse, Atlas (vessel pages) |

---

## 5. Text corpus

Removed in v0.4. Bathys does not ingest papers, expedition reports, news or podcasts as content.
Papers are cited sources only (§6.6, Appendix A).

---

## 6. Curated content

Hand-maintained content from v0.2. It is authored as JSON in the web repo (its source of truth)
and an `ocean` extension import job loads it into the platform as Entity and Place objects with their
citations (BA-04 §13.4), so Stories and the Atlas read it the same way as ingested data. Redistribution: the original writing is the project's own, so the owner decides;
third-party facts are cited and facts themselves are not copyrightable.

### 6.1 Curated Expedition Database

| Field | Detail |
|-------|--------|
| **What it provides** | Missions, vessels, habitats, researchers, fleets. Content backbone of the Expeditions and Cousteau story collections and the Atlas. |
| **Scope** | ~200 expeditions and missions, 60+ vessels and submersibles, 14 habitats, 80+ researcher profiles, 11 fleet entries |
| **Sources** | Institutional websites, Wikipedia (verified against primary sources), published books, expedition reports |
| **License** | Original writing. Facts are not copyrightable. Each fact cited. |
| **Characteristics** | Manually maintained. Highest-maintenance content in Bathys. Periodic review as new expeditions occur. |
| **Ingest mode** | Build-time |
| **Cadence** | Periodic manual review |
| **Status** | New (curated, no OceanCanvas equivalent) |
| **Redistribution** | Owner decision |
| **Object types produced** | Entity (mission, research asset, person, organization; a fleet is a list on its organization), Place |
| **Bathys surfaces** | Atlas, Stories (Expeditions and Cousteau collections) |

The three flags renamed from v0.2: `links_to_tab3` is now `in_cousteau_collection` and
`links_to_dive_lab` is now `links_to_lab`. Nothing else in the schemas changed.

#### Expedition entry schema (the `mission` records)

```json
{
  "id": "string",
  "name": "string",
  "type": "expedition | program | dive | survey | habitat",
  "dates": { "start": "YYYY", "end": "YYYY | null" },
  "status": "complete | active | ongoing-program",
  "the_question": "string — the scientific or exploratory question this mission was trying to answer",
  "region": "string",
  "max_depth_m": "number | null",
  "institution": "string",
  "institutions_involved": ["array of institution IDs"],
  "lead_researchers": ["array of researcher IDs"],
  "vessels_used": ["array of vessel IDs"],
  "fleet_tags": ["array of fleet IDs"],
  "key_events": [{ "date": "YYYY-MM-DD", "description": "string" }],
  "what_changed": "string — the specific discovery or outcome. Why this mission matters.",
  "related_missions": ["array of mission IDs"],
  "dive_sites_produced": ["array of dive site IDs"],
  "species_discovered": ["array of species IDs"],
  "in_cousteau_collection": "boolean",
  "photography": ["array of photography IDs"],
  "primary_sources": ["array of citation strings"]
}
```

#### Vessel entry schema

```json
{
  "id": "string",
  "name": "string",
  "type": "research-vessel | hov | rov | auv | habitat | bathysphere",
  "builder": "string",
  "operator": "string",
  "operator_id": "string",
  "country": "string",
  "commission_year": "number",
  "decommission_year": "number | null",
  "status": "active | retired | lost | in-refit | planned",
  "depth_rating_m": "number | null",
  "length_m": "number | null",
  "displacement_t": "number | null",
  "crew_capacity": "number | null",
  "endurance_days": "number | null",
  "dive_duration_hours": "number | null",
  "propulsion": "string | null",
  "key_systems": ["array of strings"],
  "mother_ship_id": "string | null",
  "deployed_vehicles": ["array of vessel IDs"],
  "fleet_tags": ["array of fleet IDs"],
  "key_missions": ["array of mission IDs"],
  "significance": "string",
  "in_cousteau_collection": "boolean",
  "photography": ["array of photography IDs"]
}
```

#### Habitat entry schema

Habitats share most vessel fields plus additional habitat-specific fields. `mother_ship_id` is always null (habitats are installed, not deployed).

```json
{
  "id": "string",
  "name": "string",
  "type": "habitat",
  "builder": "string",
  "operator": "string",
  "operator_id": "string",
  "country": "string",
  "commission_year": "number",
  "decommission_year": "number | null",
  "status": "active | retired | lost | planned",
  "operational_depth_m": "number",
  "pressure_mode": "ambient | surface",
  "internal_volume_m3": "number | null",
  "aquanaut_capacity": "number",
  "max_mission_duration_days": "number",
  "total_missions": "number | null",
  "total_aquanaut_days": "number | null",
  "life_support": "string",
  "ingress_method": "moon pool | lock-out chamber | docking port",
  "power_source": "string",
  "location": { "name": "string", "lat": "number", "lng": "number", "country_waters": "string" },
  "space_program_connection": "string | null",
  "fleet_tags": ["array of fleet IDs"],
  "key_missions": ["array of mission IDs"],
  "significance": "string",
  "in_cousteau_collection": "boolean",
  "links_to_lab": "boolean",
  "photography": ["array of photography IDs"]
}
```

**Full habitat inventory:**

| ID | Name | Year | Depth | Capacity | Status | Treatment |
|----|------|------|-------|----------|--------|-----------|
| `conshelf-i` | Conshelf I | 1962 | 10m | 2 | retired | Dedicated story, Cousteau collection |
| `conshelf-ii` | Conshelf II | 1963 | 11m/27m | 7 | retired | Dedicated story, Cousteau collection |
| `conshelf-iii` | Conshelf III | 1965 | 102m | 6 | retired | Dedicated story, Cousteau collection |
| `sealab-i` | Sealab I | 1964 | 58m | 4 | retired | **Dedicated story, Sealab habitat section** |
| `sealab-ii` | Sealab II | 1965 | 62m | 10/team | retired | **Dedicated story, Sealab habitat section** |
| `sealab-iii` | Sealab III | 1969 | 185m (attempted) | — | lost | **Dedicated story, Sealab habitat section** |
| `tektite-i` | Tektite I | 1969 | 15m | 4 | retired | **Dedicated story, Tektite habitat section** |
| `tektite-ii` | Tektite II | 1970 | 15m | 4 | retired | **Dedicated story, Tektite habitat section** |
| `hydrolab` | Hydrolab | 1966 | 15–18m | 4 | retired | Atlas card only |
| `ben-franklin` | Ben Franklin mesoscaphe | 1969 | 200–600m drift | 6 | retired | Atlas card only |
| `aquarius` | Aquarius Reef Base | 1987 | 19m | 6 | **active** | **Dedicated story, Aquarius habitat section** |
| `deep-vanguard` | DEEP Vanguard | 2025 | 20m | 4 | **active** | **Dedicated story, DEEP habitat section** |
| `proteus` | Proteus | TBD | 18m | 12 | planned | Atlas card only (until built) |
| `deep-sentinel` | DEEP Sentinel | 2027 (planned) | up to 225m | 8–50 | planned | **Dedicated story, DEEP habitat section** |

#### Fleet entry schema

```json
{
  "id": "string",
  "name": "string",
  "institution": "string",
  "institution_id": "string",
  "country": "string",
  "active_since": "number",
  "description": "string — what this fleet was built to do",
  "fleet_concept": "string — how the vehicles relate; mother ship / deployed vehicle relationship",
  "vessels": ["array of vessel and habitat IDs"],
  "primary_vessel_id": "string",
  "notable_achievements": ["array of strings"],
  "status": "active | historical | partially-active",
  "photography": ["array of photography IDs"]
}
```

**Planned fleet entries (11):**
`cousteau-fleet`, `whoi-fleet`, `jamstec-fleet`, `ifremer-fleet`,
`shirshov-fleet`, `chinese-deepsea-fleet`, `schmidt-fleet`,
`noc-uk-fleet`, `us-navy-sealab-program`, `nasa-tektite-program`,
`deep-program`

### 6.2 Cousteau Society Archives

| Field | Detail |
|-------|--------|
| **What it provides** | Calypso records, Conshelf photographs, film stills, SP-350 documentation |
| **Access** | Enquiry required; licensing TBD |
| **License** | To be negotiated |
| **Ingest mode** | Build-time |
| **Status** | New |
| **Redistribution** | No, until negotiated |
| **Open question** | Highest-risk content dependency. Must resolve before the Cousteau collection is assembled. Tracked in BA-06 §5. |
| **Bathys surfaces** | Stories (Cousteau collection), Atlas |

### 6.3 DEEP: Vanguard and Sentinel

| Field | Detail |
|-------|--------|
| **What it provides** | Content and imagery for Vanguard (deployed late 2025) and Sentinel (planned 2027). The most significant current development in underwater habitation. |
| **Access** | deep.com press assets. Enquiry for higher-resolution imagery and technical documentation. |
| **License** | Press imagery for editorial/educational use; enquiry required |
| **Key facts** | Vanguard: 12m × 7.5m, 4 crew, 7+ days, ambient pressure, moon pool, DNV classified. Sentinel: modular, 8–50 crew, up to 225m depth. |
| **Note** | Content will evolve as the program progresses. Bathys should track Sentinel milestones actively. |
| **Ingest mode** | Build-time |
| **Status** | New |
| **Redistribution** | No (press imagery) |
| **Bathys surfaces** | Stories (DEEP habitat section), Atlas, Science (Ocean Technology) |

### 6.4 Florida International University / Aquarius

| Field | Detail |
|-------|--------|
| **What it provides** | Content and imagery for Aquarius Reef Base, 19m depth, Florida Keys. Also used by NASA NEEMO for astronaut training. |
| **Access** | FIU open educational resources. NOAA archives. |
| **License** | v0.2 note: NOAA imagery public domain; FIU material needs an educational-use enquiry. To verify. |
| **Ingest mode** | Build-time |
| **Status** | New |
| **Redistribution** | To verify |
| **Bathys surfaces** | Stories (Aquarius habitat section), Atlas, Science (Ocean Technology) |

### 6.5 Curated Dive Site Database

| Field | Detail |
|-------|--------|
| **What it provides** | Top 100 global dive sites with location, depth profile, type, best season, species highlights, difficulty, decompression considerations |
| **Scope** | 100 curated sites. Eastern Tropical Pacific corridor, Raja Ampat, Red Sea, Pacific wrecks, cold water, historic. |
| **Special entries** | Conshelf II at Sha'ab Rumi (links to the Cousteau collection), Five Deeps sites, all Pristine Seas locations |
| **Ingest mode** | Build-time |
| **Cadence** | Periodic manual review |
| **Status** | New |
| **Redistribution** | Owner decision |
| **Object types produced** | Place (dive site), Entity links to species |
| **Bathys surfaces** | Atlas (dive site pages; they moved out of the Lab), Globe (markers), Lab (depth profiles) |

### 6.6 Science Reference Content

Full bibliography is maintained on the Credits page of the Data surface. DOI-linked. See Appendix A.
Papers are cited sources only (method blocks, science articles, this appendix). They are never ingested as content.

### 6.7 Library Content

| Field | Detail |
|-------|--------|
| **Scope** | ~30 books, ~15 documentaries, ~10 institutions to follow, ~8 journals |
| **Access** | Static JSON, pre-built at development time |
| **Key books** | Cousteau & Dumas — *The Silent World*; Earle — *The World Is Blue*; Ballard — *The Eternal Darkness*; Widder — *Below the Edge of Darkness*; Scales — *The Brilliant Abyss* |
| **Key documentaries** | *The Silent World* (1956); *World Without Sun* (1964); *Blue Planet I & II*; *Mission Blue*; Ballesta Gombessa films |
| **Ingest mode** | Build-time |
| **Redistribution** | Owner decision (bibliographic facts) |
| **Bathys surfaces** | Data (Credits and Library) |

---

## 7. Photography and visual content

Image handling is unchanged from v0.2; provenance is BA-06. Bathys shows an image only where its licence is read and allows it, with the credit the licence requires; it offers no image downloads of other people's work.

### 7.1 Owner Photography

| Field | Detail |
|-------|--------|
| **What it provides** | Original underwater photography by the project owner, a working underwater photographer |
| **Access** | Direct: owner's archive |
| **License** | All rights reserved by the photographer, who is the owner; no open licence (D202). Bathys shows them with the photographer's permission, which is for Bathys only. A credit line in the caption and the image metadata on every image; no watermark. |
| **Pipeline note** | Image pipeline required, same approach as orrery: optimisation, resizing, served through Cloudflare (BA-04 §4.3). |
| **Ingest mode** | Build-time |
| **Redistribution** | Show: yes, by Bathys only, with the credit line (D202). Reuse by anyone else: no, unless the photographer allows it. |
| **Bathys surfaces** | Atlas (site galleries, species images), all surface headers |

### 7.2 Creative Commons and open-licence photography

| Field | Detail |
|-------|--------|
| **What it provides** | Licensed photography where owner content does not cover |
| **Primary sources** | Wikimedia Commons (CC-BY/CC-BY-SA), NOAA Photo Library, MBARI, Schmidt Ocean Institute, USGS. v0.2 notes: NOAA and USGS public domain, MBARI educational use, Schmidt CC-BY. Rights check 2026-12-23: NASA and USGS read, Schmidt's "CC-BY" is wrong (§4.4.2), and Wikimedia Commons, MBARI and the NOAA Photo Library could not be read and stay to verify. |
| **License** | Varies per image. CC-BY-SA images are shown unmodified, never colour-graded; the depth tint applies only to Bathys's own and public-domain images (owner, 2026-12-23; BA-06 §4). |
| **Pipeline note** | Same pipeline as owner photography. Licence and attribution metadata preserved and displayed per image. |
| **Ingest mode** | Build-time |
| **Redistribution** | Show, per image, with its licence recorded: NASA, yes with the credit (guidelines, read 2026-12-23: NASA content "generally are not subject to copyright in the United States"; "NASA should be acknowledged as the source"), the commercial-use subsection is not read; USGS, per image ("not all information, illustrations, or photographs on our site are" in the public domain), credit USGS; Schmidt Ocean Institute, not shown, link only (§4.4.2); Wikimedia Commons, MBARI, NOAA Photo Library: to verify |
| **Bathys surfaces** | Atlas, Stories |

### 7.3 Institutional archives

| Field | Detail |
|-------|--------|
| **What it provides** | Historical and scientific photography from major ocean research institutions |
| **Key sources** | NOAA Ocean Exploration (reuse terms to verify), JAMSTEC, IFREMER, Cousteau Society (TBD), MBARI (to verify) |
| **License** | IFREMER Oceanotheque, read 2026-12-23 (terms, in French): licence is chosen per image under Creative Commons; of 6,100 images, CC-BY 5,038, CC-BY-NC-SA 851, CC-BY-NC-ND 141, CC0 39, CC-BY-NC 26, undefined 5. "Le systeme de licences applique a l'ensemble des Images est par principe le systeme Creative Commons." JAMSTEC data policy, read 2026-12-23: data and samples, including images, are "free of charge for scientific and educational uses in principle"; industrial use is charged. JAMSTEC's J-EDI image terms were not opened. |
| **Pipeline note** | Licensing status documented per image on the Credits page. Licensing log maintained separately. |
| **Ingest mode** | Build-time |
| **Redistribution** | IFREMER: show CC-BY and CC0 images (about 5,077 of 6,100) with the mandatory credit form "Nom / prenom / date / titre de l'Image / Ifremer / Licence"; CC-BY-NC-SA, -NC-ND and -NC images are shown, marked and recorded for removal in one pass (owner, 2026-12-24, D16; whether a licence that forbids cropping allows our crop is open, O70); undefined images need a written answer from `image@ifremer.fr` first; the pipeline refuses images with no recorded licence. JAMSTEC: not shown until the image terms are read or JAMSTEC grants permission in writing (OQ-52). Others: to verify per image |
| **Bathys surfaces** | Stories, Atlas, Science |

### 7.4 3D models and terrain

| Field | Detail |
|-------|--------|
| **What it provides** | Later enrichment of chosen locations (owner decision 2026-12-22): wrecks, detailed site models the owner points to, higher-resolution terrain for 20 to 40 featured places across the world's oceans (owner, 2026-12-23; BA-02 §9), photogrammetric reconstructions. Vessel, submersible and habitat models follow; animal models after sites and wrecks, not in the first mock-up. The base 3D is GEBCO terrain (with EMODnet Bathymetry where finer) plus Copernicus water (§1.1, §1.12, §1.2). |
| **Sources** | Free and openly licensed models and the owner's own photogrammetry only until V1 ships (owner, 2026-12-23). Built for Bathys from drawings, plans and photographs; owner photogrammetry processed with the owner's Recce engine (Step 0); institutional open 3D collections; openly licensed community models; high-resolution bathymetric surveys for terrain |
| **Ingest mode** | Build-time (asset pipeline in the web repo); terrain tiles may come from the platform pipeline |
| **Cadence** | Static per model; terrain refreshed when a better survey exists |
| **Status** | New |
| **Redistribution** | Show: to verify per model, with its credit; owner models shown under the owner's terms |
| **Object types produced** | None in the platform; models attach to Atlas objects by id |
| **Bathys surfaces** | Globe, Stories, Atlas, Science |

---

## 8. Decompression and diving algorithms

Algorithms run client-side as original TypeScript, validated against published profiles. They
produce no platform objects. Ingest mode: build-time (bundled code). Cadence: static. Status: new.
Redistribution: the implementation is original code, so the owner decides; the published models
are cited, not copied. The operator's private dive app is a reference for analysis and test vectors, not a code
source.

### 8.1 Bühlmann ZHL-16C

| Field | Detail |
|-------|--------|
| **What it provides** | Primary decompression algorithm. 16 tissue compartments with published half-times and M-value coefficients for N₂ and He. |
| **Primary source** | Bühlmann, A.A. (1984, revised 2002) *Decompression — Decompression Sickness*. Springer. Baker, E.C. (1998) *Understanding M-values*. |
| **Access** | TypeScript module, runs entirely client-side. |
| **License** | v0.2 note: algorithm public domain; implementation is original code. |
| **Bathys surfaces** | Lab (Decompression Simulator) |

### 8.2 VPM-B

| Field | Detail |
|-------|--------|
| **What it provides** | Bubble nuclei model. Models microscopic gas nuclei formation rather than dissolved gas alone. |
| **Primary sources** | Yount & Hoffman (1986); Yount (1979) |
| **License** | v0.2 note: public domain. |
| **Bathys surfaces** | Lab (model comparison) |

### 8.3 RGBM

| Field | Detail |
|-------|--------|
| **What it provides** | Hybrid dissolved gas and bubble mechanics model. More conservative on repetitive dives. |
| **Primary sources** | Wienke & O'Leary (2002); Wienke (1994) |
| **License** | v0.2 note: public domain. |
| **Bathys surfaces** | Lab (model comparison) |

### 8.4 Haldane 1908

| Field | Detail |
|-------|--------|
| **What it provides** | Original 1908 Royal Navy decompression model. Educational historical comparison only. |
| **Primary source** | Haldane, J.S. et al. (1908). *Journal of Hygiene*, 8(3), 342–443. |
| **License** | v0.2 note: public domain. |
| **Bathys surfaces** | Lab (historical arc), Science (Physics of Diving) |

### 8.5 Freediving Physiology

| Field | Detail |
|-------|--------|
| **What it provides** | Breath-hold diving physiological model: O₂/CO₂ dynamics, shallow water blackout mechanism |
| **Primary source** | Lindholm & Lundgren (2009). *Journal of Applied Physiology*, 106(1), 284–292. |
| **License** | Content paraphrased and cited, not reproduced. |
| **Bathys surfaces** | Lab (Freediving), Science (Physics of Diving) |

---

## 9. Content summary by surface

| Surface | Primary sources | Secondary sources |
|---------|-----------------|-------------------|
| **Globe** | GEBCO, EMODnet Bathymetry (§1.12), land imagery (§1.13) and OSM land polygons (§1.14, build-time only), NOAA OISST, NOAA Coral Reef Watch (Bleaching Alerts layer), Argo, OBIS, WDPA, Copernicus Marine (physics and BGC), NASA Ocean Colour, Marine Regions | MPA Atlas, GHRSST, Allen Coral Atlas, Global Fishing Watch, dive site markers, research vessel positions and expedition dives (§4.4, to verify) |
| **Pulse** | NOAA OISST anomalies, detected heatwave events, Coral Reef Watch bleaching alerts, NOAA IBTrACS storm tracks | sea ice, Sentinel imagery, EMODnet Chemistry, Global Fishing Watch, expeditions now (§4.4), new species (§3.4), Red List and protected-area changes (§3.3, §2.1), all to verify |
| **Stories** | Curated expedition database, Cousteau Society archives (no rights yet; §6.2, public-domain fallback), institutional archives | Expedition dive records (§4.4), DEEP and FIU content, published books, Sea Level CCI and HadSST4 for data stories. Papers appear as cited sources only. |
| **Atlas** | Curated expedition database and dive site database, WDPA, WoRMS, OBIS, IUCN Red List, FishBase, SeaLifeBase | GBIF, Allen Coral Atlas, World Port Index, Argo floats, owner and CC photography, expedition and vessel records (§4.4) |
| **Science** | Primary literature (all six pillars), Copernicus Marine, OBIS, IUCN, platform observation series | NOAA, NASA, IOC-UNESCO, ESA CCI products, FAO statistics, WOA23, SOCAT |
| **Lab** | Bühlmann ZHL-16C, VPM-B, RGBM, Haldane, freediving model | Site depth profiles from the dive site database, DAN, FishBase |
| **Sources and credits** (`/data`) | Dataset records and Credits (BA-06), Library content | The source list, generated from the dataset records (`datasets.json`) |

The Sources and credits surface (`/data`) lists every dataset with its provider, licence, credit line and a link to the provider's own download (owner, 2026-12-23). It serves no data: Bathys is not an API hub. Whether a source may be shown on a page, a chart or the globe is its Redistribution field. At the time of writing, sources read and showable are: GEBCO (§1.1), Copernicus Marine (§1.2), NOAA OISST (§1.3), NOAA Coral Reef Watch (§1.11), EMODnet Bathymetry (§1.12) and Blue Marble (§1.13), among those in §0.2.

---

## 10. Open Data Questions

Every open question of this catalog is listed in BA-04 §21 with its
context and decider. One line each, with where it lives:

- Copernicus water column, what to keep: OQ-44.
- GEBCO refresh and terrain tile format: OQ-33.
- WDPA bulk download or API (a monthly bulk download is preferred), and how changes are detected: OQ-31.
- Image CDN (decided 2026-12-23: Cloudflare): OQ-45.
- Cousteau Society licensing (decided 2026-12-23: public-domain first): OQ-03.
- Species database size and the on-demand long tail: OQ-46.
- Orchestration, Prefect or the platform scheduler: OQ-07.
- Where region time series live (decided 2026-12-23: Postgres): OQ-08.
- The MVP storm-track feed (decided 2026-12-23: NOAA IBTrACS): OQ-09.
- The named climatology for anomalies (decided 2026-12-23: one baseline, 1971–2000): OQ-10.
- Incidents (out of V1, 2026-12-23): OQ-27.
- Rights verification for every source marked "to verify" (a first pass ran 2026-12-23), and whether an Observation's evidence carries the licence: OQ-47, OQ-48.
- Who may call the API (closed 2026-12-23: only Bathys's own pages) and dataset releases (removed): OQ-15, OQ-20, BA-04 §21.4.
- Platform changes for non-text content types: OQ-49.
- Whether the Lab waits for the private dive app's engine validation (decided 2026-12-23: it waits): OQ-13.
- Area-weighted region means and a Darwin Core mapping (decided 2026-12-23): OQ-36, OQ-38. Uncertainty fields: OQ-40.
- Source reviews for expeditions, new species, Red List changes, protected-area changes and vessel positions: OQ-28 to OQ-32.
- Structured records from the expedition, WoRMS, Red List and WDPA sources carry short searchable text only, with no platform text stages (owner decision D1, 2026-12-23).

---

## Appendix A — Primary Literature

### Decompression Science

- Bühlmann, A.A. (1984, revised 2002). *Decompression — Decompression Sickness*. Springer. ISBN 3-540-42979-5
- Yount, D.E. & Hoffman, D.C. (1986). On the use of a bubble formation model to calculate diving tables. *Aviation, Space & Environmental Medicine*, 57(2), 149–156
- Yount, D.E. (1979). Skins of varying permeability. *Journal of the Acoustical Society of America*, 65(6), 1430–1439
- Wienke, B.R. & O'Leary, T.R. (2002). *Reduced Gradient Bubble Model*. NAUI Technical Diving
- Haldane, J.S. et al. (1908). *Journal of Hygiene*, 8(3), 342–443. doi:10.1017/S0022172400003399
- Baker, E.C. (1998). Understanding M-values. *Immersed Magazine*, 3(3)
- Lindholm, P. & Lundgren, C.E.G. (2009). *Journal of Applied Physiology*, 106(1), 284–292. doi:10.1152/japplphysiol.90991.2008

### Ocean Science

- GEBCO Compilation Group (2026). *GEBCO 2026 Grid*. doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa (current release; the terrain source)
- GEBCO Compilation Group (2023). *GEBCO 2023 Grid*. doi:10.5285/f98b053b-0cbc-6c23-e053-6c86abc0af7b (cited in v0.2)
- Costello, M.J. et al. (2010). *PLoS ONE*, 5(8), e12110
- Hoegh-Guldberg, O. et al. (2007). *Science*, 318(5857), 1737–1742

### Figures in BA-01 (sourced 2026-12-22)

- **71% of the surface:** NOAA Global Ocean Monitoring and Observing, "the ocean covers 71% of the Earth's surface" (globalocean.noaa.gov). Other NOAA pages round to "nearly 71%" or "more than 70 percent".
- **About half of Earth's oxygen:** NOAA National Ocean Service, "How much oxygen comes from the ocean?": "About half of Earth's oxygen comes from the ocean; about the same amount is consumed by marine life" (oceanservice.noaa.gov/facts/ocean-oxygen.html, updated 2026-09-23). The vision's earlier "half the oxygen we breathe" overstated it: the ocean's marine life consumes about as much as it produces.
- **More than 90% of excess heat:** IPCC (2019), *Special Report on the Ocean and Cryosphere in a Changing Climate*, Summary for Policymakers: the ocean "has taken up more than 90% of the excess heat in the climate system" since 1970 (high confidence). IPCC AR6 WG1 (2021) gives 91% for 1971–2018; the exact section of the final AR6 text is to confirm.
- **Seafloor mapped:** Nippon Foundation-GEBCO Seabed 2030, announced 28 April 2026 (IHO): "28.7% of the world's ocean floor has now been mapped". It was 27.3% on 21 June 2025 and 6% at the project's start in 2017. The vision's earlier comparison with Mars was not sourced and was dropped.
- **Marine species:** Appeltans, W. et al. (2012). The magnitude of global marine species diversity. *Current Biology* 22(23): 2189–2202: 0.7–1.0 million marine species estimated, about 226,000 eukaryotic species described at the time. The vision's earlier "roughly a third remain undescribed" was wrong in direction: about a quarter to a third were described.
- **Challenger Deep visitors:** 27 people as of July 2022 (Wikipedia, "List of people who descended to Challenger Deep"); twelve people walked on the Moon (Apollo 11–17). A secondary source; replace with a primary expedition record before publication, and recount, since more dives may have followed.

---
---

## Changelog

- v0.11 · 2026-12-30 · §1.9: the NSIDC Sea Ice Index's terms read; shown with its citation.
- v0.10 · 2026-12-28 · §1.15: Natural Earth's 1:110m land, the base of the maps drawn by code.
- v0.9 · 2026-12-27 · §1.3: the OISST credit is NCEI's citation of version 2.1 and its method paper, where v0.8 held
  the version 2 acknowledgement and DOI.
- v0.8 · 2026-12-26 · The owner's photographs are all rights reserved, shown with the photographer's permission
  (D202; §7.1).
- v0.7 · 2026-12-26 · "Redistributes no provider data" corrected to what D95 and ADR-016 allow (header and §0.1).

*Bathys — BA-03 Data / Content Catalog · v0.10 · December 2026*
