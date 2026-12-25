# The sources of the asset facts, first set

> Source record for the facts and years of sixteen research assets (Alvin to Jason), gathered on 25 December 2026. A
reviewer checks the citations against it.

## Method

Every fact gets a page that is opened and read, and the sentence or cell that states the value is copied here. Pages
are fetched as text (PDFs through a text extractor) and each quote is matched against that text by a script that
ignores spacing. The NOAA NCEI record is served only to a client that keeps cookies. Wikis are not used as sources.
The verdicts are: stated; derived (arithmetic, rounding, or two statements read together); weak (the only page that
states it is a personal, hobby or commercial one); differs; not found. A year is listed as start_year or end_year.
All pages are read on 2026-12-25.

## Alvin

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| crew | 3 | s2 <https://ndsf.whoi.edu/alvin/specifications/> | "Personnel Complement: 1 pilot, 2 observers" | 2026-12-25 | derived: 1 pilot + 2 observers = 3 |
| rated | 6,500 m | s3 <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/hov-alvin/> | "to depths reaching 6,500 meters" | 2026-12-25 | stated |
| in_service | 1964 | s3 <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/hov-alvin/><br>s4 <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/hov-alvin/history-of-alvin/> | s3: "Commissioned in 1964 as one of the world’s first deep-ocean submersibles"<br>s4: "on May 26, 1964 delivered it to Woods Hole, where it was commissioned on June 5" | 2026-12-25 | stated |
| mission_alvin_dives | Alvin dives | s3 <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/hov-alvin/> | "The submersible has safely transported over 3,000 researchers on more than 5,000 dives" | 2026-12-25 | stated: the fact ties Alvin to its own dives |
| start_year | 1964 | s3 <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/hov-alvin/><br>s4 <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/hov-alvin/history-of-alvin/> | s3: "Commissioned in 1964"<br>s4: "where it was commissioned on June 5" | 2026-12-25 | stated |

The entry is in service, so end_year is null and names no source.

## ANGUS

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| length | 12 ft | s2 <https://www.whoi.edu/ocean-learning-hub/multimedia/takes-a-lickin/><br>s1 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | s2: "ANGUS’s 12-foot, 2-ton steel frame"<br>s1: "Contained within its 12-foot-long frame" | 2026-12-25 | stated |
| weight | about 2 tons | s2 <https://www.whoi.edu/ocean-learning-hub/multimedia/takes-a-lickin/> | "ANGUS’s 12-foot, 2-ton steel frame" | 2026-12-25 | stated |
| cameras | three 35 mm | s1 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | "three large-capacity 35-mm color cameras" | 2026-12-25 | stated |
| start_year | 1974 | s3 <https://www.whoi.edu/feature/history-hydrothermal-vents/discovery/1974.html> | "Woods Hole built a deep-towed camera sled called ANGUS (Acoustic Navigated Geological Undersea Surveyor) specifically for Project FAMOUS." | 2026-12-25 | derived: the page is headed "1974 - Project FAMOUS" and the FAMOUS dives are of 1974; no sentence says "first used in 1974" |
| end_year | left out | s1 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | "it was retired in the late 1980s" | 2026-12-25 | not found: no page read names a year; end_year is left out |

## Aquarius Reef Base

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| depth | 19 m | s2 <https://www.asc-csa.gc.ca/eng/missions/neemo/aquarius.asp> | "Deployed 19 metres underwater, 5.6 kilometres off Key Largo in Florida" | 2026-12-25 | stated: other figures differ, see Disagreements |
| in_water | 1987 | s3 <https://environment.fiu.edu/aquarius/working-with-aquarius/_assets/arb_factsheet_2019.pdf> | "1987 (September): Deployed in Salt River Canyon, St. Croix USVI" | 2026-12-25 | stated |
| run_by | FIU, since 2013 | s3 <https://environment.fiu.edu/aquarius/working-with-aquarius/_assets/arb_factsheet_2019.pdf> | "2013: Florida International University assumes operational control of Aquarius Reef" | 2026-12-25 | stated |
| start_year | 1987 | s3 <https://environment.fiu.edu/aquarius/working-with-aquarius/_assets/arb_factsheet_2019.pdf> | "1987 (September): Deployed in Salt River Canyon, St. Croix USVI" | 2026-12-25 | stated |

