# The sources of the place facts

> Source record for the facts of the 22 place entries, gathered on 25 December 2026 under owner decision D83. A
> reviewer checks the citations against it.

## Method

Every fact gets a page that is opened and read, and the passage that states the value is copied here. Pages are
fetched as text (PDF files through pdftotext), and each quote is matched against that text by a script, with spacing,
curly quotes and hyphenation normalised. Three things are not text pages: the Argo profile is a NetCDF file read with
a NetCDF library, the OBIS count is an API response, and the page texts of Long 1987 come from the Persee article
viewer, one address per page. The verdicts are: stated; stated (composite), where the named sources carry the value
together; derived, where the value is a rounding, a conversion or a short reading of the page, shown in the notes;
differs; not found. All pages are read on 2026-12-25. Positions are not touched: they stand as the coordinates note
records them.

A quote comes from the fetched text of the page. Where a source is long, the quoted passage and the figures around it
are read; not every long paper is read from end to end (see "Not covered").

## Argo float 3902586 (`argo`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| surfaced | 21 Dec 2026 | s2 <https://data-argo.ifremer.fr/dac/coriolis/3902586/profiles/R3902586_097.nc> | JULD 2026-12-21 22:39:30 (cycle 97 of float 3902586) | 2026-12-25 | stated |
| profile_to | 2,000 m | s2 <https://data-argo.ifremer.fr/dac/coriolis/3902586/profiles/R3902586_097.nc> | maximum PRES of profile 0: 2030.1 dbar | 2026-12-25 | derived |

The value "21 Dec 2026" is the time of cycle 97, the latest profile in the float's folder on the date read; a later
cycle makes it old. "2,000 m" is derived: a pressure of 2,030 dbar is about 2,000 m of sea water.

## Mid-Atlantic Ridge, Azores segment (`azores-ridge`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| depth | 800–3,000 m | not attached: s1 <https://www.cbd.int/doc/c/a5c1/70ba/ee694c1b0f27124a412f0ba0/template-5-south-of-the-azores-area-en.pdf> | "depths ranging from the deepest 3460 m (inferred deep – South oceanographer), 2320 m (measured deep – Rainbow); to the shallowest 840 m (Menez Gwen)" | 2026-12-25 | differs |

No source read gives a definition of an "Azores segment" or a depth of 800 to 3,000 m for one, and none is invented
here. The CBD template (s1) is listed for the curio: it describes an area "spread over a section of the Mid Atlantic
Ridge (MAR), at south of Azores". It names separate segments (Lucky Strike, AMAR, FAMOUS and others), not one Azores
segment. OSPAR gives hydrothermal vent fields "water depths of 850-4,000m", which is about vent fields, not this
ridge.

## Blue whales of the eastern North Pacific (`blue-whales`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| whales | 1,898 (2015–2018) | s5 <https://www.fisheries.noaa.gov/s3/2024-12/2023-sar-blue-whale-enp.pdf> | "resulting in an estimate of 1,898 (CV=0.085) whales"<br>"data through 2018 using mark-recapture methods"<br>"the most-recent 4 years (2015- 2018)" | 2026-12-25 | stated |
| status | Endangered (US law) | s1 <https://www.fisheries.noaa.gov/species/blue-whale><br>s5 <https://www.fisheries.noaa.gov/s3/2024-12/2023-sar-blue-whale-enp.pdf> | s1: "Today, blue whales are listed as endangered under the Endangered Species Act"<br>s5: "This protection was transferred to the U.S. Endangered Species Act in 1973" | 2026-12-25 | stated |
| tagged | 159, 1993–2007 | s3 <https://doi.org/10.3354/esr00239> | "During the period 1993 to 2007, Argos satellite tags were attached to 159 whales" | 2026-12-25 | stated |
| one_whale | 2,959 km in 30 days | s31 <https://cascadiaresearch.org/publications/movements-north-pacific-blue-whales-during-feeding-season-southern-california-and/> | "One of the latter whales traveled an additional 2,959 km south in 30.5 d to within 450 km of the Costa Rican Dome" | 2026-12-25 | derived |
| ship_deaths | 18 a year modelled (US waters, Jul–Nov); 3 found in 2017–21 | s5 <https://www.fisheries.noaa.gov/s3/2024-12/2023-sar-blue-whale-enp.pdf> | "The estimated number of annual vessel strike deaths was 18 blue whales, though this includes only the period July – November when whales are most likely to be present in the U.S. West Coast EEZ"<br>"Three blue whale vessel strike deaths were observed during 2017-2021" | 2026-12-25 | stated |
| song | pitch falling since the 1960s | s15 <https://doi.org/10.1371/journal.pone.0266469><br>s16 <https://www.int-res.com/abstracts/esr/v9/p13-21> | s15: "the frequency (pitch) of blue whale (Balaenoptera musculus) calls has been decreasing since first recorded in the 1960s"<br>s16: "now is sung at a frequency 31% lower than it was in the 1960s" | 2026-12-25 | stated |

