# Moving places and species into `content/`

Run on 2026-12-25. One script read the mock-up's data, wrote the files, checked them against the source and was
then deleted. The mock-up is unchanged.

## Counts

| Kind | In the source | In `content/` | Note |
|---|---|---|---|
| Place | 23 (18 full, 5 named only) | 22 | the sample `heatwave` does not move; 76 facts |
| Species | 7 | 7 | 39 facts |
| `dived_at` relations | 2 | 2 | written on the Trieste and DEEPSEA CHALLENGER asset files |

The data import reads 96 records and 86 relations: 32 assets, 24 organizations, 22 places, 11 missions and
7 species. `see_also` is not imported.

## Positions

19 places have a position, from [the coordinates note](place-coordinates.md). The caveat of each is in the
position's `precision`. No source read states a datum, so WGS84 is assumed.

| Place | Latitude | Longitude | Precision, as written in the file |
|---|---|---|---|
| `sardine-run` | -31 | 29 | Waterfall Bluff, a headland the run passes, not the whole moving line; the source gives whole degrees, so good to about a degree |
| `blue-whales` | 9 | -90 | Centre of the Costa Rica Dome in summer, the southern end of the range only; the Dome moves, and another review puts it about 110 km east |
| `gray-whales` | 27.833 | -114.167 | Laguna Ojo de Liebre, one of the calving lagoons, not the whole migration |
| `southern-residents` | 49 | -123.38 | Official name point of the Salish Sea, not a place where the whales gather |
| `galapagos-hammerheads` | 1.673 | -91.989 | Darwin Island, one of the two islands where the schools gather |
| `humpbacks-polynesia` | -17.5 | -149.83 | Mo'orea, one breeding-ground study area, not the whole migration |
| `marine-iguanas` | -0.69 | -90.501 | One point for the whole Galápagos archipelago; the animals live on most of its shores |
| `thistlegorm` | 27.8144 | 33.9211 | The wreck, as charted |
| `ribbon` | -14.9864 | 145.6964 | One gazetteer point for a chain of reefs |
| `cocos` | 5.533 | -87.067 | One point for the island national park |
| `lucky` | 37.2933 | -32.2733 | The vent field; a gazetteer's feature of the same name lies about 31 km away |
| `challenger` | 11.3733 | 142.5917 | The deepest point as the gazetteer records it; a second survey is about 0.7 km away |
| `gibraltar` | 35.9105 | -5.7454 | A current-meter mooring in the southern channel of Camarinal Sill; not the sill crest, the narrowest section or the centre of the strait |
| `grand-congloue` | 43.1761 | 5.4014 | The islet of Grand Congloué, not the wrecks at its foot |
| `whoi` | 41.5252 | -70.6731 | The Bigelow building, village campus, interpolated along the street, good to the block; the Quissett campus is a separate site |
| `great-barrier-reef` | -18.286 | 147.7 | One World Heritage point for a feature over a thousand kilometres long; a gazetteer's point is about 340 km away |
| `sargasso-sea` | 30 | -60 | One gazetteer point in whole degrees for a sea with no coast; how it was chosen is not stated |
| `menez-gwen` | 37.8417 | -31.525 | The vent field; a gazetteer's landform of the same name lies about 4.7 km away |
| `rainbow` | 36.23 | -33.902 | The vent field |

`muskallunge`, `azores-ridge` and `argo` have no position.

- **A licence decision is open** for `lucky`, `menez-gwen` and `rainbow`: their values come from InterRidge 3.4,
  CC BY-NC-SA 4.0, which bars commercial use. The source label states the licence. The terms of the other position
  sources are not read.
- **The position source is the only source** of `great-barrier-reef`, `sargasso-sea`, `menez-gwen` and `rainbow`.
  Their text has none, and the release check no longer reports them as entries with no source.

## What does not fit

- **`size` on the 7 moving animals** is not carried. Its middle value marks a length "to verify" and is empty on
  all seven, and the schema takes no empty text.
- **`callouts` on `galapagos-hammerheads` and `marine-iguanas`** are not carried: each has three, and the schema
  takes two.
- **5 places have no `pic`** (`muskallunge`, `ribbon`, `lucky`, `challenger`, `gibraltar`): their pictures are our
  renders, and the mock-up states no licence for them.
- **The type line of the 5 named places** has no field.
- **A second label for an address** is dropped where a source list names one address twice. One of them names a
  different document: "NOAA technical memorandum NMFS-SWFSC-742", on `gray-whales` and `gray-whale`.
- **The words of a "related" link** are not carried: the page shows the target's name.

## Facts to look at

Moved as they are.

- Challenger Deep's depth is 10,935 m. The two sources in the coordinates note give 10,920 m and 10,924 m.
- `muskallunge` says "Mid-Atlantic canyons" and that the model sits at the position NOAA's dive summary gives. The
  NOAA page read for the coordinates note says "off Long Island, New York" and publishes no position.
