# NOAA Ocean Exploration: photogrammetry models and other resources for Bathys

Method: curl and page text of oceanexplorer.noaa.gov, the WordPress REST API and the Construkted tileset JSON files. No file was downloaded beyond tileset.json headers/metadata. Not verified: the licence terms of Construkted Reality itself, GLB export availability, and the contents of NCEI services (not opened).

## 1. Photogrammetry models

Index: <https://oceanexplorer.noaa.gov/photogrammetry/> (15 items; 12 on page 1, 3 on `?pg=2`). Per-model URL is `https://oceanexplorer.noaa.gov/photogrammetry/<slug>/`.

Publishing: NOT Sketchfab. Each page embeds an iframe from Construkted Reality (`https://construkted.com/embed/<id>/`), a CesiumJS viewer (Cesium 1.143 in the embed). Each asset is a Cesium 3D Tiles tileset (`asset_type: polygon-mesh`, converted with UltraMesh) served from public Wasabi S3: `https://s3.us-east-2.wasabisys.com/construkted-assets/<id>/tileset.json` (HTTP 200 without auth, checked for Akagi: `Content-Length 244873`, `b3dm` tile content). Bathys already runs CesiumJS, so these tilesets can in principle be loaded with `Cesium3DTileset.fromUrl`. This is an inference from the open URL, not a documented NOAA offer; ask NOAA before hot-linking or mirroring.
Downloads: the pages list "Available File Exports/Location/POC: <archaeology.oceanexploration@noaa.gov>", i.e. native files (glTF/OBJ/PLY) are by request, no public download link. The Construkted asset page exposes a "Download Access" Public/View Only setting; I did not see which is set for these assets. File sizes are not stated. Polygon counts are not stated on the NOAA pages; the tileset.json `originalData` gives them (below). All pages state "Published September 23, 2025" unless noted. Every page carries a Site Metadata / Dive Metadata / Model Metadata block, a gallery of stills, and a SeaTube annotated-video link.

Coordinates: none are given on any page (Location is a region name only). Wreck positions of sensitive sites are withheld; a place pin would need the NCEI expedition data or a NOAA contact.

