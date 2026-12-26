# Reef list for bleaching alerts, and the licence of reference-checked drawings

All pages read 26 December 2026. Text in quotation marks or block quotes is from the source. Everything under "Reading" is mine and is not legal advice.

---

## Part 1. Reef lists

### Short answer

- **Usable under CC BY-compatible terms:** NOAA CRW Regional Virtual Stations, GeoNames, Marine Regions, Natural Earth, Wikidata.
- **Not usable:** UNEP-WCMC WCMC-008 (non-commercial, no redistribution).
- **Unclear, do not rely on without written permission:** Allen Coral Atlas, WRI Reefs at Risk, ReefBase, the PANGAEA reef island database.
- **Recommendation:** use the CRW station file for the alerts. It already holds names, outlines, marker points and the current alert values. For named individual reefs, add GeoNames or Marine Regions.

### 1.1 NOAA Coral Reef Watch, 5 km Regional Virtual Stations

**Contents**

- 214 unique station names. The product page says "219 Station Total (with 5 duplicated Stations in overlapping regions)".
- GeoJSON: <https://coralreefwatch.noaa.gov/product/vs_v3/vs_polygons.json> . 5,806,655 bytes, 428 features (a marker point and a Polygon or MultiPolygon per station). Properties include `name`, `date`, `sst`, `ssta`, `hs`, `dhw`, `alert`.
- Spreadsheet of names and marker points: <https://coralreefwatch.noaa.gov/product/vs/CRW_RVS_Name_and_Marker_Location.xlsx> (17 KB).
- Per-station time series as ASCII text (`/product/vs/data/<station>.txt`); Google Earth KMZ.
- These are jurisdiction regions (for example "Aruba, Curacao, and Bonaire"), not individual reefs.