The entry is in service, so end_year is null and names no source.

## Argo float 3902586

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| cycle | 97 | s3 <https://argovis-api.colorado.edu/argo?id=3902586_097&data=pressure> | ""cycle_number":97" | 2026-12-25 | stated: latest profile on the date read |
| last_surfaced | 21 Dec 2026 | s3 <https://argovis-api.colorado.edu/argo?id=3902586_097&data=pressure> | ""timestamp":"2026-12-21T22:39:30.000Z"" | 2026-12-25 | stated: latest profile on the date read |
| where | 37.0° N 28.9° W | s3 <https://argovis-api.colorado.edu/argo?id=3902586_097&data=pressure> | ""coordinates":[-28.85296,37.024025]" | 2026-12-25 | derived: longitude, latitude; rounded to 37.0 N, 28.9 W |
| profile | to 2,000 m | s3 <https://argovis-api.colorado.edu/argo?id=3902586_097&data=pressure> | "10 sec sampling, 5 dbar average from 2000 dbar to 1400 dbar" | 2026-12-25 | derived: the deepest pressure in the returned data is 2030.1 dbar, about 2,000 m of sea water |
| start_year | 2024 | s4 <https://argovis-api.colorado.edu/argo?id=3902586_001D> | ""timestamp":"2024-05-24T19:17:00.000Z"" | 2026-12-25 | stated: cycle 001D, the first descending profile; the GDAC metadata file gives LAUNCH_DATE 20240524172500 |

The entry is in service, so end_year is null and names no source.

## Argo (towed sled)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| length | 15 ft | s1 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | "The original Argo used to find Titanic was 15 feet long" | 2026-12-25 | stated |
| weight | about 4,000 lb | s1 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | "and weighed about 4,000 pounds in air" | 2026-12-25 | stated |
| flown_at | 50–100 ft above the floor | s1 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | "while flying 50 to 100 feet above the sea floor" | 2026-12-25 | stated |
| start_year | 1985 | s1 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | "located in 1985 by the Woods Hole Oceanographic Institution’s new imaging vehicle Argo on its first deep-sea cruise" | 2026-12-25 | stated: first deep-sea use |
| end_year | left out | s1 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | "The original Argo was retired in the 1990s" | 2026-12-25 | not found: a decade, not a year; end_year is left out |

## RV Atlantis II

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| built | 1962 | s1 <https://www.whoi.edu/press-room/news-release/retirement-of-research-vessel-atlantis-ii-marks-the-end-of-an-era> | "Atlantis II was built by the Maryland Shipbuilding and Drydock Company in Baltimore, MD, under a $5 million grant from the National Science Foundation and launched September 8, 1962." | 2026-12-25 | derived: built and launched 1962 |
| length | 210 ft | s1 <https://www.whoi.edu/press-room/news-release/retirement-of-research-vessel-atlantis-ii-marks-the-end-of-an-era> | "the 210-foot Research Vessel Atlantis II" | 2026-12-25 | stated |
| miles_sailed | 1,006,912 | s1 <https://www.whoi.edu/press-room/news-release/retirement-of-research-vessel-atlantis-ii-marks-the-end-of-an-era> | "the ship sailed more than 1 million miles (1,006,912) on 468 cruises" | 2026-12-25 | stated |
| start_year | 1963 | s1 <https://www.whoi.edu/press-room/news-release/retirement-of-research-vessel-atlantis-ii-marks-the-end-of-an-era> | "Atlantis II arrived in Woods Hole February 1, 1963 from Baltimore and was officially turned over to WHOI that day. Three weeks later it went into service for science" | 2026-12-25 | stated |
| end_year | 1996 | s1 <https://www.whoi.edu/press-room/news-release/retirement-of-research-vessel-atlantis-ii-marks-the-end-of-an-era> | "July 8, 1996"<br>"Atlantis II is being retired from the Woods Hole Oceanographic Institution’s (WHOI) research fleet"<br>"will depart Woods Hole, MA, July 23 for the last time" | 2026-12-25 | stated |

