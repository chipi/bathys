# Ocean incident sources: structured, authoritative feeds

Date: 2026-12-23. Scope: machine-readable feeds and datasets from authorities or scientific bodies about ocean incidents (oil spills, pollution, closures, harmful algal blooms, groundings). News articles and text scraping are excluded.

Method: web research only, one pass, pages fetched on the date above. Nothing was downloaded or parsed, so field-level claims (for example whether a file has latitude and longitude columns) are marked **unverified** unless a page listed the fields. Licence quotes are verbatim from the cited page and limited in length.

## Summary

| Rank | Source | Why |
|---|---|---|
| 1 | NOAA IncidentNews CSV | Public domain, one CSV, dated incidents, NOAA-curated. US-centric and no stated update schedule. |
| 2 | HELCOM detected spills (Baltic) | Open, citable shapefile with coordinates, date, size, substance and polluter. Regional (Baltic only), annual. |
| 3 | HAB point services: NOAA HABSOS and Florida FWC | Live ArcGIS REST with GeoJSON output, no account. US Gulf only, and the licence is unstated for HABSOS. |

Runner-up: EMSA CleanSeaNet yearly detection archives (EU waters, 2015-2025, reuse with acknowledgement, but unvalidated satellite detections). SkyTruth Cerulean is the only global candidate, but its data licence could not be confirmed.

Not usable as an incident feed: ITOPF, IOC HAEDAT, IMO GISIS, Global Fishing Watch events, ERMA, the EEA bathing-water spreadsheets (wrong shape), NRC (raw, unvalidated, not ocean-specific). Reasons below.

## Candidates

### NOAA IncidentNews (OR&R)

- Covers: selected oil spills and other incidents where NOAA's Office of Response and Restoration gave scientific support; "thousands of historical incidents over 30 years". Mostly US waters, some international.
- Access: `https://incidentnews.noaa.gov/raw/index` offers `incidents.csv` (about 2 MB, one incident per row, newest first, UTF-8, dates `YYYY-MM-DD`). Atom and RSS feeds exist at `/incidents.atom` and `/incidents.rss`. No API. No account.
- Cadence: no schedule stated. The changelog lists 3.0 (2016-08-10), 2.0 (2013-02-01) and the initial release (2011-05-06). Whether the CSV is refreshed daily is **unverified**.
- Licence: the raw-data page states "The contents are in the public domain." (`https://incidentnews.noaa.gov/raw/index`). The home page has no terms or disclaimer.
- Dates and locations: dates yes (format documented). Latitude and longitude columns are **unverified**; the page does not list the columns, so check the file header before committing.
- Fit: structured and authoritative. Descriptive text fields are free text written by NOAA and would need to be treated as data, not scraped.

### NOAA ERMA

- Covers: US environmental response mapping. The page says "the majority of data is publicly available and openly accessible for all regions"; active incident response data sits behind secure accounts.
- Access: a web application. The page describes no API, download or web services (`https://response.restoration.noaa.gov/maps-and-spatial-data/environmental-response-management-application-erma`). Whether ERMA layers are exposed as public ArcGIS services is **unverified**.
- Fit: not usable today as a feed. Revisit only if a public service endpoint is confirmed.

### EMSA CleanSeaNet

- Covers: satellite radar oil-slick detections in EU and associated waters; yearly "Detections and Feedback" ZIPs for 2015-2025, page updated 2026-06-16 (`https://www.emsa.europa.eu/csn-menu/detections-feedback-data.html`). The operational service is in a restricted area for authorised users.
- Format: one ZIP per year. Contents (columns, geometry type, coordinates) are **unverified**; the page does not describe them.
- Cadence: annual in practice; no schedule stated.
- Licence: no dataset-specific licence. The site disclaimer says "Reproduction is authorised, provided the source is acknowledged, save where otherwise stated." (`https://www.emsa.europa.eu/disclaimer.html`). Treat as attribution-required; confirm per file.
- Caveat from EMSA: "CleanSeaNet detections require further validation / confirmation by the Member States." Detections may be algae, upwelling or sewage, so they are possible slicks, not confirmed incidents. Labelling would need care.
- Fit: authoritative and structured, but detections rather than incidents. Runner-up.