| Model | What | Location (as stated) | Depth | Expedition / dive / date | Faces (tileset) | Textures | Slug / Construkted id |
|---|---|---|---|---|---|---|---|
| USS Yorktown (CV-5) 2025 | Aircraft carrier, built 1936, sunk 7 Jun 1942; 246.7 x 26.2 m | Hawai'i | 5 km | EX2503 Beyond the Blue: Papahanaumokuakea ROV and Mapping, Dives 06+07, 19-20 Apr 2025, ROV Deep Discoverer; published 10 Mar 2026; 10,041 images | n/a (tileset.json not JSON) | n/a | uss-yorktown-cv-5-2025 / a0qdtmx4olc |
| USS Yorktown (CV-5) Mural | Mural on the hull from 504 images, Reality Capture, by Phil Hartmeyer | Hawai'i | 5 km | EX2503 Dive 6, 19 Apr 2025 | n/a | n/a | yorktown-mural / a5691nocd84 |
| USS Yorktown (CV-5) 2023 | Same wreck, 2023 survey; 9,819 images, 82 h processing | Hawai'i | 5 km | NA154 Ala 'Aumoana Kai Uli (Ocean Exploration Trust, E/V Nautilus), dive T1001, 9 Sep 2023, ROV Atalanta | 3,112,700 | 7 | yorktown / aom5meytdnz |
| Akagi | Japanese carrier, built 1927, scuttled 5 Jun 1942; 261.2 x 31 m; 9,097 images, 64 h | Hawai'i, Papahanaumokuakea | 5 km | NA154, T1002, 10 Sep 2023 | 4,272,322 | 10 | akagi / a8t22vg7kun |
| Kaga | Japanese carrier, built 1928, sunk 4 Jun 1942; 238.5 x 31.7 m; 20,946 images, 78 h | Hawai'i | 5 km | NA154, T1003, 12 Sep 2023 | 6,154,624 | 8 | kaga / ax4us11pjps |
| USS Baltimore (C-3) | Cruiser, built 1888, scuttled 22 Sep 1944; 102 x 14.9 m; 13,015 images | Hawai'i | 537 m | EX1708 Deep-Sea Symphony: Musicians Seamounts, dive 22, 29-30 Sep 2017, Deep Discoverer | 6,480,787 | 4 | uss-baltimore / an1180bgsqh |
| USS S-19 (SS-124) | Submarine, built 1920, sunk 18 Dec 1938; 66.8 m | Hawai'i | 414 m | EX1504L3 2015 Hohonu Moana Leg 3, dive 07, 3 Sep 2015 | 3,563,892 | 2 | uss-s-19 / a1ra2shfdez |
| Japanese midget submarine HA-16 | Type A Ko-hyoteki, 23.9 m, sunk 7 Dec 1941 | South of Oahu | 500 m | EX1608 Shakedown, Calibration and Testing, Main Hawaiian Islands, dive 06, 7 Dec 2016 | 1,247,959 | 5 | ha-16 / a17en0zgozs |
| Japanese midget submarine HA-20 | Type A Ko-hyoteki, 23.9 m | South of Oahu | 400 m | EX1608, dive 05, 7 Dec 2016 | 1,299,198 | 2 | ha-20 / aooq0hjbh3b |
| USS Muskallunge (SS-262) | Submarine, built 1942, sunk 9 Jul 1968 (target); bow ~60 m, stern ~30 m | Mid-Atlantic Canyons | 635 m | EX2103 2021 ROV Shakedown, dive 11, 26 Jun 2021 | 5,600,473 | 3 | muskallunge / adxpborbdog |
| Industry (BOEM Wreck Site 15563) | Probable whaling brig, built 1816, sunk 26 May 1836; ~22 x 7 m | Northern Gulf of Mexico | 1,845 m | EX2201 2022 ROV and Mapping Shakedown, dive 02, 25 Feb 2022 | 1,269,187 | 1 | industry / ah6feq1b61w |
| BOEM Wreck Site 15377 | Wooden ship, post-1830; 32 x 10 m | Gulf of Mexico | 700 m | EX1711 Gulf of Mexico 2017, dive 07, 9 Dec 2017 | 3,251,403 | 1 | boem-15377 / at2885l1466 |
| Vernon Basin Shipwreck | Wooden ship, date unknown; ~37.8 m | Gulf of Mexico, Florida escarpment | 560 m | EX1902 Shakedown and Sea Trials 2019, dive 03, 16 May 2019 | 4,420,359 | 1 | vernon / agqb2llqioa |
| Bell P-39Q Airacobra #42-21226 | USAAF fighter lost 11 Apr 1944; 9.2 x 10.4 m; 438 stills by diver Phil Hartmeyer | Lake Huron off Port Huron, Michigan | 10 m | "Aviators Down" (project P761_00003), 4 Aug 2023, no ROV | 2,103,934 | 1 | p39q / ah9tooshsxa |
| Northerner | Wooden schooner (steamer-era), built 1850, sank 29 Nov 1868; 81 ft | Lake Michigan, Wisconsin Shipwreck Coast NMS | 135 ft | "Exploring Wisconsin Shipwreck Coast National Marine Sanctuary at Scale", HROV dive 1, 4 Aug 2025, Saab Sabertooth; 1,670 stills; published 18 Dec 2025 | n/a | n/a | northerner / aum6xt65qay |

Face counts are the pre-tiling `originalData.numFaces` from each tileset.json (millions of triangles, 4k+ textures totalling 0.27 to 2.7 gigapixels): far too heavy for direct glTF use; as 3D Tiles they stream. n/a: that tileset.json did not parse as JSON in my fetch; not investigated.
Coverage note: Yorktown, Akagi, Kaga (Midway wrecks) are in Papahanaumokuakea Marine National Monument; the 2023 models were made with Ocean Exploration Trust data.

## 2. Other resources