## RV Atlantis

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| length | 83.5 m | s3 <https://oceanexplorer.noaa.gov/technology/vessel-atlantis/> | "274 feet (83.5 meters)" | 2026-12-25 | stated |
| built | 1997 | s3 <https://oceanexplorer.noaa.gov/technology/vessel-atlantis/> | "Built 1997" | 2026-12-25 | stated: table cell; a launch in 1996 is also reported, see Disagreements |
| mission_alvin_dives | Alvin dives | s5 <https://www.whoi.edu/wp-content/uploads/2026/09/RVAtlantis-fact-sheet.pdf> | "The ship has supported Alvin on more than 2,000 dives" | 2026-12-25 | stated |
| start_year | 1997 | s5 <https://www.whoi.edu/wp-content/uploads/2026/09/RVAtlantis-fact-sheet.pdf><br>s6 <https://www.whoi.edu/press-room/news-release/retirement-of-research-vessel-atlantis-ii-marks-the-end-of-an-era> | s5: "operated by Woods Hole Oceanographic Institution (WHOI) since 1997"<br>s6: "will begin service in the summer of 1997" | 2026-12-25 | stated |

The entry is in service, so end_year is null and names no source.

## Calypso

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| built | 1942 | s8 <https://www.navsource.net/archives/11/192026.htm> | "Launched 21 March 1942"<br>"Completed and transferred to Great Britain 22 August 1942" | 2026-12-25 | stated |
| in_service | 1950–1996 · Cousteau | s1 <https://www.cousteau.org/know/vessels/calypso/><br>s9 <https://www.vliz.be/imisdocs/publications/230852.pdf> | s1: "the ship was discovered in Malta by Cousteau in 1950"<br>s1: "In 1996, Calypso was tragically struck by a barge in Singapore."<br>s9: "shape. That was in 1950." | 2026-12-25 | derived: from 1950 to the sinking of 1996 |
| length | about 42 m | s10 <https://www.schiffe-und-mehr.com/app/download/9842116/Historie+076+Expeditionsschiff+Calypso.pdf> | "Länge: 42 m" | 2026-12-25 | weak: a hobby leaflet; other lengths differ, see Disagreements |
| built_as | British yard minesweeper J-826 | s1 <https://www.cousteau.org/know/vessels/calypso/><br>s8 <https://www.navsource.net/archives/11/192026.htm> | s1: "Originally a World War II British minesweeper named J-826"<br>s8: "BYMS-1 Class Motor Minesweeper" | 2026-12-25 | derived: BYMS is the British Yard Minesweeper class |
| sank | 8 January 1996, Singapore | s3 <https://www.farooqhussain.us/p/rv-calypso-part-ii-waiting><br>s1 <https://www.cousteau.org/know/vessels/calypso/> | s3: "On January 8, 1996, a barge being repositioned in Singapore harbor struck the wooden hull of the RV Calypso below her waterline, and she soon sank"<br>s1: "the iconic ship sank in port" | 2026-12-25 | weak: the day rests on a personal newsletter |
| start_year | 1950 | s1 <https://www.cousteau.org/know/vessels/calypso/><br>s9 <https://www.vliz.be/imisdocs/publications/230852.pdf> | s1: "the ship was discovered in Malta by Cousteau in 1950"<br>s9: "That was in 1950." | 2026-12-25 | derived: start of service as Cousteau's research ship; see Judgements |
| end_year | 1996 | s1 <https://www.cousteau.org/know/vessels/calypso/><br>s9 <https://www.vliz.be/imisdocs/publications/230852.pdf> | s1: "the iconic ship sank in port"<br>s9: "Problems arose in 1996 when the legendary"<br>s9: "Calypso collided with a barge and sank in the harbor of Sin-" | 2026-12-25 | derived: lost to service by the sinking; the s9 text is two columns, so the phrases are quoted apart |