"2,959 km in 30 days" rounds 30.5 days, and it is the distance the whale travels after it leaves southern California.
The stock assessment gives the ship-strike model the months July to November; Rockwood and others 2017 (s21, not
cited) calls its own sum the six months July to December. The size field (23 m) is stated by Goldbogen and others 2019
(s7): "an adult blue whale of average body length (23 m)".

## Challenger Deep (`challenger`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| depth | 10,935 m | s3 <https://web.archive.org/web/20251219013941id_/https://repository.library.noaa.gov/view/noaa/33477/noaa_33477_DS1.pdf> | "the deepest observed seafloor depth was 10,935 m (±6 m at 95% C.I.) below mean" | 2026-12-25 | stated; other sources differ |
| first_reached | 1960 | s4 <https://web.archive.org/web/20230206005014/https://www.history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-041/h-041-6.html> | "Trieste and the First Dive to Deepest Part of the Oceans, January 1960" | 2026-12-25 | stated |
| limiting_factor | 2019: Victor Vescovo, the first of many dives | s4 <https://web.archive.org/web/20230206005014/https://www.history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-041/h-041-6.html><br>s5 <https://maritime-executive.com/article/deepest-ever-submarine-dive-made-by-five-deeps-expedition> | s4: "In 2019, Victor Vescovo made a several descents in Limiting Factor"<br>s5: "between April 28 and May 5, 2019, the Limiting Factor completed four dives to the bottom of Challenger Deep" | 2026-12-25 | stated (composite) |

Greenaway and others is the source of 10,935 m: the paper the coordinates note could not open is read from the archive
copy of the NOAA repository file. Its own table lists other measurements of the deep from 10,903 to 10,989 m. The
GEBCO Gazetteer gives 10,920 m, Bongiovanni and others 10,924 m, and the Five Deeps report (s5) 10,928 m. The value
stands on one peer-reviewed measurement among several that differ. "The first of many dives" rests on the Navy account
of several 2019 descents and on four dives to the Challenger Deep in eight days.

## Cocos Island (`cocos`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| records | 103 of the species | s4 <https://api.obis.org/v3/statistics?scientificname=Sphyrna%20lewini&geometry=POLYGON((-88%204.5,-86%204.5,-86%206.5,-88%206.5,-88%204.5))> | "{"records":103,"species":1,"taxa":1,"datasets":3,"specieslevel":103,"yearrange":[2010,2026]}" | 2026-12-25 | stated (live count) |
| from_gal_pagos | about 710 km | s3 <https://doi.org/10.1371/journal.pone.0213741> | "approximately 710 km northeast of the Galapagos Islands" | 2026-12-25 | stated |

The count of 103 is the OBIS total for Sphyrna lewini. The box of the cited address is our choice; boxes of one, two
and four degrees around the island all return 103 on the date read. The count changes as data is added.

## Hammerheads of the Galápagos (`galapagos-hammerheads`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| darwin_wolf | 38 km | s1 <https://pmc.ncbi.nlm.nih.gov/articles/PMC3873083/> | "at a distance of 38 km from one another" | 2026-12-25 | stated |
| to_cocos | about 710 km | s2 <https://doi.org/10.1371/journal.pone.0213741> | "approximately 710 km northeast of the Galapagos Islands" | 2026-12-25 | stated |
| to_panama_s_nurseries | about 1,500 km | s6 <https://www.eurekalert.org/news-releases/1155259> | "Most (81%) ended up at nursery sites on the Pacific coast of Panama, some 1,500 kilometres from the Galápagos Marine Reserve." | 2026-12-25 | stated |
| likely_pregnant_females_that_went | 27 of 60 | s6 <https://www.eurekalert.org/news-releases/1155259> | "The study placed electronic tracking devices on 60 suspected pregnant females at the Galápagos Marine Reserve and Cocos Island National Park between 2020 and 2025. Of these, 27 struck a direct course to the mainland" | 2026-12-25 | stated |
| status | Critically Endangered | s6 <https://www.eurekalert.org/news-releases/1155259> | "the Critically Endangered scalloped hammerhead" | 2026-12-25 | stated |
| fewest_sharks | March to May | s1 <https://pmc.ncbi.nlm.nih.gov/articles/PMC3873083/> | "whereas the lowest abundances were recorded in the month of May"<br>"dropped from eight (at the end of February) to zero on several occasions between March and May 2008, before climbing once more in June" | 2026-12-25 | derived; one island |

"Fewest sharks, March to May" comes from Hearn and others 2010: a diver census and acoustic tags at Wolf Island in
2007 and 2008, not the whole of Darwin and Wolf. The size field (2.5 m) is not a species length: the Charles Darwin
Foundation page on one tagged female states "Cassiopeia, a 2.5 m long, pregnant scalloped hammerhead shark". Hearn
measured 1.2 to 2.3 m, and Nalesso 150 to 250 cm.

