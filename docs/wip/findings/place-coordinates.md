# A sourced position for every place in the Atlas

> 2026-12-26 · The three vent positions no longer come from InterRidge (D134): Lucky Strike and Menez Gwen cite
> Duperron et al. 2006, Rainbow cites Fouquet et al. 1998. The rows below record the earlier state; the sources are in
> Vent field positions: quotations (D134), read 2026-12-26 (kept with the content).

The mock-up holds 23 places: 18 full records and 5 places that are named only. One full record, `heatwave`, is marked
`sample: true` and is left out. Of the other 22, 19 have a sourced position, one is a moving float with no single
position, and two are not sourced. Every source was opened and read on 2026-12-25, as a page, a file or an API
response. Gazetteer and database values are quoted as cells. Degrees, minutes and seconds are converted to decimal
degrees (WGS84) and the original form is kept. No passage read states a datum, so WGS84 is assumed, not verified. A
point for a line, an area or a population is one point that a source names, not its centre.

## The table

Latitude is positive north, longitude positive east.

| id | name | what the point is | lat | lon | depth m | source, read 2026-12-25 | sensitivity |
|---|---|---|---|---|---|---|---|
| `sardine-run` | The sardine run | Waterfall Bluff, on the route | -31 | 29 | | CFOO Sea Atlas | none |
| `blue-whales` | Blue whales | Costa Rica Dome, southern end | 9 | -90 | | Landry et al. 2016 | none |
| `gray-whales` | Gray whales | Laguna Ojo de Liebre | 27.833 | -114.167 | | UNESCO | protected area |
| `southern-residents` | Southern Resident orcas | Salish Sea, name point | 49.00 | -123.38 | | BC names office | endangered animals |
| `galapagos-hammerheads` | Galápagos hammerheads | Darwin Island | 1.673 | -91.989 | | Galapagos Research 68 | threatened species |
| `humpbacks-polynesia` | Humpbacks, French Polynesia | Mo'orea, study area | -17.50 | -149.83 | | Garrigue et al. 2011 | none |
| `marine-iguanas` | Marine iguanas | Galápagos, World Heritage point | -0.690 | -90.501 | | UNESCO | protected area |
| `thistlegorm` | SS Thistlegorm | the wreck | 27.8144 | 33.9211 | 30 | Brown and Henderson 2025 | loss of life |
| `muskallunge` | USS Muskallunge | not sourced | | | 635 | NOAA Ocean Exploration | position not published |
| `ribbon` | The ribbon reefs | gazetteer point, Ribbon Reefs | -14.9864 | 145.6964 | | Queensland Place Names | marine park |
| `cocos` | Cocos Island | World Heritage point | 5.533 | -87.067 | | UNESCO | protected area |
| `lucky` | Lucky Strike | vent field | 37.2933 | -32.2733 | 1,740 | InterRidge 3.4 | protected area |
| `challenger` | Challenger Deep | deepest point | 11.3733 | 142.5917 | 10,920 | GEBCO Gazetteer | none |
| `gibraltar` | Strait of Gibraltar | mooring, Camarinal Sill South | 35.9105 | -5.7454 | 304 | PANGAEA 864964 | none |
| `argo` | Argo float 3902586 | no single position | | | | Argo GDAC index | none |
| `grand-congloue` | Grand Congloué | the islet, not the wrecks | 43.1761 | 5.4014 | 32–45 | IGN, Atlas PALM | closed, looted |
| `whoi` | WHOI, Cape Cod | village campus, 98 Water St | 41.5252 | -70.6731 | | US Census geocoder | none |
| `great-barrier-reef` | Great Barrier Reef | World Heritage point | -18.286 | 147.700 | | UNESCO | marine park |
| `azores-ridge` | Mid-Atlantic Ridge, Azores | not sourced | | | | none | none |
| `sargasso-sea` | Sargasso Sea | gazetteer point | 30 | -60 | | Marine Regions | none |
| `menez-gwen` | Menez Gwen | vent field | 37.8417 | -31.5250 | 865 | InterRidge 3.4 | none found |
| `rainbow` | Rainbow | vent field | 36.2300 | -33.9020 | 2,320 | InterRidge 3.4 | protected area |

