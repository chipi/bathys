# Atlas catalogue registries: assets, missions, organizations

All pages and APIs were read on 2026-12-24 by a research subagent, for phase P3 of the mockup completion
plan (`docs/wip/2026-12-24-mockup-completion-plan.md`). Counts marked "measured" come from a call made
that day. Licence statements carry the URL they were read at; "(snippet)" means seen only in a
search-result summary. Every licence stays "to verify" for Bathys until BA-03 records it.

## Assets: the machines

| Source | Endpoint | Fills | Count | Access | Licence (where read) | Identifiers |
|---|---|---|---|---|---|---|
| ICES platform codes (SeaDataNet C17, NERC Vocabulary Server) | `https://vocab.nerc.ac.uk/collection/C17/current/` | ships, submersibles, gliders, drill ships (also fishing, naval and satellite entries) | 13,504 codes (measured); research vessel 1,177, propelled manned submersible 43, submersible 27, drillship 18, sub-surface glider 425, AUV 3 | HTML list and per-concept pages with embedded JSON; a JSON route was not confirmed; SPARQL not tested | CC BY 4.0 "unless otherwise specified", `https://vocab.nerc.ac.uk/about` | ICES code, IMO (about 4,050), MMSI, call sign, WMO; country, build and service dates |
| R2R vessel registry | `https://service.rvdata.us/api/vessel/` | the US academic fleet | 45 vessels (measured) | JSON API, no key | CC0 in a search snippet only; the data-access page has no licence text | ICES code, IMO, MMSI, call sign, UNOLS id, operator id (`edu.whoi`) and name |
| OceanOPS platform locations | `https://www.ocean-ops.org/arcgis/rest/services/OceanOPS/PtfLocations/FeatureServer/0/query` | floats, drifters, gliders, moored buoys, saildrones, tagged animals | 67,356 platforms (measured): drifters 24,938, floats 21,490, gliders 4,054, tropical moorings 3,205, met buoys 2,765 | JSON query, no key | not found | platform id and ref (WMO for floats), programme, type, model, ship, country, network |
| OceanOPS metadata on NOAA ERDDAP | `https://osmc.noaa.gov/erddap/tabledap/OceanOPS_platform_metadata` | the same platforms with ship, cruise and agencies | about 8,300 ids (measured), ends 2025-07: a stale subset | ERDDAP CSV, JSON, NetCDF | NOAA boilerplate only, not OceanOPS's own terms | platform id, WMO, ship ref, agency ref, cruise name |
| Argo GDAC float index | `https://data-argo.ifremer.fr/ar_index_global_meta.txt.gz` | Argo floats | about 21,200 (measured) | gzip text index, per-float NetCDF | CC BY 4.0 per `https://registry.opendata.aws/argo-gdac-marinedata/` | WMO float id, data centre |
| OceanSITES | `https://ocean-ops.org/arcgis/rest/services/OceanSITES/OceanSITESLocations/FeatureServer/0` | moorings, fixed observatories | 5,776 deployment rows (measured); about 304 sites (snippet) | JSON query | not found | platform id, OceanSITES ref, site name |
| POGO / EurOcean research vessel directory | `https://catalogue.odis.org/view/852`; `https://rvinfobase.eurocean.org/` | ocean-going ships over 60 m; European ships from 10 m | unknown (both hosts answered HTTP 502) | HTML | CC BY-NC-SA 4.0 badge on the ODIS record: non-commercial | ICES ship codes (stated) |
| Wikidata | `https://query.wikidata.org/sparql` | ships, submersibles, ROVs, AUVs | research vessel 518, oceanographic research vessel 41, submersible 22, ROV 22, AUV 22 (direct instances, measured) | SPARQL, dumps | CC0, `https://www.wikidata.org/wiki/Wikidata:Licensing` | QID, IMO (P458), MMSI (P587), operator (P137), owner (P127) |
| Wikipedia, deep-submergence vehicle | `https://en.wikipedia.org/wiki/Deep-submergence_vehicle` | crewed submersibles worldwide | unknown | HTML | CC BY-SA 4.0 (page footer) | none; linked by name |