## Strait of Gibraltar (`gibraltar`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| width | about 14 km | s3 <https://os.copernicus.org/articles/14/1547/2018/os-14-1547-2018.pdf> | "the strait narrows towards a minimum cross section of about"<br>"14 km called the Tarifa Narrows" | 2026-12-25 | stated |
| layers | two, opposite ways | s3 <https://os.copernicus.org/articles/14/1547/2018/os-14-1547-2018.pdf> | "shows the two-layer character of the flow with an upper layer"<br>"flowing towards the Mediterranean Sea and a lower layer" | 2026-12-25 | stated |

The width is that of the narrowest section, the Tarifa Narrows. The same paper gives a mean width of 20 km.

## Grand Congloué (`grand-congloue`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| wrecks | two, one on the other | s3 <https://www.atlaspalm.fr/s47_grdcongloue1.htm><br>s1 <https://www.persee.fr/doc/nauti_0154-1854_1987_num_7_1_896> | s3: "établissent la présence de deux épaves superposées"<br>s1: "La superposition au moins partielle des deux épaves ne fait en tout cas plus de doute" | 2026-12-25 | stated |
| depth | 32 to 45 m | s3 <https://www.atlaspalm.fr/s47_grdcongloue1.htm><br>s1 <https://www.persee.fr/doc/nauti_0154-1854_1987_num_7_1_896> | s3: "par 32 à 45 mètres de fond"<br>s1: "Ce gisement situé entre 32 et 45 mètres de fond" | 2026-12-25 | stated |
| earlier_ship | sank 210–180 BC (Long); 200–190 BC (Atlas PALM) | s1 <https://www.persee.fr/doc/nauti_0154-1854_1987_num_7_1_896><br>s3 <https://www.atlaspalm.fr/s47_grdcongloue1.htm> | s1: "il faut situer le premier naufrage dans la fourchette 210-180 et le deuxième dans les années 110-70 avant J.-C."<br>s3: "La première, appelée Grand Congloué 1, a fait naufrage dans les années 200-190 avant notre ère." | 2026-12-25 | stated (two dates, two sources) |
| later_ship | sank 110–70 BC | s3 <https://www.atlaspalm.fr/s47_grdcongloue1.htm><br>s1 <https://www.persee.fr/doc/nauti_0154-1854_1987_num_7_1_896> | s3: "La seconde, Grand Congloué 2, a coulé sur la première, dans les années 110-70 avant notre ère."<br>s1: "le deuxième dans les années 110-70 avant J.-C." | 2026-12-25 | stated |
| excavated | 1952–1957, resumed 1961 | s1 <https://www.persee.fr/doc/nauti_0154-1854_1987_num_7_1_896><br>s3 <https://www.atlaspalm.fr/s47_grdcongloue1.htm> | s1: "Interrompue en 1957, cette longue fouille fut reprise par Yves Girault en 1961."<br>s3: "De 1952 à 1957, les plongeurs vont remonter de nombreux objets" | 2026-12-25 | stated |
| today | closed to diving; wrecks looted | s3 <https://www.atlaspalm.fr/s47_grdcongloue1.htm><br>s5 <https://web.archive.org/web/20260114093536/https://journals.openedition.org/adlfi/135381> | s3: "sont interdits à la plongée et constituent une zone de protection archéologique"<br>s5: "la disparition de ces deux épaves victimes d’un pillage endémique" | 2026-12-25 | stated (composite) |

The Atlas PALM identity card also prints "Profondeur : - 40 m", inside the range its text gives. Long's 210 to 180 is
on page 34 of the article.

## Gray whales, Arctic to Baja (`gray-whales`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| round_trip | 16,000–19,000 km; some over 22,000 | s1 <https://www.fisheries.noaa.gov/species/gray-whale><br>s24 <https://www.fisheries.noaa.gov/west-coast/science-data/gray-whales-eastern-north-pacific> | s1: "traveling about 10,000 miles round-trip and in some cases upwards of 14,000 miles"<br>s24: "travels about 12,000 miles round trip" | 2026-12-25 | derived; range across two NOAA pages |
| whales | about 17,750 (2025/26, doubted) | s7 <https://www.fisheries.noaa.gov/feature-story/west-coast-gray-whale-estimate-shows-increase-new-count-determines><br>s2 <https://www.fisheries.noaa.gov/west-coast/science-data/gray-whale-population-abundance> | s7: "or an average of about 17,750 gray whales"<br>s2: "an apparent increase to between 15,930 and 20,530 whales in 2025/2026"<br>s2: "The apparent increases observed in some recent years exceed expected growth rates for baleen whales" | 2026-12-25 | stated (composite) |
| calves | 89 in 2026; 60 in 2025, the lowest since 1994 | s25 <https://library.oarcloud.noaa.gov/noaa_documents.lib/NMFS/SWFSC/TM_NMFS_SWFSC/NOAA-TM-NMFS-SWFSC-742.pdf> | "The estimated mother-calf abundance for 2026 was 89 with a 95% CI: 62 – 128."<br>"the point estimate was higher than that for 2025 (median = 60, 95% CI: 39 – 93)"<br>"with the most recent two years (2025–2026) being the lowest recorded in the time series" | 2026-12-25 | stated; older NOAA pages differ |
| found_stranded | 690 | s5 <https://www.fisheries.noaa.gov/national/marine-life-distress/2019-2023-gray-whale-unusual-mortality-event-along-west-coast-and> | "The UME involved 690 gray whale strandings"<br>"Gray Whale Strandings 2019–2023" | 2026-12-25 | stated |
| feeding | Bering and Chukchi seas | s1 <https://www.fisheries.noaa.gov/species/gray-whale> | "spend the summer feeding in the northern Bering and Chukchi seas" | 2026-12-25 | stated |
| lagoons | Ojo de Liebre, San Ignacio, Santo Domingo | s9 <https://journal.iwc.int/index.php/jcrm/article/download/808/529> | "Laguna Ojo"<br>"Santo Domingo Channel" | 2026-12-25 | stated |