## Chikyu

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| length | 210 m | s4 <https://web.archive.org/web/20241204083207/https://www.jamstec.go.jp/chikyu/e/about/spec.html> | "Length 210 m" | 2026-12-25 | stated: archive copy |
| built | 2005 | s4 <https://web.archive.org/web/20241204083207/https://www.jamstec.go.jp/chikyu/e/about/spec.html><br>s7 <https://www.jamstec.go.jp/e/about/equipment/ships/chikyu.html> | s4: "Delivery 29 July 2005"<br>s7: "CHIKYU , completed in July 2005" | 2026-12-25 | stated |
| operator | JAMSTEC | s5 <https://sd.copernicus.org/articles/1/32/2005/sd-1-32-2005.pdf> | "After the delivery in late July of this year, JAMSTEC’s Center for Deep Earth Exploration (CDEX ) has taken responsibility for ship operations." | 2026-12-25 | stated: article of 2005 |
| start_year | 2005 | s6 <https://sd.copernicus.org/articles/3/52/2006/sd-3-52-2006.pdf> | "Construction of the Chikyu finished in July 2005"<br>"set sail in early August 2005" | 2026-12-25 | stated: first use, in operational tests; the extracted text is two columns, so the phrases are quoted apart |

The entry is in service, so end_year is null and names no source.

## Deep Cabin

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| depth | 25–30 m | s2 <https://cousteau.org/know/inventions/conshelf><br>s3 <https://web.archive.org/web/20160318095134id_/http://www.passion-calypso.com/mission-1963-precontinent-2/> | s2: "A Deeper Station at 30 Meters (100 Feet)"<br>s3: "-25 mètres: la petite maison" | 2026-12-25 | stated: s3 gives 25, s2 gives 30 |
| in_service | 1963 · Cousteau | s2 <https://cousteau.org/know/inventions/conshelf> | "Conshelf II: The Starfish House (1963)" | 2026-12-25 | stated |
| crew | 2 | s2 <https://cousteau.org/know/inventions/conshelf> | "Housing two divers for a week" | 2026-12-25 | stated |
| stay | one week | s2 <https://cousteau.org/know/inventions/conshelf> | "Housing two divers for a week" | 2026-12-25 | stated |
| today | removed | s5 <https://cassiopeiasafari.com/precontinent-ii/> | "After the experiment the two ”houses” (the Starfish House and the Submersible Cabin) were dismantled" | 2026-12-25 | weak: a dive operator's page; a Cousteau or expedition record would be better |
| start_year | 1963 | s2 <https://cousteau.org/know/inventions/conshelf> | "Conshelf II: The Starfish House (1963)" | 2026-12-25 | stated |
| end_year | 1963 | s2 <https://cousteau.org/know/inventions/conshelf><br>s5 <https://cassiopeiasafari.com/precontinent-ii/> | s2: "Conshelf II: The Starfish House (1963)"<br>s5: "After the experiment the two ”houses”" | 2026-12-25 | derived: removed after the experiment of 1963 |

## Deep Discoverer

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| size | 3.2 × 2.0 × 2.6 m | s1 <https://oceanexplorer.noaa.gov/technology/subs-deep-discoverer/> | "10.4 feet (3.2 meters)"<br>"6.4 feet (2 meters)"<br>"8.5 feet (2.6 meters)" | 2026-12-25 | stated: cells Length, Width, Height |
| weight | 4,400 kg | s1 <https://oceanexplorer.noaa.gov/technology/subs-deep-discoverer/> | "9,700 pounds (4,400 kilograms)" | 2026-12-25 | stated |
| lights | 28 LED | s1 <https://oceanexplorer.noaa.gov/technology/subs-deep-discoverer/> | "Deep Discoverer ’s 28 LED lights" | 2026-12-25 | stated |
| start_year | 2013 | s1 <https://oceanexplorer.noaa.gov/technology/subs-deep-discoverer/> | "Operating Since 2013" | 2026-12-25 | stated: table cell |

The entry is in service, so end_year is null and names no source.