## Where two sources differ by more than a kilometre

- **Lucky Strike.** InterRidge gives 37.2933, -32.2733. The GEBCO Gazetteer has a "Lucky Strike Hole" (feature 1797)
  at 37.55, -32.133333, about 31 km away. GEBCO describes a "Local depression" and says the name is "given to a field
  of \"Black Smokers\" discovered in the ridge axis (1990)". The vent field record is the one used.
- **Menez Gwen.** InterRidge gives 37.8417, -31.525. GEBCO's "Menez Gwen Hills" (feature 1970) is at 37.8, -31.533333,
  about 4.7 km away. It is a landform, not the vent field.
- **Great Barrier Reef.** UNESCO gives -18.2861, 147.7. GEBCO's "Great Barrier Reef" (feature 1194) is at
  -15.85595338, 145.79005410262016, about 340 km away. Both are single points for a feature more than a thousand
  kilometres long; neither source says what its point is.

- **Costa Rica Dome.** Landry and others give 9°N, 90°W and the NOAA PMEL review 9°N, 89°W, about 110 km apart, for
  a feature that moves.

The two Challenger Deep positions read here are about 0.7 km apart.

## The places

### `sardine-run`

- What the point is: Waterfall Bluff, a headland the run passes. The run is a moving line along the coast. The
  source gives whole degrees only, so the point is good to about a degree.
- Source: "Waterfall Bluff", Sea Atlas, Centre for in situ Observational Oceanography, copyright 2017,
  <https://cfoo.co.za/seaatlas/PDF/Waterfall%20bluff.pdf>
- Quote: "Waterfall Bluff is situated between Port St Johns and Port Edward at 31°S, 29°E."
- Original form: 31°S, 29°E.

### `blue-whales`