10,000 miles is 16,093 km, 12,000 miles is 19,312 km and 14,000 miles is 22,531 km, so "16,000-19,000 km; some over
22,000" spans two NOAA pages that differ. NOAA's pages s4, s6 and s7 still print 85 calves for 2025; the memorandum of
November 2026 (s25) revises it to 60 and states the 2026 figure, 89. "The lowest since 1994" rests on the memorandum's
series, which starts in 1994, and its sentence that 2025 and 2026 are the lowest in it. "Doubted" is NOAA's own
caution on the 2025/26 estimate. Santo Domingo is a channel of Magdalena Bay, not a lagoon of its own. The size field
(15 m) is stated by NOAA Fisheries (s1): "can grow to about 49 feet long".

## Great Barrier Reef (`great-barrier-reef`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| depth | 0–100 m | not attached: s2 <https://web.archive.org/web/20260102055706/https://whc.unesco.org/en/list/154> | "This wide depth range includes vast shallow inshore areas, mid-shelf and outer reefs, and beyond the continental shelf to oceanic waters over 2,000 metres deep." | 2026-12-25 | differs |

The World Heritage description gives the property a depth range down to "oceanic waters over 2,000 metres deep", so
"0-100 m" is not cited. Beaman (the Ribbon Reefs source) puts the continental shelf of the reef within 100 m, which is
about the shelf, not the reef as a whole. The curio is supported by s2 and by s3 ("in the Coral Sea", a sea of the
Pacific; neither sentence says "Pacific").

## Humpbacks of French Polynesia (`humpbacks-polynesia`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| in_polynesia | July to November | s17 <https://web.archive.org/web/20260906000929/https://www.temanaotemoana.org/en/humpback-whales-are-back-in-french-polynesia/> | "Each year from July to November, French Polynesia welcomes a large population of humpback whales" | 2026-12-25 | stated; other sources differ; weak |
| adult | about 15 m, up to 40 t | s14 <https://www.antarctica.gov.au/about-antarctica/animals/whales/humpback-whale/> | "Humpback whales grow to about 15 metres, and 40 tonnes in weight." | 2026-12-25 | derived |
| oceania_whales | about 6,400 (2015, modelled) | s3 <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.997491/full> | "predicted to be of about 6,404 (95% PI = 5,491−7,595) individuals in 2015" | 2026-12-25 | derived (rounded) |
| status | Oceania: Endangered | s3 <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.997491/full> | "low numbers of the Oceania stocks have meant these are still listed as" | 2026-12-25 | stated |
| seen_near_shore | 83% within 2 km (inshore survey) | s1 <https://www.cetaces.org/wp-content/uploads/2009/07/Gannier04_Megaptere.pdf> | "Although survey effort"<br>"(83%) found less than 2 km from the shoreline" | 2026-12-25 | stated |
| sanctuary | since 13 May 2002 | s16 <https://la1ere.franceinfo.fr/polynesie/tahiti/polynesie-francaise/de-nouveaux-timbres-en-l-honneur-des-20-ans-du-sanctuaire-des-cetaces-de-polynesie-1324512.html> | "La Polynésie est, depuis le 13 mai 2002, l’un des plus grands sanctuaires" | 2026-12-25 | stated |

The season differs between sources: Gannier 2004 (s1) has "from July to December", the government leaflet (s2)
"juillet à fin octobre", and Te Mana o Te Moana (s17) July to November. The last is a conservation association's news
page and is marked weak; a peer-reviewed statement of July to November is not found. "Up to 40 t" reads "grow to about
15 metres, and 40 tonnes in weight". The size field (15 m) has the same source, s14.

