# 3D models of underwater places: what exists and what may be shown

Tags: [read] = page or API record opened; [snippet] = search result only. NOAA Ocean Exploration's 15 models are in
docs/research/2026-12-24-noaa-ocean-exploration.md and are not repeated. No model file was downloaded.

## Format and licence facts that apply to many rows

- Sketchfab pages are `https://sketchfab.com/3d-models/<uid>`. Downloading needs a login: the download endpoint returned 401 without one [read].
  Which formats a download gives (glTF/GLB/USDZ is my recollection) was NOT verified; the developer doc page came back empty. File sizes are not exposed anonymously.
- "CC BY" below is the API's licence label, quoted `CC Attribution` [read]. It allows public non-commercial display with credit and a licence link.
- "No licence" (API `license: null`, not downloadable) means no reuse right beyond Sketchfab's embed player; embed terms were not read.
- None of the Sketchfab or Zenodo items is 3D Tiles. Meshes of 1-17M faces need conversion and tiling or decimation for CesiumJS.
- Positions: none of the model records gives coordinates unless stated. Placement and orientation in the globe is separate work.

## Candidates, openly licensed

| Name, kind | Where; position; sensitivity | Depth | Who, how, when | URL / uid | Format, size | Licence | Mock-up match |
|---|---|---|---|---|---|---|---|
| Benwood, shipwreck (1942) | Florida Keys NMS, between French Reef and Dixie Shoals; no coordinates on trail page; sanctuary rules apply [read] | 25-45 ft [read] | Indiana University, NOAA, Scouts divers; photogrammetry, 6,460 images, 1 Jun 2017 [read] | a39ab6de1c1443d1b6045917a820dd40 ; floridakeys.noaa.gov/shipwrecktrail/benwood.html | SF download, 3.0M faces | CC BY [read] | no |
| City of Washington, steamship (1917); San Pedro, 1733 Spanish fleet preserve (archaeology) | Florida Keys; Elbow Reef (Washington); San Pedro is a state Underwater Archaeological Preserve [read] | not read | Washington: Indiana University, 6,301 images, 2017; San Pedro: imagery 24 Sep 2026 [read] | b5eb199fa73c4db884f38e3dc5667fe0 ; 8a44b8a8100f4a06aae110188bc946d7 | SF, 2.0M / 4.2M faces | CC BY [read] | no |
| Other Keys wrecks (Eagle PE-19, USS Amesbury, Valbanera, Adelaide Baker, Marie J. Thompson...), about 20 | same account, FloridaKeysNMS [read] | not read | NOAA sanctuary | sketchfab.com/FloridaKeysNMS | SF | CC BY per listing [read] | no |
| USS Tarpon, submarine | off North Carolina Outer Banks; no coordinates [read] | 135 ft [read] | NOAA Monitor NMS, model published 2018 [read] | f716208eb18049f4a0d14af2ad98c7ba ; monitor.noaa.gov/shipwrecks/tarpon.html | SF, 3.7M | CC BY [read] | no |
| U-85, U-boat | 14 miles east of Oregon Inlet; WAR GRAVE (46 dead), Sunken Military Craft Act [read] | 100-110 ft [read] | NOAA with John McCord / UNC Coastal Studies Institute, 2016 [read] | b5c0eae394c94e0caa91fa511bae4ca6 | SF, 100k (web-light) | CC BY [read] | no |
| Accomac ferry wreck; also YP-389, British Splendour, FW Abrams and others | Mallows Bay NMS, Potomac (river, not ocean) for Accomac [read] | not read | Ian Dunshee/NOAA [read] | b37b10a438ac47b58aad669a54c460c1 ; sketchfab.com/NOAAMonitorNMS | SF, 17M | CC BY [read] (USS Monitor 2015 model is CC BY-ND, not downloadable) | no |
| Sequoia Vent, 30+ m hydrothermal chimney | Hafa Adai vent field, Northern Mariana Islands; no coordinates; Marianas Trench Marine National Monument area [read] | not stated | Ocean Exploration Trust, E/V Nautilus NA171, ROV Hercules, 2025 [read]; method not stated in the text | a4d2eac3474e42d095a54478f0f7b038 | SF, 1.0M | CC BY [read] | Mariana region (not Challenger Deep) |
| OET others: I-401 submarine 5in deck gun; coral on ancient reef; basalt walls | NA156 [read] | not stated | OET; "552 images, RealityCapture" for the reef piece [read] | sketchfab.com/EVNautilus | SF, 0.3-23M | CC BY [read] | no |
| Sur Ridge coral rock, deep coral | off Monterey Bay, California; no coordinates [read] | about 1,200 m [read] | MBARI, ROV Doc Ricketts, about 7,500 images, 2018 [read] | 31b2cad34ff24b2f87dd52867caf789a | SF, 5.0M | CC BY [read] | no |
| Linda Rose, fishing vessel wreck | off Pismo Beach, California [read]; recent loss, owner/crew history unknown | 422 m [read] | MBARI, ROV Doc Ricketts dive 1214, 2019 [read] | e8cd4cfbfe5e44c79ccd7a7b1f01d86d | SF, 5.0M | CC BY [read] | no |
| Whale falls (Rosebud, off San Diego; Davidson Octopus Gardens); small vent off San Diego (1.5 m) | California [read] | not read | MBARI; OET imagery for Davidson, 2019-2020 [read] | 1169b9e6f7fe46a2bcd4978026b42386 ; 1f3e23b319734019a3d5f251ea43975a ; c21bcda1a2c04452a72ea4bf5c525dab | SF, 4-5M | CC BY [read] | no |
| Galapagos_3D, seven 10x10 m coral reef plots incl. Darwin (Wellington Reef) and Wolf | Galapagos; no coordinates in the record; Marine Reserve [read] | Darwin 15 m, Wolf 12 m, others 5-12 m [read] | Yuval, Teran et al., Charles Darwin Foundation; diver photogrammetry; 2025 [read] | zenodo.org/records/14914807 ; mdpi.com/2072-4292/17/11/1831 | FinalPointClouds.zip 352 MB: coloured-or-not PLY per site, 37-73 MB (listing [read]; colour not checked). dataset.zip 2.2 GB: contents not listable; textured mesh NOT confirmed | `cc-by-4.0` [read] | YES: Darwin and Wolf |
| Heron Island reef (Pam's Point), and One Tree Island reef B10 | southern Great Barrier Reef; named, no coordinates; marine park [park status not read] | not stated | R. Ferrari, University of Sydney, Jan 2016; J. Turnbull, 2023 [read] | 92e4233858c04e03b264e9598ac7d3cd ; a4334470bf9047edad8358475f10ff18 | SF, 8.6M / 1.0M | CC BY [read] | GBR region, not the ribbon reefs |
| Axial Seamount rift zones, 1 m bathymetry (terrain, not a textured model) | NE Pacific, Juan de Fuca Ridge | not read | MBARI mapping AUVs, 2011-2021 [read] | marine-geo.org/doi/10.60521/332556 | netCDF grid (ASCII: .../332557 [snippet]); size not stated. Would become Cesium terrain or 3D Tiles | `Creative Commons Attribution 4.0 International (CC BY 4.0)` [read]; summit grid is CC BY-NC-SA 3.0 [snippet] | no |
| White Seal-Hound vent | Milos shelf, Aegean; 36.699630 N, 24.591470 E [read] | about 185 m [read] | Marcon and Buhring, ROV SQUID video, Meteor M192/2, 2023; published 2025 [read] | doi.pangaea.de/10.1594/PANGAEA.974816 | OBJ + PNG, DEM and orthomosaic GeoTIFF; sizes not stated | `CC-BY-SA-4.0` [read]: share-alike on adaptations | no |
| MV Rainbow Warrior, scuttled wreck | Cavalli Islands, New Zealand [read] | not read | GIRT Scientific Divers, survey 2019 [read] | f0d5afbbf7884297b9a5ed52eea028e1 | SF, 1.2M | CC BY [read] | no |
| Nemesis, artificial reef (trawler sunk 2013) | 1 km off Protaras, Cyprus [read] | not read | uploader imadfarhat, 2021; method not stated [read] | b3f085aaf2f5498b85133d7d08f70bad | SF, 0.7M | CC BY [read] | no |
| Planes and details on USS Saratoga, aircraft wrecks | Bikini Atoll (nuclear test site, World Heritage [not read]) | not read | uploader "wrecksploration", 2023; method not stated | 7c5bdffccba34129b7d85d9587fcb992 and others | SF, 0.3-0.8M | CC BY [read] | no |
| Emergence du Ressel, underwater cave (FRESHWATER, not ocean) | Lot, France [read] | not read | underwaterphotogrammetry.org, 2026 [read] | ecf573b3fc2b4a7d960ef1b99ff17dbd | SF, 0.5M | CC BY [read] | no |

## Candidates that need permission

| Name | Facts | Licence as found |
|---|---|---|
| SS Thistlegorm | Red Sea, 15-25 m dive depth (holger.buss text) [read]. (a) Thistlegorm Project / Simon Brown (deep3d.co.uk), field work 30 Jun-6 Jul 2017, on Sketchfab under simonbrown and risingfromthedepths (uid d0dd1b0a2d1c4cffb8d91ca82de26b0c, 3.2M faces, many interior parts) [read]; (b) Holger Buss, 2022, e01cfa3ce8034f0faf87cd6c529a64af, 6.7M [read] | (a) no licence, view only; site: `All content copyright The Thistlegorm Project 2017.` contact <info@thethistlegormproject.com> [read]. (b) Sketchfab `Standard`, not downloadable; he sells files [read/snippet] |
| Thunder Bay NMS wrecks (Pewabic, Norman, Montana and about 20 more) | Lake Huron (freshwater). Pewabic 165 ft, N44 57.890 W83 06.236 published [read] | no licence, view only [read] |
| Lucky Strike, Eiffel Tower chimney | 3D textured OBJ 2 GB, 2015, about 1,700 m, chimney about 20 m tall, Ifremer (Matabos, Arnaubec); position as published is garbled (37.3N 32.3W in text) [read]. seanoe.org/data/00680/79218 ; 2015-2020 series 00853/96475 | `CC BY-NC-ND 4.0` [read]. Unmodified non-commercial display with credit is within it; whether decimating/tiling counts as adaptation needs Ifremer's answer |
| Indian Ridge vent chimney | -26.15, 71.43, 3,659 m [read] | data CC BY 4.0, but the PLY mesh is `available on request` [read]. PANGAEA.896160 |
| Curtin HIVE: HMAS AE1 (war grave, off Rabaul), Rottnest wrecks, Bikini Avenger, Chuuk aircraft | photogrammetry [read] | no licence, view only [read] |
| Historic England HMS Falmouth (multibeam), CISMAS Isles of Scilly multibeam, Maritime Archaeology Trust | North Sea / UK | no licence, view only [read] |
| OET seamount models (Vailulu'u summit about 600 m, Malulu, Muli, Tutuila ridge) | American Samoa [read] | no licence, view only, although other OET models are CC BY [read] |
| GEOMAR NE Lau Basin vent field model (Schmidt Ocean Institute cruise) | Tonga; page calls it `open-access`, gives no download or licence [read] schmidtocean.org/?p=10433 | ask GEOMAR (T. Kwasnitschka) |
| Mexican cenotes (arqsub.mx), Scedro Roman wreck (M. Milka), B-17 off Vis (B. Kagan Schott) | view only [read] | no licence |
| NOAA 15 models (incl. Muskallunge) | see NOAA note: 3D Tiles already stream; no licence statement | ask <archaeology.oceanexploration@noaa.gov> |

Also seen, weaker: USGS Honolii (Hawaii) reef models, CC BY 4.0, three georeferenced sites, formats and depth not stated [read: usgs.gov/data/3d-reconstructions-three-reef-sites-honolii-hawaii];
St John (USVI) reef quadrats 0.25 m2 each, CC BY 4.0, PLY, 29.9 GB [read: zenodo.org/records/7487349]; Soneva Maldives reef plots, CC BY 4.0, point clouds and Gaussian splats, 144 GB, no mesh [read: huggingface.co/datasets/wildflow/soneva-corals].

## 1. Shortlist, ranked by readiness

1. Benwood, Florida Keys, about 10 m: CC BY, documented survey, well-known dive site, moderate size.
2. Sequoia Vent, Mariana (western Pacific), deep: CC BY, 1M faces, the only ready vent with a story; depth and position to be found.
3. Sur Ridge coral rock, California, 1,200 m: CC BY, deep coral, documented.
4. USS Tarpon, North Carolina, 41 m: CC BY, NOAA page to link.
5. Heron Island reef, Great Barrier Reef, shallow: CC BY, the easiest reef mesh; needs a position.
6. Darwin and Wolf reef plots, Galapagos, 12-15 m: CC BY and matches the mock-up; ranked here because only point clouds are confirmed.
7. Linda Rose, California, 422 m: CC BY, mid-depth wreck (swap for San Pedro 1733, Florida, if an archaeological site is preferred).
8. Saratoga aircraft, Bikini (central Pacific): CC BY, the aircraft item; uploader provenance thin.
9. Axial Seamount 1 m grid, NE Pacific: CC BY, the seamount/vent terrain; needs grid-to-terrain work.
10. White Seal-Hound vent, Mediterranean, 185 m: ready OBJ with coordinates; CC BY-SA.
Next, by permission: Thistlegorm (the Red Sea place), Lucky Strike.

## 2. Mock-up places

| Place | Usable model |
|---|---|
| SS Thistlegorm | exists, not openly licensed: permission or embed |
| USS Muskallunge | NOAA 3D Tiles (ask NOAA) |
| Great Barrier Reef ribbon reefs | none found; Heron / One Tree Island reefs (southern GBR) are CC BY |
| Cocos Island | none found |
| Darwin and Wolf | yes: Galapagos_3D, CC BY 4.0 (point clouds confirmed, mesh not) |
| Lucky Strike | yes but CC BY-NC-ND 4.0 |
| Challenger Deep | no survey model; Five Deeps 75 m grid at BGS, licence unclear [snippet]; a Sketchfab "Challenger Deep (MapBox Outdoors)" is derived map data, CC BY-NC-SA. Sequoia Vent is elsewhere in the Marianas |
| Strait of Gibraltar | none found (a wreck study in the Bay of Algeciras, mdpi.com/2077-1312/11/7/1339, no model download seen [snippet]) |
| Other regions.py regions (Adriatic, Azores, Raja Ampat, Fiji, Coral Triangle, Mexico, Ningaloo, Dogger) | not searched region by region; seen: view-only Croatian wrecks (Adriatic), Sipadan "Turtle Tomb" cave wall (no licence), Lucky Strike (Azores) |

## 3. Permission requests

Thistlegorm Project (and/or Holger Buss); NOAA Ocean Exploration (files, licence, coordinates); Ifremer (Lucky Strike adaptation and tiling);
Thunder Bay NMS; Curtin HIVE; Historic England; OET (seamount models, depths/positions); GEOMAR (Lau Basin); PANGAEA.896160 authors (mesh); Charles Darwin Foundation (confirm mesh and coordinates).

## 4. Not covered

- Cesium ion public assets and Asset Depot: not checked.
- Smithsonian 3D: only coral specimen models seen on Sketchfab; si.edu 3D not searched. Wessex Archaeology: first 24 by likes were land finds; full account not paged.
- The Hydrous, 3DEEP accounts, Black Sea MAP, Schmidt Ocean Institute, 100 Island Challenge: account-name queries returned nothing (guessed handles, not proof of absence); their own sites were not opened.
- Sketchfab: top 24 per query only; long tail not paged. Fab, OpenHeritage3D, Europeana, Italian/Greek/Israeli/Japanese agencies, non-English searches: not searched.
- Underwater habitats and observatories: one web search, nothing found. Blue holes: one search, Great Blue Hole sonar model seen in press only, no download or licence.
- Cocos Island, ribbon reefs: Sketchfab search plus (Cocos) one web search; no direct contact with park bodies or dive operators.
- No model was opened visually or downloaded: quality, texture, scale, orientation and actual file formats are unverified.
- Uploader rights (especially individual Sketchfab accounts) not verified beyond the licence label.
- Depths and positions marked "not read"/"not stated" above.