Not reached or not usable: UNOLS fleet pages (404 at the guessed paths; R2R carries the same fleet),
EUROFLEETS+ (27 ships, 7 ROVs, 6 AUVs per a snippet), the OOI site list (HTML; its data-use PDF did not
parse), NOAA Ocean Exploration's HOV page (not read).

## Missions: expeditions, cruises, programmes

| Source | Endpoint | Count | Access | Licence (where read) | Identifiers |
|---|---|---|---|---|---|
| R2R cruise catalogue | `https://service.rvdata.us/api/cruise/` | 10,360 cruises (measured) | JSON API | CC0 in a snippet only | cruise id (`HX293`), cruise DOI, vessel ICES code, operator id, chief scientist |
| SeaDataNet / ICES Cruise Summary Reports | `https://csr.seadatanet.org/`, `https://ocean.ices.dk/csr` | about 69,000 cruises from 1873 (snippet) | web front end, ISO 19115 XML; no bulk endpoint found | not found | ICES ship code, EDMO organization code |
| NOAA Ocean Exploration expeditions | `https://oceanexplorer.noaa.gov/wp-json/wp/v2/expedition` | 132 (measured) | WordPress REST JSON | no licence on the disclaimer page | expedition code in the title (EX2701); no ship id in the payload |
| Schmidt Ocean Institute | `https://schmidtocean.org/cruises/` | unknown | HTML only | not found | FK cruise numbers on pages |
| Ocean Exploration Trust (Nautilus) | `https://nautiluslive.org/expeditions/2025` | unknown | HTML only | not found | NA numbers (NA169) |
| IODP expeditions | `https://iodp.tamu.edu/scienceops/expeditions.html` | unknown | HTML | a licensing link exists, not read | expedition numbers |
| GO-SHIP | `https://www.go-ship.org/` | unknown | HTML | not found | line ids (A16, P02), not verified |

## Organizations

| Source | Endpoint | Count | Access | Licence (where read) | Identifiers |
|---|---|---|---|---|---|
| ROR | `https://api.ror.org/v2/organizations`; dump `https://doi.org/10.5281/zenodo.6347574` | 149,903 (measured); keyword hits: ocean 395, oceanograph 81, marine 452, fisheries 318 | REST JSON; JSON and CSV dump | CC0 1.0, `https://ror.readme.io/docs/data-dump` | ROR id, Wikidata QID, ISNI, Crossref Funder id, GeoNames |
| EDMO (European Directory of Marine Organisations) | SPARQL `https://edmo.seadatanet.org/sparql/sparql` | 5,901 (measured) | SPARQL, record pages; no CSV found | not found | EDMO code, address, country, coordinates; no ROR link (0 matches) |
| OceanExpert institutes (IOC-UNESCO) | `https://oceanexpert.org/api/v1/institutes` | 11,166 (measured) | JSON API, no key | CC BY-NC-SA 4.0 link in the site footer; unclear whether it covers the data | institute id, parent, type, country; no ROR or QID |
| ODIS catalogue | `https://catalogue.odis.org/` | unknown | HTML only | CC BY-NC-SA 4.0 link in the site footer | none found |
| UN Ocean Decade (Actions, Implementing Partners, Collaborative Centres) | `https://oceandecade.org/actions/` | 52 programmes, 363 projects, 100 contributions (snippet, not confirmed) | blocked automated access (Cloudflare challenge, HTTP 403); focal-point lists are said to be files on OceanExpert | not found | not verified |
| POGO members | `https://pogo-ocean.org/who-is-pogo/members/` | 58 members in 34 countries | HTML | copyright notice only | none |
| Wikidata | SPARQL | about 10,000 items with a ROR id under "research institute" (class id not verified) | SPARQL | CC0 | QID and ROR id (P6782) |