## Lucky Strike (`lucky`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| depth | about 1,700 m | s3 <https://archimer.ifremer.fr/doc/00070/18096/15644.pdf> | "water depths"<br>"ranging from 1630 m to 1730 m" | 2026-12-25 | derived (rounded) |
| setting | a ridge volcano | s4 <https://calteches.library.caltech.edu/694/2/Lucky.pdf> | "The Lucky Strike seamount, a large volcano in the rift valley, is topped by three volcanic cones" | 2026-12-25 | derived |
| 1992 | Found during a French and American expedition on the ridge. | s3 <https://archimer.ifremer.fr/doc/00070/18096/15644.pdf><br>s4 <https://calteches.library.caltech.edu/694/2/Lucky.pdf> | s3: "During this cruise, a dredge haul recovered sulfides and live hydrothermal"<br>s4: "French-American science party aboard the research" | 2026-12-25 | derived |

"About 1,700 m" rounds the 1,630 to 1,730 m of the vent sites; the InterRidge database (s2) is not reopened here for
its depth cells, which the coordinates note quotes as 1740 and 1600. Neither page says in one sentence that the field
was discovered in 1992: the 1993 report gives the dredge haul of the autumn 1992 cruise that recovered sulfides and
live vent animals, and the Caltech article tells it as the finding of the field.

## Marine iguanas of the Galápagos (`marine-iguanas`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| lives | Galápagos only | s3 <https://journals.ku.edu/iguana/article/download/17148/15423/41559> | "Marine Iguanas are endemic to the Galápagos Archipelago" | 2026-12-25 | stated |
| eats | red and green seaweed | s3 <https://journals.ku.edu/iguana/article/download/17148/15423/41559> | "green algae reappear after an El Niño ceases" | 2026-12-25 | stated |
| dives | to about 30 m | s3 <https://journals.ku.edu/iguana/article/download/17148/15423/41559> | "dive for algae (2–30 m depth; Buttemer and Dawson 1993)" | 2026-12-25 | stated |
| largest_males | about 1 kg (Genovesa) to 12 kg (southern Isabela) | s4 <https://www.columbia.edu/~dr2497/download/vitousek-et-al.-2007-bookchap.pdf> | "maximum adult male body mass ranges from 1 kg on the island of Genovesa to 12 kg on southern Isabela Island" | 2026-12-25 | stated; another page differs slightly |
| status | Vulnerable; 11 subspecies | s8 <https://www.ebi.ac.uk/europepmc/webservices/rest/PMC9878759/fullTextXML><br>s11 <https://www.iucn-isg.org/publications/recent-red-list-assessments/> | s8: "the marine iguana is listed as Vulnerable to extinction on the IUCN Red List of Threatened Species, with six of the 11 subspecies considered Endangered"<br>s11: "Amblyrhynchus cristatus — Vulnerable" | 2026-12-25 | stated (composite) |
| numbers | 37,000–280,000 (2004, very rough) | s3 <https://journals.ku.edu/iguana/article/download/17148/15423/41559> | "mated population size varies between 37,000 and 280,000 individuals" | 2026-12-25 | stated |

Wikelski and Nelson (s3) say Genovesa iguanas grow "up to a maximum of 900 g", where Vitousek and others (s4) say 1
kg. The size field (1.0 m) is near Darwin's "about a yard" (s5, "there are some even four feet long"); no source for a
length of exactly 1 m is found.

## Menez Gwen vent field (`menez-gwen`)

The entry has no facts. Its added source and `where` are in the section on entries without facts for their text.

## USS Muskallunge (`muskallunge`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| built | 1942 | s2 <https://oceanexplorer.noaa.gov/expedition-feature/okeanos-ex2103-features-history/><br>s1 <https://oceanexplorer.noaa.gov/photogrammetry/muskallunge/> | s2: "Launched as USS Muskallunge (SS-262) in Groton, Connecticut, in 1942"<br>s1: "December 13, 1942" | 2026-12-25 | derived (launch date) |
| sunk | 9 July 1968, as a target | s2 <https://oceanexplorer.noaa.gov/expedition-feature/okeanos-ex2103-features-history/><br>s1 <https://oceanexplorer.noaa.gov/photogrammetry/muskallunge/> | s2: "On July 9, 1968, a live-fire target exercise by USS Tench sank the former Muskallunge with torpedoes off Long Island, New York."<br>s1: "July 9, 1968" | 2026-12-25 | stated |
| depth | 635 m | s1 <https://oceanexplorer.noaa.gov/photogrammetry/muskallunge/> | "the site, which is at a depth of approximately 635 meters" | 2026-12-25 | stated |
| surveyed | EX2103 dive 11, 2021 | s1 <https://oceanexplorer.noaa.gov/photogrammetry/muskallunge/> | "EX2103"<br>"ROV Dive Number"<br>"NOAA Ocean Exploration explored Muskallunge on June 26, 2021" | 2026-12-25 | stated (table cells) |
| model | 5.6 million faces | s3 <https://construkted.com/asset/adxpborbdog/> | "Polygon Count 5.60 million" | 2026-12-25 | derived |

