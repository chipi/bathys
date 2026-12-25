# Prose alignment: the proposal

> Every changed sentence, old and new, for the owner to see before anything is committed (rows D109 to D111 of the
> [owner's decisions](../wip/2026-12-24-owner-decisions.md)). 25 December 2026. The edits are in the working tree and
> are not committed. An independent reviewer checks each one.

## Look at first

1. `organization/fiu.json` now says 63 feet. The university's own Aquarius page says "Deployed 60 feet beneath the
   surface", so the old words had support. 63 feet agrees with the 19 m of the Aquarius entry and with its manual.
2. `place/humpbacks-polynesia.json`: the lede now gives two seasons side by side (leaflet and survey), while the fact
   reads "July to the end of October". The status fact now ends "(assessed 2008)", though the cited paper names a 2018
   assessment beside the 2008 one, and the species entry's status is left without a year.
3. `lib/strings/feature.ts`: the caption under every joined route map changes, not only the humpbacks'.
4. `glossary.json` carries a "reviewed" mark from the science openers review; eight definitions differ from what that
   review saw.

## The changes

### A. Text that disagrees with a decided fact

| File and field | Old sentence | New sentence | Why | Source and url | Passage | Read | Wording |
|---|---|---|---|---|---|---|---|
| `place/humpbacks-polynesia.json` lede, sentence 1 | Humpbacks that feed in Antarctic waters through the southern summer swim north to breed and calve in the warm, clear lagoons of Moorea, Tahiti and Rurutu from about July to November. | Humpbacks that feed in Antarctic waters through the southern summer swim north to breed and calve in the warm waters around the Society, Austral and Tuamotu-Gambier islands. | D106 season; review section 3, lede: "waters around", and the Tuamotu are omitted. The season moves into the next sentence | s2 <https://www.service-public.pf/diren/wp-content/uploads/sites/17/2025/05/MMM_2025.pdf> | "De juillet à fin octobre, les mégaptères arrivent en Polynésie et occupent progressivement le pourtour des îles, dans une grande partie des archipels de la Société, des Australes et des Tuamotu et Gambier." and "à proximité immédiate des îles" | 2026-12-25 | mine (the review's "waters around") |
| `place/humpbacks-polynesia.json` lede, sentence 2 (new) | (none) | The government's leaflet has them arriving from July to the end of October; a survey of 1997 to 2002 gives July to December. | D106; the two cited sources differ, so each is given | s2 <https://www.service-public.pf/diren/wp-content/uploads/sites/17/2025/05/MMM_2025.pdf>; s1 <https://www.cetaces.org/wp-content/uploads/2009/07/Gannier04_Megaptere.pdf> | "De juillet à fin octobre, les mégaptères arrivent en Polynésie et occupent progressivement le pourtour des îles, dans une grande partie des archipels de la Société, des Australes et des Tuamotu et Gambier."; "Humpback whales commonly are seen in French Polynesia from July to December" | 2026-12-25 | mine |
| `place/humpbacks-polynesia.json` lede, last sentence | No satellite track from French Polynesia has been published, so the southern leg is drawn as a schematic. | We found no published satellite track from French Polynesia, so the southern leg is drawn as a schematic. | Review section 3, callout 2: the absolute statement becomes the article's own wording | none: a statement of our search | (no source can state an absence) | 2026-12-25 | review's |
| `place/humpbacks-polynesia.json` months 6 | First arrivals at Rurutu | North through the Southern Ocean (inferred) | Review: no source gives Rurutu first, or June there; the month already belongs to the phase "North (inferred)" | s2 <https://www.service-public.pf/diren/wp-content/uploads/sites/17/2025/05/MMM_2025.pdf> | "De juillet à fin octobre, les mégaptères arrivent en Polynésie" | 2026-12-25 | mine |
| `place/humpbacks-polynesia.json` months 11 | Leaving south | Some still here (season to December in a 1997–2002 survey); departure south (inferred) | D106; the review asks for the inference to be marked | s1 <https://www.cetaces.org/wp-content/uploads/2009/07/Gannier04_Megaptere.pdf> | "Humpback whales commonly are seen in French Polynesia from July to December" | 2026-12-25 | mine |
| `place/humpbacks-polynesia.json` months 12 | In transit south | In transit south (inferred) | Review: mark it as inferred | review finding; no source states it for these whales | (inference, now marked) | 2026-12-25 | review's |
| `place/humpbacks-polynesia.json` phases, fourth name | South | South (inferred) | Same finding, on the phase that covers months 11 and 12 | review finding | (inference, now marked) | 2026-12-25 | mine |
| `place/humpbacks-polynesia.json` months 1, 2 and 3 (one change, three times) | Feeding in Antarctic waters | Feeding in Antarctic waters (inferred) | Review: months 1 to 3 are inferred for Polynesian whales and not marked | review finding | (inference, now marked) | 2026-12-25 | review's |
| `place/humpbacks-polynesia.json` pts, Rurutu (data) | (months 6 to 10) | (months 7 to 11, as Moorea and Tahiti) | Review: June at Rurutu is unsupported, and no source gives a difference from Moorea | s2 <https://www.service-public.pf/diren/wp-content/uploads/sites/17/2025/05/MMM_2025.pdf>; s1 <https://www.cetaces.org/wp-content/uploads/2009/07/Gannier04_Megaptere.pdf> | as above | 2026-12-25 | mine |
| `graphics.json` sketch-humpbacks-polynesia, second label | French Polynesia · July to November | French Polynesia · from July | D106; "from July" is true under both sources | s2 <https://www.service-public.pf/diren/wp-content/uploads/sites/17/2025/05/MMM_2025.pdf>; s1 <https://www.cetaces.org/wp-content/uploads/2009/07/Gannier04_Megaptere.pdf> | as above | 2026-12-25 | mine |
| `feature-article/humpbacks-polynesia.json` dek | Humpbacks fatten on Antarctic krill all summer | Humpbacks fatten mainly on Antarctic krill all summer | D106: the species eats krill and small fish | s3 <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.997491/full> | "Antarctic krill is the main prey item in the diet of Southern Hemisphere humpback whales" | 2026-12-25 | mine |
| `feature-article/humpbacks-polynesia.json` The feast, first sentence | Humpbacks of the Southern Hemisphere live on Antarctic krill. | Antarctic krill is the main food of Southern Hemisphere humpbacks. | D106. The next sentence (the chemical study) is unchanged | s3 <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.997491/full> | "Antarctic krill is the main prey item in the diet of Southern Hemisphere humpback whales" | 2026-12-25 | mine |
| `place/muskallunge.json` lede, last sentence | The model streams straight into our globe, set on the seafloor at the position NOAA's dive summary gives. | The model is published on Construkted Reality. | D108: the entry states it has no position | s1 <https://oceanexplorer.noaa.gov/photogrammetry/muskallunge/> | "stitched together in Rhinoceros 8 and uploaded to Construkted Reality" | 2026-12-25 | mine |
| `place/ribbon.json` lede, second sentence | Satellite imagery shows the reefs; the seafloor model shows the drop beside them. | The Ribbon Reefs run for over 100 km north of Port Douglas, and seaward of them the seafloor drops steeply down the continental slope. | D106 removed the two facts that name our map layers | s4 <https://www.deepreef.org/wp-content/uploads/2008/01/GBRWorldTreasure2008.pdf> | "The best known are the Ribbon Reefs that run for over 100 km north of Port Douglas." "Seaward of the outer barrier reefs in about 100 m of water, the seafloor begins the steep drop that marks the start of the continental slope" | 2026-12-25 | mine |
| `organization/fiu.json` curio | Owns an underwater laboratory, 60 feet down off the Florida Keys. | Owns an underwater laboratory, 63 feet down off the Florida Keys. | The Aquarius entry says 19 m (63 ft is 19.2 m). The operator's page s1 says "Deployed 60 feet beneath the surface": see "Look at first" | s9 (added) <https://environment.fiu.edu/aquarius/missions-research/_assets/aquarius-user-manual.pdf> | "Aquarius is located in a sand patch approximately 63 feet deep" | 2026-12-25 | mine |
| `organization/fiu.json` about, third paragraph | The laboratory rests about 60 feet down in the Florida Keys, where aquanauts make it a temporary home. | The laboratory rests about 63 feet down in the Florida Keys, where aquanauts make it a temporary home. | Same | s9 (added) <https://environment.fiu.edu/aquarius/missions-research/_assets/aquarius-user-manual.pdf> | "Aquarius is located in a sand patch approximately 63 feet deep" | 2026-12-25 | mine |
| `glossary.json` Xenophyophore | up to 20 cm across | up to 25 cm across | Openers record: contradicted | s49 <https://www.noc.ac.uk/blogs/jc257-xenophyo-what> | "reaching sizes of up to 25 cm" | 2026-12-25 | mine |
| `glossary.json` Abyssal plain | mostly 3,000 to 6,000 m down | mostly 4,000 to 6,000 m down | Partly: no source gives 3,000 m. Another listed source (s2) gives 3,500 m | s1 <https://courses.lumenlearning.com/suny-purchase-physicalgeology/chapter/18-1-the-topography-of-the-sea-floor/> | "the abyssal plains — exceedingly flat and from 4,000 m to 6,000 m deep" | 2026-12-25 | mine |
| `glossary.json` Argo program | 30+ contributing nations. | 30 contributing nations. | Partly | s11 <https://argo.ucsd.edu/about/> | "Each of the 30 countries that operate floats" | 2026-12-25 | mine |
| `glossary.json` Bathypelagic zone | Anglerfish, dragonfish, giant squid. | Anglerfish, dragonfish. | Partly: giant squid not found | s22 <https://oceanexplorer.noaa.gov/expedition-feature/19biolum-background-midnight-zone/> | "the dragonfishes (Stomiidae) are also among the dominant predators of the midnight zone" | 2026-12-25 | mine |
| `glossary.json` Biological pump | One of the most important climate-regulating mechanisms on Earth. | It helps regulate the amount of carbon dioxide in the atmosphere. | Partly: "one of the most important" not found | s23 <https://www.whoi.edu/ocean-learning-hub/ocean-topics/how-the-ocean-works/cycles/biological-carbon-pump/> | "helping regulate the amount of carbon dioxide in the atmosphere" | 2026-12-25 | mine |
| `glossary.json` Coral Triangle | 3,000+ fish species | 3,000+ reef fish species | Partly: the figure is for reef fish; NOAA gives over 2,000 | s34 <https://sdgs.un.org/partnerships/coral-triangle-initiative-coral-reefs-fisheries-and-food-security-cti-cff> | "more than 3,000 reef fish species" | 2026-12-25 | mine |
| `glossary.json` eDNA | water, sediment or air | water, soil or air | Partly: sediment is not named | s40 <https://www.usgs.gov/programs/biological-threats-and-invasive-species-research-program/science/water-soil-and-air> | "By collecting samples of water, soil, or air and analyzing the DNA in them" | 2026-12-25 | mine |
| `glossary.json` Epipelagic zone | Home to coral reefs, most commercial fish, and the phytoplankton producing half of Earth's oxygen. | Home to coral reefs and the phytoplankton producing half of Earth's oxygen, and essential for fisheries. | Partly: "most commercial fish" not found | s44 <https://www.whoi.edu/know-your-ocean/ocean-topics/how-the-ocean-works/ocean-zones/sunlit-zone/> | "making this part of the ocean essential for fisheries"; "Phytoplankton produce about half of the oxygen we breathe" | 2026-12-25 | mine |

### B. Open findings of the seven reviews

| File and field | Old sentence | New sentence | Why | Source and url | Passage | Read | Wording |
|---|---|---|---|---|---|---|---|
| `place/sardine-run.json` fact 2026 value | die-off Jul–Sep; fishing resumed 5 Nov under limits | die-off Jul–Sep, Namibia to Wild Coast; fishing paused 31 Oct, resumed 5 Nov under limits | Sardine review section 3; s15 added to the fact | s15 <https://mg.co.za/the-green-guardian/2026-09-11-sardine-fishery-faces-possible-restrictions-as-phv-mortality-spreads/>; s16 <https://www.gov.za/news/media-statements/forestry-fisheries-and-environment-reports-sardine-deaths-12-nov-2026> | "from Henties Bay in Namibia to the northern Wild Coast"; "No directed sardine fishing took place between the previous measures which expired on 31 October 2026 and the new limits taking effect." | 2026-12-25 | review's |
| `place/sardine-run.json` months 4 (removed) | Shoals gather on the eastern Agulhas Bank | (none) | Review: unsupported | review finding | (no source) | 2026-12-25 | review's |
| `place/sardine-run.json` phases (removed) | Gathering | (none) | Review: the phase is unsupported | review finding | (no source) | 2026-12-25 | review's |
| `place/sardine-run.json` pts, Eastern Agulhas Bank (data) | (months 4 and 5) | (month 5) | Follows from the removal of month 4 | review finding | (no source) | 2026-12-25 | mine |
| `place/sardine-run.json` months 6 | The Wild Coast; peak between Waterfall Bluff and Port St Johns | The Wild Coast, the first fish reaching Durban; aerial sighting rates highest in the Waterfall Bluff bight | Review: the peak is unsupported, cite the aerial rates; arrival is June | s18 <https://nisc.com/products/abstracts/14976/x>; s27 <https://sajs.co.za/article/download/5887/7958> | "Sardine sighting rates were highest within the Waterfall Bluff Bight"; "from a mean Julian date of 161 (~June 10) for the first decade of the data set to a mean Julian date of 173 (~June 22)" | 2026-12-25 | mine |
| `place/sardine-run.json` months 7 | Off southern KwaZulu-Natal and Durban; eggs off Park Rynie | June and July: off southern KwaZulu-Natal and Durban; eggs off Park Rynie | Review: "Say June and July" | s27 <https://sajs.co.za/article/download/5887/7958> | "from a mean Julian date of 161 (~June 10) for the first decade of the data set to a mean Julian date of 173 (~June 22)" | 2026-12-25 | review's |
| `place/sardine-run.json` pts, Durban (data) | (month 7) | (months 6 and 7) | Same finding | s27 <https://sajs.co.za/article/download/5887/7958> | "from a mean Julian date of 161 (~June 10) for the first decade of the data set to a mean Julian date of 173 (~June 22)" | 2026-12-25 | mine |
| `place/sardine-run.json` data | We found no tagging study; OBIS and GBIF hold point records only. | We found no tagging study. | Review: the OBIS and GBIF clause is unsupported | none | (clause removed) | 2026-12-25 | mine |
| `place/blue-whales.json` data | Satellite-tag tracks are published on Movebank (DOI 10.5441/001/1.5ph88fk2, CC0 per its DataCite record): a real track can replace this corridor. | The route drawn is a schematic corridor of whales tagged off California, not a track. Satellite-tag tracks from 1993 to 2007 are published on Movebank (DOI 10.5441/001/1.5ph88fk2, CC0 per its DataCite record) and are not drawn here. | Review section 3: the data reads as a to-do; the route is not said to be of California-tagged whales | s33 (added) <https://api.datacite.org/dois/10.5441/001/1.5ph88fk2> | "During the period 1993 to 2007, Argos satellite tags were attached to 159 whales, mainly off the coast of California during late summer"; rights "CC0 1.0 Universal" | 2026-12-25 | mine (the review's "whales tagged off California") |
| `place/blue-whales.json` months 9 and 10 | some to Oregon and Washington | some to Oregon, Washington and farther north | Review section 3: omits British Columbia and Alaska | s5 <https://www.fisheries.noaa.gov/s3/2024-12/2023-sar-blue-whale-enp.pdf> | "satellite tracks of blue whales in Gulf of Alaska and Canadian waters" | 2026-12-25 | mine |
| `place/gray-whales.json` lede, second sentence | NOAA gives the round trip as about 10,000 miles, in some cases upwards of 14,000. | NOAA's figures for the round trip run from about 16,000 to 19,000 km, and in some cases more than 22,000. | Review section 3, lede: miles against km, and the 12,000-mile figure is omitted | s1 <https://www.fisheries.noaa.gov/species/gray-whale>; s24 <https://www.fisheries.noaa.gov/west-coast/science-data/gray-whales-eastern-north-pacific> | "about 10,000 miles round-trip and in some cases upwards of 14,000 miles"; "about 12,000 miles round trip" (16,000 to 19,000 km; 14,000 miles is 22,500 km) | 2026-12-25 | review's (sentence 11 of the article) |
| `place/gray-whales.json` data | NOAA's pages give about 10,000 to 14,000 miles for the round trip. | NOAA's pages give about 16,000 to 19,000 km for the round trip, in some cases more than 22,000. | Same finding, where the data field repeats it | s1 <https://www.fisheries.noaa.gov/species/gray-whale>; s24 <https://www.fisheries.noaa.gov/west-coast/science-data/gray-whales-eastern-north-pacific> | "about 10,000 miles round-trip and in some cases upwards of 14,000 miles"; "about 12,000 miles round trip" (16,000 to 19,000 km; 14,000 miles is 22,500 km) | 2026-12-25 | mine |
| `place/southern-residents.json` phases (added, months 6 and 7) | (none) | Outer approaches / shifting | Orca review section 3: June and July have no band | record months 6 and 7, their sources not re-opened | (not re-read) | 2026-12-25 | review's |
| `graphics.json` sketch-southern-residents, first label | Summer, inland | Summer, inland (the long-standing pattern) | Orca review: the historical pattern is stated as current | review finding and the article ("The pattern is changing") | (not re-read at source) | 2026-12-25 | review's |
| `place/humpbacks-polynesia.json` fact status value | Oceania: Endangered | Oceania: Endangered (assessed 2008) | Humpback review: add "(assessed 2008)" | s3 <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.997491/full> | "these are still listed as “Endangered” (Childerhouse et al., 2008; Cooke, 2018)". The page cites a 2018 assessment too: see "Look at first" | 2026-12-25 | review's |
| `place/humpbacks-polynesia.json` callout 2 | No track from French Polynesia has been published. | We found no published satellite track from French Polynesia. | Review: use the article's wording | none: a statement of our search | (no source can state an absence) | 2026-12-25 | review's |
| `place/humpbacks-polynesia.json` data | The owner's own photos from French Polynesia will replace this one. | (none) | A note to ourselves that a visitor reads; removed | none | (removed) | 2026-12-25 | mine |
| `graphics.json` sketch-humpbacks-polynesia, first label | Antarctica · January to March | Antarctica · southern spring to autumn | Review: January to March is narrower than the season in the sources. Its "December to May" is stated by no page read | s10 <https://www.frontiersin.org/articles/10.3389/fmars.2022.1036860/full> | "once individuals arrive to the WAP, they often feed for several months between the austral spring and fall" (western Antarctic Peninsula whales) | 2026-12-25 | mine |
| `graphics.json` plate-humpback look | Pectoral fins up to 30 percent of the body's length | Pectoral fins up to about 30 percent of the body's length | Review: "up to about 30 percent" | Alaska Fish and Game <https://adfg.alaska.gov/static/education/wns/humpback_whale.pdf> | "The flippers can reach 25 to 30 percent of the total length of the animal." | 2026-12-25 | review's |
| `feature.ts` routeNote | The route joins places named in published studies; it is an approximate corridor, not a track. | The route is an approximate corridor, not a track; some points may be interpolated between places named in published studies. | Humpback review: the caption is false for interpolated points. The string serves every route, hence "may be" | none: a statement about our drawing | (none) | 2026-12-25 | mine |

### C. HMS Challenger

| File and field | Old sentence | New sentence | Why | Source and url | Passage | Read | Wording |
|---|---|---|---|---|---|---|---|
| `asset/hms-challenger.json` start_year | (1861, no source) | (1858, source s6) | D110 | s6 (added) <https://www.rmg.co.uk/stories/maritime-history/how-design-research-ship-building-hms-challenger> | "First launched on 13 February 1858 from Woolwich Dockyard, HMS Challenger was one of ten warships of the Pearl class of 21-gun corvettes" | 2026-12-25 | (value decided by the owner) |

## Source lists

No sentence of an entry changes with these. Each added page is opened on 25 December 2026.

| Entry | Change | Why, and what the page states |
|---|---|---|
| `place/humpbacks-polynesia.json` | s18 added: XTERRA Planet: Following the call of the humpback in Moorea (Michael Poole interview, undated) <https://xterraplanet.com/story/following-the-call-of-the-humpback-in-moorea> | Humpback review: Poole/Xterra absent. "Each breeding population of humpback whales in the world has its own national anthem". Weak: a travel magazine page |
| `place/humpbacks-polynesia.json` | s19 added: Griffith University, 2024: future climate impacts put whale diet at risk <https://news.griffith.edu.au/2024/05/20/future-climate-impacts-put-whale-diet-at-risk/> | The study the article's feeding paragraph rests on: "the diet of all tested humpback whale populations was Antarctic krill" |
| `place/humpbacks-polynesia.json` | s20 added: Capella et al. 2018, Endangered Species Research: killer whale attacks on humpback whales (abstract) <https://int-res.com/abstracts/esr/v37/p207-218> | Confirmation record, tooth scars: "11.5% of adults and 19.5% of calves had rake marks on their flukes". Abstract only |
| `place/blue-whales.json` | s32 added: Bay Nature, 16 June 2020: a possible record number of blue whales at the Farallones <https://baynature.org/2020/06/16/a-possible-record-number-of-blue-whales-visit-the-farallones/> | Review A2: "The biologists counted 47 blue whales in an hour", from the lighthouse |
| `place/blue-whales.json` | s33 added: Mate et al., Movebank data: blue whale satellite tracks in the Northeast Pacific (DataCite record) <https://api.datacite.org/dois/10.5441/001/1.5ph88fk2> | Cited for the data field above |
| `place/gray-whales.json` | s26 added: Lang, Eguchi and Weller 2026, NOAA-TM-NMFS-SWFSC-737: abundance of eastern North Pacific gray whales 2025/2026 <https://www.fisheries.noaa.gov/s3/2026-07/lang-2026-abundance-gray-whales.pdf> | Review: memo 737 missing. Title page: "Abundance of eastern North Pacific gray whales 2025/2026" |
| `place/gray-whales.json` | s27 added: US Marine Mammal Commission: western North Pacific gray whales <https://www.mmc.gov/priority-topics/species-of-concern/western-north-pacific-gray-whales/> | Confirmation record, the western population: "Summer, fall feeding grounds at Sakhalin Island, Russia" |
| `place/galapagos-hammerheads.json` | s20 added: National Geographic, 2018: new find could save Galapagos hammerhead sharks <https://www.nationalgeographic.com/environment/2018/10/new-find-could-save-galapagos-hammerhead-sharks> | Bubbles quote: "Even the sound of bubbles scares them away" |
| `place/galapagos-hammerheads.json` | s21 added: Charles Darwin Foundation: when a sandy patch becomes a shark scratching post <https://www.darwinfoundation.org/en/news/stories/when-a-sandy-patch-becomes-a-shark-scratching-post-learning-about-chafing-behavior/> | Cameras at Wolf, 2022: a male "chafed its claspers ... against the sand" within the group |
| `place/galapagos-hammerheads.json` | s22 added: UNC Center for Galapagos Studies: scalloped hammerheads in the Galapagos <https://galapagos.unc.edu/scalloped-hammerheads-in-the-galapagos/> | Isabela nursery, summer 2022: "immediately caught five scalloped hammerheads" |
| `place/galapagos-hammerheads.json` | s23 added: Chiriboga-Paredes et al. 2022, a putative nursery site at San Cristóbal (abstract, REDI record) <https://redi.cedia.edu.ec/document/131555> | San Cristóbal: "A fortuitous finding of hammerhead shark pups in 2017". Springer and USFQ refused; an index record |
| `place/galapagos-hammerheads.json` | s24 added: Elizondo-Sancho et al. 2022, PLoS ONE: nursery grounds of the Eastern Tropical Pacific <https://pmc.ncbi.nlm.nih.gov/articles/PMC9757582/> | "individuals within nursery areas were more closely related than expected by chance". Read as Europe PMC XML |
| `place/galapagos-hammerheads.json` | s25 added: White et al. 2015, Conservation Biology: elasmobranchs at Cocos Island (abstract) <https://doi.org/10.1111/cobi.12478> | "iconic scalloped hammerhead shark (Sphyrna lewini) (-45%)" over 21 years. Abstract, read through Europe PMC |
| `place/galapagos-hammerheads.json` | s26 added: Espinoza et al. 2024, Scientific Reports: a decade of submersible observations at Cocos Island <https://pmc.ncbi.nlm.nih.gov/articles/PMC11178919/> | Cocos submersible dives 2010 to 2019, an increasing trend and a shift deeper. Abstract, read through Europe PMC |
| `place/galapagos-hammerheads.json` | s27 added: Keller et al. 2021, Current Biology: sharks' use of Earth's magnetic field (abstract) <https://doi.org/10.1016/j.cub.2021.03.103> | Bonnetheads: "magnetic map cues can elicit homeward orientation". Abstract, read through Europe PMC |
| `place/galapagos-hammerheads.json` | s28 added: Nova Southeastern University: satellite tagging reveals a birthing migration <https://news.nova.edu/?p=9728> | Alicia: "traveled 1,300 km to the Gulf of Chiriqui". Also "After just six days in Panama's coastal waters" |
| `place/marine-iguanas.json` | s23 added: Galapagos Conservation Trust: the impact of El Niño on marine iguanas, part 2 <https://galapagosconservation.org.uk/investigating-the-impact-of-el-nino-on-marine-iguanas-part-2/> | The 2024 die-off: "we noted the presence of dead iguanas along the coast and many adult individuals looking small and malnourished" |
| `asset/hms-challenger.json` | s6 added: Royal Museums Greenwich: HMS Challenger, how to design a research ship <https://www.rmg.co.uk/stories/maritime-history/how-design-research-ship-building-hms-challenger> | See C |
| `organization/fiu.json` | s9 added: FIU: Aquarius User Manual <https://environment.fiu.edu/aquarius/missions-research/_assets/aquarius-user-manual.pdf> | See A |
| `place/gray-whales.json` | s10 removed | Review: Urbán 2021 listed twice; s3 is the same DOI and stays |
| `place/southern-residents.json` | s8 removed | Review: Hanson 2021 listed twice; s3 is the same DOI and stays |

## Needs a new drawing

None of these is changed here. The words are the review's or, where marked, the confirmation record's summary of it.

- Gray whale plate: "hump reads as a small fin; long rorqual-like grooves; check and redraw".
- Orca plate and silhouette: "Both plate and silhouette draw the flukes like an upright fish tail".
- Orca diagram: "the salmon have a pink side stripe and read as rainbow trout or steelhead more than ocean Chinook. The
  same four whales appear in both panels, although the winter caption is K and L pods."
- Iguana diagram: "the swimming animal's legs are spread; redraw" (confirmation record).
- Iguana plate and silhouette: "tail too short and reads round; cut-out residue" (confirmation record; it cannot tell
  whether the plate is since mended).
- Hammerhead route map: "Draw Malpelo as a separate thin acoustic link with its own style." The route data allows a
  solid or a dashed leg only, and a solid one reads as more certain, so this needs a change to the map, not to data.
- Plates of the sardine and the hammerhead: partly transparent cut-outs, a remark of the reviews, to be checked on a
  dark background.

## Needs review

- The section "Why that corner?" of `feature-article/galapagos-hammerheads.json` (row D69): no filed review covers it.

## Considered and not made

- Glossary definitions that describe features of the app, listed only: IUCN Red List ("Used in every Bathys species
  card."), OBIS ("Used in Bathys species cards for occurrence distribution maps."), Endemic ("Shown with a gold badge
  on Atlas species pages.").
- Other "partly" glossary entries (Bathymetry, GEBCO, Pelagic, Hadal zone): the unsupported part is a claim about the
  app or an inference the record explains; no listed source gives other words. OBIS is left whole, with its counts.
- Coral Triangle: the reef fish count stays at 3,000+, on the United Nations page; NOAA says over 2,000.
- Cold seep: the fact sheet says cracks or fissures and the entry says through sediment; the record marks it supported.
- The partly supported statements of the science openings are outside this task, which names the glossary.
- Blue whales: "peak feeding" beside a departure from mid-October, and no month text on the Gulf decline: remarks that
  ask for no wording.
- Humpback diver silhouette, 2.2 m long beside "A diver, 1.8 m tall": the review says "say so or check"; the drawing is
  not measured here.
- Humpbacks: month 7 ("Arrivals in the Society Islands") and the "Breeding and calving" phase (months 7 to 10) stay.
  Moorea's map point stays lit to November.
- Orcas: a caption naming the research boat, and news of J31: optional in the review, and not asked by the confirmation.
- `species/blue-whale.json` and the blue whale article name only the northern length: it agrees with the fact.

## Not checked

- No independent reader has seen these changes.
- No page is rendered: map points, the phase strip, the longer month texts and the labels on the diagrams are not seen
  in place, and a long month text or label can overflow.
- The mock-up under `web/mockup/` is not compared or changed.
- Findings the confirmation record counts as applied are not re-verified.
- Sources of months 6 and 7 of the orcas, and of the orca diagram label, are not re-opened.
- Abstracts only: Capella 2018, White 2015, Keller 2021, the aerial surveys, Chiriboga-Paredes 2022.
- Pages are searched for their passages, not read from end to end, so another figure on them that disagrees with an
  entry can be missed. The Royal Museums Greenwich page is read for the launch only.
- Whether other languages hold a copy of the changed glossary text or caption is not checked.