- The `data` text of `humpbacks-polynesia` ends "The owner's own photos from French Polynesia will replace this
  one.", a note that a visitor would read.
- The scientific names of the blue whale, gray whale, killer whale and humpback come from the drawing records,
  with no source. None of the 7 names has a source.

## What a release refuses

`scripts/content_check.py` with the source check on, before and after this move.

| Group | Before | After |
|---|---|---|
| facts with no source | 206 | 321 |
| entries with no source | 3 | 4 |
| sample marks | 1 | 1 |
| values with no source (scientific names) | 0 | 7 |
| places with no 'where' | 0 | 2 |
| missing positions | 5 | 8 |
| missing years | 86 | 86 |
| pieces with no source | 1 | 1 |
| missing picture licence fields | 25 | 25 |
| Total | 327 | 455 |

## Left for the next moves

- The 24 links to science pages, listed below, are stated on the articles. `science.html#enso` has no article.
- The feature articles state what they are about, on the places and species.
- The route map pictures and the dots' positions on them stay in the mock-up's `data/route-maps.json`.

## Output of the move

```text
written: place 22, species 7, dived_at 2
source values dropped or not carried: 142
  sardine-run: 'size': the schema takes no empty text:  | Sardine
  sardine-run: related: a general page with no home: species.html | Species
  blue-whales: 'size': the schema takes no empty text:  | Blue whale
  gray-whales: 'size': the schema takes no empty text:  | Gray whale
  gray-whales: second label of an address already listed as "NOAA: gray whale population abundance": NOAA: gray whale abundance
  gray-whales: second label of an address already listed as "NOAA: calves and condition": NOAA technical memorandum NMFS-SWFSC-742, November 2026: calf estimates
  gray-whales: related: a general page with no home: missions.html | Missions
  southern-residents: 'size': the schema takes no empty text:  | An average adult male
  southern-residents: second label of an address already listed as "Center for Whale Research: population": Center for Whale Research: the population
  galapagos-hammerheads: 'size': the schema takes no empty text:  | Scalloped hammerhead
  galapagos-hammerheads: related: the species states lives_at this place: species.html | Scalloped hammerhead
  galapagos-hammerheads: 'callouts': the schema takes at most two: Wolf, south-east corner | The daytime schools gather in the current. | Cocos Island | 5 of 210 sharks tagged in the Galápagos were heard here. | Toward Panama | 27 of 60 likely pregnant females headed for mainland nurseries, 2020 to 2025. A direction, not a track.
  humpbacks-polynesia: 'size': the schema takes no empty text:  | Humpback whale
  marine-iguanas: 'size': the schema takes no empty text:  | A large male marine iguana
  marine-iguanas: related: a general page with no home: species.html | Species
  marine-iguanas: 'callouts': the schema takes at most two: Punta Espinosa | Large animals with tall spines; colonies packed on black lava. | Genovesa | The smallest: adults of about a kilogram at most. | South Plaza | The only island where hybrids with land iguanas are known.
  thistlegorm: globe setting 'at': thistlegorm
  thistlegorm: globe setting 'tiers': Pin on the globe | Seafloor detail and reef imagery | 3D model of the wreck | needs a survey we may show
  thistlegorm: D104: Tier now | 2: seafloor detail
  thistlegorm: related: a general page with no home: uses.html#wreck | The wreck dive on Map uses
  muskallunge: globe setting 'at': muskallunge
  muskallunge: globe setting 'tiers': Pin on the globe | Seafloor detail | 3D model of the wreck | NOAA Ocean Exploration, Cesium 3D Tiles
  muskallunge: globe setting 'model': img/uc/model-muskallunge.png | img/uc/model-muskallunge-near.png
  muskallunge: D104: Tier now | 3: the 3D model
  muskallunge: our render: the mock-up states no licence, so no record and no pic: img/uc/model-muskallunge.png | NOAA's photogrammetry model of the wreck on our seafloor | Model: NOAA Ocean Exploration · our render
  ribbon: globe setting 'at': ribbon
  ribbon: D104: Tier now | 2: imagery over relief
  ribbon: our render: the mock-up states no licence, so no record and no pic: img/uc/hero-ribbon.png | The ribbon reefs on our seafloor, with satellite imagery over the shallows | Our render · Sentinel-2 (Copernicus), GEBCO
  ribbon: related: a general page with no home: uses.html#reef | Reefs on Map uses
  cocos: globe setting 'at': cocos
  cocos: globe setting 'dots': img/uc/cocos-seamounts.dots.svg
  cocos: D104: Tier now | 2: records on relief
  cocos: related: a general page with no home: uses.html#seamount | Why hammerheads gather
  lucky: globe setting 'at': lucky
  lucky: globe setting 'column': img/uc/globe-column.svg
  lucky: D104: Tier now | 3: the water column
  lucky: our render: the mock-up states no licence, so no record and no pic: img/uc/lucky-strike.png | The vent field's seafloor | Our render · EMODnet bathymetry
  lucky: a sample timeline line: 1994 | First dives with a crewed submersible. | sample | 2010 | A seafloor observatory begins continuous monitoring. | sample
  lucky: the sample 'today' block: Surface anomaly | +0.4 °C | as of 22 Dec 2026 · OISST v2.1 | sample | Protected | Inside a marine protected area | to verify | flag
  lucky: the sample 'records' block: Records nearby | none yet | No dataset of sightings covers this field
  lucky: related: a general page with no home: place.html | Open Lucky Strike
  challenger: globe setting 'at': challenger
  challenger: D104: Tier now | 2: trench relief
  challenger: our render: the mock-up states no licence, so no record and no pic: img/uc/challenger-deep.png | The trench on our seafloor | Our render · GEBCO
  challenger: related: a general page with no home: uses.html#deep | The deepest place
  gibraltar: globe setting 'at': gibraltar
  gibraltar: D104: Tier now | 3: the profile
  gibraltar: our render: the mock-up states no licence, so no record and no pic: img/uc/section-gibraltar-salinity.png | Salinity in a section through the strait | Our render · Copernicus Marine model
  gibraltar: related: a general page with no home: uses.html#outflow | The Mediterranean outflow
  heatwave: the sample record does not move: heatwave
  argo: globe setting 'at': argo
  argo: globe setting 'chart': img/uc/argo-vs-model.svg
  argo: D104: Tier now | 2: real profiles
  whoi: globe setting 'at': whoi
  whoi: globe setting 'fleet': alvin | jason | sentry | atlantis
  whoi: D104: Tier now | 1: a place on land
  whoi: related: a general page with no home: organizations.html | Organizations
  great-barrier-reef: the label of the fact that became 'where': Ocean
  great-barrier-reef: a named place's type line: the schema has no 'type': Reef system
  azores-ridge: the label of the fact that became 'where': Ocean
  azores-ridge: a named place's type line: the schema has no 'type': Ridge
  sargasso-sea: the label of the fact that became 'where': Ocean
  sargasso-sea: a named place's type line: the schema has no 'type': Sea
  menez-gwen: a named place's type line: the schema has no 'type': Vent field
  rainbow: a named place's type line: the schema has no 'type': Vent field
  sardine: the label of the fact that became 'scientific_name': Scientific name
  gray-whale: second label of an address already listed as "NOAA: gray whale population abundance": NOAA: gray whale abundance
  gray-whale: second label of an address already listed as "NOAA: calves and condition": NOAA technical memorandum NMFS-SWFSC-742, November 2026: calf estimates
  orca: second label of an address already listed as "Center for Whale Research: population": Center for Whale Research: the population
  scalloped-hammerhead: the label of the fact that became 'scientific_name': Scientific name
  marine-iguana: the label of the fact that became 'scientific_name': Scientific name
science links left for M3: 24
  sardine-run (science): science.html#migrations "Why animals migrate"
  sardine-run (related): science.html#sst "Sea temperature"
  blue-whales (science): science.html#migrations "Why animals migrate"
  blue-whales (related): science.html#tracking "How animals are followed"
  blue-whales (related): science.html#sst "Sea temperature"
  gray-whales (science): science.html#migrations "Why animals migrate"
  gray-whales (related): science.html#tracking "How animals are followed"
  southern-residents (science): science.html#tracking "How animals are followed"
  southern-residents (related): science.html#migrations "Why animals migrate"
  galapagos-hammerheads (science): science.html#hammerheads "Hammerheads"
  galapagos-hammerheads (related): science.html#tracking "How animals are followed"
  humpbacks-polynesia (science): science.html#migrations "Why animals migrate"
  humpbacks-polynesia (related): science.html#tracking "How animals are followed"
  marine-iguanas (science): science.html#enso "El Niño"
  thistlegorm (science): science.html#wrecks "Wrecks as reefs"
  muskallunge (science): science.html#wrecks "Wrecks as reefs"
  ribbon (science): science.html#bleaching "Coral bleaching"
  ribbon (related): science.html#heatwaves "Marine heatwaves"
  cocos (science): science.html#hammerheads "Hammerheads"
  lucky (science): science.html#vents "Hydrothermal vents"
  challenger (science): science.html#mapping "Mapping the seafloor"
  gibraltar (science): science.html#below "Below the surface"
  argo (science): science.html#argo "Argo floats"
  whoi (science): science.html#ships "Research ships"
scientific names taken from the drawing: blue-whale = Balaenoptera musculus; gray-whale = Eschrichtius robustus; orca = Orcinus orca; humpback-whale = Megaptera novaeangliae
```

## Output of the verification

```text
count place: source 22, files 22
count species: source 7, files 7
positions: 19, compared with the note: 19
source values checked: 1752; found on the drop list instead: 129; references checked: 115
problems: 0
VERIFY PASS
```