See the section on this entry below.

## Rainbow vent field (`rainbow`)

The entry has no facts. Its added source and `where` are in the section on entries without facts for their text.

## The ribbon reefs (`ribbon`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| reef | Great Barrier Reef | s4 <https://www.deepreef.org/wp-content/uploads/2008/01/GBRWorldTreasure2008.pdf> | "The best known are the Ribbon Reefs that run for over 100 km north of Port" | 2026-12-25 | stated |
| imagery | Sentinel-2 | - | - | 2026-12-25 | not found |
| seafloor | GEBCO | - | - | 2026-12-25 | not found |

"Imagery: Sentinel-2" and "Seafloor: GEBCO" name the layers the site itself draws. No page states that for this entry,
and the hub pages of Sentinel and GEBCO (s1, s2) do not mention these reefs.

## The sardine run (`sardine-run`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| season | late May to July | s2 <https://www.sanbi.org/animal-of-the-week/south-african-sardine/><br>s19 <https://nisc.com/products/abstracts/14977/x> | s2: "move to the east coast in late May/early June every year"<br>s19: "specifically June and July, making the greatest contribution towards sardine presence" | 2026-12-25 | derived (composite) |
| route | Agulhas Bank to Durban | s2 <https://www.sanbi.org/animal-of-the-week/south-african-sardine/><br>s27 <https://sajs.co.za/article/download/5887/7958> | s2: "sardines leave the Agulhas Bank and move to the east coast"<br>s27: "northeast of their summer spawning grounds on the Agulhas Bank off the coast of Durban, South Africa" | 2026-12-25 | stated (composite) |
| run_fish | 17.4 cm, mostly 1 to 3 years | s9 <https://nisc.com/products/abstracts/14978/x> | "had a mean CL of 17.4 cm (SD 2.0)"<br>"ranged in age from 1 to 7 years but were numerically dominated by younger fish (1-, 2- or 3-year-olds)" | 2026-12-25 | stated |
| share_that_goes | under 10% | s5 <https://www.vliz.be/imisdocs/publications/ocrd/368250.pdf> | "involves only a small portion (<10%)" | 2026-12-25 | stated |
| first_arrival | 10 → 22 June, 1947–2012 (not significant) | s27 <https://sajs.co.za/article/download/5887/7958> | "from a mean Julian date of 161 (~June 10) for the first"<br>"mean Julian date of 173 (~June 22)"<br>"p=0.07"<br>"for the period 1947–2012" | 2026-12-25 | stated |
| 2026 | die-off Jul–Sep; fishing resumed 5 Nov under limits | s14 <https://mg.co.za/the-green-guardian/2026-11-04-sardine-fishing-in-south-africa-on-hold-after-mass-mortality-linked-to-virus/><br>s16 <https://www.gov.za/news/media-statements/forestry-fisheries-and-environment-reports-sardine-deaths-12-nov-2026> | s14: "the widespread mortality recorded between late July and early September"<br>s16: "approved and implemented the Small Pelagic Scientific Working Group’s recommendation on interim directed sardine catches on 5 November 2026" | 2026-12-25 | stated (composite) |

The season joins "late May/early June" for the start with June and July as the months of the sightings; the Sharks
Board page (s3) has "June or July" along KwaZulu-Natal. Fitchett and others print both 1946-2012 (the record searched)
and 1947-2012 (the trend); the value follows the trend. "Resumed 5 Nov under limits" is the department's date for new
interim limits after a gap from 31 October. The size field (0.174 m) is the mean caudal length of run fish, 17.4 cm
(s9).

## Sargasso Sea (`sargasso-sea`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| depth | surface | - | - | 2026-12-25 | not found |

NOAA says Sargassum makes "a floating ecosystem on the surface of the open ocean". It does not give the sea a depth of
"surface", and the sea is deep, so the fact stays unsourced.

