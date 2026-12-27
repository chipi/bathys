# The Globe's still picture and base map: the providers' terms, as read on 27 December 2026

The question is what Bathys may do with a still picture rendered from its own Globe (Home's opening), and with the
live Globe under it. The picture is kept as a file in a private repository that the build copies, is published on the
website, and may later be shown in a mobile application.

Quotations are copied from the pages' text; runs of spaces and line breaks are collapsed. "Reading" marks my
interpretation. This is not legal advice. Every page below was opened on 2026-12-27. The earlier reading of the OISST
terms for showing live data is [the Argo and OISST note](2026-12-26-argo-and-oisst-terms.md).

## Bottom line

- Every source allows the still on a public website, as a file in a private repository and in a mobile application.
- No non-commercial term and no share-alike term reaches the still or the base map. The only EOX edition used is 2016,
  which is CC BY 4.0. Later editions are CC BY-NC-SA 4.0.
- Four things fall short today: the short EOX credit, the missing statement that Bathys changed CC BY material, the
  OISST citation the site carries (it is the one for version 2), and the footer's wording.

## Part 1. What is in the picture

| Source | Exact product | Where the repository says so |
|---|---|---|
| Seafloor | GEBCO_2026 Grid, 15 arc-seconds, doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa, with its Type Identifier grid | `prototypes/01-explorer/README.md`, "Data sources and credit" and "Global layer" |
| Land | NASA Blue Marble: Next Generation, topography version, July 2004, 500 m | the same README, "Land from NASA Blue Marble"; [BA-03 §1.13](../concept/BA-03-data-catalog.md) |
| Land detail in regions | EOX Sentinel-2 cloudless 2016, layer `s2cloudless`, fetched at levels 6 to 13 | the same README, "Land: EOX Sentinel-2 cloudless 2016"; `data/prepare_eox.py` |
| European seabed in regions | EMODnet Digital Bathymetry (DTM 2024), doi:10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1 | the same README, "Seabed: EMODnet Bathymetry DTM 2024" |
| Coast | OpenStreetMap land polygons from osmdata.openstreetmap.de, data date 2026-12-22 | the same README, "Coastline: OpenStreetMap land polygons" |
| Temperature | NOAA OISST v2.1 (AVHRR), the day 2026-12-01 | `ocean/bathys_ocean/oisst.py`; the picture's record |
| Engine | CesiumJS 1.148 | `prototypes/01-explorer/README.md`; `web/scripts/globe-still.mjs` |

### Which of these have pixels in the still

Reading, from the tile build code and not from a request log: at the whole-globe view the engine asks for coarse
tiles. In `data/prepare_q10.py` and `data/prepare.py`, EMODnet enters a tile only where a pixel is 16 source cells or
finer (level 6 and up), OpenStreetMap's coast from level 7, and EOX only where a tile was fetched (levels 6 and up).
If the still asked for no tile above level 5, its pixels come from GEBCO, Blue Marble and OISST only, and the credits
for EOX, EMODnet and OpenStreetMap are more than it needs. I did not measure the levels requested, so the rest of
this note treats all six providers as present. The live Globe does show all of them when zoomed into a region.

## Part 2. Each provider

### 2.1 NOAA OISST v2.1

**Use Agreement of the Climate Data Record**
(<https://www.ncei.noaa.gov/pub/data/sds/cdr/CDRs/Sea_Surface_Temperature_Optimum_Interpolation/UseAgreement_01B-09.pdf>)

> "In line with these policies, the CDR data sets are non-proprietary, publicly available, and no restrictions are placed upon their use."

**NCEI Open Data Policy**, NCEI-PD-10-2-02, 14 December 2022, section 4a
(<https://www.ncei.noaa.gov/sites/default/files/2023-12/NCEI%20PD-10-2-02%20-%20Open%20Data%20Policy%20Signed.pdf>)

> "These data are in the public domain in the United States. To serve our international partners and customers, NCEI will work to ensure a Creative Commons CC0 license is applied."

**NOAA Open Data Dissemination** (<https://registry.opendata.aws/noaa-cdr-oceanic/>)

> "NOAA requests attribution for the use or dissemination of unaltered NOAA data. However, it is not permissible to state or imply endorsement by or affiliation with NOAA. If you modify NOAA data, you may not state or imply that it is original, unaltered NOAA data."

<https://www.noaa.gov/disclaimer> opens today. It is a disclaimer about external links and holds no terms for data.

Reading: no limit on a derived image. "Public domain" is stated for the United States; no CC0 statement for this
dataset was found. Outside the United States the permission rests on "no restrictions are placed upon their use".

#### The citation asked for

Dataset record (<https://www.ncei.noaa.gov/metadata/geoportal/rest/metadata/item/gov.noaa.ncdc:C01606/html>):

> "Cite as: Huang, Boyin; Liu, Chunying; Banzon, Viva F.; Freeman, Eric; Graham, Garrett; Hankins, William; Smith, Thomas M.; Zhang, Huai-Min. (2020): NOAA 0.25-degree Daily Optimum Interpolation Sea Surface Temperature (OISST), Version 2.1. [indicate subset used]. NOAA National Centers for Environmental Information. <https://doi.org/10.25921/RE9P-PT57>. Accessed [date]."

Product page (<https://www.ncei.noaa.gov/products/optimum-interpolation-sst>):

> "The two papers below are the most appropriate references for 1/4° Daily OISST. To cite the dataset, use the first paper."

The two are Huang, B. and others, "Improvements of the Daily Optimum Interpolation Sea Surface Temperature (DOISST)
Version 2.1", Journal of Climate, 34, 2923-2939, doi:10.1175/JCLI-D-20-0166.1, and Banzon, V. and others, Earth Syst.
Sci. Data, 8, 165-176, doi:10.5194/essd-8-165-2016.

The Use Agreement adds: "The CDR Program urges anyone using a NOAA CDR to honor this guidance by properly recognizing
the CDR scientist and CDR Program". Its own examples are for version 2.

Reading: no page says where the citation stands. A short name on Home that leads to a page holding the full citation
is enough. Today it is not met:

- Home's "OISST v2.1" leads to `/data`, whose table shows provider, licence, cadence and freshness, and no citation.
- The only citation the site prints for OISST (the evidence drawer) is `CREDIT` in `ocean/bathys_ocean/dayfile.py`:
  the version 2 text, "Reynolds, Banzon and NOAA CDR Program (2008), doi:10.7289/V5SQ8XB5", beside a `dataset_doi` of
  10.25921/RE9P-PT57. [TA](../adr/BA_TA.md) already lists the two DOIs.

A wording that answers both pages:

> Sea surface temperature: NOAA OISST v2.1, a NOAA Climate Data Record. Huang, B., Liu, C., Banzon, V. F., Freeman, E., Graham, G., Hankins, W., Smith, T. M. and Zhang, H.-M. (2020): NOAA 0.25-degree Daily Optimum Interpolation Sea Surface Temperature (OISST), Version 2.1. NOAA National Centers for Environmental Information. doi:10.25921/RE9P-PT57. Method: Huang et al., Journal of Climate 34, 2923-2939, doi:10.1175/JCLI-D-20-0166.1.

The access date and the days used stand with each value in the evidence record.

### 2.2 GEBCO_2026

Terms of use (<https://www.gebco.net/data-products/gridded-bathymetry/terms-of-use>):

> "The GEBCO Grid is placed in the public domain and may be used free of charge."

Users are free to "Adapt The GEBCO Grid" and to "Commercially exploit The GEBCO Grid, by, for example, combining it
with other information, or by including it in their own product or application." Users must:

> "Acknowledge the source of The GEBCO Grid. A suitable form of attribution is given in the documentation that accompanies The GEBCO Grid."

They must also not suggest official status or endorsement by GEBCO, IHO or IOC, and not misrepresent the grid. It
"should NOT be used for navigation or for any other purpose involving safety at sea."

The form on the data page today (<https://www.gebco.net/data-products/gridded-bathymetry-data>) is "GEBCO Bathymetric
Compilation Group 2026 (2026). The GEBCO_2026 Grid - a continuous terrain model for oceans and land at 15 arc-second
intervals. doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa". The site says "GEBCO Compilation Group (2026) GEBCO 2026
Grid" with the same DOI. I did not open the documentation that ships with the grid, so which form it gives is not
checked.

### 2.3 NASA Blue Marble: Next Generation

Product page (<https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/>):

> "Anyone using or republishing Blue Marble: Next Generation please credit “NASA Earth Observatory.”"

NASA's media guidelines (<https://www.nasa.gov/nasa-brand-center/images-and-media/>):

> "NASA content – images, audio, video, and media files used in the rendition of 3-dimensional models, such as texture maps and polygon data in any format – generally are not subject to copyright in the United States."

<!-- a separate quotation -->

> "NASA content used in a factual manner that does not imply endorsement may be used without needing explicit permission. NASA should be acknowledged as the source of the material."

Reading: show, keep and ship, with the credit, no NASA logo and no implied endorsement. The copyright statement is for
the United States only.

### 2.4 EOX Sentinel-2 cloudless, edition 2016

The licence differs by year. The tile service's own description of the layer used, `s2cloudless`
(<https://tiles.maps.eox.at/wmts/1.0.0/WMTSCapabilities.xml>):

> "EOxCloudless <https://cloudless.eox.at> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016) released under Creative Commons Attribution 4.0 International License."

The FAQ (<https://cloudless.eox.at/documentation/faq.html>):

> "Yes, the 2016 vintage is published under the CC BY 4.0 license. You may use this data as an embedded basemap in commercial mobile apps, B2B portals, video templates, and websites, provided you: Comply with the required attribution. Accept that the free public tile endpoint offers no uptime Service Level Agreement (SLA). Do not resell or redistribute the raw source tiles as a standalone GIS dataset. Accept that a Fair Use Policy applies."

<!-- a separate quotation -->

> "All mosaics from 2018 onwards are released under CC BY-NC-SA 4.0 (or proprietary commercial terms) and require a paid commercial license for any commercial use."

<!-- a separate quotation -->

> "To keep your app running smoothly on our free endpoints, cache tiles on your own CDN or device, and spread out your requests rather than sending large batches all at once."

On the words of the credit:

> "Attribution must be visible whenever the imagery is shown: EOxCloudless <https://cloudless.eox.at> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data “year”)"

<!-- a separate quotation -->

> "In-app / Web display: The attribution should be visible on the map interface. In compact mobile UI designs, displaying the attribution in an on-click pop-up or in the app information is allowed."

<!-- a separate quotation -->

> "Exports, screenshots, and videos: Any static screenshot, video export, or printed output generated by users that contains EOxCloudless imagery must have the attribution visibly embedded directly on the media."

Adaptation. CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/legalcode.en>) calls Adapted Material what is
"derived from or based upon the Licensed Material and in which the Licensed Material is translated, altered,
arranged, transformed, or otherwise modified". It asks a sharer to "indicate if You modified the Licensed Material",
and allows the conditions to be met "in any reasonable manner based on the medium, means, and context", for example by
a link to a page that holds the information.

Reading:

- Bathys's tiles recolour EOX's land to match Blue Marble and blend the two. That is adapted material. Under CC BY 4.0
  it carries no share-alike: it needs the credit, the licence link and a statement that Bathys changed it.
- Had an edition of 2018 or later been used, the same blend would be adapted material under CC BY-NC-SA 4.0, and the
  tiles and the still would have to be shared under that licence, for non-commercial use.
- The Globe and Home print "EOxCloudless" and link to `/data`, where the full words stand. EOX asks for the full words
  visible on the map, apart from compact mobile layouts. The short form does not meet what EOX asks.
- Whether the sentence on screenshots "generated by users" reaches a picture Bathys publishes is not said. A credit
  burnt into the file settles it for a picture that travels without its page.

The fetch of tiles is [OQ-61](../concept/BA-04-technical-architecture.md), which stays open for review before
production. The FAQ now names caching on one's own server; it gives no number for reasonable traffic.

### 2.5 EMODnet Bathymetry

Terms of use (<https://emodnet.ec.europa.eu/en/terms-use-emodnet-online-services-data-and-data-products>):

> "Unless indicated otherwise, data products created by EMODnet are owned by the EU and therefore licensed under Creative Commons CC-BY 4.0."

<!-- a separate quotation -->

> "When using one or more data products produced by EMODnet, please use the following acknowledgement statement: “This data product was created by EMODnet (<https://emodnet.ec.europa.eu/en/>), and is owned by the EU and licensed under the Creative Commons Attribution 4.0 International (CC BY 4.0) license.”"

<!-- a separate quotation -->

> "When using EMODnet data and/or data products in your products, please verify any metadata accompanying the downloaded datasets or data products"

The product page (<https://emodnet.ec.europa.eu/en/bathymetry>) gives "EMODnet Digital Bathymetry (DTM 2024)" with
<https://doi.org/10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1>.

Reading: allowed, commercially too. The acknowledgement and citation are on `/data`. The statement that Bathys changed
the data (drawn as a shaded map) is not. The per-originator metadata of the DTM was not opened.

### 2.6 OpenStreetMap

The licence, ODbL 1.0 (<https://opendatacommons.org/licenses/odbl/1-0/>), section 4.3:

> "However, if you Publicly Use a Produced Work, You must include a notice associated with the Produced Work reasonably calculated to make any Person that uses, views, accesses, interacts with, or is otherwise exposed to the Produced Work aware that Content was obtained from the Database, Derivative Database, or the Database as part of a Collective Database, and that it is available under this License."

Section 4.6:

> "If You Publicly Use a Derivative Database or a Produced Work from a Derivative Database, You must also offer to recipients of the Derivative Database or Produced Work a copy in a machine readable form of: a. The entire Derivative Database; or b. A file containing all of the alterations made to the Database or the method of making the alterations to the Database (such as an algorithm)"

The Foundation's guideline on produced works
(<https://osmfoundation.org/wiki/Licence/Community_Guidelines/Produced_Work_-_Guideline>) lists ".PNG, JPG, .PDF, SVG
images and any raster image" as usually produced works. The attribution guideline
(<https://osmfoundation.org/wiki/Licence/Attribution_Guidelines>):

> "Static images must be generally attributed the same way as interactive maps."

<!-- a separate quotation -->

> "Attribution must be placed in the vicinity of the produced work or in a location where customarily attribution would be expected by the users of the produced work."

<https://www.openstreetmap.org/copyright>: "Make clear that the data is available under the Open Database License",
for which "you may link to this copyright page."

Reading: the tiles and the still are produced works. ODbL puts no share-alike on them, so they may stand under other
terms. "© OpenStreetMap contributors" linked to the copyright page, beside the picture, meets the notice; Home and the
Globe do that. For section 4.6, the script that turns the polygons into land fractions
(`prototypes/01-explorer/data/prepare_osm.py`) is in the public code, which is the "method" of 4.6 b; one sentence on
`/data` pointing to it makes the offer visible. In a picture without links, the guideline asks for the address
`openstreetmap.org/copyright` in print.

### 2.7 CesiumJS

Apache License 2.0 (<https://raw.githubusercontent.com/CesiumGS/cesium/1.148/LICENSE.md>). Its conditions fall on who
reproduces or distributes "the Work or Derivative Works", and ask them to "give any other recipients of the Work or
Derivative Works a copy of this License".

Reading: nothing is asked of a picture the engine draws. The credit is a courtesy. The site does serve the engine
itself: `web/scripts/cesium-assets.mjs` copies the engine's workers and assets without its `LICENSE.md`. Whether the
built site carries the licence text elsewhere was not checked.

## Part 3. What each allows

| Source | Licence | Website | Private repository | Mobile app | Reuse by others |
|---|---|---|---|---|---|
| OISST v2.1 | No restrictions (CDR agreement); public domain in the United States | yes | yes | yes | yes, cite, no endorsement |
| GEBCO_2026 | Public domain | yes | yes | yes | yes, acknowledge |
| Blue Marble NG | Generally no copyright in the United States | yes | yes | yes | yes, credit |
| EOX cloudless 2016 | CC BY 4.0 | yes | yes | yes | yes, credit and changes |
| EMODnet DTM 2024 | CC BY 4.0 | yes | yes | yes | yes, credit and changes |
| OpenStreetMap | ODbL 1.0, as a produced work | yes | yes | yes | yes, notice |
| CesiumJS | Apache 2.0, the software only | yes | yes | yes | yes |

### Required words and where

| Source | Words | Where |
|---|---|---|
| OISST | "NOAA OISST v2.1", leading to the full citation in 2.1 | name beside the value or picture; citation on the sources page |
| GEBCO | "GEBCO", with the grid's citation and DOI | name beside; citation on the sources page |
| Blue Marble | "NASA Earth Observatory" | beside the picture |
| EOX | "EOxCloudless <https://cloudless.eox.at> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)", CC BY 4.0, changed by Bathys | full words on the map; a pop-up or app information on compact mobile; inside a picture that travels |
| EMODnet | the acknowledgement sentence and citation, CC BY 4.0, changed by Bathys | a linked page is enough |
| OpenStreetMap | "© OpenStreetMap contributors", linked to openstreetmap.org/copyright | beside the picture; the address in print where no link is possible |
| CesiumJS | none for a picture | none |

## Part 4. The still as a whole

The record states:

> Our render of providers' maps and data: each stays under its provider's terms, named in the credits, and the picture as a whole is not offered under CC BY 4.0.

- **Non-commercial:** none. D16 of the decision register (pictures under non-commercial terms are shown, marked and
  listed for removal) does not cover the still or the live base map.
- **Share-alike:** none reaches the still. ODbL's share-alike is for derivative databases, not produced works; EOX 2016
  and EMODnet are CC BY, not BY-SA.
- **Reuse:** every source allows it on conditions, so Bathys could offer the picture for reuse with all the credits.
  It is not obliged to, and the record above does not offer it.

## Part 5. The live Globe, the footer and the rest

The live Globe shows the same providers under the same answer. It differs in one way: zoomed into a region it does show
EOX, EMODnet and OpenStreetMap, so the EOX wording and the statements of change apply there without doubt.

The footer says "Text and illustrations CC BY 4.0 · photographs as credited · code MIT · provider data stays with its
providers." A render is neither text nor a drawing, but a visitor can take the picture on Home for an illustration,
and "provider data" does not say that a map is covered. The smallest change that leaves no doubt:

| Where | Now | Proposed |
|---|---|---|
| Footer (`shell.ts`) | "provider data stays with its providers." | "maps and data stay under their providers’ terms." |
| About (`about.ts`) | "Data keeps its providers’ licences." | "Data, and the maps and renders made from it, such as the Globe and its still picture, keep their providers’ terms." |
| `CONTENT-LICENSE.md`, "Material that keeps its own licence" | no entry for renders | "**Maps and renders.** The Globe's base map and the still pictures Bathys renders from it show providers' data. They are not under CC BY 4.0 as a whole: each provider's terms apply, with the credit beside the picture." |

The Credits page already lists renders apart, under "Bathys renders from providers’ data", which is where they belong.
A line there saying that the providers' full wordings are on Sources and credits completes it.

### Other places that show these providers' work

- **The day's temperature and what derives from it** (Atlas, Pulse, Home figures): data shown, covered by the earlier
  note for terms; the version 2 citation above applies to all of them.
- **The Atlas's small maps and locator:** none is built. `40-shared-pages.css` has an `a-locator` style, and I found no
  markup that uses it.
- **The event share picture:** not built (D79). When it is, it travels without its page, so its credit goes into the
  picture.
- **Route maps of feature articles** (`RouteMap.svelte`): a base picture is drawn only if the content names one, and
  none does. The credit it would print ("Our globe render (GEBCO; Sentinel-2 cloudless by EOX)", `feature.ts`) omits
  NASA, EMODnet and OpenStreetMap and needs the full list before it is used.
- **Renders the content lists as exempt (class "render"):** `globe-*.png`, `places/map-*.jpg` and `uc/*` belong to the
  mock-up, which the site does not publish. The base-map ones fall under this answer. The `uc/*` pictures also draw
  other datasets, such as Copernicus Marine, which this note does not cover.

## Not read or not checked

- The tile levels the still requested (Part 1): not measured.
- The documentation shipped with the GEBCO grid, and the per-originator metadata of the EMODnet DTM.
- A CC0 or other named licence on the OISST dataset record: not found.
- Law outside the United States on works of the United States government.
- Copernicus Sentinel data terms: relied on through EOX's licence and credit, not opened.
- Trademarks, and the rules of the mobile application stores.
- Whether the built site carries CesiumJS's licence text.