## DEEPSEA CHALLENGER

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| crew | 1 | s1 <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/deepseachallenger/> | "is a one-person submersible capable of reaching full-ocean depth" | 2026-12-25 | stated |
| deepest | 10,908 m | s2 <https://www.pmel.noaa.gov/pubs/PDF/dzia4367/dzia4367.pdf><br>s3 <https://www.guinnessworldrecords.com/world-records/613583-first-dive-to-the-challenger-deep-by-a-crewed-vessel-solo> | s2: "Cameron[3] reported a pressure-gauge based estimate of 10,908 m deep."<br>s3: "to a depth of 10,908 metres (35,787 feet)" | 2026-12-25 | stated |
| dive | 26 Mar 2012 | s1 <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/deepseachallenger/> | "piloted by James Cameron to Challenger Deep, the deepest spot in the global ocean, on March 26, 2012" | 2026-12-25 | stated: s3 prints 25 March, see Disagreements |
| start_year | 2012 | s4 <https://deepseachallenge.com/expedition-journal/deepsea-challenger-makes-first-dive/> | "January 26, 2012"<br>"the sub team started to prepare for her first “dive”" | 2026-12-25 | stated |
| end_year | left out | none | none | 2026-12-25 | not found: see Not found; end_year is left out |

## Falkor (too)

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| length | 110.6 m | s1 <https://schmidtocean.org/falkortoo_specifications/> | "Length Overall 110.6 meters" | 2026-12-25 | stated: table cell |
| beam | 20.0 m | s1 <https://schmidtocean.org/falkortoo_specifications/> | "Beam, overall 20.0 meters" | 2026-12-25 | stated: table cell |
| tonnage | 7,257 GT | s1 <https://schmidtocean.org/falkortoo_specifications/> | "International Gross Tonnage 7,257 GRT" | 2026-12-25 | stated: the page writes GRT |
| berths | 70 | s3 <https://schmidtocean.org/education/falkor-too-qa/> | "and the ship has 70 berths" | 2026-12-25 | stated: disputed: the launch release says 98, see Disagreements |
| built | 2011 | s1 <https://schmidtocean.org/falkortoo_specifications/> | "Year Built / Year Converted 2011 / 2022" | 2026-12-25 | stated: table cell |
| imo | 9523378 | s4 <https://www.ncei.noaa.gov/archive/archive-management-system/OAS/bin/prd/jquery/platform/details/13931> | "IMO : 9523378" | 2026-12-25 | stated |
| mission_fkt250220_south_sandwich_islands | FKt250220 South Sandwich Islands | s5 <https://service.rvdata.us/api/cruise/cruise_id/FKt250220> | ""cruise_id":"FKt250220","cruise_name":"Searching For New Species in the South Sandwich Islands""<br>""vessel_name":"Falkor (too)"" | 2026-12-25 | stated |
| mission_fkt230602_octopus_odyssey | FKt230602 Octopus Odyssey | s6 <https://www.bco-dmo.org/project/925236> | "aboard R/V Falkor (too) for the Octopus Odyssey Leg 1 expedition Fkt230602" | 2026-12-25 | stated |
| start_year | 2023 | s7 <https://schmidtocean.org/schmidt-ocean-institute-launches-new-research-vessel/> | "March 3, 2023"<br>"launched today its newly refitted 110-meter global-class research vessel" | 2026-12-25 | stated: start as a research vessel |

The entry is in service, so end_year is null and names no source.

## HMS Challenger

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| expedition | 1872–1876 | s1 <https://www.lindahall.org/about/news/scientist-of-the-day/hms-challenger/><br>s2 <https://www.rmg.co.uk/stories/maritime-history/hms-challenger-expedition-oceanography-trailblazer> | s1: "sailed from Portsmouth, England, on Dec. 21, 1872"<br>s2: "the Challenger Expedition (1872–76)" | 2026-12-25 | stated |
| distance | 127,600 km | s2 <https://www.rmg.co.uk/stories/maritime-history/hms-challenger-expedition-oceanography-trailblazer> | "encompassed some 68,890 nautical miles (127,580 km)" | 2026-12-25 | derived: 127,580 km rounds to 127,600 km |
| deepest_sounding | 8,184 m | s3 <https://impact.ed.ac.uk/research/climate-environmental-crisis/the-first-challenger/> | "The deepest sounding of the voyage, in the Pacific, was recorded at 4,475 fathoms (26,850 ft; 8,184 m) deep." | 2026-12-25 | stated |
| start_year | 1861 | s4 <https://www.pdavis.nl/ShowShip.php?id=105> | "3 May 1861"<br>"Commanded (from commissioning at Sheerness until paying off at Sheerness) by Captain John James Kennedy" | 2026-12-25 | weak: first commission listed; see Judgements |
| end_year | 1921 | s4 <https://www.pdavis.nl/ShowShip.php?id=105> | "6 January 1921 Sold to J.B. Garnham for breaking up." | 2026-12-25 | weak: a personal naval history site; the Navy List or a National Archives ship's book would be better |