| Resource | URL | Format | Licence as stated | Fit in Bathys |
|---|---|---|---|---|
| WordPress REST API | <https://oceanexplorer.noaa.gov/wp-json/wp/v2/> | JSON, open, no auth; `X-WP-Total` header gives counts | none stated on the API; content falls under the media-kit rules below | Ingest source for Atlas/Library metadata. Post types and counts (2026-12-24): expedition 132, expedition-feature 484, multimedia 4,781, media 13,236, news 123, lesson 26, ocean-fact 84, fact-sheet 26, dive-deeper 24, education 16, map 29, social-media-feature, page, post. Taxonomies: location (Arctic, Atlantic, Great Lakes, Gulf of America/Caribbean, Pacific), topic (17: Corals 527, Maritime Heritage 341, Seafloor Mapping 338, Underwater Robots 550...), noaa-year, grant, grade, dive (179 empty terms "Dive 01"...), news-category. Content sits in ACF `acf.blades`, so `content.rendered` is thin; multimedia has `acf.credit`, `acf.type`, `acf.downloads`, `acf.video` |
| Expedition pages | e.g. <https://oceanexplorer.noaa.gov/expedition/ex2503/> ; API `/wp-json/wp/v2/expedition` | HTML + JSON | see media kit | Mission entries in Atlas (EX id, ship, dates, region); expedition pages link NCEI data (`https://www.ncei.noaa.gov/waf/okeanos-rov-cruises/ex2503`) and summary maps |
| Multimedia library | <https://oceanexplorer.noaa.gov/multimedia/> (4,781 items, filter by topic/type/year) ; API `/wp-json/wp/v2/multimedia` | JPG, video | "For images and videos posted on this website, we ask that you include the credit information included in the caption... please credit NOAA Ocean Exploration (preferred) or NOAA." | Species/place hero images, tour stills. Per-item `acf.credit` is the credit line to carry. Most underwater images are 1920x1080, 72 dpi |
| Ocean Exploration Video Portal | <https://www.ncei.noaa.gov/access/ocean-exploration/video/> (linked from media kit; not opened) | Video previews, low-res and ProRes download, dive summaries | "All video on the portal is in the public domain and should be credited to NOAA Ocean Exploration." | Tour clips, species footage, dive summary links (Library link). ProRes only on request to the portal, 2-3 months after cruise |
| NCEI Ocean Exploration Data Atlas | <https://www.ncei.noaa.gov/maps/ocean-exploration-data-atlas/> (linked from expedition page; not opened) | Web map | not checked | Library link; check for tile/feature service before using as a data layer |
| Data and Products | <https://oceanexplorer.noaa.gov/data/> , `/data/access/` , `/data/publications/` | Pages leading to NCEI/NOAA Central Library | "freely available to the public through ... NOAA's National Centers for Environmental Information" | Multibeam bathymetry and ROV data layers (via NCEI, not on this site); not evaluated |
| Benthic Deepwater Animal Identification Guide | <https://oceanexplorer.noaa.gov/data/animal-guide/> | Page collection of in situ ROV images, Hawaiian Islands and Johnston Atoll | not checked per image | Species Atlas entries (taxonomic reference) |
| Maps (29 `map` posts) | e.g. <https://oceanexplorer.noaa.gov/map/ex2606-2026-american-samoa-rov-mapping-exploration/> ; `/map/a-look-back/` | Interactive map pages (embed type not identified) | not checked | Places of interest, expedition tracks. Page body is JS-rendered; data source not identified |
| Expedition summary maps | e.g. `/wp-content/uploads/2025/03/map-btb-24-summary-hires.jpg` | JPG | NOAA credit | Place tier-1 context maps |
| Ocean Facts (84) | <https://oceanexplorer.noaa.gov/ocean-facts/> ; `/ocean-fact/<slug>/` ; API `ocean-fact` | HTML | see media kit | Science chapters/explainers (e.g. "How does NOAA deliver live video from ship to shore?") |
| Technology pages | <https://oceanexplorer.noaa.gov/technology/> ; `/technology/rovs/` ; `/technology/underwater-robots/` ; `/technology/photogrammetry/` | HTML | credit lines per image, e.g. "Credit NOAA Ocean Exploration, Seascape Alaska" | Science chapters on ROVs, AUVs, mapping, photogrammetry; Atlas entries for Deep Discoverer, Seirios, Okeanos Explorer |
| NOAA Ship Okeanos Explorer | <https://oceanexplorer.noaa.gov/okeanos/> | HTML | NOAA | Atlas research-asset entry (status shown: In Port, Honolulu, after EX2701 2026 Technology Demonstration) |
| Education: lessons (26), education themes (16), fact sheets (26), Dive Deeper (24) | <https://oceanexplorer.noaa.gov/discover/educators/> ; API `lesson`, `education`, `fact-sheet`, `dive-deeper` | HTML, PDF | not checked per item | Library links; lesson text can inform Science chapters (rewrite, do not copy without checking each credit) |
| Live video | <https://oceanexplorer.noaa.gov/live/> currently redirects to an expedition-feature page, not a stream page | HTML/streams | "When NOAA Ship Okeanos Explorer is underway ... this page will broadcast live video streams" | Library link only; ship in port now |
| Archive (pre-2019) | <https://archive.oceanexploration.noaa.gov> / <https://archive.oceanexplorer.noaa.gov/> | HTML | not checked | Older expeditions, Library link |
| Okeanos live operations map | not found. No page by that name located on the site | | | Not covered: searched menu links and `/map/` posts only |
| Posters, infographics | not found as a distinct collection; multimedia library has Wallpaper media type | | | Not covered |
| Shipwreck and coral collections | Topic taxonomy: Maritime Heritage (341 items), Corals (527) | via API `topic` filter | see media kit | Filtered API pulls for Atlas place/species seeds |

## 3. Licence notes (quotes)

Media kit <https://oceanexplorer.noaa.gov/about/media-kit/> :