ROR has no marine type: a marine subset is built by name, by Wikidata class, or by a curated list of
ROR ids. Its keyword counts include non-marine hits and miss names in other languages.

## How the three link

- **Asset to operator.** R2R carries each ship's operator id and name (its own scheme, not ROR); a name
  join reaches ROR. Wikidata is the only graph found that goes asset, operator (P137), ROR (P6782) in one
  hop each. C17 carries a country, no operator.
- **Asset to asset across registries.** IMO joins C17, R2R and Wikidata; the ICES code joins C17, R2R,
  R2R cruises and the cruise reports; the WMO id joins OceanOPS and the Argo index.
- **Asset to mission.** R2R cruises carry the vessel's ICES code; cruise reports are keyed by it;
  OceanOPS carries ship and cruise names. NOAA and Nautilus expeditions carry codes in titles only.
- **Mission to operator.** R2R cruises carry the operator id; cruise reports carry an EDMO code.
- **Gaps.** C17 mixes fishing, naval and satellite entries (filter by platform class) and marks some
  entries deprecated (Alvin's 31A5, 2012). EDMO has no crosswalk to ROR.

## A grouping the sources support

| Kind | Category | Examples from the sources |
|---|---|---|
| Asset | Research ship: global and ocean class | RV Atlantis (ICES 33AT, IMO 9105798, WHOI); RV Sally Ride (Scripps) |
| Asset | Research ship: regional and coastal | RV Alpha Helix (University of Alaska Fairbanks, inactive) |
| Asset | Drill ship | Chikyu (IMO 9234044); JOIDES Resolution (IMO 7423081) |
| Asset | Crewed submersible | Nautile (France); Alvin |
| Asset | Uncrewed vehicle: ROV, AUV | C17 unmanned submersibles; Wikidata ROV and AUV classes |
| Asset | Autonomous platform: float, glider, drifter, surface vehicle | Argo floats; OceanOPS gliders, drifters, saildrones |
| Asset | Fixed observation: mooring, buoy, cabled observatory | OceanSITES; OOI nodes |
| Asset | Underwater habitat | no registry found; Aquarius in C17, deprecated |
| Mission | Cruise | R2R HX293 (DOI 10.7284/901644); European cruise reports |
| Mission | Exploration expedition | NOAA EX2605 Cook Islands; Nautilus NA169 |
| Mission | Scientific drilling | IODP expeditions |
| Mission | Programme | GO-SHIP, Argo, OceanSITES, Ocean Decade Actions |
| Organization | Research institute or university | WHOI (ROR 03zbnzt98, Wikidata Q1404053, from its ROR record); Scripps; IOW Warnemünde |
| Organization | Government agency | NOAA, Ifremer, JAMSTEC |
| Organization | Network or programme | POGO (58 members); Ocean Decade partners |
| Organization | Data and coordination centre | national oceanographic data centres, OBIS nodes, Decade Collaborative Centres |
| Organization | Fleet operator | R2R operators (WHOI, University of Washington) |
| Organization | Foundation | Schmidt Ocean Institute; Ocean Exploration Trust |

## Not found or not verified

- A global registry of crewed submersibles or of underwater habitats.
- A Wikidata property for the ICES platform code (a keyword search found none; not conclusive).
- Machine-readable C17 export; NVS SPARQL.
- OceanOPS's own terms and API documentation.
- R2R's licence on its own pages (CC0 seen only in a snippet).
- Licence, bulk download and count for the cruise reports and EDMO.
- Whether the Ocean Decade lists can be downloaded (the site blocked automated access).
- Counts, machine access and licences for Schmidt Ocean Institute, Nautilus, IODP and GO-SHIP.
- The POGO / EurOcean directory (both hosts down).
- **Open data for reuse, as read that day:** ROR, Wikidata (CC0) and C17 (CC BY 4.0). OceanExpert, ODIS
  and the POGO directory show CC BY-NC-SA 4.0, which bars commercial reuse and requires share-alike.