## The Southern Resident orcas (`southern-residents`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| whales | 76 (1 July 2026) | s4 <https://www.pugetsoundinstitute.org/wp-content/uploads/2026/10/2026-Orca-Survey-Narrative-Report67.pdf> | "As of July 1, 2026, the SRKW population contained 76 individuals" | 2026-12-25 | stated |
| pods | J 27 · K 15 · L 34 | s4 <https://www.pugetsoundinstitute.org/wp-content/uploads/2026/10/2026-Orca-Survey-Narrative-Report67.pdf> | "J pod maintained a size of 27 individuals as of July 1, 2026"<br>"K pod contained 15 individuals as of July 1, 2026"<br>"L pod contained 34 individuals as of July 1, 2026" | 2026-12-25 | stated |
| status | Endangered: US 2005, Canada 2003 | s2 <https://www.fisheries.noaa.gov/west-coast/endangered-species-conservation/southern-resident-killer-whale-orcinus-orca><br>s21 <https://gazette.gc.ca/rp-pr/p2/2026/2026-12-07-x2/html/sor-dors242-eng.html> | s2: "Endangered on November 18, 2005"<br>s21: "was included as endangered in Schedule 1 of the Species at Risk Act (SARA) in 2003" | 2026-12-25 | stated (composite) |
| first_count | 71 in 1974; peak 98 in 1995 | s28 <https://www.fisheries.noaa.gov/species/killer-whale> | "71 animals remained in 1974"<br>"with a peak of 98 animals in 1995" | 2026-12-25 | stated; other pages differ on the peak |
| diet | mostly Chinook salmon | s3 <https://doi.org/10.1371/journal.pone.0247031> | "their summer diet in inland waters consists primarily of Chinook salmon" | 2026-12-25 | stated (summer, inland waters) |
| boats_distance_with_exemptions | 1,000 m (Canada) · 1,000 yd (Washington) | s21 <https://gazette.gc.ca/rp-pr/p2/2026/2026-12-07-x2/html/sor-dors242-eng.html><br>s22 <https://app.leg.wa.gov/RCW/default.aspx?cite=77.15.740> | s21: "Southern Resident killer whale All 1000 m"<br>s22: "approach, in any manner, within 1,000 yards of a southern resident orca"<br>s22: "A person is exempt from subsection (1) of this section if" | 2026-12-25 | stated |

The peak is 98 in 1995 on NOAA's species page (s28) and at the US EPA; NOAA's West Coast page (s2) says 97 in 1996,
Fisheries and Oceans Canada (s10) 96 in 1996, and the Center for Whale Research (s1) 98 without a year. Hanson and
others state the diet for summer in inland waters; in other seasons Chinook is about half or more. The size field (6.9
m) is stated by Fearnbach and others 2011 (s9): "Adult males reached an average (asymptotic) size estimate (±SE) of
6.9 ± 0.2 m".

## SS Thistlegorm (`thistlegorm`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| sunk | 6 October 1941 | s2 <https://www.mdpi.com/2571-9408/8/12/504> | "was sunk on the 6th October 1941" | 2026-12-25 | stated |
| depth | about 30 m | s2 <https://www.mdpi.com/2571-9408/8/12/504> | "the SS Thistlegorm quickly sank in 30 m of water" | 2026-12-25 | stated; page also gives 32 m |
| cause | air attack | s2 <https://www.mdpi.com/2571-9408/8/12/504> | "after being hit by two bombs from a German aircraft" | 2026-12-25 | stated |

The same paper also has the wreck "in 32 m of water" and "from approximately 16 to 30 m".

## WHOI, Cape Cod (`whoi`)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| kind | research institution | s4 <https://www.whoi.edu/who-we-are/> | "Woods Hole Oceanographic Institution is the world's leading, independent non-profit organization dedicated to ocean research, exploration, and education." | 2026-12-25 | derived |
| where | Woods Hole, MA | s4 <https://www.whoi.edu/who-we-are/> | "Location: Woods Hole, Massachusetts, U.S.A" | 2026-12-25 | stated |

"Research institution" is read from the institution's name and its own sentence. The same page lists Alvin, Jason,
Sentry and Atlantis, which supports the curio.

## USS Muskallunge: the wording and the sensitive line

- "Mid-Atlantic canyons" is on the custodian's model page after all, as a cell of its site table: "Location |
  Mid-Atlantic Canyons". The same page places the remains "off Long Island, New York".
- "Restricted underwater cultural heritage" is not on the model page or the history feature. It is in NOAA's "ROV Dive
  Summary, EX-21-03, Dive 11, June 26, 2021", a file held on the expedition's data server: the question "Was the dive
  restricted for Underwater Cultural Heritage?" is answered "Yes". The history feature says the remains "are protected
  from unauthorized disturbance by federal law". The model page types the site "UCH".
- That dive summary also prints coordinates of the dive track. They are not copied here, the file is not added to the
  entry's sources, and the position is not changed. The coordinates note says the custodian publishes none; that is
  true of the model page it read, not of the dive summary. The owner decides how this wreck's position may be shown.
- The lede says the model sits "at the position NOAA's dive summary gives"; the entry holds no position.
- "Five of NOAA's 15 modelled wrecks have withheld positions" (the `sensitive` text) is not checked.
- "Built 1942" reads the launch of 13 December 1942. Construction began on 7 April 1942 and commissioning was on 15
  March 1943.

## Entries without facts for their text, and the `where` added