- "For images and videos posted on this website, we ask that you include the credit information included in the caption associated with each image or video. If space is limited, please credit NOAA Ocean Exploration (preferred) or NOAA."
- "A limited number of images and videos posted on the website are copyrighted. If the image caption includes the word 'copyright,' additional permissions are required for use."
- "All video on the portal is in the public domain and should be credited to NOAA Ocean Exploration." (Video Portal only)
- "Most underwater images collected during Okeanos Explorer expeditions are only available at 72 dpi, 1920x1080."
- Contacts: <ocean-explore-comms@noaa.gov> (media), <archaeology.oceanexploration@noaa.gov> (model files).

Disclaimer <https://oceanexplorer.noaa.gov/disclaimer/> : "Many authors have contributed content to this website." Views are the authors' own; external links are not endorsed.

Photogrammetry models:

- No licence statement was found on the photogrammetry pages. The site does not use the words "public domain" for the models. Credits are per-model: "Model created by Raymond Phipps, NOAA Ocean Exploration explorer-in-training"; "Model courtesy of NOAA Ocean Exploration, 2025 Beyond the Blue/Raymond Phipps"; Yorktown 2023, Akagi, Kaga: "Image courtesy of NOAA Ocean Exploration/Ocean Exploration Trust, Ala 'Aumoana Kai Uli expedition"; Northerner: "Model courtesy of Hibbard Inshore/NOAA" (a contractor, model developed by Hibbard Inshore); Mural: "developed by Phil Hartmeyer, NOAA Ocean Exploration".
- Historical photos on the pages (e.g. Akagi 1941 at sea) are "Image courtesy of Naval History and Heritage Command", a separate US Navy source; check before reuse.
- Not Sketchfab, so no CC BY or Sketchfab licence field exists. Construkted Reality hosts them under the account `archaeology.oceanexploration`; I did not read Construkted's own terms.

Restrictions and watch list:

- Ocean Exploration Trust (nonprofit partner) content: the 2023 Yorktown/Akagi/Kaga models use OET/E/V Nautilus data, credited "NOAA Ocean Exploration/Ocean Exploration Trust". It is not stated whether OET holds any rights; treat as "to verify" with NOAA before shipping.
- Hibbard Inshore (Northerner) is a contractor; the NOAA credit may or may not make it US government work. To verify.
- Any item with "copyright" in the caption, plus third-party partner images (Naval History and Heritage Command, BOEM, Thunder Bay NMS), carries its own terms.
- NOAA/NOAA Ocean Exploration logos: not in scope for reuse; none should appear in Bathys.
- Video with music: not assessed; produced videos on the site may carry soundtrack licences. Raw ROV video from the Video Portal is the safe set.
- Hot-linking the Wasabi tilesets: no terms found; mirror only with written OK.
- Lessons, fact sheets, Dive Deeper, animal guide: per-item credits not checked.
- Wreck coordinates: not published on photogrammetry pages; war graves (Yorktown, Akagi, Kaga, midget submarines) call for respectful presentation.

## 4. Top 10 to bring in first

1. USS Yorktown (CV-5) 2025 model + EX2503 expedition: newest, best-documented, and the Highlights-on-Globe "wreck" hero; deepest tier at 5 km.
2. USS Baltimore (C-3), EX1708, 537 m: shallow enough for a good globe/tour story, 6.5M faces so needs 3D Tiles streaming.
3. Akagi and Kaga models: pair for the Midway tour, with the Naval History image credits cleared.
4. USS Muskallunge (635 m): Mid-Atlantic Canyons, modest size, clear provenance (EX2103).
5. P-39Q Airacobra (10 m, Lake Huron): a diver-captured, small, clean 3D deepest tier showing the Great Lakes.
6. HA-16 and HA-20 midget submarines: short 1.2M-face models, a Pearl Harbor-adjacent story with exact depth.
7. NOAA Ocean Exploration REST API (`/wp-json/wp/v2/expedition`, `multimedia`, `ocean-fact`): bulk, structured source for Missions, credits (`acf.credit`) and Ocean Facts.
8. Video Portal clips (NCEI): the only stated public-domain video; for tours and species entries.
9. Technology pages (ROVs, underwater robots, photogrammetry, telepresence fact): direct input to Science chapters and to Deep Discoverer/Seirios/Okeanos Explorer Atlas entries.
10. Benthic Deepwater Animal Identification Guide: ready taxonomic image set for Species Atlas entries (after checking per-image credits).

Follow-ups for a human: email <archaeology.oceanexploration@noaa.gov> asking for native exports, coordinates and licence confirmation for the 15 models; check NCEI Data Atlas for a service endpoint.