- What the point is: the centre of the Costa Rica Dome in summer, the southern end of the record's "California to
  the Costa Rica Dome". The Dome moves and changes size with the season. A NOAA PMEL review puts its centre at
  9°N, 89°W (<https://pmel.noaa.gov/pubs/outstand/kess2580/northeastern.shtml>), about 110 km east.
- Source: M. R. Landry and others, "Plankton dynamics and biogeochemical fluxes in the Costa Rica Dome: introduction
  to the CRD Flux and Zinc Experiments", Journal of Plankton Research (Oxford University Press), 2016,
  <https://pmc.ncbi.nlm.nih.gov/articles/PMC4889988>
- Quote: "The result is a thermal dome centered near 9°N, 90°W during summer months (Fiedler, 2002)."
- Original form: 9°N, 90°W. The California end has no point.

### `gray-whales`

- What the point is: Laguna Ojo de Liebre, one of the record's lagoons, as a component of the Whale Sanctuary of El
  Vizcaíno. The migration is a line from the Arctic. The other component, Laguna San Ignacio, is at 26.979, -113.165.
- Source: World Heritage List dataset, record 554, UNESCO,
  <https://data.unesco.org/explore/dataset/whc001/> (read through its records API).
- Quote: `{"name": "Laguna Ojo de Liebre", "ref": "554-001", "latitude": 27.8333333333, "longitude": -114.166666667}`
- Original form: decimal degrees.

### `southern-residents`

- What the point is: the official name point of the Salish Sea, the range the record names. It is not a place where
  the whales gather.
- Source: "Salish Sea", BC Geographical Names Office, name 53200,
  <https://apps.gov.bc.ca/pub/bcgnws/names/53200.json?outputSRS=4326>
- Quote: `"coordinates": [-123.3833333334, 48.9999999959]` and "Surrounding SE side of Vancouver Island and extending
  into Washington State".
- Original form: decimal degrees.
- Sensitivity: an endangered population; the point discloses no sighting.

### `galapagos-hammerheads`

- What the point is: Darwin Island. The record names Darwin and Wolf; Wolf is at 1.383, -91.822.
- Source: C. Peñaherrera-Palma, K. Harpp and S. Banks, "Rapid seafloor mapping of the northern Galapagos Islands,
  Darwin and Wolf", Galapagos Research 68, Charles Darwin Foundation,
  <https://www.darwinfoundation.org/en/documents/311/GR_68_2016.pdf>
- Quote: "rising 170 m above sea level, at 1.673°N, 91.989°W. Wolf is a boomerang shaped island 255 m high,
  approximately 2.5 km long and 500 m wide, at 1.383°N, 91.822°W (McBirney & Williams 1969)."
- Original form: decimal degrees.
- Sensitivity: a fished, threatened species at a known gathering site.

### `humpbacks-polynesia`

- What the point is: Mo'orea, the main study area of the paper. The record is a migration over an ocean; this is one
  breeding-ground site.
- Source: C. Garrigue and others, "Movement of individual humpback whales between wintering grounds of Oceania
  (South Pacific), 1999 to 2004", Journal of Cetacean Research and Management, special issue 3, 275–281, 2011,
  <https://journal.iwc.int/index.php/jcrm/article/download/311/76/2922>
- Quote: "the nearshore waters of the high island of Moorea in the Society Islands, lying at 17°30S and 149°50W,
  18km northwest of Tahiti." The minute marks are lost in the text of the file.
- Original form: 17°30'S, 149°50'W.

### `marine-iguanas`

- What the point is: the World Heritage List's single point for the Galápagos Islands. The animals live on the shores
  of the whole archipelago.
- Source: World Heritage List dataset, record 1, UNESCO, <https://data.unesco.org/explore/dataset/whc001/>
- Quote: `{"name": "Galápagos Islands", "ref": "1bis", "latitude": -0.68986, "longitude": -90.501319}`
- Original form: decimal degrees.

### `thistlegorm`

- What the point is: the wreck.
- Source: S. Brown and J. C. Henderson, "Documenting Change on the SS Thistlegorm, Red Sea, Egypt: Using Underwater
  Photogrammetry to Record Natural Deterioration and Human Impacts on a World War II Shipwreck", Heritage 8(12), 504,
  MDPI, 2025, <https://www.mdpi.com/2571-9408/8/12/504>
- Quote: "the Admiralty chart from 1948 records the wreck's position accurately (27°48′52″ N, 33°55′16″ E)". Depth:
  "quickly sank in 30 m of water."
- Original form: 27°48'52"N, 33°55'16"E.
- Sensitivity: the paper reports "a total of 5 gunners and 4 sailors lost their lives". It argues for making the wreck
  a protected heritage site, so no such status is assumed. The position is published and charted; nothing is held
  back.

### `muskallunge`

- Not sourced. The custodian page read publishes no coordinates, only the area and depth. Nothing more precise is
  searched for.
- Source: "USS Muskallunge (SS-262)", NOAA Ocean Exploration,
  <https://oceanexplorer.noaa.gov/photogrammetry/muskallunge/>
- Quote: "sank off Long Island, New York" and "the site, which is at a depth of approximately 635 meters".
- Sensitivity: held back to "off Long Island, New York". The record says NOAA marks the dive as restricted underwater
  cultural heritage; that wording is not on this page. The record's "Mid-Atlantic canyons" is not on it either.

### `ribbon`

- What the point is: the gazetteer's single point for the chain "Ribbon Reefs", a line of reefs.
- Source: Queensland Place Names Gazetteer, reference 51707, State of Queensland,
  <https://spatial-gis.information.qld.gov.au/arcgis/rest/services/Location/QldPlaceNames/MapServer/1>
- Quote: `'place_name': 'Ribbon Reefs', 'latitude': '14° 59' 11" S', 'longitude': '145° 41' 47" E'`. The record
  notes that the name reflects the Maritime Gazetteer of Australia, ID 20144.
- Original form: 14°59'11"S, 145°41'47"E.

### `cocos`

- What the point is: the World Heritage List's point for Cocos Island National Park.
- Source: World Heritage List dataset, record 820, UNESCO, <https://data.unesco.org/explore/dataset/whc001/>
- Quote: `{"name": "Cocos Island National Park", "ref": "820bis", "latitude": 5.533333333, "longitude": -87.06666667}`
- Original form: decimal degrees. A paper agrees, giving the island as 5°30'–5°34' N, 87°01'–87°06' W
  (<https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0213741>).

### `lucky`

- What the point is: the vent field.
- Source: S. E. Beaulieu and K. M. Szafrański, "InterRidge Global Database of Active Submarine Hydrothermal Vent
  Fields Version 3.4", PANGAEA, 2020, <https://doi.org/10.1594/PANGAEA.917894>, file
  `vent_fields_all_20200325cleansorted.csv`.
- Quote (cells of "Lucky Strike"): Latitude `37.2933`, Longitude `-32.2733`, Maximum or single reported depth `1740`,
  Minimum depth `1600`.
- Original form: decimal degrees.
- Sensitivity: the database notes it is "reported in 2007 as MPA in OSPAR Network".

### `challenger`

- What the point is: the deepest point as the gazetteer records it.
- Source: GEBCO Gazetteer of Undersea Feature Names, feature 563, "Challenger Deep",
  <https://www.ngdc.noaa.gov/gazetteer/api/v1/feature?nameContains=Challenger>
- Quote: `"singlePointLatitude":11.373333`, `"singlePointLongitude":142.591667`, `"maxDepth":10920`; "10,920 ± 10 m,
  the value here cited."
- Original form: decimal degrees.
- Second source: C. Bongiovanni, H. A. Stewart and A. J. Jamieson, "High-resolution multibeam sonar bathymetry of
  the deepest place in each ocean", Geoscience Data Journal, 2021, <https://nora.nerc.ac.uk/id/eprint/530930/>:
  "11.369°N 142.587°E 10,924 ± 15".
- The record's depth of 10,935 m matches neither figure. The paper it is usually credited to, Greenaway and others
  2021, is not read: the NOAA repository refuses the request.

### `gibraltar`

- What the point is: a current-meter mooring in the southern channel of Camarinal Sill, the main sill of the strait.
  It is not the sill's crest, the narrowest section or the centre of the strait. 304 m is the mooring's depth.
- Source: J. García-Lafuente, J. C. Sánchez Garrido, C. Naranjo and S. Sammartino, "ADCP current profiles collected at
  Camarinal Sill South, Strait of Gibraltar, Jun-Sep 2013", PANGAEA, 2016,
  <https://doi.org/10.1594/PANGAEA.864964>
- Quote: "Latitude: 35.910530 \* Longitude: -5.745350" and "Minimum Elevation: -304.0 m".
- Original form: decimal degrees.

### `argo`

- No single position: the float drifts and reports a new position after each profile. A map needs the latest fix,
  read with the data.
- Source: global profile index, Argo Global Data Assembly Centre,
  <https://data-argo.ifremer.fr/ar_index_global_prof.txt.gz>, dated 20261225192415.
- Quote (the latest of the float's rows):
  `coriolis/3902586/profiles/R3902586_097.nc,20261221223930,37.024,-28.853`
- That fix is 37.024, -28.853 at 2026-12-21 22:39:30 UTC.

### `grand-congloue`

- What the point is: the islet of Grand Congloué. The wrecks lie at its foot; their own position is not given here.
- Position source: place-name search, Géoplateforme, IGN (the French national mapping agency),
  <https://data.geopf.fr/geocodage/search?q=Grand+Conglou%C3%A9&index=poi>
- Quote: `"toponym":"le Grand Congloué"`, `"category":["ile", ...]`, `"coordinates":[5.401384,43.176057]`.
- Site source: "Grand Congloué 1", Atlas PALM, <https://www.atlaspalm.fr/s47_grdcongloue1.htm>
- Quote: "Le gisement se situe au pied de l'îlot, sur un tombant." Depth: "par 32 à 45 mètres de fond."
- Original form: decimal degrees.
- Sensitivity: "La zone de l'épave et ses alentours, situés dans le périmètre du Parc National des Calanques et
  désignés sous le nom de « triangle Cousteau », sont interdits à la plongée et constituent une zone de protection
  archéologique." Held back: any position finer than the islet's.

### `whoi`

- What the point is: the Bigelow building on the village campus. The position is interpolated along the street by
  the geocoder, so it is good to the building's block. The Quissett campus is a separate site.
- Address source: "Directions & Maps", Woods Hole Oceanographic Institution,
  <https://www.whoi.edu/who-we-are/visit-whoi/directions>: "Village Campus / Bigelow : 98 Water St."
- Position source: US Census Bureau geocoder, benchmark Public_AR_Current,
  <https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?benchmark=Public_AR_Current&format=json&address=98+Water+Street%2C+Woods+Hole%2C+MA+02543>
- Quote: `"coordinates":{"x":-70.673057611057,"y":41.525247682667}`
- Original form: decimal degrees.

### `great-barrier-reef`

- What the point is: the World Heritage List's single point for the property, an area.
- Source: World Heritage List dataset, record 154, UNESCO, <https://data.unesco.org/explore/dataset/whc001/>
- Quote: `{"name": "Great Barrier Reef", "ref": "154", "latitude": -18.28611111, "longitude": 147.7}`
- Original form: decimal degrees.

### `azores-ridge`

- Not sourced. No source read names an "Azores segment" of the Mid-Atlantic Ridge or a point for it. The GEBCO point
  for the Mid-Atlantic Ridge (-0.3194, -21.47372) belongs to the whole ridge. The record needs a definition first:
  the Lucky Strike segment, or a stated stretch of the ridge.

### `sargasso-sea`

- What the point is: the gazetteer's single point for a sea with no coast. The source does not say how it is chosen.
- Source: Marine Regions, Flanders Marine Institute, MRGID 15273,
  <https://www.marineregions.org/rest/getGazetteerRecordsByName.json/Sargasso%20Sea/>
- Quote: `"latitude":30,"longitude":-60` with `"gazetteerSource":"Masdea"`.
- Original form: whole degrees.

### `menez-gwen`

- What the point is: the vent field.
- Source: InterRidge 3.4, as for `lucky`.
- Quote (cells of "Menez Gwen"): Latitude `37.8417`, Longitude `-31.525`, depth `865`, minimum `840`.
- Original form: decimal degrees.

### `rainbow`

- What the point is: the vent field.
- Source: InterRidge 3.4, as for `lucky`.
- Quote (cells of "Rainbow"): Latitude `36.23`, Longitude `-33.902`, depth `2320`, minimum `2270`.
- Original form: decimal degrees.
- Sensitivity: the database notes it is "reported in 2007 as MPA in OSPAR Network".

## Not covered

- `muskallunge`: not sourced; the custodian page gives only "off Long Island, New York". The expedition's dive
  records are not opened.
- `azores-ridge`: not sourced; no source read defines the segment or gives it a point.
- `argo`: no single position.
- `heatwave`: skipped; it is a sample record.
- The California end of `blue-whales`, the Arctic end of `gray-whales`, the Antarctic end of `humpbacks-polynesia`
  and the two ends of `sardine-run` have no point.
- Licences are to verify before any value ships. InterRidge 3.4 is CC BY-NC-SA 4.0, which bars commercial use. The
  terms of the other sources are not read.
- Protected-area status is noted where a source read says it or the source is a protected-area listing. No
  national register or protected-area database is searched, so "none" in the table means none noticed.
- The UNESCO, GEBCO, IGN, Census, Marine Regions, Queensland and British Columbia values are database records. The
  surveys behind them are not read.
