# The Library: a kind for every cited source

This note records how each cited source with no kind, or only the generic `source`, gets one of the kinds the Library
page groups by. No source is added or removed, and no label or address changes. The classification reads the label and
the address; no page is opened.

## Rules

The vocabulary is the eleven kinds that the content files already use and that the Library page names. No kind is new.
The kind follows who publishes the document and what sort of document it is, not where a copy of it is kept: a journal
article in a repository is a paper, and an archived web page keeps the kind of the original.

- `paper` (Papers): a scholarly work by named authors, such as a journal article, preprint, conference paper, thesis or
  textbook, or an abstract or index record of one.
- `agency` (Agencies): a page, report, dataset, law or gazette of a government or intergovernmental body, including
  NOAA, NASA, Copernicus, the IPCC, FAO, UNESCO and IUCN.
- `institute` (Institutes): a page, news release or course material of a university, research institute, research
  laboratory or research centre that is not about a craft or station it runs.
- `programme` (Programmes): the own pages, datasets or records of a named scientific programme or shared data system,
  such as Argo, OBIS, WoRMS, GEBCO, EMODnet or PANGAEA.
- `operator` (Operators' own pages): the page of the organisation that runs a ship, vehicle or station, about that craft
  or station.
- `participant` (Participants' pages): a first-hand account by a person who takes part in what it describes.
- `interview` (Interviews): a published conversation with a named person.
- `museum` (Museums): a page of a museum.
- `pointer` (Encyclopedias): an encyclopedia entry.
- `partner` (Partners' pages): a page of a partner in a named mission.
- `report` (Reports): a news or magazine article, or a page of a company, charity, society, association or person that
  none of the rules above covers.

An address has one kind wherever it appears. An address that already carries one specific kind on another record keeps
that kind. Where it carries two, the records without one get the more frequent, and a tie goes to the one that sorts
first, as the page itself decides.

## The page and RFC-007

RFC-007 §9 names seven kinds: operator, agency, mission site, data provider, publisher, encyclopedia and community. The
page's strings and the content files use `operator`, `agency`, `institute`, `interview`, `museum`, `paper`,
`participant`, `partner`, `pointer`, `programme` and `report`. This note follows the page. RFC-007 also states, for
commit `42c6b58`, that 572 of 841 cited sources are unsorted; this classification removes them, so that paragraph and
the "Unsorted" line in UXS-009 "As built" describe an earlier state once it is committed.

## Counts

Source records are the entries in the content files; an address is counted once, as the page lists it. The page shows 12
groups before, with "Unsorted", and 11 after. 803 records change, in 50 files.

| Kind | Records before | Records after | Addresses before | Addresses after |
|---|---|---|---|---|
| paper | 6 | 357 | 6 | 260 |
| agency | 13 | 235 | 12 | 167 |
| report | 163 | 234 | 127 | 172 |
| operator | 117 | 122 | 89 | 90 |
| institute | 1 | 91 | 1 | 70 |
| programme | 5 | 62 | 3 | 46 |
| pointer | 17 | 17 | 14 | 14 |
| participant | 13 | 17 | 7 | 9 |
| museum | 7 | 9 | 6 | 8 |
| partner | 4 | 4 | 3 | 3 |
| interview | 1 | 2 | 1 | 2 |
| source | 400 | 0 |  |  |
| no kind | 403 | 0 |  |  |
| unsorted |  |  | 572 | 0 |
| total | 1150 | 1150 | 841 | 841 |

## Unsure

Each line names the kind given, then the other kind weighed.

- Textbooks and course books (LibreTexts, Lumen Learning, Pressbooks): `paper`, or `pointer`.
- Lecture notes and slides on university sites (Washington, Vancouver Island, Hawaii, Duisburg-Essen): `institute`, or
  `paper`. The University of Liège introduction to acoustic propagation: `paper`, or `institute`.
- The Sealab reports to the Office of Naval Research (Pauli and Clapper; Bowen and others): `agency`, or `participant`.
  Helmreich's university technical report: `paper`, or `institute`.
- State of the Coast KwaZulu-Natal, the Fennessy chapter: `agency`, or `paper`.
- Beaman, "The Great Barrier Reef: a world treasure" (deepreef.org): `paper`, or `report`.
- PANGAEA, BCO-DMO, Movebank and Argo data records: `programme`, or `institute` or `paper`.
- The National Snow and Ice Data Center and Discovery of Sound in the Sea: `institute`, or `programme`.
- The IMMA factsheet, Quiet Sound and the Marine Heatwave Tracker: `programme`, or `report` or `institute`.
- EMODnet: `programme`, or `agency`.
- ETH Zurich and Alfred Wegener Institute releases on ScienceDaily: `institute`, or `report`.
- National Geographic Education on ocean gyres: `report`, or `pointer`.
- The echopype source file and SonarDocs, each a transcription of a published formula: `report`, or `paper`.
- CFOO Sea Atlas: `institute`, or `report`. Atlas PALM: `report`, or `institute`.
- The IAPWS seawater release: `agency`, or `paper`.
- The Charles Darwin Foundation and the Center for Whale Research: `institute`, or `report`.
- The KZN Sharks Board and SANBI, both public bodies with research work: `agency`, or `institute`.
- The Scripps page on the Deep SOLO float and the WHOI directions page: `institute`, or `operator`.
- The Construkted Reality page for the NOAA model of USS Muskallunge: `report`, or `agency`.

## Existing kinds this note disagrees with

None of these changes. Each is a specific kind already in the files.

- `report` on an operator's own pages about its craft or station: `ndsf.whoi.edu` (home, Alvin, Sentry, Jason
  specifications), `whoi.edu/what-we-do/explore/` (Atlantis, Sentry, Jason, DEEPSEA CHALLENGER),
  `oceanexplorer.noaa.gov` (about, EX2605, Okeanos Explorer), `nautiluslive.org/about`,
  `joidesresolution.org/about-the-jr/`, `deep.com` (Vanguard, press), `schmidtocean.org` (about, contact, SuBastian),
  `jamstec.go.jp` (ships and submersibles), the French Oceanographic Fleet and Ifremer pages on Nautile and Le Suroît,
  and `cousteau.org` (Calypso, Conshelf, diving saucer). Most are `operator`.
- The same addresses carry `operator` on one record and `report` on another, for example the Calypso, Chikyu, Vanguard
  and several WHOI Titanic pages. One address needs one kind.
- `report` on university and institute pages (Oregon State, Scripps, UC San Diego, Edinburgh, the University of Texas,
  the National Oceanography Centre, WHOI "Who We Are"): `institute`.
- `report` on government pages (usa.gov, sanctuaries.noaa.gov, the Office of Naval Research, the UK company register,
  the CNRS release): `agency` or `institute`.
- `report` on `jisho.org` (a dictionary) and The Canadian Encyclopedia: `pointer`.
- `report` on Argovis, the WHOI Argo float page, Rolling Deck to Repository, BCO-DMO and OceanOPS: `programme`.
- `report` on museum pages (Royal Museums Greenwich research guide, the Oceanographic Museum of Monaco, Linda Hall
  Library): `museum`.
- `report` on journal articles in Oceanography (tos.org) and on the Challenger expedition's scientific summary: `paper`.
- `operator` on `argo.ucsd.edu/about/` and `/about/status/` where other records say `programme`.

## Not checked

- No page is opened, so a kind rests on the label and the address. Whether an address still answers, or says what its
  label says, is not checked.
- The kinds already in the files are not reviewed one by one; the list above is the pattern seen while reading them, not
  a full audit.
- Authors, dates and labels are not checked.
- The Library page is not looked at in a browser; the group counts come from the page's loader.

## Addresses classified

The table has 584 addresses: the 572 that stand under "Unsorted" and 12 that have a kind on one record and none on
another.

| Address | Kind | Label |
|---|---|---|
| <https://aappartnership.org.au/good-things-dont-come-in-threes-for-antarctic-sea-ice> | institute | Australian Antarctic Program Partnership, February 2024 ... |
| <https://academic.oup.com/zoolinnean/article-abstract/181/3/678/3795677> | paper | Miralles et al. 2017, the subspecies |
| <https://acp.copernicus.org/articles/24/11275/2024/> | paper | Raghuraman et al. 2024, Atmospheric Chemistry and Physics ... |
| <https://www.adb.org/multimedia/coral-triangle/index.html> | agency | Asian Development Bank: the Coral Triangle |
| <https://www.adn.com/wildlife/article/massive-murre-die-leaves-prince-william-sound-beaches-lined-seabird-bodies/2016/01/06/> | report | Anchorage Daily News, 6 January 2016: the Whittier beach |
| <https://www.aip.org/inside-science/solstice-shmolstice-why-the-coldest-days-are-still-to-come> | report | Inside Science, 2014: why the coldest days are still to come |
| <https://alaskapublic.org/news/environment/2026-11-18/lawsuit-seeks-federal-action-to-protect-north-pacific-gray-whales> | report | Alaska Public Media, November 2026: the lawsuit |
| <https://www.antarctica.gov.au/about-antarctica/animals/whales/humpback-whale/> | agency | Australian Antarctic Program: humpback whale |
| <https://api.datacite.org/dois/10.5441/001/1.5ph88fk2> | programme | Mate et al., Movebank data: blue whale satellite tracks in ... |
| <https://api.obis.org/v3/statistics> | programme | OBIS: statistics |
| <https://api.obis.org/v3/statistics?scientificname=Sphyrna%20lewini&geometry=POLYGON((-88%204.5,-86%204.5,-86%206.5,-88%206.5,-88%204.5))> | programme | OBIS API statistics: Sphyrna lewini in a two-degree box ... |
| <https://app.leg.wa.gov/RCW/default.aspx?cite=77.15.740> | agency | Washington State law RCW 77.15.740 |
| <https://apps.gov.bc.ca/pub/bcgnws/names/53200.json?outputSRS=4326> | agency | BC Geographical Names Office: Salish Sea |
| <https://archimer.ifremer.fr/doc/00070/18096/15644.pdf> | paper | Langmuir and others (Lucky Strike Team) 1993, RIDGE Events ... |
| <https://archimer.ifremer.fr/doc/00889/100050/110296.pdf> | paper | Groß et al. 2024, Science of the Total Environment: No ... |
| <https://archive.oceanexplorer.noaa.gov/explorations/sound01/background/acoustics/acoustics.html> | agency | NOAA Ocean Explorer: understanding ocean acoustics |
| <https://archive.org/details/projectsealabrep00paul> | agency | Pauli and Clapper (eds) 1967, Project Sealab Report, Office ... |
| <https://arctic.noaa.gov/report-card/report-card-2025/sea-surface-temperature-2025/> | agency | NOAA Arctic Report Card 2025: sea surface temperature, and ... |
| <https://argo.ucsd.edu/> | programme | Argo |
| <https://argo.ucsd.edu/?p=6104> | programme | Argo: status of float deployments |
| <https://argo.ucsd.edu/about/> | programme | Argo: about the programme |
| <https://argo.ucsd.edu/about/status/> | programme | Argo: implementation status |
| <https://argo.ucsd.edu/data/data-faq/> | programme | Argo: questions about the data |
| <https://argo.ucsd.edu/expansion/biogeochemical-argo-mission/> | programme | Argo: the biogeochemical mission |
| <https://argo.ucsd.edu/expansion/deep-argo-mission/> | programme | Argo: the Deep Argo mission |
| <https://argo.ucsd.edu/expansion/polar-argo/> | programme | Argo: floats in the polar seas |
| <https://argo.ucsd.edu/faq/> | programme | Argo: frequently asked questions |
| <https://argo.ucsd.edu/how-do-floats-work/> | programme | Argo: how floats work |
| <https://argo.ucsd.edu/oneargo/> | programme | Argo: the OneArgo design |
| <https://argo.ucsd.edu/wp-content/uploads/sites/361/2025/04/US_Argo_National_Report_AST26.pdf> | programme | US Argo national report, 2025 |
| <https://argo.ucsd.edu/wp-content/uploads/sites/361/2026/08/GOBGC_float_mission_change.pdf> | programme | GO-BGC, August 2026: notice of a change to how its floats ... |
| <https://www.atlaspalm.fr/s47_grdcongloue1.htm> | report | Atlas PALM: the wreck Grand Congloué 1 (in French) |
| <https://www.atlaspalm.fr/s48_grdcongloue2.htm> | report | Atlas PALM: the wreck Grand Congloué 2 (in French) |
| <https://baynature.org/2020/06/16/a-possible-record-number-of-blue-whales-visit-the-farallones/> | report | Bay Nature, 16 June 2020: a possible record number of blue ... |
| <https://baynature.org/?p=181925> | report | Bay Nature, July 2020 |
| <https://www.bbc.com/future/article/20240520-how-south-africas-sardine-run-is-changing> | report | BBC Future, May 2024 |
| <https://www.bco-dmo.org/dataset/733173> | programme | BCO-DMO dataset 733173: counts of settlers, 1998 to 2017 |
| <https://www.bco-dmo.org/dataset/986309> | programme | BCO-DMO dataset 986309: plankton pump catches, 1998 to 2025 |
| <https://bg.copernicus.org/articles/12/7519/2015/bg-12-7519-2015.html> | paper | Steinfeldt et al. 2015, Biogeosciences: upwelling speeds ... |
| <https://biogeochemical-argo.org/measured-variables-general-context.php> | programme | Biogeochemical-Argo: measured variables |
| <https://biolum.eemb.ucsb.edu/organism/dragon.html> | institute | The Bioluminescence Web Page, University of California: red ... |
| <https://calteches.library.caltech.edu/694/2/Lucky.pdf> | institute | Asimow, Engineering & Science (Caltech): Lucky Strike ... |
| <https://cascadiaresearch.org/files/Krahnetal2009inpress.pdf> | paper | Krahn et al. 2009: contaminants |
| <https://cascadiaresearch.org/publications/movements-north-pacific-blue-whales-during-feeding-season-southern-california-and/> | paper | Cascadia Research: Mate et al. 1999, movements of North ... |
| <https://www.cbd.int/gbf/targets/3> | agency | Convention on Biological Diversity: Global Biodiversity ... |
| <https://centaur.reading.ac.uk/118571/> | paper | Samset et al. 2024, Communications Earth & Environment ... |
| <https://cersat.ifremer.fr/Thematics/Sea-Surface-Temperature/Defining-sea-surface-temperature> | institute | Ifremer CERSAT: defining sea surface temperature |
| <https://www.cetaces.org/wp-content/uploads/2009/07/Gannier04_Megaptere.pdf> | paper | Gannier 2004, Aquatic Mammals: the survey of French ... |
| <https://cfoo.co.za/seaatlas/PDF/Waterfall%20bluff.pdf> | institute | CFOO Sea Atlas: Waterfall Bluff |
| <https://channelislands.noaa.gov/manage/resource/ship-strikes.html> | agency | Channel Islands sanctuary: ship strikes and the speed zone |
| <https://www.citizen.co.za/zululand-observer/news-headlines/local-news/2026/06/22/kzn-sardine-run-in-limbo-amid-warmer-water-conditions/> | report | Zululand Observer, 22 June 2026 |
| <https://climate.copernicus.eu/copernicus-august-was-worlds-joint-hottest-month-record-pushing-global-temperatures-back-above> | agency | Copernicus Climate Change Service, September 2026: August ... |
| <https://climate.copernicus.eu/copernicus-november-2026-first-month-record-exceed-2degc-above-pre-industrial-levels> | agency | Copernicus Climate Change Service, December 2026: November ... |
| <https://climate.copernicus.eu/global-sea-surface-temperature-reaches-record-high> | agency | Copernicus Climate Change Service, August 2023: the July ... |
| <https://climate.copernicus.eu/record-high-global-sea-surface-temperatures-continue-august> | agency | Copernicus Climate Change Service, September 2023: the ... |
| <https://climate.copernicus.eu/sites/default/files/custom-uploads/GCH-2025/GCH2025-full-report.pdf> | agency | Copernicus Climate Change Service: Global Climate ... |
| <https://www.cms.int/sites/default/files/document/2025-11/cms_cop15_doc.30.2.14_listing-proposal-scalloped-hammerhead-shark_e.docx> | agency | Ecuador's proposal to the Convention on Migratory Species ... |
| <https://www.cnn.com/2016/01/21/us/alaska-bird-die-off/index.html> | report | CNN, 21 January 2016: David Irons on the count |
| <https://www.coastkzn.co.za/wp-content/uploads/2024/12/KZNSOCR_Section_8.6_1.pdf> | agency | Fennessy 2022, commercial fishing, State of the Coast ... |
| <https://coastwatch.pfeg.noaa.gov/erddap/info/ncdcOisst21Agg_LonPM180/index.html> | agency | NOAA CoastWatch: the daily record's data description and ... |
| <https://www.columbia.edu/~dr2497/download/vitousek-et-al.-2007-bookchap.pdf> | paper | Vitousek, Rubenstein and Wikelski 2007: The evolution of ... |
| <https://construkted.com/asset/adxpborbdog/> | report | Construkted Reality: NOAA Ocean Exploration's USS ... |
| <https://coralreef.noaa.gov/digital-corals/stories/jun20/coral-triangle/> | agency | NOAA Coral Reef Conservation Program: the Coral Triangle |
| <https://coralreefwatch.noaa.gov/product/5km/index_5km_baa-max-7d.php> | agency | NOAA Coral Reef Watch: Bleaching Alert Area |
| <https://coralreefwatch.noaa.gov/product/5km/index_5km_dhw.php> | agency | NOAA Coral Reef Watch: Degree Heating Week |
| <https://coralreefwatch.noaa.gov/product/5km/methodology.php> | agency | NOAA Coral Reef Watch: 5 km methodology |
| <https://coralrestoration.org/post/historic-heatwave-triggering-coral-die-off-in-florida> | report | Coral Restoration Foundation, July 2023: Sombrero Reef |
| <https://courses.lumenlearning.com/suny-purchase-physicalgeology/chapter/18-1-the-topography-of-the-sea-floor/> | paper | Lumen Learning, Physical Geology, 18.1 the topography of ... |
| <https://courses.washington.edu/ocean101/Lex/Lecture22.pdf> | institute | University of Washington, Oceanography 101: sources and ... |
| <https://cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.pdf> | agency | NOAA Climate Prediction Center, 10 December 2026 |
| <https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.shtml> | agency | NOAA Climate Prediction Center, 10 December 2026: El Niño ... |
| <https://csl.noaa.gov/assessments/ozone/1989/vol2/section11.pdf> | agency | NOAA and others, 1989 ozone assessment: the cycle of sea ... |
| <https://dan.org/health-medicine/health-resource/dive-medical-reference-books/ears-diving/ears-equalization/> | report | Divers Alert Network: ears and equalization |
| <https://darwin-online.org.uk/converted/manuscripts/Darwin_C_R_BeagleDiary_EHBeagleDiary.html> | participant | Darwin's Beagle Diary |
| <http://www.darwinfoundation.org/en/news/all-news-stories/from-the-galapagos-to-panama-and-back-satellite-tracking-reveals-round-trip-migration-by-pregnant-scalloped-hammerhead-shark-to-coastal-birthing-grounds/> | institute | Charles Darwin Foundation: Cassiopeia's round trip |
| <https://www.darwinfoundation.org/en/documents/311/GR_68_2016.pdf> | paper | Peñaherrera-Palma, Harpp and Banks, Galapagos Research 68 ... |
| <https://www.darwinfoundation.org/en/news/all-news-stories/el-nino-2026-in-galapagos/> | institute | Charles Darwin Foundation: El Niño 2026 in Galápagos |
| <https://www.darwinfoundation.org/en/news/blog/cold-currents-big-predators-the-seasonal-pulse-of-predatory-fish-and-sharks-in-the-northern-galapagos-islands-of-darwin-and-wolf/> | institute | Charles Darwin Foundation: cold currents, big predators |
| <https://www.darwinfoundation.org/en/news/stories/when-a-sandy-patch-becomes-a-shark-scratching-post-learning-about-chafing-behavior/> | institute | Charles Darwin Foundation: Got an itch? Learning about ... |
| <https://data-argo.ifremer.fr/> | programme | Argo Global Data Assembly Center: index of all profiles |
| <https://data-argo.ifremer.fr/dac/coriolis/3902586/profiles/R3902586_097.nc> | programme | Argo GDAC (Ifremer): float 3902586, profile file ... |
| <https://data.geopf.fr/geocodage/search?q=Grand+Conglou%C3%A9&index=poi> | agency | IGN Géoplateforme place-name search: le Grand Congloué |
| <https://data.unesco.org/explore/dataset/whc001/> | agency | UNESCO World Heritage List dataset, record 820 |
| <https://www.deepreef.org/wp-content/uploads/2008/01/GBRWorldTreasure2008.pdf> | paper | Beaman, The Great Barrier Reef: a world treasure ... |
| <https://dev.pices.int/Publications/Presentations/2017-Pelagics/S3-D1-Bertrand.pdf> | paper | Bertrand et al. 2017, PICES symposium: why the northern ... |
| <https://www.dfo-mpo.gc.ca/species-especes/publications/mammals-mammiferes/whalereview-revuebaleine/review-revue/killerwhale-epaulard/index-eng.html> | agency | Fisheries and Oceans Canada: review of killer whale |
| <https://discovery.fiu.edu/display/pub219039> | paper | Corkeron and Connor 1999, why baleen whales migrate ... |
| <https://divediscover.whoi.edu/archives/expedition12/hottopics/sound.html> | institute | Woods Hole Oceanographic Institution, Dive and Discover ... |
| <https://dof.gob.mx/nota_detalle_popup.php?codigo=5214459> | agency | Mexico: NOM-131-SEMARNAT-2010 |
| <https://doi.org/10.1002/2015GL064694> | paper | Rykaczewski et al. 2015, Geophysical Research Letters ... |
| <https://doi.org/10.1002/bio.4188> | paper | Luminescence, 2022: a fall in the light of the tropical ... |
| <https://doi.org/10.1002/ecog.07878> | paper | Whittome et al. 2025, Ecography: no overall trend |
| <https://doi.org/10.1002/grl.50820> | paper | Swart and Fyfe 2013, Geophysical Research Letters ... |
| <https://doi.org/10.1002/qj.2281> | paper | Lea, Martin and Oke 2014, Quarterly Journal of the Royal ... |
| <https://doi.org/10.1007/BF00310214> | paper | Klimley and Nelson 1984, swimming direction and current ... |
| <https://doi.org/10.1007/BF00346421> | paper | Klimley 1993, night paths and the magnetic field (abstract) |
| <https://doi.org/10.1007/s00227-013-2375-5> | paper | Ketchum et al. 2014, habitat of the sharks at Wolf ... |
| <https://doi.org/10.1007/s10872-009-0049-1> | paper | Hosoda et al. 2009, Journal of Oceanography: surface ... |
| <https://doi.org/10.1016/j.crte.2017.12.002> | paper | Marty et al. 2018, Comptes Rendus Geoscience: the salinity ... |
| <https://doi.org/10.1016/j.cub.2015.01.037> | paper | Brent et al. 2015, Current Biology: leadership |
| <https://doi.org/10.1016/j.cub.2015.11.038> | paper | Last and others 2016, Current Biology: moonlight and Arctic ... |
| <https://doi.org/10.1016/j.cub.2020.08.105> | paper | Oestreich et al. 2020, Current Biology |
| <https://doi.org/10.1016/j.cub.2021.03.103> | paper | Keller et al. 2021, Current Biology: sharks' use of Earth's ... |
| <https://doi.org/10.1016/j.hal.2019.101730> | paper | Van Hemert et al. 2020, Harmful Algae: the toxins |
| <https://doi.org/10.1016/j.marenvres.2020.105201> | paper | Busquets-Vass et al. 2021, skin isotopes |
| <https://doi.org/10.1016/j.pocean.2008.10.012> | paper | Chavez et al. 2008, Progress in Oceanography: the northern ... |
| <https://doi.org/10.1016/j.ympev.2025.108294> | paper | Paradiso et al. 2025, arrival in the Galápagos |
| <https://doi.org/10.1017/S1464793103006420> | paper | Warrant and Locket 2004, Biological Reviews: vision in the ... |
| <https://doi.org/10.1029/2008GL034913> | paper | Hester et al. 2008, Geophysical Research Letters: a noisier ... |
| <https://doi.org/10.1029/2010GL044301> | paper | Sigmond and Fyfe 2010, Geophysical Research Letters: ozone ... |
| <https://doi.org/10.1029/2020gl090548> | paper | Scannell et al. 2020, Geophysical Research Letters: marine ... |
| <https://doi.org/10.1029/2024GL109265> | paper | Diamond and others 2024, Geophysical Research Letters: the ... |
| <https://doi.org/10.1029/2025GL115256> | paper | Kusahara and others 2025, Geophysical Research Letters: the ... |
| <https://doi.org/10.1038/35075063> | paper | Marsh et al. 2001, Nature: how far tubeworm larvae can go ... |
| <https://doi.org/10.1038/417607a> | paper | Wikelski et al. 2002, Nature: the Jessica spill |
| <https://doi.org/10.1038/nature19101> | paper | Haumann and others 2016, Nature (abstract) |
| <https://doi.org/10.1038/nclimate3043> | paper | Johnson, Lyman and Loeb 2016, Nature Climate Change ... |
| <https://doi.org/10.1038/ngeo1391> | paper | Marshall and Speer 2012, Nature Geoscience: upwelling in ... |
| <https://doi.org/10.1038/s41559-019-0832-3> | paper | MacNeil et al. 2019, Nature Ecology and Evolution: water ... |
| <https://doi.org/10.1038/s41559-023-01995-0> | paper | Kardos et al. 2023, Nature Ecology and Evolution: inbreeding |
| <https://doi.org/10.1038/s41586-018-0041-2> | paper | Hughes et al. 2018, Nature: the Great Barrier Reef in 2016 |
| <https://doi.org/10.1038/s41586-021-03991-5> | paper | Savoca et al. 2021, Nature |
| <https://doi.org/10.1038/s41586-023-06449-y> | paper | Fredston et al. 2023, Nature: fish on continental shelves |
| <https://doi.org/10.1038/s41598-020-64855-y> | paper | Szesciorka et al. 2020, Scientific Reports |
| <https://doi.org/10.1038/s41598-024-65827-2> | paper | Dodson et al. 2024, Scientific Reports |
| <https://doi.org/10.1073/pnas.0913187107> | paper | Mullineaux et al. 2010, PNAS: larvae from afar (abstract) |
| <https://doi.org/10.1073/pnas.1903844116> | paper | Nattrass et al. 2019, PNAS: grandmothers |
| <https://doi.org/10.1073/pnas.201329798> | paper | Haddock et al. 2001, PNAS: a jellyfish that needs its light ... |
| <https://doi.org/10.1088/1748-9326/adaa8a> | paper | Merchant et al. 2025, Environmental Research Letters: a ... |
| <https://doi.org/10.1098/rsbl.2009.0468> | paper | Ford et al. 2010, Biology Letters: Chinook and survival |
| <https://doi.org/10.1098/rspb.2015.0425> | paper | MacLeod et al. 2015, the split from land iguanas |
| <https://doi.org/10.1101/2025.04.13.648612> | paper | López-Delgado et al., genomes (preprint) |
| <https://doi.org/10.1111/1365-2435.14013> | paper | Oestreich et al. 2022, Functional Ecology: autumn timing |
| <https://doi.org/10.1111/cobi.12478> | paper | White et al. 2015, Conservation Biology: elasmobranchs at ... |
| <https://doi.org/10.1111/con4.70099> | paper | Salinas-de-León et al. 2026, Conservation Letters |
| <https://doi.org/10.1111/gcb.14948> | paper | Sully and van Woesik 2020, Global Change Biology: turbid ... |
| <https://doi.org/10.1111/gcb.17490> | paper | Tennessen et al. 2024, Global Change Biology: noise |
| <https://doi.org/10.1111/gcb.70227> | paper | Davies and Smyth 2025, Global Change Biology: darkening of ... |
| <https://doi.org/10.1111/mms.12157> | paper | Monnahan et al. 2015, Marine Mammal Science |
| <https://doi.org/10.1111/mms.13132> | paper | Whittome et al. 2024, Marine Mammal Science: the Gulf of ... |
| <https://doi.org/10.1121/1.3425738> | paper | Joseph and Chiu 2010, Journal of the Acoustical Society of ... |
| <https://doi.org/10.1126/sciadv.1500469> | paper | Hazen et al. 2015, Science Advances |
| <https://doi.org/10.1126/science.1064280> | paper | Lowenstein et al. 2001, Science: how the mix of seawater ... |
| <https://doi.org/10.1126/science.1110441> | paper | Haddock et al. 2005, Science: a siphonophore with glowing ... |
| <https://doi.org/10.1126/science.1224198> | paper | Foster et al. 2012, Science: mothers |
| <https://doi.org/10.1126/science.1251635> | paper | Sydeman et al. 2014, Science: upwelling winds in four ... |
| <https://doi.org/10.1126/science.227.4682.57> | paper | Littler and others 1985, Science: deepest known plant life ... |
| <https://doi.org/10.1126/science.247.4939.198> | paper | Bakun 1990, Science: global warming and coastal upwelling ... |
| <https://doi.org/10.1126/science.aac7125> | paper | Ainsworth et al. 2016, Science: protective warming before ... |
| <https://doi.org/10.1126/science.aad8745> | paper | Wernberg et al. 2016, Science: kelp forests of Western ... |
| <https://doi.org/10.1126/science.adq4330> | paper | Renner et al. 2024, Science: common murres |
| <https://doi.org/10.1146/annurev-marine-022521-102008> | paper | Johnson et al. 2022, Annual Review of Marine Science: Argo ... |
| <https://doi.org/10.1175/1520-0485(2001)031%3C0839:EPOHVD%3E2.0.CO;2> | paper | Johnson, McPhaden and Firing 2001, Journal of Physical ... |
| <https://doi.org/10.1175/JCLI-D-23-0479.1> | paper | Hobbs and others 2024, Journal of Climate: the changed ... |
| <https://doi.org/10.1175/jpo-d-17-0043.1> | paper | Cravatte et al. 2017, Journal of Physical Oceanography ... |
| <https://doi.org/10.1242/jeb.032615> | paper | McComb et al. 2009, vision |
| <https://doi.org/10.1242/jeb.205.23.3609> | paper | Kajiura and Holland 2002, electroreception |
| <https://doi.org/10.1371/journal.pone.0098974> | paper | Monnahan et al. 2014, PLoS ONE: catches |
| <https://doi.org/10.1371/journal.pone.0102959> | paper | Irvine et al. 2014, PLoS ONE |
| <https://doi.org/10.1371/journal.pone.0177880> | paper | Busquets-Vass et al. 2017, baleen isotopes |
| <https://doi.org/10.1371/journal.pone.0183052> | paper | Rockwood et al. 2017, PLoS ONE: ship strikes |
| <https://doi.org/10.1371/journal.pone.0213741> | paper | Nalesso et al. 2019, PLoS ONE |
| <https://doi.org/10.1371/journal.pone.0247031> | paper | Hanson et al. 2021, PLoS ONE (CC0) |
| <https://doi.org/10.1371/journal.pone.0266469> | paper | Rice et al. 2022, PLoS ONE: falling pitch |
| <https://doi.org/10.1594/PANGAEA.864964> | programme | García-Lafuente et al. 2016, PANGAEA: current profiles at ... |
| <https://doi.org/10.1594/PANGAEA.917894> | programme | Beaulieu and Szafrański 2020, InterRidge vent fields ... |
| <https://doi.org/10.17159/sajs.2019/5887> | paper | Fitchett et al. 2019, South African Journal of Science (CC ... |
| <https://doi.org/10.2989/1814232X.2010.519451> | paper | Fréon et al. 2010, African Journal of Marine Science |
| <https://doi.org/10.3354/esr00239> | paper | Bailey et al. 2009, Endangered Species Research |
| <https://doi.org/10.3389/fmars.2021.619290> | paper | Urban et al. 2021, Frontiers in Marine Science (CC BY 4.0) |
| <https://doi.org/10.7265/a98x-0f50> | institute | National Snow and Ice Data Center: Sea Ice Index, version 4 |
| <https://doi.org/10.7589/2017-07-179> | paper | Gibble et al. 2018, Journal of Wildlife Diseases: murres in ... |
| <https://dosits.org/science/movement/how-fast-does-sound-travel/> | institute | Discovery of Sound in the Sea: how fast sound travels |
| <https://earthguide.ucsd.edu/virtualmuseum/content/biologicalcarbonpump.html> | institute | Scripps Institution of Oceanography, Earthguide: the ... |
| <https://earthguide.ucsd.edu/virtualmuseum/content/upwellingandclimate.html> | institute | Scripps Institution of Oceanography, Earthguide: upwelling ... |
| <https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10410206/fullTextXML> | paper | Bierlich et al. 2023, the smaller coastal whales |
| <https://www.ebi.ac.uk/europepmc/webservices/rest/PMC6911174/fullTextXML> | paper | Goldbogen et al. 2019, PNAS: the heartbeat |
| <https://www.ebi.ac.uk/europepmc/webservices/rest/PMC9878759/fullTextXML> | paper | Varela-Jaramillo et al. 2023, counting by drone |
| <https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:17672667&resultType=core&format=json> | paper | Sirovic et al. 2007, Journal of the Acoustical Society of ... |
| <https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:21886479&resultType=core&format=json> | paper | Mora et al. 2011, PLOS Biology: how many species are there? ... |
| <https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:23159596&resultType=core&format=json> | paper | Appeltans et al. 2012, Current Biology: global marine ... |
| <https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:31776517&resultType=core&format=json> | paper | Behrenfeld et al. 2019, Nature: daily vertical migrations ... |
| <https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=xenophyophore%20AND%20%22500%20m%22&resultType=core&format=json&pageSize=50> | paper | Araya and Gooday 2018, Zootaxa: a xenophyophore on the ... |
| <https://education.nationalgeographic.org/resource/ocean-gyre/> | report | National Geographic Education: ocean gyre |
| <https://www.eea.europa.eu/en/analysis/indicators/ocean-acidification> | agency | European Environment Agency: ocean acidification indicator |
| <https://emodnet.ec.europa.eu/en/bathymetry> | programme | EMODnet: bathymetry |
| <https://emodnet.ec.europa.eu/en/copernicus-marine-service> | programme | EMODnet: the Copernicus Marine Service |
| <https://english.cas.cn/Special_Reports/Highlights_of_2020_Top_12_Achievements_in_CAS/Submersible_Fendouzhe_Completing_10000_meter_Deep_diving_Trial/> | institute | Chinese Academy of Sciences: the submersible Fendouzhe |
| <https://eos.org/articles/changes-in-funding-could-tank-quality-of-ocean-heat-content-data> | report | Eos, July 2026: funding and ocean heat content data |
| <https://eos.org/opinions/these-ocean-floats-offer-unique-early-warning-capabilities-we-shouldnt-let-them-go> | report | Bif and Jones, Eos, November 2026: the floats that watch ... |
| <https://epic.awi.de/59831/1/adq7280_Merged_AcceptedVersion_v20241206.pdf> | paper | Goessling, Rackow and Jung 2025, Science: less reflected ... |
| <https://eprints.whiterose.ac.uk/id/eprint/123989/> | paper | Hughes et al. 2017, Nature: recurrent mass bleaching ... |
| <https://essd.copernicus.org/articles/8/165/2016/essd-8-165-2016.pdf> | paper | Banzon et al. 2016, Earth System Science Data: the blended ... |
| <https://eu-space.europa.eu/copernicus-marine> | agency | EU Agency for the Space Programme: Copernicus Marine |
| <https://www.eurekalert.org/news-releases/1155259> | report | EurekAlert: the 2026 tagging study |
| <https://europepmc.org/articles/PMC10576754> | paper | Sun et al. 2023, Nature Communications: heatwaves below the ... |
| <https://europepmc.org/articles/PMC11040251> | paper | DeLeo et al. 2024, Proceedings of the Royal Society B ... |
| <https://europepmc.org/articles/PMC11139642> | paper | Yuan et al. 2024, Communications Earth & Environment: the ... |
| <https://europepmc.org/articles/PMC11480316> | paper | Bright et al. 2024, Nature Communications: animals under ... |
| <https://europepmc.org/articles/PMC11949836> | paper | Gupta et al. 2025, Communications Earth & Environment: the ... |
| <https://europepmc.org/articles/PMC12102453> | paper | Duchatelet and Dupont 2025, Marine Life Science and ... |
| <https://europepmc.org/articles/PMC13167450> | paper | Mex et al. 2026, Communications Earth & Environment: El ... |
| <https://europepmc.org/articles/PMC13214044> | paper | Wang et al. 2026, PNAS: what cleaner air added |
| <https://europepmc.org/articles/PMC3572450> | paper | Feng et al. 2013, Scientific Reports: Western Australia 2011 |
| <https://europepmc.org/articles/PMC4898709> | paper | Davis et al. 2016, PLOS ONE: how often fishes evolved light |
| <https://europepmc.org/articles/PMC5171636> | paper | Douglas et al. 2016, Scientific Reports: a dragonfish that ... |
| <https://europepmc.org/articles/PMC5379559> | paper | Martini and Haddock 2017, Scientific Reports: how many ... |
| <https://europepmc.org/articles/PMC5519980> | paper | Oliver et al. 2017, Nature Communications: the Tasman Sea |
| <https://europepmc.org/articles/PMC5638803> | paper | Lindström et al. 2017, Scientific Reports: plankton that ... |
| <https://europepmc.org/articles/PMC5893591> | paper | Oliver et al. 2018, Nature Communications: a century of ... |
| <https://europepmc.org/articles/PMC5920114> | paper | Safaie et al. 2018, Nature Communications: daily ... |
| <https://europepmc.org/articles/PMC6123414> | paper | Frade et al. 2018, Nature Communications: bleaching at ... |
| <https://europepmc.org/articles/PMC6570771> | paper | Holbrook et al. 2019, Nature Communications: the causes |
| <https://europepmc.org/articles/PMC6773444> | paper | Baker et al. 2019, eLife: the bacteria in anglerfish lures |
| <https://europepmc.org/articles/PMC6906300> | paper | Shalev et al. 2019, Nature Communications: the sea's ... |
| <https://europepmc.org/articles/PMC6961838> | paper | Piatt et al. 2020, PLOS ONE: the murre die-off |
| <https://europepmc.org/articles/PMC7066151> | paper | Bracken-Grissom et al. 2020, Scientific Reports: light ... |
| <https://europepmc.org/articles/PMC7480161> | paper | Tønnesen et al. 2020, Biology Letters: what a sperm whale ... |
| <https://europepmc.org/articles/PMC7779506> | paper | Mullineaux et al. 2020, Proceedings of the Royal Society B ... |
| <https://europepmc.org/articles/PMC7973763> | paper | Suryan et al. 2021, Scientific Reports: the ecosystem after ... |
| <https://europepmc.org/articles/PMC8048560> | paper | Arimitsu et al. 2021, Global Change Biology: forage fish ... |
| <https://europepmc.org/articles/PMC8322353> | paper | Miller et al. 2021, Scientific Reports: milky seas from ... |
| <https://europepmc.org/articles/PMC9303900> | paper | Miller et al. 2022, PNAS: a boat in a milky sea |
| <https://europepmc.org/articles/PMC9543131> | paper | Garrabou et al. 2022, Global Change Biology: the ... |
| <https://europepmc.org/articles/PMC9715661> | paper | Xu et al. 2022, Nature Communications: the rise comes from ... |
| <https://www.fao.org/4/X6850B/X6850B14.htm> | agency | FAO: Butterworth, the pelagic fish stocks of the southern ... |
| <https://www.fao.org/4/y4160e/y4160e34.pdf> | agency | FAO species guide: Sphyrnidae, hammerhead and bonnethead ... |
| <https://www.fisheries.noaa.gov/feature-story/eastern-north-pacific-gray-whales-continue-decline-after-downturn-during-unusual> | agency | NOAA, June 2025: the decline continues |
| <https://www.fisheries.noaa.gov/feature-story/inbreeding-contributes-decline-endangered-killer-whales> | agency | NOAA, March 2023: inbreeding |
| <https://www.fisheries.noaa.gov/feature-story/nearby-vessels-interrupt-feeding-southern-resident-killer-whales-especially-females> | agency | NOAA, January 2021: vessels and feeding |
| <https://www.fisheries.noaa.gov/feature-story/sound-strategy-hunting-southern-residents-part-2> | agency | NOAA Fisheries: a sound strategy, hunting with the Southern ... |
| <https://www.fisheries.noaa.gov/feature-story/west-coast-gray-whale-estimate-shows-increase-new-count-determines> | agency | NOAA, July 2026: the new count |
| <https://www.fisheries.noaa.gov/national/marine-life-distress/2019-2023-gray-whale-unusual-mortality-event-along-west-coast-and> | agency | NOAA: the 2019–2023 unusual mortality event |
| <https://www.fisheries.noaa.gov/new-england-mid-atlantic/science-data/marine-mammal-acoustics> | agency | NOAA Fisheries: marine mammal acoustics |
| <https://www.fisheries.noaa.gov/s3/2024-12/2023-sar-blue-whale-enp.pdf> | agency | NOAA stock assessment, 2023 |
| <https://www.fisheries.noaa.gov/s3/2026-07/lang-2026-abundance-gray-whales.pdf> | agency | Lang, Eguchi and Weller 2026, NOAA-TM-NMFS-SWFSC-737 ... |
| <https://www.fisheries.noaa.gov/science-blog/sound-bytes-why-we-look-sound-and-how-you-can-help> | agency | NOAA Fisheries: why we look at sound |
| <https://www.fisheries.noaa.gov/species/blue-whale> | agency | NOAA Fisheries: blue whale |
| <https://www.fisheries.noaa.gov/species/gray-whale> | agency | NOAA Fisheries: gray whale |
| <https://www.fisheries.noaa.gov/species/humpback-whale> | agency | NOAA Fisheries: Humpback Whale |
| <https://www.fisheries.noaa.gov/species/killer-whale> | agency | NOAA Fisheries: killer whale |
| <https://www.fisheries.noaa.gov/west-coast/endangered-species-conservation/southern-resident-killer-whale-orcinus-orca> | agency | NOAA Fisheries: Southern Resident killer whale |
| <https://www.fisheries.noaa.gov/west-coast/marine-mammal-protection/makah-tribal-whale-hunt> | agency | NOAA: the Makah tribal whale hunt |
| <https://www.fisheries.noaa.gov/west-coast/science-data/gray-whale-condition-and-calf-production> | agency | NOAA: calves and condition |
| <https://www.fisheries.noaa.gov/west-coast/science-data/gray-whale-population-abundance> | agency | NOAA: gray whale population abundance |
| <https://www.fisheries.noaa.gov/west-coast/science-data/gray-whales-eastern-north-pacific> | agency | NOAA Fisheries: gray whales in the eastern North Pacific |
| <https://www.fisheries.noaa.gov/west-coast/science-data/oceanography-northern-california-current-study-area> | agency | NOAA Fisheries: oceanography of the northern California ... |
| <https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/scalloped-hammerhead/> | museum | Florida Museum, Discover Fishes: Scalloped Hammerhead |
| <https://www.flotteoceanographique.fr/en/Facilities/Vessels-Deep-water-submersible-vehicles-and-Mobile-equipments/Deep-water-submersible-vehicles/Nautile> | report | French Oceanographic Fleet: Nautile |
| <https://www.flotteoceanographique.fr/en/Facilities/Vessels-Deep-water-submersible-vehicles-and-Mobile-equipments/Deep-water-submersible-vehicles/Victor-6000> | operator | French Oceanographic Fleet: ROV Victor 6000 |
| <https://www.frontiersin.org/articles/10.3389/fmars.2022.1036860/full> | paper | Bierlich et al. 2022, Frontiers in Marine Science: body ... |
| <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2015.00109/full> | paper | García-Reyes et al. 2015, Frontiers in Marine Science ... |
| <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2017.00224/full> | paper | Morgan et al. 2017, Frontiers in Marine Science: the muddy ... |
| <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2019.00439/full> | paper | Roemmich et al. 2019, Frontiers in Marine Science: the ... |
| <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00700/full> | paper | Wong et al. 2020, Frontiers in Marine Science: Argo data ... |
| <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00703/pdf> | paper | Barbeaux, Holsman and Zador 2020, Frontiers in Marine ... |
| <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2021.619290/full> | paper | Urbán et al. 2021, the whale María |
| <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2021.633582/full> | paper | Mallefet et al. 2021, Frontiers in Marine Science: glowing ... |
| <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2022.944918/full> | paper | Blevins et al. 2022, Frontiers in Marine Science |
| <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.1052307/full> | paper | Marra and others 2023, Frontiers in Marine Science: the ... |
| <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.997491/full> | paper | Seyboth et al. 2023, Frontiers in Marine Science |
| <https://frouingroup.ucsd.edu/Aw_Chl/REFRENCES/Smith-Baker-1981.pdf> | paper | Smith and Baker 1981, Applied Optics: light in the clearest ... |
| <https://galapagos.gob.ec/wp-content/uploads/2026/09/Galapagos-Islands-Visitor-Code-of-Conduct-EN-Full-version.pdf> | agency | Galápagos visitor code of conduct |
| <https://www.galapagos.org/about_galapagos/biodiversity/> | report | Galapagos Conservancy: biodiversity |
| <https://galapagos.unc.edu/scalloped-hammerheads-in-the-galapagos/> | institute | UNC Center for Galapagos Studies: cutting-edge science ... |
| <https://galapagosconservation.org.uk/investigating-the-impact-of-el-nino-on-marine-iguanas-part-2/> | report | Galapagos Conservation Trust: the impact of El Niño on ... |
| <https://galapagosconservation.org.uk/welcome-to-the-hybrid-zone/> | report | Galapagos Conservation Trust: the hybrid zone |
| <https://gazette.gc.ca/rp-pr/p2/2026/2026-12-07-x2/html/sor-dors242-eng.html> | agency | Canada Gazette, SOR/2026-242: the 1,000 m rule |
| <https://www.gebco.net/> | programme | GEBCO |
| <https://www.gebco.net/about-us/faq> | programme | GEBCO: frequently asked questions |
| <https://www.gebco.net/data-products/gridded-bathymetry-data> | programme | GEBCO: gridded bathymetry data |
| <https://www.gebco.net/data-products/gridded-bathymetry-data/grid-development> | programme | GEBCO: how the grid is developed |
| <https://geo.libretexts.org/Bookshelves/Oceanography/Book%3A_Introduction_to_Oceanography_(Webb)/06%3A_Physical_Oceanography/6.04%3A_Sound> | paper | Webb, Introduction to Oceanography, 6.4 Sound (open ... |
| <https://geo.libretexts.org/Bookshelves/Oceanography/Introduction_to_Physical_Oceanography_(Stewart)/06%3A_Temperature_Salinity_and_Density/6.10%3A_Light_in_the_Ocean_and_Absorption_of_Light> | paper | Stewart, Introduction to Physical Oceanography: light in ... |
| <https://geo.libretexts.org/Bookshelves/Oceanography/Introduction_to_Physical_Oceanography_(Stewart)/14%3A_Equatorial_Processes/14.1%3A_Equatorial_Processes> | paper | Stewart, Introduction to Physical Oceanography: equatorial ... |
| <https://geo.libretexts.org/Bookshelves/Oceanography/Our_World_Ocean%3A_Understanding_the_Most_Important_Ecosystem_on_Earth_Essentials_Edition_(Chamberlin_Shaw_and_Rich)/03%3A_New_Page/06%3A_The_Seafloor/6.04%3A_Seafloor_Provinces> | paper | Chamberlin, Shaw and Rich, Our World Ocean, 6.4 seafloor ... |
| <https://geo.libretexts.org/Courses/American_Meteorological_Society/Introduction_to_Ocean_Sciences_(Segar)/08%3A_Ocean_Circulation/8.13%3A_Thermohaline_Circulation> | paper | Segar, Introduction to Ocean Sciences, 8.13 thermohaline ... |
| <https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?benchmark=Public_AR_Current&format=json&address=98+Water+Street%2C+Woods+Hole%2C+MA+02543> | agency | US Census Bureau geocoder: 98 Water Street, Woods Hole |
| <https://github.com/OSOceanAcoustics/echopype/blob/main/echopype/utils/uwa.py> | report | Ainslie and McColm 1998 absorption formula, as written in ... |
| <https://gorbatschow.github.io/SonarDocs/sound_speed_sea_mackenzie.en/> | report | Mackenzie 1981, the nine-term equation for the speed of ... |
| <https://www.gov.za/news/media-statements/forestry-fisheries-and-environment-reports-sardine-deaths-12-nov-2026> | agency | Department of Forestry, Fisheries and the Environment, 12 ... |
| <https://www.govinfo.gov/content/pkg/FR-2024-06-18/html/2024-12669.htm> | agency | Makah hunt final rule, 2024 |
| <https://gsa.confex.com/gsa/2004AM/webprogram/Paper77618.html> | paper | Hay, Floegel and Wold 2004, Geological Society of America ... |
| <https://www.gutenberg.org/cache/epub/3704/pg3704.txt> | participant | Darwin, Journal of Researches |
| <https://hal.science/hal-05216966v1/file/Accepted-manuscript.pdf> | paper | Dong et al. 2025, Science: record-breaking 2023 marine ... |
| <https://www.hawaii.edu/news/2024/12/17/humpback-whale-mother-calf/> | institute | University of Hawaii, 2024: mothers and calves |
| <https://www.heraldnet.com/2023/09/22/ashes-of-orca-tokitae-finally-home-after-her-death-last-month-in-miami/> | report | HeraldNet, September 2023: Tokitae comes home |
| <https://iapws.org/documents/release/Seawater.download> | agency | International Association for the Properties of Water and ... |
| <https://idg.ucsd.edu/instruments/deep-solo/> | institute | Scripps Institution of Oceanography: the Deep SOLO float |
| <https://insideclimatenews.org/news/15012020/seabird-death-ocean-heat-wave-blob-pacific-alaska-common-murre/> | report | Inside Climate News, January 2020: the die-off study |
| <https://insu.hal.science/insu-00609685/file/science-adams.pdf> | paper | Adams et al. 2011, Science: eddies (authors' copy) |
| <https://int-res.com/abstracts/esr/v37/p207-218> | paper | Capella et al. 2018, Endangered Species Research: killer ... |
| <https://int-res.com/abstracts/meps/v521/p217-235> | paper | Holsman and Aydin 2015, Marine Ecology Progress Series: how ... |
| <https://www.int-res.com/abstracts/esr/v27/p219-232> | paper | McKenna et al. 2015, Endangered Species Research |
| <https://www.int-res.com/abstracts/esr/v9/p13-21> | paper | McDonald et al. 2009, Endangered Species Research |
| <https://www.int-res.com/abstracts/meps/v421/p229-241> | paper | Barrett-Lennard et al. 2011, killer whales at Unimak |
| <https://www.int-res.com/journals/esr/articles/esr00330> | paper | Fearnbach et al. 2011: size from the air |
| <https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_Chapter09.pdf> | agency | IPCC Sixth Assessment, Working Group I, chapter 9: ocean |
| <https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_SPM.pdf> | agency | IPCC Sixth Assessment, Working Group I, Summary for ... |
| <https://www.ipcc.ch/site/assets/uploads/sites/3/2022/03/08_SROCC_Ch06_FINAL.pdf> | agency | IPCC Special Report on the Ocean and Cryosphere, chapter 6 |
| <https://www.iucn-isg.org/publications/recent-red-list-assessments/> | agency | IUCN Iguana Specialist Group: Red List assessments |
| <https://iucn.org/press-release/202604/world-reaches-milestone-nature-10-ocean-now-officially-protected> | agency | IUCN, April 2026: 10 percent of the ocean officially ... |
| <https://www.iucn.org/content/when-a-marine-protected-area-really-a-marine-protected-area> | agency | IUCN: when is a marine protected area really a marine ... |
| <https://www.iucn.org/resources/conservation-tool/iucn-red-list-threatened-species> | agency | IUCN: the Red List of Threatened Species |
| <https://www.jamstec.go.jp/e/about/equipment/ships/shinkai6500.html> | report | JAMSTEC: Shinkai 6500 |
| <https://journal.iwc.int/index.php/jcrm/article/download/311/76/2922> | paper | Garrigue et al. 2011, Journal of Cetacean Research and ... |
| <https://journal.iwc.int/index.php/jcrm/article/download/808/529> | paper | Urbán et al. 2003, the lagoons and their history |
| <https://journals.biologists.com/jeb/article/228/17/jeb250907/369070/> | paper | Dubiner et al. 2025, Journal of Experimental Biology |
| <https://journals.ku.edu/iguana/article/download/17148/15423/41559> | paper | Wikelski and Nelson 2004, Iguana: conservation |
| <https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0050015> | paper | Mullineaux et al. 2012, PLOS ONE: the first two years of ... |
| <https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0179824> | paper | Wasser et al. 2017, PLoS ONE: pregnancies |
| <https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0247031> | paper | Hanson et al. 2021, PLoS ONE: winter diet |
| <https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0295861> | paper | Necropsies of stranded whales, PLoS ONE |
| <https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0299291> | paper | McInnes et al. 2024, killer whales in Monterey Bay |
| <https://www.klcc.org/environment/2026-07-25/newport-symposium-will-bring-researchers-together-to-discuss-unprecedented-challenges-to-west-coasts-gray-whales> | report | KLCC, July 2026 |
| <https://la1ere.franceinfo.fr/polynesie/tahiti/polynesie-francaise/de-nouveaux-timbres-en-l-honneur-des-20-ans-du-sanctuaire-des-cetaces-de-polynesie-1324512.html> | report | Outre-mer La 1ère: stamps for 20 years of French ... |
| <http://library.iucn-isg.org/documents/1986/Trillmich_1986_Behavioral_Ecology_and_Sociobiology.pdf> | paper | Trillmich and Trillmich 1986, foraging by size |
| <https://library.oarcloud.noaa.gov/noaa_documents.lib/NMFS/SWFSC/TM_NMFS_SWFSC/NOAA-TM-NMFS-SWFSC-742.pdf> | agency | Eguchi, Lang and Weller 2026, NOAA-TM-NMFS-SWFSC-742: gray ... |
| <https://link.springer.com/article/10.1186/s12983-026-00623-4> | paper | Varela-Jaramillo et al. 2026, Frontiers in Zoology |
| <https://manoa.hawaii.edu/exploringourfluidearth/physical/atmospheric-effects/effect-surface-currents> | institute | University of Hawaiʻi, Exploring Our Fluid Earth: wind and ... |
| <https://manoa.hawaii.edu/exploringourfluidearth/physical/ocean-depths/light-ocean> | institute | University of Hawaii, Exploring Our Fluid Earth: light in ... |
| <https://marine.copernicus.eu/> | agency | Copernicus Marine Service |
| <https://marinemammalhabitat.org/wp-content/uploads/imma-factsheets/SouthEastTropicalTemperatePacificOcean/Costa-Rica-Thermal-Dome-SouthEastTropicalTemperatePacificOcean.pdf> | programme | IMMA factsheet: Costa Rica Thermal Dome |
| <https://www.marinemammals.gov.au/site/assets/files/1071/constantine-et-al_-2014-marine-biology-antarctic-feeding-ground.pdf> | paper | Constantine et al. 2014, Marine Biology |
| <https://www.marinemammals.gov.au/site/assets/files/1071/hauser-et-al-2010-satellite-movements-cook-islands-humpbacks.pdf> | paper | Hauser et al. 2010: Cook Islands satellite tracks |
| <https://www.marinemammals.gov.au/site/assets/files/1071/horton-2011-biol-letters-humpback-migrations.pdf> | paper | Horton et al. 2011, Biology Letters: straight-line migration |
| <https://www.marineregions.org/rest/getGazetteerRecordsByName.json/Sargasso%20Sea/> | programme | Marine Regions, MRGID 15273: Sargasso Sea |
| <https://www.marinespecies.org/about.php> | programme | World Register of Marine Species: about |
| <https://www.marinespecies.org/aphia.php?p=taxdetails&id=105816> | programme | World Register of Marine Species: Sphyrna lewini (Griffith ... |
| <https://www.marinespecies.org/aphia.php?p=taxdetails&id=137090> | programme | World Register of Marine Species: Balaenoptera musculus ... |
| <https://www.marinespecies.org/aphia.php?p=taxdetails&id=137092> | programme | World Register of Marine Species: Megaptera novaeangliae ... |
| <https://www.marinespecies.org/aphia.php?p=taxdetails&id=137102> | programme | World Register of Marine Species: Orcinus orca (Linnaeus ... |
| <https://www.marinespecies.org/aphia.php?p=taxdetails&id=137112> | programme | World Register of Marine Species: Eschrichtius robustus ... |
| <https://www.marinespecies.org/aphia.php?p=taxdetails&id=217452> | programme | World Register of Marine Species: Sardinops sagax (Jenyns ... |
| <https://www.marinespecies.org/aphia.php?p=taxdetails&id=344019> | programme | World Register of Marine Species: Amblyrhynchus cristatus ... |
| <https://www.marinespecies.org/index.php> | programme | World Register of Marine Species |
| <https://maritime-executive.com/article/deepest-ever-submarine-dive-made-by-five-deeps-expedition> | report | The Maritime Executive: deepest ever submarine dive made by ... |
| <https://maritimeblue.org/2025-26-quiet-sound-voluntary-slowdown_exec-summary/> | programme | Quiet Sound: the 2025–26 slowdown |
| <https://www.mbari.org/data/nitrate-supply-estimates-in-upwelling-systems/> | institute | Monterey Bay Aquarium Research Institute: nitrate supply in ... |
| <https://www.mbari.org/know-your-ocean/periodic-table-of-elements-in-the-ocean/summary-table/> | institute | Monterey Bay Aquarium Research Institute: elements in the ... |
| <https://www.mbari.org/news/researchers-solve-mystery-of-deep-sea-fish-with-tubular-eyes-and-transparent-head/> | institute | MBARI: the deep-sea fish with tubular eyes and a ... |
| <https://www.mbari.org/station-m-changes/> | institute | Monterey Bay Aquarium Research Institute: deep-sea ... |
| <https://www.mbari.org/station-m-discoveries/> | institute | Monterey Bay Aquarium Research Institute: discoveries at ... |
| <https://www.mdpi.com/2571-9408/8/12/504> | paper | Brown and Henderson 2025, Heritage 8(12): the SS Thistlegorm |
| <https://www.mesophotic.org/publications/197> | paper | Littler and others 1986, Deep Sea Research: deep-water ... |
| <https://mg.co.za/the-green-guardian/2026-08-19-sardine-deaths-high-levels-of-pilchard-herpesvirus-found-in-south-african-fish/> | report | Mail & Guardian, 19 August 2026: the die-off |
| <https://mg.co.za/the-green-guardian/2026-09-11-sardine-fishery-faces-possible-restrictions-as-phv-mortality-spreads/> | report | Mail & Guardian, 11 September 2026: the die-off spreads |
| <https://mg.co.za/the-green-guardian/2026-11-04-sardine-fishing-in-south-africa-on-hold-after-mass-mortality-linked-to-virus/> | report | Mail & Guardian, 4 November 2026: fishing on hold |
| <https://www.mjacox.com/wp-content/uploads/2023/04/Amaya_Nature_2023.pdf> | paper | Amaya et al. 2023, Nature: two definitions |
| <https://www.mmc.gov/priority-topics/species-of-concern/western-north-pacific-gray-whales/> | agency | US Marine Mammal Commission: western North Pacific gray ... |
| <https://mpaforum.org.za/wp-content/uploads/2016/08/DwesaC-Abundance-and-Distrib-of-Avian-and-marine-mammel-predators-ODonoghue-et-al-2010.pdf> | paper | O'Donoghue et al. 2010, predators of the run in 2005 |
| <https://www.nationalgeographic.com/environment/2018/10/new-find-could-save-galapagos-hammerhead-sharks> | report | National Geographic, 2018: New find could help save ... |
| <https://www.nationalgeographic.com/environment/article/humpback-whales-face-a-major-setback-from-climate-change> | report | National Geographic, 2022: breeding grounds and warming |
| <https://nautiluslive.org/tech/rov-hercules> | operator | Ocean Exploration Trust: ROV Hercules |
| <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11375000/> | paper | Hoppe and others 2024, Nature Communications ... |
| <https://www.ncei.noaa.gov/products/optimum-interpolation-sst> | agency | NOAA NCEI: Optimum Interpolation Sea Surface Temperature |
| <https://www.ncei.noaa.gov/products/world-ocean-atlas> | agency | NOAA World Ocean Atlas 2023: average temperature and ... |
| <https://www.nesdis.noaa.gov/news/worlds-fourth-mass-coral-bleaching-event-likely-ended-2025> | agency | NOAA, June 2026: the fourth global coral bleaching event |
| <https://news.griffith.edu.au/2024/05/20/future-climate-impacts-put-whale-diet-at-risk/> | institute | Griffith University, 2024: future climate impacts put whale ... |
| <https://news.griffith.edu.au/?p=84982> | institute | Griffith University, 2025: feast and fast |
| <https://news.mongabay.com/2023/04/colombia-scientists-explore-remote-seamounts-to-protect-hammerhead-sharks/> | report | Mongabay: Malpelo, April 2023 |
| <https://news.nova.edu/?p=9728> | institute | Nova Southeastern University: satellite tagging reveals a ... |
| <https://news.un.org/en/story/2014/09/477342> | agency | UN News: New UN-backed protections for sharks, manta rays ... |
| <https://news.uq.edu.au/2011-04-15-humpback-whales-spread-songs-across-pacific> | institute | University of Queensland, 2011: songs spread across the ... |
| <https://newsroom.wcs.org/News-Releases/articleType/ArticleView/articleId/25678/Governments-From-Around-the-World-Agree-to-Ban-Commercial-Trade-of-Galapagos-Iguanas.aspx> | report | WCS: trade ban, December 2025 |
| <https://newsroom.wcs.org/News-Releases/articleType/ArticleView/articleId/26032/> | report | WCS: the Appendix I listing, March 2026 |
| <https://www.ngdc.noaa.gov/gazetteer/api/v1/feature?nameContains=Challenger> | programme | GEBCO Gazetteer of Undersea Feature Names: Challenger Deep |
| <https://www.nhm.ac.uk/discover/news/2023/april/deepest-ever-fish-filmed-depth-8336-metres.html> | museum | Natural History Museum: deepest-ever fish filmed at 8,336 ... |
| <https://nisc.com/products/abstracts/14976/x> | paper | Aerial surveys 1988–2005 (abstract) |
| <https://nisc.com/products/abstracts/14977/x> | paper | Sharks Board sightings 1997–2007 (abstract) |
| <https://nisc.com/products/abstracts/14978/x> | paper | van der Lingen et al. 2010, biology of run fish (abstract) |
| <https://nisc.com/products/abstracts/14979/x> | paper | Connell 2010, 21 years of eggs at Park Rynie (abstract) |
| <https://nisc.com/products/abstracts/14980/x> | paper | Coetzee et al. 2010, the 2005 acoustic survey (abstract) |
| <https://nisc.com/products/abstracts/14982/x> | paper | Dudley and Cliff 2010, sharks and the nets (abstract) |
| <https://nisc.com/products/abstracts/14983/x> | paper | Dicken 2010, boat tourism (abstract) |
| <https://nisc.com/products/abstracts/14984/x> | paper | Hutchings et al. 2010, nitrogen (abstract) |
| <https://nisc.com/products/abstracts/14985/x> | paper | Shore angling in run months (abstract) |
| <https://nisc.com/products/abstracts/14986/x> | paper | Myeza et al. 2010, the south coast community (abstract) |
| <https://nisc.com/products/abstracts/14987/x> | paper | Roberts et al. 2010, currents and eddies (abstract) |
| <https://www.nlr.gov/grid/solar-resource/spectra-am1.5> | institute | ASTM G173 reference solar spectrum (for our calculation of ... |
| <https://www.noaa.gov/education/resource-collections/ocean-coasts/ocean-acidification> | agency | NOAA: ocean acidification |
| <https://www.noaa.gov/jetstream/global/global-atmospheric-circulations> | agency | NOAA: global atmospheric circulations |
| <https://www.noaa.gov/jetstream/ocean/circulations> | agency | NOAA: ocean circulations |
| <https://www.noaa.gov/jetstream/ocean/sea-water> | agency | NOAA JetStream: sea water |
| <https://www.noaa.gov/media-release/seven-miles-deep-ocean-is-still-noisy-place> | agency | NOAA: seven miles deep, the ocean is still a noisy place |
| <https://noc.ac.uk/facilities/marine-autonomous-robotic-systems/autosubs> | operator | National Oceanography Centre: Autosub autonomous underwater ... |
| <https://www.noc.ac.uk/blogs/jc257-voyage-to-the-abyss-find-the-deep-sea-cucumber> | institute | National Oceanography Centre: the deep-sea cucumber |
| <https://www.noc.ac.uk/blogs/jc257-xenophyo-what> | institute | National Oceanography Centre: meet the xenophyophores |
| <https://nora.nerc.ac.uk/537630/1/s43247-024-01413-8.pdf> | paper | Berthou et al. 2024, Communications Earth and Environment ... |
| <https://nsidc.org/learn/parts-cryosphere/sea-ice/science-sea-ice> | institute | National Snow and Ice Data Center: the science of sea ice |
| <https://obis.org/> | programme | Ocean Biodiversity Information System |
| <https://www.obs-vlfr.fr/proof/ftpv/biosope/prj_life/others_papers/accepted/Morel_et_al_LO_07.pdf> | paper | Morel and others 2007, Limnology and Oceanography: optical ... |
| <https://oceanexplorer.noaa.gov/edu/materials/what-are-cold-seeps-fact-sheet.pdf> | agency | NOAA Ocean Exploration: cold seeps fact sheet |
| <https://oceanexplorer.noaa.gov/expedition-feature/19biolum-background-midnight-zone/> | agency | NOAA Ocean Exploration: the midnight zone |
| <https://oceanexplorer.noaa.gov/expedition-feature/okeanos-ex2103-features-history/> | agency | NOAA Ocean Exploration: exploring history, Humaitá (ex-USS ... |
| <https://oceanexplorer.noaa.gov/expedition-feature/technology-development-partnerships-21scattering-layer-features-scattering-layer/> | agency | NOAA Ocean Exploration: life in the deep scattering layers ... |
| <https://oceanexplorer.noaa.gov/facts/animal-pressure.html> | agency | NOAA Ocean Exploration: how do animals cope with pressure? |
| <https://oceanexplorer.noaa.gov/facts/auv.html> | agency | NOAA Ocean Exploration: what is an AUV? |
| <https://oceanexplorer.noaa.gov/facts/bioluminescence.html> | agency | NOAA Ocean Exploration: what is bioluminescence? |
| <https://oceanexplorer.noaa.gov/facts/dsl.html> | agency | NOAA Ocean Exploration: what is the deep scattering layer? |
| <https://oceanexplorer.noaa.gov/facts/explored.html> | agency | NOAA Ocean Exploration: how much of the ocean has been ... |
| <https://oceanexplorer.noaa.gov/facts/photochemo.html> | agency | NOAA Ocean Exploration: photosynthesis and chemosynthesis |
| <https://oceanexplorer.noaa.gov/facts/red-color.html> | agency | NOAA Ocean Exploration: why are so many deep-sea animals ... |
| <https://oceanexplorer.noaa.gov/facts/rov.html> | agency | NOAA Ocean Exploration: what is an ROV? |
| <https://oceanexplorer.noaa.gov/facts/upwelling.html> | agency | NOAA Ocean Exploration: what is upwelling |
| <https://oceanexplorer.noaa.gov/news/from-data-to-discovery-unlocking-ocean-secrets-with-edna/> | agency | NOAA Ocean Exploration: From data to discovery, unlocking ... |
| <https://oceanexplorer.noaa.gov/ocean-fact/light-distributed/> | agency | NOAA Ocean Exploration: light in the ocean zones |
| <https://oceanexplorer.noaa.gov/ocean-fact/seeps/> | agency | NOAA Ocean Exploration: cold seeps and hydrothermal vents |
| <https://oceanexplorer.noaa.gov/photogrammetry/muskallunge/> | agency | NOAA Ocean Exploration: USS Muskallunge model |
| <https://oceanexplorer.noaa.gov/technology/sonar/multibeam.html> | agency | NOAA Ocean Exploration: multibeam sonar |
| <https://oceanexplorer.noaa.gov/wp-content/uploads/2025/04/seamounts-oases-of-life-fact-sheet.pdf> | agency | NOAA Ocean Exploration fact sheet: seamounts |
| <https://oceannews.com/news/science-technology/base-materials-to-supply-buoyancy-solutions-to-inkfish-full-ocean-depth-submersible/> | report | Ocean News and Technology: buoyancy for DSV Bakunawa |
| <https://oceanservice.noaa.gov/education/tutorial_corals/coral05_distribution.html> | agency | NOAA National Ocean Service tutorial: where corals are found |
| <https://oceanservice.noaa.gov/education/tutorial_currents/03coastal4.html> | agency | NOAA National Ocean Service tutorial: upwelling |
| <https://oceanservice.noaa.gov/education/tutorial_currents/04currents1.html> | agency | NOAA National Ocean Service tutorial: surface currents |
| <https://oceanservice.noaa.gov/education/tutorial_currents/04currents3.html> | agency | NOAA National Ocean Service tutorial: boundary currents |
| <https://oceanservice.noaa.gov/education/tutorial_currents/04currents4.html> | agency | NOAA National Ocean Service tutorial: the Ekman spiral |
| <https://oceanservice.noaa.gov/education/tutorial_currents/05conveyor1.html> | agency | NOAA National Ocean Service tutorial: thermohaline ... |
| <https://oceanservice.noaa.gov/education/tutorial_currents/05conveyor2.html> | agency | NOAA National Ocean Service tutorial: the global conveyor ... |
| <https://oceanservice.noaa.gov/facts/acidification.html> | agency | NOAA National Ocean Service: what is ocean acidification? |
| <https://oceanservice.noaa.gov/facts/amoc.html> | agency | NOAA National Ocean Service: what is the AMOC? |
| <https://oceanservice.noaa.gov/facts/bathymetry.html> | agency | NOAA National Ocean Service: what is bathymetry? |
| <https://oceanservice.noaa.gov/facts/coral_bleach.html> | agency | NOAA: what is coral bleaching |
| <https://oceanservice.noaa.gov/facts/gbrlargeststructure.html> | agency | NOAA Ocean Service: what is the largest living structure on ... |
| <https://oceanservice.noaa.gov/facts/gulfstreamspeed.html> | agency | NOAA National Ocean Service: how fast is the Gulf Stream? |
| <https://oceanservice.noaa.gov/facts/gyre.html> | agency | NOAA National Ocean Service: what is a gyre? |
| <https://oceanservice.noaa.gov/facts/light_travel.html> | agency | NOAA National Ocean Service: how far does light travel in ... |
| <https://oceanservice.noaa.gov/facts/marinesnow.html> | agency | NOAA National Ocean Service: what is marine snow? |
| <https://oceanservice.noaa.gov/facts/ocean-oxygen.html> | agency | NOAA National Ocean Service: how much oxygen comes from the ... |
| <https://oceanservice.noaa.gov/facts/oceandepth.html> | agency | NOAA National Ocean Service: how deep is the ocean? |
| <https://oceanservice.noaa.gov/facts/pelagic.html> | agency | NOAA National Ocean Service: what are pelagic fish? |
| <https://oceanservice.noaa.gov/facts/phyto.html> | agency | NOAA National Ocean Service: what are phytoplankton? |
| <https://oceanservice.noaa.gov/facts/pressure.html> | agency | NOAA National Ocean Service: how does pressure change with ... |
| <https://oceanservice.noaa.gov/facts/riversnotsalty.html> | agency | NOAA: why is the ocean salty, but rivers flowing into it ... |
| <https://oceanservice.noaa.gov/facts/sargassosea.html> | agency | NOAA Ocean Service: what is the Sargasso Sea? |
| <https://oceanservice.noaa.gov/facts/sofar.html> | agency | NOAA National Ocean Service: what is SOFAR? |
| <https://oceanservice.noaa.gov/facts/sonar.html> | agency | NOAA Ocean Service: what is sonar |
| <https://oceanservice.noaa.gov/facts/thermocline.html> | agency | NOAA National Ocean Service: what is a thermocline? |
| <https://oceanservice.noaa.gov/facts/upwelling.html> | agency | NOAA: what is upwelling |
| <https://oceanservice.noaa.gov/facts/vents.html> | agency | NOAA National Ocean Service: what is a hydrothermal vent? |
| <https://oceanservice.noaa.gov/facts/whysalty.html> | agency | NOAA: why is the ocean salty? |
| <https://www.omao.noaa.gov/sites/default/files/documents/Boyles%2C%20Charles%2C%20Henry%27s%2C%20Daltons%2C%20Gay-Lussacs_Slides121316.pdf> | agency | NOAA Diving Center: gas laws (slides) |
| <https://omlc.org/spectra/water/data/hale73.txt> | paper | Hale and Querry 1973: absorption of light by pure water ... |
| <https://openknowledge.fao.org/server/api/core/bitstreams/1273bc36-339b-43d2-8163-af4d805f2ad2/content/sofia/2024/impacts-marine-fisheries-aquaculture.html> | agency | FAO, The State of World Fisheries and Aquaculture 2024 ... |
| <https://openknowledge.fao.org/server/api/core/bitstreams/402e8343-87d0-471a-b288-4397f5e7af32/content> | agency | FAO Working Group on small pelagic fish off north-west ... |
| <https://orbi.uliege.be/bitstream/2268/312035/1/Introduction%20to%20acoustic%20propagation%20in%20the%20ocean.pdf> | paper | Raick, University of Liège: introduction to acoustic ... |
| <https://os.copernicus.org/articles/14/1547/2018/os-14-1547-2018.pdf> | paper | Sánchez-Román et al. 2018, Ocean Science 14: exchange flows ... |
| <https://www.ospar.org/site/assets/files/1892/oceanic_ridges_hydrothermal_vents.pdf> | agency | OSPAR Commission 2008, case report: Oceanic ridges with ... |
| <https://par.nsf.gov/servlets/purl/10403935> | paper | Mahon, Grey and Jerde, Ecological Applications: invasive ... |
| <https://par.nsf.gov/servlets/purl/10431834> | paper | Bograd et al. 2023, Annual Review of Marine Science ... |
| <https://par.nsf.gov/servlets/purl/10521251> | paper | Stewart et al. 2023, Science |
| <http://passage.phys.ocean.dal.ca/~olivere/docs/Oliver_2021_ARMS_MarineHeatwaves.pdf> | paper | Oliver et al. 2021, Annual Review of Marine Science |
| <https://www.peninsulaclarion.com/2016/01/08/huge-seabird-die-off-seen-on-cook-inlet-beaches/> | report | Peninsula Clarion, 8 January 2016: Cook Inlet beaches |
| <https://www.persee.fr/doc/galia_0016-4119_1954_num_12_1_1361> | paper | Benoit 1954, Gallia 12: the amphorae and pottery, the first ... |
| <https://www.persee.fr/doc/nauti_0154-1854_1987_num_7_1_896> | paper | Long 1987, Archaeonautica 7: the two wrecks of Grand ... |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC11178919/> | paper | Espinoza et al. 2024, Scientific Reports: a decade of ... |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC11982556/> | paper | Wu and others 2025, Nature Communications: the Pacific |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC12176657/> | paper | England et al. 2025, Nature: the North Atlantic summer |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC12260588/> | paper | Silvano and others 2025, PNAS: salinity from space |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC13056085/> | paper | Wilson and others 2026, PNAS: floats under the ice |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC13155358/> | paper | Narayanan and others 2026, Science Advances: East and West |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC13160833/> | paper | Spira and others 2026, Nature Climate Change: the thinning ... |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC3873083/> | paper | Hearn et al. 2010, Marine Biology |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC4867720/> | paper | Salinas-de-León et al. 2016, PeerJ |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC4889988> | paper | Landry et al. 2016, Journal of Plankton Research: the Costa ... |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC5379559/> | paper | Martini and Haddock 2017, Scientific Reports: how many ... |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC5451191> | paper | Aksnes and others 2017, Science Advances: light and the ... |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC6312884/> | paper | Meehl and others 2019, Nature Communications: the tropics ... |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC6312885/> | paper | Wang and others 2019, Nature Communications: the winds of ... |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC6431148/> | paper | Abrahms et al. 2019, PNAS |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC9187089/> | paper | Cerutti-Pereyra et al. 2022, PLoS ONE |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC9545296/> | paper | Anderson et al. 2022, Journal of Fish Biology: Observations ... |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC9757582/> | paper | Elizondo-Sancho et al. 2022, PLoS ONE: nursery grounds of ... |
| <https://pmc.ncbi.nlm.nih.gov/articles/PMC9797937/> | paper | Harned et al. 2022, genetics of the schools |
| <https://www.pmel.noaa.gov/elnino/what-is-el-nino> | agency | NOAA Pacific Marine Environmental Laboratory: what is El ... |
| <https://pressbooks.ccconline.org/introduction-to-oceanography/chapter/6-5-light/> | paper | Webb, Introduction to Oceanography, 6.5 Light (open ... |
| <https://psl.noaa.gov/marine-heatwaves/> | agency | NOAA Physical Sciences Laboratory: marine heatwaves |
| <https://pubmed.ncbi.nlm.nih.gov/15622739/> | paper | Davis, Baddeley and Hancock 1975, Undersea Biomedical ... |
| <https://pubmed.ncbi.nlm.nih.gov/17672667/> | paper | Širović et al. 2007: how far blue and fin whale calls are ... |
| <https://pubmed.ncbi.nlm.nih.gov/5717310/> | paper | Bowen 1968, Human Factors: divers and cold (abstract, read ... |
| <https://pubmed.ncbi.nlm.nih.gov/6077519/> | paper | Baddeley and Flemming 1967, Ergonomics: divers on helium at ... |
| <https://pubmed.ncbi.nlm.nih.gov/7963037/> | paper | Bowles et al. 1994: marine mammals and the Heard Island test |
| <https://pubs.aina.ucalgary.ca/arctic/Arctic22-3-246.pdf> | paper | Kutschale 1969, Arctic: arctic hydroacoustics |
| <https://pubs.usgs.gov/pp/0440g/report.pdf> | agency | Livingstone 1963, US Geological Survey: chemical ... |
| <https://pubs.usgs.gov/publication/70203367> | paper | von Biela et al. 2019, Marine Ecology Progress Series: sand ... |
| <https://www.pugetsoundinstitute.org/wp-content/uploads/2026/10/2026-Orca-Survey-Narrative-Report67.pdf> | institute | Center for Whale Research: the 2026 census report |
| <https://pulitzercenter.org/stories/galapagos-wildlife-haven-enough-protect-rare-scalloped-hammerhead-shark> | report | Pulitzer Center, June 2026 |
| <https://pure.aber.ac.uk/ws/files/6834954/hierarchical.pdf> | paper | Hobday et al. 2016, Progress in Oceanography: a definition ... |
| <https://redi.cedia.edu.ec/document/131555> | paper | Chiriboga-Paredes et al. 2022, a putative nursery site at ... |
| <https://repository.library.noaa.gov/view/noaa/17695/noaa_17695_DS1.pdf> | paper | Hughes et al. 2018, Nature: coral deaths and the change in ... |
| <https://repository.library.noaa.gov/view/noaa/33412> | paper | Huang et al. 2021, Journal of Climate: the improved daily ... |
| <https://repository.library.noaa.gov/view/noaa/45265> | paper | Minnett et al. 2019, Remote Sensing of Environment: half a ... |
| <https://repository.library.noaa.gov/view/noaa/48937/noaa_48937_DS1.pdf> | paper | Hughes et al. 2021, Current Biology: five bleachings ... |
| <https://repository.library.noaa.gov/view/noaa/53525/noaa_53525_DS1.pdf> | paper | Jacox et al. 2018, Journal of Geophysical Research Oceans ... |
| <https://repository.library.noaa.gov/view/noaa/53948/noaa_53948_DS1.pdf> | paper | Macaulay et al. 2020, Journal of the Acoustical Society of ... |
| <https://repository.library.noaa.gov/view/noaa/59134> | paper | Zhang and others 2022, Communications Earth and ... |
| <https://repository.library.noaa.gov/view/noaa/61836/noaa_61836_DS1.pdf> | paper | Huang et al. 2024, Geophysical Research Letters: record ... |
| <https://research-repository.st-andrews.ac.uk/bitstream/10023/6222/1/Garland_et_al._2013_Southern_Ocean_humpback_song.pdf> | paper | Garland et al. 2013: song in the Southern Ocean |
| <https://www.researchsquare.com/article/rs-828060/v1> | paper | Fogt and others 2022, Nature Climate Change: the twentieth ... |
| <https://www.sabcnews.com/sabcnews/2026-sardine-run-kicks-off-on-kzn-south-coast/> | report | SABC News: the 2026 run begins |
| <https://sajs.co.za/article/download/5887/7958> | paper | Fitchett et al. 2019, South African Journal of Science 115 ... |
| <https://salinity.oceansciences.org/science-salinity.htm> | agency | NASA Salinity: salinity explained |
| <https://salinometry.com/early-determination-of-salinity-from-ancient-concepts-to-challenger-results/4/> | report | Salinometry: early determination of salinity, to the ... |
| <https://www.sanbi.org/animal-of-the-week/south-african-sardine/> | agency | SANBI: South African sardine |
| <https://www.sanjuanjournal.com/2026/10/21/center-for-whale-research-reports-new-calf-in-j-pod/> | report | San Juan Journal, October 2026: a new calf |
| <https://schmidtocean.org/technology/robotic-platforms/4500-m-remotely-operated-vehicle-rov/> | report | Schmidt Ocean Institute: ROV SuBastian |
| <https://scied.ucar.edu/longcontent/transfer-and-storage-heat-oceans> | institute | UCAR Center for Science Education: transfer and storage of ... |
| <https://science.nasa.gov/earth/earth-observatory/global-maps/chlorophyll/> | agency | NASA Earth Observatory: chlorophyll maps |
| <https://science.nasa.gov/earth/earth-observatory/global-maps/sea-surface-temperature/> | agency | NASA Earth Observatory: sea surface temperature maps |
| <https://science.nasa.gov/earth/earth-observatory/winds-connect-snow-to-sea/> | agency | NASA Earth Observatory 2006: winds connect snow to sea |
| <https://science.nasa.gov/earth/explore/earth-indicators/ocean-warming/> | agency | NASA: ocean warming, Earth indicator |
| <https://science.nasa.gov/kids/earth/how-are-earths-ocean-and-climate-connected> | agency | NASA: how are Earth's ocean and climate connected? |
| <https://www.sciencedaily.com/releases/2016/09/160901102740.htm> | institute | ETH Zurich, September 2016, in ScienceDaily: ice carrying ... |
| <https://www.sciencedaily.com/releases/2019/02/190226112405.htm> | report | ScienceDaily: the 2019 tagging study |
| <https://www.sciencedaily.com/releases/2023/02/230210115551.htm> | institute | Alfred Wegener Institute, February 2023, in ScienceDaily ... |
| <https://scienceline.org/?p=28004> | report | Scienceline: the friendly whales of San Ignacio |
| <https://sdgs.un.org/partnerships/coral-triangle-initiative-coral-reefs-fisheries-and-food-security-cti-cff> | agency | United Nations: the Coral Triangle Initiative |
| <https://sentinels.copernicus.eu/> | agency | Copernicus Sentinel-2 |
| <https://www.service-public.pf/diren/wp-content/uploads/sites/17/2025/05/MMM_2025.pdf> | agency | Direction de l'environnement, 2025: rules for approaching ... |
| <https://www.sfu.ca/biology/wildberg/NewCWEPage/papers/JonesetalGeophysResLet2018.pdf> | paper | Jones et al. 2018, Geophysical Research Letters: the ... |
| <https://www.sfu.ca/sfunews/stories/2026/10/scientists-alarmed-as-super-el-nino-collides-with--strange-uptic.html> | institute | Simon Fraser University, October 2026: trafficking |
| <https://shark.co.za/sardine-run/> | agency | KZN Sharks Board: the sardine run |
| <https://sidof.segob.gob.mx/notas/docFuente/5214459> | agency | Mexico: NOM-131-SEMARNAT-2010 |
| <https://sites.ecmwf.int/data/climatepulse/data/series/era5_daily_series_sst_60S-60N_ocean.csv> | agency | Copernicus Climate Change Service / ECMWF, Climate Pulse |
| <https://www.soest.hawaii.edu/oceanography/courses/OCN623/Spring2017/05-Salinity2017.pdf> | institute | University of Hawaii, OCN 623: salinity and Marcet's ... |
| <https://spatial-gis.information.qld.gov.au/arcgis/rest/services/Location/QldPlaceNames/MapServer/1> | agency | Queensland Place Names Gazetteer: Ribbon Reefs |
| <https://staff.washington.edu/dushaw/heard/index.shtml> | institute | University of Washington: the Heard Island Feasibility Test |
| <https://swfsc-publications.fisheries.noaa.gov/publications/CR/2009/2009Cla.pdf> | paper | Clapham et al. 2009, Marine Fisheries Review: Soviet catches |
| <https://www.teos-10.org/pubs/TEOS-10_Manual.pdf> | agency | IOC, SCOR and IAPSO 2010: the international seawater ... |
| <https://tos.org/oceanography/article/larval-dispersal-vent-life-in-the-water-column> | paper | Adams, Arellano and Govenar 2012, Oceanography: larval ... |
| <https://tos.org/oceanography/assets/docs/23-3_millero.pdf> | paper | Millero 2010, Oceanography: history of the equation of ... |
| <https://tos.org/oceanography/assets/docs/31-2_hobday.pdf> | paper | Hobday et al. 2018, Oceanography: the categories |
| <https://tracker.marineheatwaves.org/MHW/> | programme | Marine Heatwave Tracker |
| <https://twilightzone.whoi.edu/explore-the-otz/migration> | institute | WHOI Ocean Twilight Zone: migration |
| <https://www.udel.edu/udaily/2025/may/rare-tica-deep-ocean-volcanic-eruption/> | institute | University of Delaware, May 2025: the eruption at Tica |
| <http://umdberg.pbworks.com/w/file/fetch/47150934/wikelski%202002.pdf> | paper | Wikelski and Thom 2000, Nature: shrinking |
| <https://www.uni-due.de/imperia/md/content/water-science/4511_14___ws0809_sergej__nikolaevitch_winogradsky.pdf> | institute | University of Duisburg-Essen: Sergei Winogradsky (slides) |
| <https://www.upi.com/Archives/1984/12/28/Plant-discovery-could-open-up-new-science/5424473058000/> | report | UPI, 28 December 1984: the plant found on a seamount off ... |
| <https://www.usgs.gov/programs/biological-threats-and-invasive-species-research-program/science/water-soil-and-air> | agency | US Geological Survey: from water, soil and air ... |
| <https://www.usgs.gov/water-science-school/science/environmental-dna-edna> | agency | US Geological Survey: environmental DNA |
| <https://www.usgs.gov/water-science-school/science/why-ocean-salty> | agency | US Geological Survey: why is the ocean salty? |
| <https://www.vliz.be/imisdocs/publications/ocrd/368250.pdf> | paper | Teske et al. 2021, Science Advances |
| <https://www.vliz.be/imisdocs/publications/ocrd/412106.pdf> | paper | Terhaar et al. 2025, Nature: how unlikely the jump was |
| <https://www.washington.edu/news/2014/09/05/california-blue-whales-rebound-from-whaling-first-of-their-kin-to-do-so/> | institute | University of Washington News, 2014 |
| <https://www.washington.edu/news/2020/01/15/the-blob-food-supply-squeeze-to-blame-for-largest-seabird-die-off/> | institute | University of Washington, January 2020: the die-off study ... |
| <https://www.washington.edu/news/2024/12/12/surveys-show-full-scale-of-massive-die-off-of-common-murres-following-the-warm-blob-in-the-pacific-ocean> | institute | University of Washington News, 12 December 2024 |
| <https://www.washington.edu/news/?p=92219> | institute | University of Washington News, June 2026: 45 years of ... |
| <https://www.waterboards.ca.gov/water_issues/programs/swamp/docs/cwt/guidance/3151.pdf> | agency | California State Water Resources Control Board: measuring ... |
| <http://web.archive.org/web/20251207002658/https://apps.dtic.mil/sti/tr/pdf/AD0630518.pdf> | agency | Bowen, Andersen and Promisel 1966, Studies of Divers' ... |
| <https://web.archive.org/web/20160331020308/http://www.coralcoe.org.au/media-releases/coral-bleaching-taskforce-documents-most-severe-bleaching-on-record> | institute | ARC Centre of Excellence for Coral Reef Studies, 29 March ... |
| <https://web.archive.org/web/20230206005014/https://www.history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-041/h-041-6.html> | agency | Naval History and Heritage Command: H-041-6, Trieste and ... |
| <https://web.archive.org/web/20240714181513/https://apps.dtic.mil/sti/pdfs/AD0651974.pdf> | paper | Helmreich, Prolonged Stress in Sealab II, University of ... |
| <https://web.archive.org/web/20251219013941id_/https://repository.library.noaa.gov/view/noaa/33477/noaa_33477_DS1.pdf> | paper | Greenaway et al. 2021, Deep-Sea Research I 178: revised ... |
| <https://web.archive.org/web/20260102055706/https://whc.unesco.org/en/list/154> | agency | UNESCO World Heritage Centre: Great Barrier Reef (archive ... |
| <https://web.archive.org/web/20260114093536/https://journals.openedition.org/adlfi/135381> | paper | Pomey, ADLFI: tree-ring study of ancient Mediterranean ... |
| <https://web.archive.org/web/20260906000929/https://www.temanaotemoana.org/en/humpback-whales-are-back-in-french-polynesia/> | report | Te Mana o Te Moana: humpback whales are back in French ... |
| <https://web.viu.ca/krogh/chem301/typical%20ion%20concentrations.pdf> | institute | Vancouver Island University: ions in rivers and sea, and ... |
| <https://www.whaleresearch.com/j35> | institute | Center for Whale Research: J35 |
| <https://www.whaleresearch.com/orca-population> | institute | Center for Whale Research: population |
| <https://www.whaleresearch.com/post/captured-sold-to-the-highest-bidder> | institute | Center for Whale Research: the captures |
| <https://www.whaleresearch.com/post/why-is-there-a-whale-named-mike> | institute | Center for Whale Research: why a whale is named Mike |
| <https://whc.unesco.org/en/news/150> | agency | UNESCO: the San Ignacio saltworks, March 2000 |
| <https://www.whoi.edu/> | operator | WHOI |
| <https://www.whoi.edu/know-your-ocean/ocean-topics/how-the-ocean-works/ocean-zones/> | institute | Woods Hole Oceanographic Institution: ocean zones |
| <https://www.whoi.edu/know-your-ocean/ocean-topics/how-the-ocean-works/ocean-zones/abyssal-zone/> | institute | Woods Hole Oceanographic Institution: the abyssal zone |
| <https://www.whoi.edu/know-your-ocean/ocean-topics/how-the-ocean-works/ocean-zones/hadal-zone/> | institute | Woods Hole Oceanographic Institution: the hadal zone |
| <https://www.whoi.edu/know-your-ocean/ocean-topics/how-the-ocean-works/ocean-zones/midnight-zone/> | institute | Woods Hole Oceanographic Institution: the midnight zone |
| <https://www.whoi.edu/know-your-ocean/ocean-topics/how-the-ocean-works/ocean-zones/sunlit-zone/> | institute | Woods Hole Oceanographic Institution: the sunlit zone |
| <https://www.whoi.edu/know-your-ocean/ocean-topics/how-the-ocean-works/seafloor-below/hydrothermal-vents/> | institute | Woods Hole Oceanographic Institution: hydrothermal vents |
| <https://www.whoi.edu/know-your-ocean/ocean-topics/ocean-circulation/currents-gyres-eddies/> | institute | Woods Hole Oceanographic Institution: currents, gyres and ... |
| <https://www.whoi.edu/know-your-ocean/ocean-topics/ocean-life/ocean-twilight-zone/> | institute | Woods Hole Oceanographic Institution: the ocean twilight ... |
| <https://www.whoi.edu/ocean-learning-hub/ocean-facts/what-makes-the-ocean-salty/> | institute | Woods Hole Oceanographic Institution: what makes the ocean ... |
| <https://www.whoi.edu/ocean-learning-hub/ocean-topics/how-the-ocean-works/cycles/biological-carbon-pump/> | institute | Woods Hole Oceanographic Institution: the biological carbon ... |
| <https://www.whoi.edu/oceanus/feature/shedding-light-on-light-in-the-ocean/> | institute | Woods Hole Oceanographic Institution, Oceanus: shedding ... |
| <https://www.whoi.edu/oceanus/feature/squishy-survivor-snailfish-hadal-zone/> | institute | Woods Hole Oceanographic Institution, Oceanus: squishy ... |
| <https://www.whoi.edu/press-room/news-release/long-distance-larvae-speed-to-new-undersea-vent-homes/> | institute | Woods Hole Oceanographic Institution, April 2010: the same ... |
| <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/auvs/sentry/> | report | whoi.edu |
| <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/hov-alvin/> | operator | Woods Hole Oceanographic Institution: HOV Alvin |
| <https://www.whoi.edu/what-we-do/explore/underwater-vehicles/ndsf-jason/> | report | Woods Hole Oceanographic Institution: ROV Jason/Medea |
| <https://www.whoi.edu/who-we-are/> | report | Woods Hole Oceanographic Institution: Who We Are |
| <https://www.whoi.edu/who-we-are/visit-whoi/directions> | institute | WHOI: directions and maps |
| <https://worldheritageoutlook.iucn.org/explore-sites/galapagos-islands> | agency | IUCN World Heritage Outlook: Galapagos Islands |
| <https://wp.geneseo.edu/gerringerlab/?p=682> | institute | SUNY Geneseo, Gerringer Lab: life in deep-sea trenches |
| <https://xterraplanet.com/story/following-the-call-of-the-humpback-in-moorea> | interview | XTERRA Planet: Following the Call of Moorea's Humpback ... |
