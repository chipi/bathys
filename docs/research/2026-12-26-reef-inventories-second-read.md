# Reef inventories: second read

All pages read 26 December 2026. Text in quotation marks is from the source. "Reading" marks my interpretation; none of it is legal advice. "Search result only" means I saw the text in a search summary, not on the page.

## Plain answer

**Is there a usable inventory of coral reefs?** Partly yes. We were not entitled to say there is none.

- I found no single global, authoritative, coral-only list of named reefs under CC BY-compatible terms.
- Openly licensed pieces do combine into one of about **8,000 to 9,300 named reef points** (GBRMPA + GeoNames + Wikidata).
- The Allen Coral Atlas maps are stated CC BY 4.0 in four places, but carry no reef names, and its site terms conflict.

**How sure:** sure about the licence text of the sources quoted below. Not sure that nothing better exists: this is a search, with the gaps listed at the end.

**Corrections to the first read**

- Wikidata: the "102" counted only the class "coral reef". The class "reef" (Q184358) has 10,434 items with coordinates.
- GBRMPA reefs were not assessed. They are CC BY 4.0.
- ReefBase and Reefs at Risk were "unknown". Both are now opened.

---

## 1. Allen Coral Atlas

**What the pages say**

- FAQ / resources (<https://allencoralatlas.org/faq/>, redirects to `/resources/`), as the citation for "media, data publications, WMS, API ...": "Allen Coral Atlas maps, bathymetry and map statistics are © 2018-2026 Allen Coral Atlas Partnership and Arizona State University Center for Global Discovery and Conservation Science and licensed CC BY 4.0"
- Same page: "Reproduction or publication of the entire global dataset of habitat maps is prohibited without the prior written consent of the Allen Coral Atlas leadership team at Arizona State University." WMS/WFS are offered "subject to our Terms of Use".
- Same page: "The Satellite Coral Reef Mosaic is © 2021 Planet Labs and licensed CC BY-SA-NC 4.0"
- Same page: "The next results are searchable reef names provided by ReefBase , a project of WorldFish . The remaining results are powered by OpenStreetMap ."
- WFS and WMS GetCapabilities (<https://allencoralatlas.org/geoserver/ows?service=wfs&version=2.0.0&request=GetCapabilities>): `AccessConstraints` = "CC BY 4.0", `Fees` = "NONE". Layers: `benthic_data_verbose`, `geomorphic_data_verbose`.
- Terms of Use (<https://allencoralatlas.org/tou/>, "Last updated: February 1, 2021"): "Unless otherwise agreed in writing by ASU, the Site and Site Content is for your personal and non-commercial use only." Users will not "Copy, distribute, transmit, display, perform, reproduce, publish, license, create derivative works from, transfer or sell any Site Content, without ASU’s prior written consent". "Site Content" means "ALL CONTENT, INFORMATION, MATERIALS, PRODUCTS AND SERVICES THAT ARE PROVIDED ON OR THROUGH THE SITE". Also: "Some Site Content may be subject to additional restrictions".
- Earth Engine (<https://developers.google.com/earth-engine/datasets/catalog/ACA_reef_habitat_v2_0>): Terms of Use "CC-BY-4.0". Bands: `geomorphic`, `benthic`, `reef_mask`.
- Zenodo: the western Micronesia subset (<https://zenodo.org/records/3953053>) is `cc-by-4.0`. I listed its archive (389 MB, 2020): shapefile, KML and GeoJSON files, **no licence or readme file**. The DOI the Atlas cites (10.5281/zenodo.3833242) resolves to a code release (record 6622015, licence id `other-open`), not to the data.
- Methods (<https://allencoralatlas.org/methods/>): the reef mask used "a known presence of reefs using the UNEP-WCMC Coral Reef Layer 2018".

**Reading**

- CC BY 4.0 applies to the maps as the Atlas states it, including in the metadata of the data service itself. The first read's "unclear" is better put as: an explicit data licence beside general website terms. A CC BY grant is hard to take back through site terms, but the terms do not carve the data out, so this is a lawyer's point or a one-line email.
- A derived list (centroids, named regions) is not on its face "the entire global dataset of habitat maps". The site-terms clause on derivative works would cover it if the terms govern the data.
- It contains **no reef names**. The names in its search box are ReefBase's (non-commercial, section 2) and OpenStreetMap's (ODbL). Do not harvest them.
- A list built from it would be unnamed polygons that need names from elsewhere. It adds geometry, not an inventory.

**Ask:** `support@allencoralatlas.org`; consent comes from the leadership team at ASU.
**Not obtained:** a current download package (needs an account).

## 2. ReefBase

`reefbase.org` does not resolve. The Wayback Machine has it (captures of 1 January 2016): `https://web.archive.org/web/20160101174907/http://www.reefbase.org/gis_maps/datasets.aspx` and `/useofcontents.aspx`.

The dataset: "Point data for about 10,000 coral reef locations (i.e. reefs, reefs systems, dive sites etc.)".

"ReefBase Data License":

> All datasets are the property of the WorldFish Center and/or its affiliates, unless otherwise noted. You may use these datasets for non-commercial purposes, including research, education, presentations, and non-commercial publications. You understand and agree that you may not copy, reproduce, distribute or create derivative works for other purposes, without prior, written authorization from the ReefBase Project Leader.

**Reading:** closed for CC BY. Display in a free encyclopedia may count as non-commercial; republishing the list under CC BY does not.
**Ask:** The WorldFish Center, ReefBase Project, `reefbase@cgiar.org` (the address on the 2016 page; the site is gone, so it may be dead).
**Not opened:** the data file; WorldFish Dataverse (`data.worldfishcenter.org` did not connect). I found no open re-release.

## 3. WRI Reefs at Risk Revisited

- Download page <https://www.wri.org/data/reefs-risk-revisited>. Metadata inside the base data archive (`reef_500_poly.shp.xml`): access constraints "None"; use constraints "Data set is not for use in litigation. While efforts have been made to ensure that these data are accurate and reliable, WRI cannot assume liability ..." No licence grant. Credit names IMaRS/USF, IRD, UNEP-WCMC, WorldFish and WRI. The four metadata spreadsheets I searched state no licence.
- <https://www.wri.org/publications/permissions-licensing>: most content is CC BY, but "WRI cannot grant permissions to the original data used in these charts".
- ArcGIS item "Tropical Coral Reefs of the World" (ArcGIS Online item id `582725cb32a64b14a3e73c142408d2eb`), owner `esri_ocean`, the same 500 m grid: "This work is licensed under a Creative Commons by Attribution 4.0 International (CC BY 4.0) license."
- WRI's older data portal also lists it as CC BY 4.0 (**search result only**; `old-datasets.wri.org` does not resolve, and the current `datasets.wri.org` page returns 404).
- Other ArcGIS copies of Reefs at Risk layers carry CC BY-NC or BY-NC-SA.

**Reading:** a CC BY 4.0 label exists for the grid. The same data descends from the UNEP-WCMC compilation, whose licence bars commercial use and redistribution, and the labels disagree between copies. No names. Not worth relying on without WRI's written word.
**Ask:** `reefsatrisk@wri.org` (from the metadata) or WRI's contact page.

## 4. Wider search

### 4.1 Great Barrier Reef Marine Park Authority, GBR Features: usable

- Item: ArcGIS Online item id `816f4d747cd94d84acfd924b27f581d8`, owner `gbrmpa_open_data`: "This material is licensed under a Creative Commons - Attribution 4.0 International licence". Attribution: "© Great Barrier Reef Marine Park Authority 2023".
- Service: <https://services-ap1.arcgis.com/8gXWSCxaJlFIfiTr/arcgis/rest/services/Great_Barrier_Reef_Features_20/FeatureServer/64>
- My count: 5,362 features, 3,862 of type Reef. **1,638** reef polygons have a `GBR_NAME` other than "U/N" or "Unnamed" (1,598 distinct; about 1,330 after removing "No 1" style suffixes). `QLD_NAME` has 708 distinct values. So not "about 3,000 named reefs".
- eAtlas record (<https://catalogue.eatlas.org.au/geonetwork/srv/api/records/ac8e8e4f-fc0e-4a01-9c3d-f27e4a8fac3c>) gives CC BY 3.0 AU in one field and 4.0 in another, and reports errata of April 2025 (false-positive and missing reefs). data.gov.au shows "Not Specified" on a copy (search result only).
- Display, derived, commercial: yes.

### 4.2 AIMS / eAtlas, Australian Tropical Reef Features: open, no names

- <https://doi.org/10.26274/4rrw-rr88>: "Creative Commons Attribution 4.0 International License". 25,264 features in the detailed product, all tropical Australia.
- "Feature names have not yet been assigned."

### 4.3 Wikidata (CC0)

- My query over reef, coral reef, atoll, cay, coral island: 10,967 items with coordinates; 6,451 within 35 degrees of the equator; 6,208 of those have an English label.
- **10,522 of 10,967 carry a GeoNames ID.** It is largely GeoNames again, not an independent source. Some items in the "reef" class are temperate or cold (Norway 1,464, Canada 798, Sweden 688).

### 4.4 GeoNames (CC BY 4.0)

- My count matches the first read: 11,964 with codes RF, RFU, RFC, ATOL, RFX; 7,891 within 35 degrees.
- NGA's GNS, one of its inputs: "There are no licensing requirements or restrictions in place for the use of the GNS data" (**search result only**; `geonames.nga.mil` did not connect).

### 4.5 Survey and site databases: not reef inventories

| Source | Terms | What it holds |
|---|---|---|
| Global Coral-Bleaching Database | BCO-DMO <https://www.bco-dmo.org/dataset/773466>: "License: CC-BY-4.0". figshare article 17076290: "CC0" | 14,405 sites; 2,865 distinct site names, 263 containing reef or atoll. Names such as "Slope" and "Line" |
| Reef Check | Request form: "distributed under Creative Commons Attribution-Non Commercial 4.0 International (CC BY-NC 4.0)" | Survey sites. **Closed** (NC). Ask through the forms linked from <https://www.reefcheck.org/global-reef-tracker/> |
| MERMAID <https://datamermaid.org/terms-of-service> | "You must comply with the per-project, per-protocol licenses and restrictions associated with each third-party dataset" | Per-project survey data |
| NOAA NCRMP | Search result only: CC0 on some catalogue records, CC BY 4.0 on an OBIS copy | Survey data by dataset; no reef name list seen |
| GCRMN <https://gcrmn.net/> | No licence or site list found on the home page | Unknown |

The bleaching database compiles other sources, Reef Check among them. Its open label sits beside Reef Check's NC terms.

### 4.6 Others

- **Living Oceans Foundation.** Terms (<https://www.livingoceansfoundation.org/terms-and-conditions/>): "You will use protected content solely for your personal use and will make no other use of the content without the express written permission of the Company and the copyright owner." These are website terms. **Closed** without permission. A "data request form" is offered at <https://www.livingoceansfoundation.org/mapping-the-worlds-coral-reefs/>.
- **Protected Planet (WDPA)** <https://www.protectedplanet.net/en/legal>: no "Commercial Use" without permission, including "Derivative Works"; "You may not redistribute" the data. **Closed.** Commercial requests go to <https://www.ibat-alliance.org/>. It lists protected areas, not reefs.
- **GEBCO gazetteer** <https://www.gebco.net/data-products/undersea-feature-names>: asks for the citation "IHO-IOC GEBCO Gazetteer of Undersea Feature Names, `www.gebco.net`". I found no licence statement. 61 point features have a type containing Reef or Atoll.
- **French overseas reef maps (Millennium)** <https://www.data.gouv.fr/datasets/geomorphologie-recifale-de-guadeloupe-1/informations>: "License Not Specified"; the site footer says content is under Open Licence 2.0 unless stated otherwise. Ambiguous. IRD's Dataverse redirects to a "VPN required" page.
- **UNEP-WCMC WCMC-008:** settled in the first read, closed (`businesssupport@unep-wcmc.org`).

## 5. A combined list

**Recipe:** GBRMPA named reef polygons (as points) + GeoNames reef codes + Wikidata reef classes, within 35 degrees; a point is dropped as a duplicate if a kept point has the same name (generic words stripped) within 5 km, or any point lies within 0.5 km. CRW station polygons (public domain) as a warm-water filter.

| Step | Count |
|---|---|
| GBRMPA named reef polygons | 1,637 |
| plus new from Wikidata | 7,160 |
| plus new from GeoNames | **9,314** |
| of which inside a CRW station polygon | **8,084** |
| CRW stations with at least one reef | 187 of 214 |
| GeoNames + Wikidata alone | 8,426 |

This is a rough first pass, not a cleaned product.

**Spot checks:** present by name: Tubbataha, Ningaloo, Belize Barrier Reef, Aldabra, Palmyra Atoll, Apo Reef, Great Sea Reef, Banco Chinchorro, Rowley Shoals, Sanganeb, Lighthouse Reef. Not matched by my search strings: "Glovers" (may be spelled "Glover's"), "Alacran" (may be accented), "Pedro Bank", "Andavadoaka", "Toliara".

**Weaknesses**

- Uneven coverage: Fiji 1,291 reefs inside its station, the Maldives 58, Main Hawaiian Islands 4. 27 stations have none, including Socotra, Wallis and Futuna, South Africa and Ogasawara.
- "Reef" includes rocky reefs; nothing marks which are coral. The CRW filter is geographic, not biological.
- Duplicates remain (several polygons per GBRMPA name, spelling variants, a barrier reef entered more than once). Some distinct reefs may be merged.
- Points, not outlines, except in Australia (and there I counted points).
- Local-language and survey-style names; some chart names are obsolete.
- Wikidata's CC0 label sits on records mostly imported from GeoNames (CC BY). Credit GeoNames for both.

**Attribution needed:** GeoNames (CC BY 4.0); "© Great Barrier Reef Marine Park Authority 2023" (CC BY 4.0); NOAA Coral Reef Watch. Indicate that the data was filtered and merged.

## 6. Permission requests

| Source | Ask | What their pages say |
|---|---|---|
| Allen Coral Atlas | `support@allencoralatlas.org` | Written consent of the ASU leadership team for the whole set |
| ReefBase | `reefbase@cgiar.org` (2016 page) | "prior, written authorization from the ReefBase Project Leader" |
| UNEP-WCMC | `businesssupport@unep-wcmc.org` | Contact before redistribution or commercial use |
| WRI | `reefsatrisk@wri.org`, contact page | Cannot grant permission for third parties' original data |
| Reef Check | Data request forms | CC BY-NC 4.0 |
| Living Oceans | Data request form | Express written permission |
| Protected Planet | IBAT for commercial use | Written permission of UNEP-WCMC |
| GBRMPA (licence version only) | `gis@gbrmpa.gov.au` | Not needed for CC BY use |

## 7. Comparison

| Candidate | Names | Count | Licence | Display | Redistribute derived | Commercial | Fits CC BY |
|---|---|---|---|---|---|---|---|
| GeoNames | yes | 11,964 | CC BY 4.0 | yes | yes | yes | **yes** |
| Wikidata | yes, mostly | 10,967 | CC0 | yes | yes | yes | **yes** |
| GBRMPA features | partly | 1,638 named of 3,862 | CC BY 4.0 | yes | yes | yes | **yes** |
| CRW stations | regions | 214 | public domain | yes | yes | yes | **yes** |
| Marine Regions (first read) | yes | 966 | CC BY | yes | yes | yes | **yes** |
| AIMS tropical reefs | no | 25,264 features | CC BY 4.0 | yes | yes | yes | **yes** |
| Natural Earth (first read) | no | 1,043 lines | public domain | yes | yes | yes | **yes** |
| Bleaching database | survey sites | 14,405 sites | CC BY 4.0 / CC0 | yes | yes | yes | yes, not an inventory |
| Allen Coral Atlas | no | global polygons | CC BY 4.0 + restrictive site terms | likely with credit | whole set barred | disputed | **probably, confirm** |
| WRI 500 m grid | no | global grid | CC BY 4.0 label on copies; none in download | unclear | unclear | unclear | **unclear** |
| ReefBase | yes | about 10,000 | non-commercial | non-commercial only | no | no | **no** |
| UNEP-WCMC WCMC-008 | partly | 925 + 17,504 | non-commercial | yes, not downloadable | no | no | **no** |
| WDPA | protected areas | not counted | non-commercial | yes, not downloadable | no | no | **no** |
| Reef Check | survey sites | not counted | CC BY-NC 4.0 | non-commercial | NC only | no | **no** |
| Living Oceans | not checked | not counted | personal use (site terms) | no | no | no | **no** |
| OpenStreetMap (first read) | yes | not checked | ODbL | yes | ODbL only | yes | **no** |

## Could not open, or did not do

- Allen Coral Atlas: a current download package and any licence file in it; WFS features (not fetched).
- ReefBase: live site; the data file and its description.
- WorldFish Dataverse (did not connect); Harvard Dataverse search (301).
- `old-datasets.wri.org` (no DNS); `datasets.wri.org` page for the grid (404).
- `geonames.nga.mil` (did not connect, connection reset).
- GBRMPA spatial data page on `gbrmpa.gov.au` (403, request blocked; not retried).
- data.gov.au page for the AIMS dataset (403; used eAtlas instead).
- IRD Dataverse for Millennium maps (VPN required).
- The University of North Texas web archive (503, "abusive bot scraping"; stopped).
- GCRMN page on ICRI Forum (returned an image only).
- Living Oceans World Reef Map app (no readable text), its counts and names.
- Donner's earlier bleaching database; its terms were not looked for separately.
- Internet Archive was offline for part of the session, so no broad search of ReefBase captures.
- Not searched: national gazetteers one by one (US GNIS, French, Japanese, Indonesian, Philippine), regional maps for Florida, Hawaii, the Caribbean (TNC), the Red Sea; non-English sources beyond one French search.
- Not checked: data quality of the merged list beyond the spot checks; EU database right.

## Process notes

- No name or email of the user or project was sent anywhere; requests used a generic client name.