**Terms** (<https://coralreefwatch.noaa.gov/satellite/docs/recommendations_crw_citation.php>)

> NOAA Coral Reef Watch (CRW) data posted on the internet are freely available to the public. All content on this website is considered to be in the public domain and may be distributed freely. We rely on the ethics and integrity of the user to ensure that the source of data and products is appropriately cited and credited. Credit and courtesy should be given to "NOAA Coral Reef Watch".

STAR disclaimer linked from CRW (<https://www.star.nesdis.noaa.gov/star/productdisclaimer.php>):

> Users are free to use the images or information hosted on this site as they wish, as long as credit is given to the NOAA / NESDIS Center for Satellite Applications and Research.

<!-- a separate quotation -->

> Data and images hosted on the STAR webservers are not official NOAA operational products

**Display / derived data / commercial:** yes / yes / yes on the wording above.
**Attribution:** "NOAA Coral Reef Watch"; the STAR page also names "NOAA / NESDIS Center for Satellite Applications and Research". Give both.

**Caveats**

- The product is labelled "experimental".
- Alert levels on station pages lag the current scale. <https://coralreefwatch.noaa.gov/product/ge/index.php> says: "Alerts displayed on individual Regional Virtual Station (RVS) and Single-Pixel Virtual Station pages still use the heritage bleaching alert level system (which extended to Bleaching Alert Level 2)." It advises deriving levels 3 to 5 from the time series HotSpot and DHW values. I did not check whether the JSON `alert` field is capped the same way. **Check this before building on that field.**
- The station design used a reef mask built from, among others, "the Millennium Coral Reef project maps" and "UNEP-WCMC's World Atlas of Coral Reefs" (<https://coralreefwatch.noaa.gov/product/vs/description.php>). NOAA declares its content public domain; I found no statement addressing those inputs. The outlines are 5 km grid regions, not the source reef polygons.

### 1.2 UNEP-WCMC Global Distribution of Coral Reefs (WCMC-008), v4.1

**Contents**

- Point layer: 925 features, all with a name (samples: "Punta Conejo", "Isla Magdalena").
- Polygon layer: 17,504 features. 2,925 have a `name` other than "Not Reported" or empty, but sampled values include "0", so real names are fewer.
- Feature service exports shapefile, GeoJSON, KML, CSV and others. Download size: not determined.
- Service: <https://data-gis.unep-wcmc.org/server/rest/services/HabitatsAndBiotopes/Global_Distribution_of_Coral_Reefs/FeatureServer>

**Terms on the dataset item** (<https://data-gis.unep-wcmc.org/portal/sharing/rest/content/items/0613604367334836863f5c0c10e452bf?f=json>)

> UNEP-WCMC General Data License (excluding WDPA). See <https://www.unep-wcmc.org/en/general-data-license> and `www.unep-wcmc.org/policies`. For commercial use, please contact `businesssupport@unep-wcmc.org`. 1) Adhere to terms and conditions of access, 2) acknowledge the source appropriately, 3) do not re-distribute part or all of data without contacting UNEP-WCMC.

**Licence** (<https://www.unep-wcmc.org/en/general-data-license>, "Last Updated: 21/07/2014")

> Neither (a) the Data nor (b) any work derived from or based upon it ("Derivative Works") may be put to Commercial Use without the prior written permission of the Director of UNEP-WCMC. For the purposes of these Terms and Conditions, "Commercial Use" means a) any use for profit, or b) any use by an individual or entity operating within or on behalf of or to the benefit of or to assist the activities of any entity other than a not-for-profit organisation.

<!-- a separate quotation -->

> The Data may not be sub-licensed in whole or in part including within Derivative Works without the prior written permission of the Director of UNEP-WCMC. You may not redistribute the Data in whole or in part by any means including (but not limited to) electronic formats such as web downloads, through web services, through interactive web maps that grant users download access, KML Files or through file transfer protocols.

<!-- a separate quotation -->

> You may publish the Data in whole or in part, including on-line, providing (a) the Data are not downloadable and (b) the appropriate proper attribution is clearly visible

The same clause also requires the latest version, a visible year of release, a link to `www.unep-wcmc.org`, notification for global-scale analysis, and two free copies of published material.

**Display / derived / commercial:** yes if not downloadable / no redistribution / no.
**Attribution:** "UNEP-WCMC, WorldFish Centre, WRI, TNC (2021). Global distribution of coral reefs, compiled from multiple sources including the Millennium Coral Reef Mapping Project. Version 4.1, updated by UNEP-WCMC. Includes contributions from IMaRS-USF and IRD (2005), IMaRS-USF (2005) and Spalding et al. (2001). Cambridge (UK): UN Environment Programme World Conservation Monitoring Centre. Data DOI: <https://doi.org/10.34892/t2wk-5t34>"

**Reading:** not compatible with CC BY 4.0.

### 1.3 Allen Coral Atlas

**Contents:** 5 m benthic and geomorphic vector maps, reef extent, bathymetry, turbidity, imagery. Areas over 100 km² need a free account. No reef names that I saw. Feature count and global size: not determined.

**Data statement** (<https://allencoralatlas.org/resources/>)

> Allen Coral Atlas maps, bathymetry and map statistics are © 2018-2026 Allen Coral Atlas Partnership and Arizona State University Center for Global Discovery and Conservation Science and licensed CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>)

<!-- a separate quotation -->

> The Satellite Coral Reef Mosaic is © 2021 Planet Labs and licensed CC BY-SA-NC 4.0

Same page:

> Reproduction or publication of the entire global dataset of habitat maps is prohibited without the prior written consent of the Allen Coral Atlas leadership team at Arizona State University.

**Site terms** (<https://allencoralatlas.org/tou/>, "Last updated: February 1, 2021")

> Unless otherwise agreed in writing by ASU, the Site and Site Content is for your personal and non-commercial use only.

Among the things a user warrants not to do:

> Copy, distribute, transmit, display, perform, reproduce, publish, license, create derivative works from, transfer or sell any Site Content, without ASU's prior written consent

<!-- a separate quotation -->

> Use any robot, spider, site search/retrieval application or other automated device, process or means to access, retrieve, scrape or index any portion of the Site

The Earth Engine catalogue lists the terms as "CC-BY-4.0" (<https://developers.google.com/earth-engine/datasets/catalog/ACA_reef_habitat_v2_0>).

**Reading:** CC BY 4.0 is stated for the maps, but the ban on publishing the whole global set and the non-commercial site terms contradict it. Not clean. A written answer from the Atlas would settle it.
**Not opened:** an actual download package and any licence file inside it.

### 1.4 ReefBase and the Millennium Coral Reef Mapping Project

- **ReefBase:** <http://www.reefbase.org/gis_maps/datasets.aspx> did not resolve (DNS failure). A search result (not the page) says it offered about 10,000 reef location points under a "ReefBase Data License". **I did not read that licence.**
- **Millennium:** <https://imars.usf.edu/millennium-corals/> says the data "is compiled by the UNEP World Conservation Monitoring Centre (UNEP-WCMC) and the WorldFish Centre" and points to the UNEP-WCMC download. It gives a citation format and no licence that I found. In practice 1.2 applies to the global copy.

### 1.5 Others

**GeoNames** (<https://download.geonames.org/export/dump/readme.txt>)
> This work is licensed under a Creative Commons Attribution 4.0 License, see <https://creativecommons.org/licenses/by/4.0/> The Data is provided "as is" without warranty or any representation of accuracy, timeliness or completeness.

- Named points. Counted in the current `allCountries` dump: RF 10,688; RFU 645; RFC 314; ATOL 305; RFX 12 (11,964 total; 4,535 have "Reef" or "reef" in the primary name). Tab-delimited; full zip 423 MB.
- Includes rocky and temperate reefs and does not say which are coral. Needs filtering (for example, inside CRW station polygons).

**Marine Regions gazetteer** (<https://marineregions.org/disclaimer.php>)
> Marine Regions' products have been licensed under CC-BY since Maritime Boundaries version 11 (2019). Please contact us for other uses of the Licensed Material beyond license terms. We kindly request our users not to make our products available for download elsewhere

<!-- a separate quotation -->

> Marine Regions is not meant to be used for legal, economical (in the sense of exploration of natural resources) or navigational purposes. It is developed solely for scientific, educational and research purposes.

<!-- a separate quotation -->

> If any of the abovementioned provisions divert from or contradict the provisions of the CC-license in any way, the CC-license provisions prevail.

- 966 records of place type "Reef" via REST (`/rest/getGazetteerRecordsByType.json/Reef/`), JSON, names and points. Not only coral.
- The page does not state the CC BY version. Records name their own source gazetteer.
- Citation: "Flanders Marine Institute (2026): MarineRegions.org. Available online at `www.marineregions.org`. Consulted on 2026-12-26."

**Natural Earth 10m reefs** (<https://www.naturalearthdata.com/about/terms-of-use/>)
> All versions of Natural Earth raster + vector map data found on this website are in the public domain. You may use the maps in any manner
> No permission is needed to use Natural Earth. Crediting the authors is unnecessary.

- 1,043 line features, shapefile, 178 KB zip, **no names** (fields: scalerank, featurecla, min_zoom). "Major coral reefs from WDB2"; the site notes reefs "could use better definition". Good only as a background layer.

**Wikidata** (<https://www.wikidata.org/wiki/Wikidata:Licensing>)
> All structured data (i.e. the main, Property, Lexeme, and EntitySchema namespaces) is released into the public domain under Creative Commons Zero.

- A query for coral reef (Q11292, with subclasses) items with coordinates returned 102.

**OpenStreetMap** (<https://www.openstreetmap.org/copyright>): "licensed under the Open Data Commons Open Database License (ODbL)"; if you alter or build on the data, you "may distribute the result only under the same license". Share-alike on derived databases, so a reef list extracted from it could not be offered under CC BY. Reef counts: not checked.

**WRI Reefs at Risk Revisited** (<https://www.wri.org/data/reefs-risk-revisited>): GIS downloads; I found no licence on the page. WRI's open data page says "Data should be licensed openly for free", which is a principle, not a grant. The metadata files inside the downloads were not opened. The Data Basin copy (<https://databasin.org/datasets/b983863c0a1a41e8839383b40ade437d/>) shows only "Use Constraints: Data set is not for use in litigation..." and no licence. It derives from Millennium data.

**Global Reef Island Database** (<https://doi.pangaea.de/10.1594/PANGAEA.986811>): 34,404 reef islands, not reefs. The record says "Licensing unknown: Please contact principal investigator/authors to gain access and request licensing terms". A search summary claimed CC BY 4.0; the record itself does not.

**Zenodo "Coral Reef Data"** (<https://zenodo.org/records/6394621>): licence id `cc-by-4.0`, XLSX 641 KB, bleaching survey data 2003 to 2016 compiled from another study. Survey sites, not a reef list; file not opened.

### 1.6 Comparison

| Candidate | Geometry, names, count | Licence | Public display | Redistribute derived | Commercial | Fits CC BY |
|---|---|---|---|---|---|---|
| CRW Virtual Stations | polygons + points, 214 named regions | public domain (NOAA statement), credit | yes | yes | yes | **yes** |
| GeoNames reef codes | points, 11,964 named | CC BY 4.0 | yes | yes, attribute | yes | **yes** |
| Marine Regions "Reef" | points, 966 | CC BY (version not stated) | yes | yes, attribute (they ask not to re-host) | yes per CC BY | **yes** |
| Natural Earth reefs | 1,043 lines, unnamed | public domain | yes | yes | yes | **yes** |
| Wikidata | points, 102 | CC0 | yes | yes | yes | **yes** |
| Allen Coral Atlas | polygons, unnamed | CC BY 4.0 vs. restrictive site terms | unclear | whole set prohibited | unclear | **unclear** |
| UNEP-WCMC WCMC-008 | 925 points + 17,504 polygons | UNEP-WCMC General Data License | yes, not downloadable | no | no | **no** |
| OpenStreetMap | not checked | ODbL | yes | under ODbL only | yes | **no** (share-alike) |
| ReefBase | points (unverified) | not read | unknown | unknown | unknown | **unknown** |
| WRI Reefs at Risk | grid / polygons | not found | unknown | unknown | unknown | **unknown** |
| PANGAEA GRID | 34,404 islands | "Licensing unknown" | unknown | unknown | unknown | **unknown** |

---

## Part 2. Drawings checked against CC BY-SA photographs

### 2.1 Sources

**CC BY-SA 4.0 legal code** (<https://creativecommons.org/licenses/by-sa/4.0/legalcode.en>)

> Adapted Material means material subject to Copyright and Similar Rights that is derived from or based upon the Licensed Material and in which the Licensed Material is translated, altered, arranged, transformed, or otherwise modified in a manner requiring permission under the Copyright and Similar Rights held by the Licensor.

<!-- a separate quotation -->

> Exceptions and Limitations. For the avoidance of doubt, where Exceptions and Limitations apply to Your use, this Public License does not apply, and You do not need to comply with its terms and conditions.

Section 3(b), if you share Adapted Material you produce:
> The Adapter's License You apply must be a Creative Commons license with the same License Elements, this version or later, or a BY-SA Compatible License.

**CC FAQ** (<https://creativecommons.org/faq/>)

> Whether a modification of licensed material is considered an adaptation for the purpose of CC licenses depends primarily on the applicable copyright law.

<!-- a separate quotation -->

> Generally, a modification rises to the level of an adaptation under copyright law when the modified work is based on the prior work but manifests sufficient new creativity to be copyrightable

<!-- a separate quotation -->

> You need to comply with the license terms if what you are doing would otherwise require permission from the rights holder.

<!-- a separate quotation -->

> Facts are not subject to copyright, nor are the ideas underlying copyrighted content.

(The last sentence is from the FAQ's section on data and databases.)

**Idea and expression, facts**

TRIPS art. 9(2) (<https://www.wto.org/english/docs_e/legal_e/27-trips_04_e.htm>):
> Copyright protection shall extend to expressions and not to ideas, procedures, methods of operation or mathematical concepts as such.

17 U.S.C. 102(b) (<https://www.law.cornell.edu/uscode/text/17/102>):
> In no case does copyright protection for an original work of authorship extend to any idea, procedure, process, system, method of operation, concept, principle, or discovery, regardless of the form in which it is described, explained, illustrated, or embodied in such work.

Feist v. Rural (<https://www.law.cornell.edu/supremecourt/text/499/340>):
> The same is true of all facts—scientific, historical, biographical, and news of the day.

Satava v. Lowry, 323 F.3d 805, 9th Cir., on realistic animal art (<https://openjurist.org/323/f3d/805>):
> Satava may not prevent others from depicting jellyfish with tendril-like tentacles or rounded bells, because many jellyfish possess those body parts. He may not prevent others from depicting jellyfish in bright colors, because many jellyfish are brightly colored.

<!-- a separate quotation -->

> These ideas, first expressed by nature, are the common heritage of humankind, and no artist may use copyright law to prevent others from depicting them.

<!-- a separate quotation -->

> We do not hold that realistic depictions of live animals cannot be protected by copyright.

**What is protected in a photograph**

Rentmeester v. Nike, 9th Cir. 2018 (copy at <https://www.scotusblog.com/wp-content/uploads/2019/03/18-728-opinion-below.pdf>):
> With respect to a photograph's subject matter, no photographer can claim a monopoly on the right to photograph a particular subject just because he was the first to capture it on film. A subsequent photographer is free to take her own photo of the same subject, again so long as the resulting image is not substantially similar to the earlier photograph.

<!-- a separate quotation -->

> A second photographer is free to borrow any of the individual elements featured in a copyrighted photograph, "so long as the competing work does not feature the same selection and arrangement" of those elements.

CJEU, Painer, C-145/10, para 91 (<https://publications.europa.eu/resource/celex/62010CJ0145>):
> In the preparation phase, the photographer can choose the background, the subject's pose and the lighting. When taking a portrait photograph, he can choose the framing, the angle of view and the atmosphere created.

CJEU, Mio/konektra, C-580/23 and C-795/23, December 2025, on applied art (<https://publications.europa.eu/resource/celex/62023CJ0580>):
> [...] to establish a copyright infringement, it is necessary to determine whether creative elements of the protected work have been reproduced in a recognisable manner in the allegedly infringing subject matter. The same overall visual impression created by the subject matter in conflict and the degree of originality of the work concerned are irrelevant.

**Guidance on using reference photos**

Wikimedia Commons, Derivative works (<https://commons.wikimedia.org/wiki/Commons:Derivative_works>):
> you cannot trace someone else's copyrighted creative drawing and upload that tracing to Commons under a new, free license because a tracing is a copy without new creative content

(Said about drawings, not photographs. I found nothing on that page about checking facts against a photo.)

Graphic Artists Guild article (<https://graphicartistsguild.org/avoiding-copyright-infringement-when-has-an-artist-infringed/>), a guild blog post by an individual author:
> If you take a photo and trace it to do an illustration, then it is "yes" to all three and you are infringing.

The same article also says using a found photo "without the creator's permission" meets its three-part test; it does not address use as a factual check.

UK IPO copyright notice on digital images (<https://www.gov.uk/government/publications/copyright-notice-digital-images-photographs-and-the-internet/copyright-notice-digital-images-photographs-and-the-internet>):
> what matters is whether the piece that has been used (however small) could be said to be the author's own 'intellectual creation'

<!-- a separate quotation -->

> the courts tend to interpret the term 'substantial part' broadly

**Photograph given to the tool as input**

US Copyright Office, AI Report Part 2 (<https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf>). It concerns who may register an output, not infringement. On an author's own drawing used as input:
> The drawing itself is a copyrightable work, and its expressive elements are clearly perceptible in the output

<!-- a separate quotation -->

> Copyright does not extend to purely AI-generated material, or material where there is insufficient human control over the expressive elements.

<!-- a separate quotation -->

> prompts alone do not provide sufficient human control to make users of an AI system the authors of the output.

17 U.S.C. 103(a) (<https://www.law.cornell.edu/uscode/text/17/103>):
> protection for a work employing preexisting material in which copyright subsists does not extend to any part of the work in which such material has been used unlawfully.

Creative Commons, AI training primer (<https://creativecommons.org/using-cc-licensed-works-for-ai-training-2/>). This is about **training**, not input images:
> CC BY-SA and CC BY-NC-SA require that adaptations be shared under the same license. If AI models or outputs are based on ShareAlike content and they will be shared publicly, following the ShareAlike condition would require AI developers to use the same CC license as the original works.

<!-- a separate quotation -->

> CC licenses apply only when copyright permission is required.

### 2.2 Reading (mine, not legal advice)

**A. Checked only.** Checking a drawing against a CC BY-SA photograph does not by itself make it an adaptation. Share-alike bites only on material in which the photograph is "modified in a manner requiring permission". Fin shape, proportions and colour pattern are facts about the animal. I found no source that says this about "checking against a photo" in those words; it follows from the definition, the idea/expression rule and the cases above.

**B. Checked, but the result looks like the photo.** The label "only used to check" does not decide it; the output does. If a drawing carries over the photo's own choices (angle, pose as framed, crop, moment, arrangement of several animals, lighting), it can infringe or count as an adaptation even without tracing or input. A side-view anatomical plate or a silhouette sits at the low-risk end. A scene that matches one photo's composition sits at the high end. The standards differ: the US cases look at selection and arrangement; the EU asks whether creative elements are recognisable, and a small part can be enough.

**C. Photo given as input.** Treat this as a separate and much higher risk. Copying the photo into the tool is a use of it (CC BY-SA permits copying; the share-alike question turns on the output). If the photo's protectable expression is perceptible in the output, the cautious position is that the drawing is Adapted Material. Then it cannot go out under CC BY 4.0: it needs BY-SA, with attribution to the photographer, or it needs replacing. If nothing protectable survives, share-alike is not triggered, but that has to be judged drawing by drawing.

**D. A related issue for "CC BY 4.0, reusable by others".** Under the US Copyright Office view, a generated image steered by prompts alone may carry no copyright of Bathys's own. A CC BY label on it may then bind nobody for those parts. That does not make publishing it unlawful, but the licence statement should not promise more than Bathys holds.

**Practical steps**

1. Per drawing, record the reference photos, their licences, and whether any was an input.
2. For every input case with a BY-SA (or NC, ND or unlicensed) photo: regenerate from a written brief only, or from a public domain or CC0 input, or label that drawing BY-SA if the photo is BY-SA.
3. Compare each drawing side by side with its references; redo any that matches one photo's angle, pose and framing.
4. Prefer two or more references per feature.

**A lawyer would need to confirm**

- Which law applies (where Bathys is run and where it is read), and the test under it.
- That reading A holds there.
- Each close match and each input-image drawing.
- Whether CC BY 4.0 can meaningfully be applied to these outputs, and how to word the licence notice.
- What the image service's terms require of uploads and grant over outputs. **I did not read those terms.**

---

## Not found, not opened, not covered

**Not found**

- Any authority that addresses verifying an illustration against a reference photo, as opposed to copying or tracing it.
- Any copyright office guidance on reference photos for illustrators.
- Any CC FAQ entry on drawing from a CC-licensed photo or on a CC photo used as an AI input image (I searched the FAQ text for adaptation, facts, ideas, reference and inspiration terms; I did not read all of it).
- A Wikimedia Commons rule on factual reference use.
- Any openly licensed global list of individual **coral** reefs with good names.

**Not opened**

- ReefBase (DNS failure) and its data licence.
- Association of Illustrators and DACS: the search tool reports these sites refuse its user agent; I did not try to get around it.
- Justia returned 403 for two opinions; I used other copies (openjurist, SCOTUSblog).
- Dyer v. Napier opinion (a mountain lion photo and sculpture case; secondary summaries only, so not relied on).
- Allen Coral Atlas download package; WRI download metadata; Zenodo XLSX.
- USCO Part 3 (training).
- Image service terms.

**Not covered**

- Size of the UNEP-WCMC and Atlas downloads; OSM reef counts.
- Data quality, coverage gaps or overlap of GeoNames and Marine Regions reef points.
- Database rights in the EU for extracting from these lists.
- Law of any country other than the US, EU and the one UK notice quoted.
- Trademarks, moral rights.

**Process notes**

- Two searches and two failed API calls included case names that contain surnames (Dyer v. Napier, Rentmeester v. Nike). No name or email of the user or project was sent anywhere. Fetches used a generic client name.