## Jason Junior

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| tether | 60 to 90 m (accounts differ) | s2 <https://www.whoi.edu/oceanus/feature/a-titanic-tale/><br>s4 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | s2: "Attached to Alvin by a 60-meter tether"<br>s4: "it was attached to Alvin by a 300-foot fiber optic cable" | 2026-12-25 | derived: 60 m from s2; 300 ft = 91 m, about 90 m, from s4 |
| first_used | 1986 | s4 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | "Its first mission was exploration of the wreck of Titanic in 1986" | 2026-12-25 | stated |
| lost | 1991 | s4 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | "In late 1991 it was lost at sea when a barge carrying equipment to the Galápagos Islands sank" | 2026-12-25 | stated |
| start_year | 1986 | s4 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | "Its first mission was exploration of the wreck of Titanic in 1986" | 2026-12-25 | stated |
| end_year | 1991 | s4 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> | "In late 1991 it was lost at sea" | 2026-12-25 | stated |

## Jason

| Fact key | Value in the file | Source | Sentence or cell quoted | Date read | Verdict |
|---|---|---|---|---|---|
| rated | 6,500 m | s3 <https://ndsf.whoi.edu/jason/specifications-jason/> | "6,500m two-body mode" | 2026-12-25 | stated: the same list gives 4,500 m in single body mode |
| in_service | 1988 | s2 <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/ndsf-jason/><br>s4 <https://ndsf.whoi.edu/jason/history-of-jason/> | s2: "Jason was first launched in 1988"<br>s4: "went to sea for the first time in 1988" | 2026-12-25 | stated |
| start_year | 1988 | s2 <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/ndsf-jason/><br>s4 <https://ndsf.whoi.edu/jason/history-of-jason/> | s2: "Jason was first launched in 1988"<br>s4: "went to sea for the first time in 1988" | 2026-12-25 | stated |

The entry is in service, so end_year is null and names no source.

## Sources added for the text of an entry

| Entry | Source | Sentence supported |
|---|---|---|
| Alvin | s5, WHOI 1977 vents page | curio: first people to a hydrothermal vent ("led scientists to find hydrothermal vents for the first time"); "first people" itself is a reading, not a quote |
| ANGUS | s2, "Takes a Lickin'" | curio: the motto painted on the side |
| ANGUS | s4, WHOI 1977 vents page | lede: the photographs that led people to the first known vent animals |
| DEEPSEA CHALLENGER | s1, WHOI page | lede: transferred to WHOI in 2013 |
| DEEPSEA CHALLENGER | s5, Australian National Maritime Museum | lede: shown in Sydney since December 2024 |

## Judgements a reviewer checks

- Calypso: start_year is 1950, the start of the entry's service as Cousteau's research ship, as its `years` and its
  "In service" fact have it. The same hull entered Royal Navy service in 1942 (NavSource) as BYMS-26; a reading of
  "entered service" as the hull's first service gives 1942. The first trials as Calypso are of 1951.
- HMS Challenger: start_year is 1861, the first commission listed, not the launch of 1858 that `years` uses. Royal
  Museums Greenwich writes of a "14-year service as a warship" ending with the expedition, which points back to 1858.
- Falkor (too): start_year is 2023, the start as a research vessel. The NCEI record says "Commissioned Date : 2022".
- Falkor (too) `berths`: the file's 70 is cited to the institute's FAQ although the same institute prints 98.
- Aquarius `depth`: 19 m is cited although the operator prints 18 m for the seabed.