| Entry | Source added | What it supports | Sentence quoted |
|---|---|---|---|
| great-barrier-reef | s2 UNESCO (archive copy), s3 NOAA Ocean Service | curio "A reef system in the Pacific" | s3: "the Great Barrier Reef is the largest coral reef system in the world"; "in the Coral Sea" |
| sargasso-sea | s2 NOAA Ocean Service | curio "A sea in the North Atlantic" | "It lies within the Northern Atlantic Subtropical Gyre." |
| menez-gwen | s2 OSPAR | curio "Named beside Lucky Strike"; `where` | "These are the Menez Gwen, Lucky Strike, Saldanha and Rainbow vents." |
| rainbow | s2 OSPAR | curio "Named beside Lucky Strike"; `where` | the same sentence |
| azores-ridge | s1 CBD | curio "A stretch of the Mid-Atlantic Ridge in the North Atlantic" | "spread over a section of the Mid Atlantic Ridge (MAR), at south of Azores" |

`where` for `menez-gwen` and `rainbow` is "South-west of the Azores", from OSPAR: "there are four known vent fields in
the OSPAR area which are to the south-west of the Azores". The lede of all five, "No entry has been written for this
place yet", states nothing to support.

## Disagreements

| Entry | Fact or text | In the file | A source says |
|---|---|---|---|
| challenger | depth | 10,935 m | 10,920 m (GEBCO Gazetteer), 10,924 m (Bongiovanni 2021), 10,928 m (Five Deeps report) |
| great-barrier-reef | depth | 0-100 m | waters over 2,000 m (UNESCO) |
| azores-ridge | depth | 800-3,000 m | 840 to 3,460 m for the CBD area "South of the Azores", a different thing |
| gray-whales | calves | 60 in 2025 | 85 (NOAA pages s4, s6, s7), superseded by s25 |
| gray-whales | round_trip | 16,000-19,000 km | 10,000 miles on one NOAA page, 12,000 on another |
| humpbacks-polynesia | in_polynesia | July to November | July to December (s1), July to end of October (s2) |
| southern-residents | first_count | peak 98 in 1995 | 97 in 1996 (s2), 96 in 1996 (s10) |
| blue-whales | ship_deaths | July to November | July to December (s21) |
| thistlegorm | depth | about 30 m | 32 m, same paper |
| marine-iguanas | largest_males | about 1 kg on Genovesa | 900 g (s3) |
| sardine-run | season | late May to July | "June or July" on the KwaZulu-Natal coast (s3) |

## Not found

- `ribbon` imagery (Sentinel-2) and seafloor (GEBCO): searched for a page tying either layer to the Ribbon Reefs; read
  the Sentinel and GEBCO hub pages, Beaman's overview and a Schmidt Ocean Institute cruise page.
- `great-barrier-reef` depth "0-100 m": searched three ways; read UNESCO, NOAA, the Queensland listing page and
  Beaman.
- `azores-ridge` depth "800-3,000 m" and a definition: searched; read the CBD template and the OSPAR case report.
- `sargasso-sea` depth "surface": searched; read the NOAA Ocean Service page.

## Weak sources

- `humpbacks-polynesia` s17, Te Mana o Te Moana: an association's news page. A peer-reviewed or government statement
  of July to November would be better.
- `humpbacks-polynesia` s16, Outre-mer La 1ère: a public broadcaster. The order itself (arrêté 622 CM of 13 May 2002,
  named by the association Mata Tohora) in the official journal would be better; it is not found online.
- `ribbon` s4, `lucky` s4: an institute researcher's overview and an institute magazine, not primary papers.
- `challenger` s5, The Maritime Executive: a trade magazine, cited beside the Navy account for the count of dives. An
  expedition report would be better.
- `muskallunge` s3, Construkted Reality: the model's host page, with NOAA's own description and the polygon count.
- `gibraltar` s3 is a model study; its sentence on the width is background, not a survey.

## Label and url corrections

- `grand-congloue` s5: the live page at journals.openedition.org answers a plain client with a bot check. The url is
  now the archive copy of 14 January 2026. The label stands.
- No other listed url or label is changed. `gray-whales` s5 redirects to a page titled for the closed mortality event
  and still opens.

## Pages that would not open to a plain client

- PubMed Central (`galapagos-hammerheads` s1, `blue-whales` s2): a bot check. Hearn 2010 is read as the Europe PMC
  full-text XML of the same article; the listed address is kept.
- Persee's PDF of Long 1987 is refused (403); the article's page texts open.
- repository.library.noaa.gov (403): Greenaway 2021 is read from the Internet Archive; the calf memorandum from the
  NOAA library mirror.
- Several publishers refuse or block (Science, Nature, Wiley, Royal Society, Company of Biologists, Elsevier, Taylor
  and Francis, Pulitzer Center). No fact added here rests on one of them, except McDonald 2009 (s16), whose abstract
  page opens.

## Not covered

- Listed sources that no fact cites are not checked for what they support, and ledes, `why`, `data`, months, phases,
  callouts and labels are not checked against sources.
- Long papers and reports are searched for the figures and read around them; they are not all read from end to end, so
  a different figure elsewhere in one of them can be missed.
- Licences of the new sources are not read.
- The `position` values and their sources are not rechecked.