### Copernicus (EMS and Marine)

- Only the EMSA CleanSeaNet route above was found. A separate public Copernicus oil-spill detection feed was not found. **Unverified / not found.** Sentinel-1 imagery is open, but producing detections would be Bathys's own processing, which is out of scope here.

### Global Fishing Watch events API

- Covers: fishing, encounters, loitering, port visits and AIS-gap events, not pollution incidents. Docs state all event designations are "apparent". Needs a token (account).
- Licence: "The Services are available for noncommercial use only in accordance with the CC BY-NC 4.0 license." Credit "Powered by Global Fishing Watch". Limits 50,000 requests a day and 1,500,000 a month; tokens may not be published in public code (`https://globalfishingwatch.org/our-apis/documentation/docs/license-rate-limits`).
- Fit: not an incident source, and the non-commercial licence plus token model fits poorly with a public site that redistributes data. Not usable for this purpose.

### HABs

- **IOC HAEDAT** (`https://haedat.iode.org/`): 14,129 events from 106 countries (ICES records from 1985, PICES from 2000). No API, bulk download or CSV found. Footer: "© 2026 IOC-UNESCO / HAIS Ecosystem. All rights reserved." Not usable without written permission. Authoritative, so worth asking IOC; until then excluded.
- **NOAA HABSOS** (`https://www.ncei.noaa.gov/products/harmful-algal-blooms-observing-system`): *Karenia brevis* cell counts, Gulf of Mexico. ArcGIS MapServer at `https://gis.ncdc.noaa.gov/arcgis/rest/services/ms/HABSOS_CellCounts/MapServer`, layer 0 "Cell Counts", query formats JSON, GeoJSON, PBF, max 350,000 records, no account. No licence stated (NOAA data is normally public domain, but this was not confirmed on the page). NCEI warns of slower update cycles during a cloud migration. Samples, not incident declarations.
- **Florida FWC red tide**: ArcGIS REST services (`https://atoll.floridamarine.org/arcgis/rest/services/Projects_FWC/HAB_Current/FeatureServer/0`, plus historic Open_Data services at `gis.myfwc.com`). Current layer holds the last 8 days of sampling points, exported daily at 4:45 pm Eastern; GeoJSON supported. FWC asks users to reference FWC-FWRI as the source. Results are "not to be considered a final dataset". Licence text not retrieved: **unverified**.
- Other US state HAB feeds (Texas, California and others) and NOAA's Gulf HAB forecast were **not searched**.
- Fit: structured and authoritative, with locations and dates. Sampling observations rather than "incidents", so the product would show "bloom status", not events.

### EEA bathing water

- Covers: EU Bathing Water Directive status per site, 1990-2024, published as Excel (`.xls`/`.xlsx`) via the EEA data hub (DAT-17), published 2025-06-19. Licence listed in the EEA catalogue as CC BY 4.0. No EEA API found (**unverified** whether one exists).
- Fit: annual quality classifications for coastal and inland bathing sites. Not incidents, not closures, and many sites are inland. Not usable for incidents. Possibly useful as a separate "coastal water quality" layer. National APIs exist (UK Environment Agency under the Open Government Licence; Ireland EPA under CC BY 4.0), and these do carry per-site status and some pollution-risk alerts, but they were not examined in depth.

### ITOPF

- Covers: tanker spill statistics since 1970, as a PDF report. The page says "it is not possible to provide direct access to our database or to release the names of individual tanker incidents (unless already in the public domain)." Copyright "© 2026 ITOPF", map marked "All rights reserved". Locations only for the top 20 spills (`https://www.itopf.org/knowledge-resources/data-statistics/statistics/`).
- Fit: not usable. Aggregates only, PDF, no reuse licence.

### IMO GISIS and MARPOL