## Disagreements

| Entry and field | The file | The other figure | Where, and the words |
|---|---|---|---|
| angus `years` | 1974–1980s | late 1980s | s1: "retired in the late 1980s"; consistent, but no year |
| aquarius `depth` | 19 m | 18 m seabed, 14 m hatch | FIU fact sheet: "Depth of bottom directly below Aquarius: 18 m (60 fsw)" |
| aquarius `depth` | 19 m | 60 feet; 63 feet | FIU home page: "Deployed 60 feet beneath the surface"; FIU user manual: "approximately 63 feet deep" |
| atlantis `built` | 1997 | launched 1996 | WHOI release (s6): "was launched February 1, 1996" |
| calypso `length` | about 42 m | 136 ft (41.5 m); 43 m | NavSource: "Length 136'"; bateaux.com: "Le bateau de 43 mètres" (<https://www.bateaux.com/article/20129/La-Calypso-du-dragueur-de-mines-au-navire-oceanographique>) |
| chikyu `years` | 2005– | science operations from 2007 | Scientific Drilling 1 (s5): "incorporated into the Integrated Ocean Drilling Program (IODP) in late 2007" |
| deepsea-challenger `dive` | 26 Mar 2012 | 25 March 2012 | Guinness (s3): "on 25 March 2012" |
| falkor-too `berths` | 70 | 98 | launch release: "outfitted with 98 berths"; Baird Maritime: "a total of 98 berths" (<https://www.bairdmaritime.com/work-boat-world/specialised-fields/marine-research-and-training/vessel-refit-falkor-too-ex-platform-supplier-rebuilt-for-global-deep-sea-research>) |
| hms-challenger `years` | 1858–1921 | first commission 1861 | pdavis.nl (s4): "3 May 1861"; launch "13 February 1858" |
| jason-jr `tether` | 60 to 90 m | 300 feet is 91 m | s4; the value already says that accounts differ |

The `depth` and `depthNote` fields are not changed. The pages read agree with them for Alvin, ANGUS (20,000 feet),
Argo sled (6,000 m), Deep Discoverer and Jason. For Aquarius the other depths are in the table above. Alvin's WHOI
ships page of the Titanic years gives 4,500 m, the rating of that time.

## Not found

- angus end_year: WHOI says "late 1980s" only. Searched for the retirement year, the final cruise, and the sled's
  history; read the WHOI Titanic technology page and the 1974 and 1977 vents pages.
- argo-sled end_year: WHOI says "in the 1990s" only. Searched for the retirement year, a 1984 first test, and a
  successor vehicle.
- deepsea-challenger end_year: no page read says when it was retired. WHOI records the transfer to it in March 2013,
  which is not a retirement; a 2015 truck fire is reported in search results only. Searched for retirement, donation
  and the fire; read the WHOI page and the Australian National Maritime Museum release.

## Weak sources

- calypso `length`: schiffe-und-mehr.com, a hobby leaflet. A naval or Équipe Cousteau specification would be better.
- calypso `sank` (the day): Farooq Hussain's newsletter. A Singapore port record or Cousteau Society chronology would
  be better.
- deep-cabin `today` and end_year: Cassiopeia Safari, a dive operator.
- hms-challenger years: pdavis.nl, a personal naval history site.
- deepsea-challenger `deepest`: Guinness is a records publisher; it stands beside a NOAA PMEL paper that reports
  Cameron's own estimate.

## Label and url corrections

- atlantis s3 and s5: bare domain names replaced by publisher and page title.
- calypso s3, chikyu s4, deep-cabin s3 and s5, jason-jr s2, s3 and s4, jason s2 and s3: the same.
- No url is changed. The other sources listed by bare domain and not cited are left as they are.

## Pages that would not open

- World History Encyclopedia on Calypso (403); Figaro Nautisme (403); MIT Museum (429).
- Ifremer ERDDAP (503) and the US GDAC mirror (500); the float is read from Argovis and the Ifremer GDAC files.
- Science Museum Group and the Australian National Maritime Museum's collection record (403); Marine Log (403).