- The public GISIS module found is the Port Reception Facilities database (free view-only access after registration). It holds reception-facility data and inadequacy cases, not pollution incident reports. No public MARPOL Annex I incident dataset was found, and GISIS needs a login. "ISC" was read as the International Seabed or similar and no matching incident source was found; if a different body was meant, say which. Not usable.

### US Coast Guard National Response Center (NRC)

- Covers: all reported spills and releases (oil, chemical, rail, maritime), not ocean-specific. Yearly `.xlsx` files from 1990 plus a data dictionary at `https://nrc.uscg.mil/`. Disclaimer: spreadsheets "contain INITIAL incident data that has not been validated or investigated by a federal/state response agency", and the NRC "is not a response agency".
- Licence: none stated; US government work, but not confirmed on the page.
- Fit: dates and locations probably present (data dictionary not read: **unverified**), but raw, unvalidated, mostly land and inland-water reports. Filtering to ocean needs heavy work. Not recommended; IncidentNews is the curated alternative.

### SkyTruth Cerulean

- Covers: satellite-detected oil slicks (Sentinel-1) worldwide, with a confidence score added in 2026. Free OGC-compliant REST API at `api.cerulean.skytruth.org`, and a map. Access requirements (key or account) not confirmed.
- Licence: **unverified**. SkyTruth calls Cerulean "free, open-source" but no data licence was found. SkyTruth says it "cannot determine whether an oil slick represents an illegal action" and recommends independent verification. SkyTruth is a nonprofit, not an authority.
- Fit: the only global structured candidate, but machine-detected, with an unconfirmed licence. Ask SkyTruth for terms before any use.

### HELCOM and OSPAR

- **HELCOM** "Detected spills of mineral oil and other substances": Baltic aerial surveillance, 1998 to 31 December 2025, Shapefile. Fields: Country, Year, Spill_ID, FlightType, Date, Time_UTC, Wind_speed, Wind_direc, Latitude, Longitude, Length, Width, Area, Spill_cat, EstimVol, Vol_Category, Type_substance, Polluter, Remarks. Use constraint: "HELCOM data is free for public use, however, HELCOM should always be cited as the data source." No access limits. Download: `https://maps.helcom.fi/website/MADS/download/?id=345c9b95-6e9c-44a4-b02a-ee4304cccffc` (record: `https://metadata.helcom.fi/geonetwork/srv/api/records/345c9b95-6e9c-44a4-b02a-ee4304cccffc`). Reported annually; verified by the HELCOM working group. Aerial surveillance is limited in Russian and Latvian waters.
- **OSPAR**: no aerial-surveillance spill dataset found. OSPAR's ODIMS holds offshore oil and gas discharge, spill and emissions records per year (installation-level, not sighted slicks); not examined further. The Bonn Agreement publishes annual aerial surveillance reports (PDF summaries). **Unverified** whether point-level data exists.

## Ranking for Bathys

1. **NOAA IncidentNews CSV.** Public domain (stated), curated by an authority, one file, dated incidents, no account. Weakness: US focus, update cadence unstated, and location columns need checking.
2. **HELCOM detected spills.** Best licence clarity for a spill-point dataset: free for public use with citation. Complete fields including coordinates and substance. Weakness: Baltic only, annual.
3. **HAB point services (NOAA HABSOS plus Florida FWC).** Live GeoJSON over ArcGIS REST, no account. Weakness: Gulf and Florida only, sample observations, and licence wording unconfirmed. If the product needs a global view, the honest answer is that no open, authoritative, global incident feed was found; Cerulean is the closest but unlicensed in writing.

## Open points before building

- Download `incidents.csv` and check columns for coordinates.
- Ask SkyTruth for Cerulean data terms.
- Confirm the HABSOS and FWC reuse wording.
- Inspect the CleanSeaNet ZIP schema.
- Search the state HAB feeds and the NOAA Gulf HAB forecast, which this pass skipped.
- Ask IOC whether HAEDAT may be redistributed.
