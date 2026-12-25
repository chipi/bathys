# Moving organizations, pictures, graphics and the glossary into `content/`

Run on 2026-12-25. One script read the mock-up's data, wrote the files, checked them against the source and was
then deleted. The mock-up is unchanged.

## Counts

| Kind | In the source | In `content/` | Note |
|---|---|---|---|
| Organization | 24 | 24 | one file each, 42 facts after the 16 "Kind" facts are dropped (D104) |
| Picture records | 60 | 60 | 38 from the asset credits, 18 from the place credits, 4 written inline; all files present, all with `sha256` |
| Graphics records | 55 | 53 | 2 left out, below |
| Glossary terms | 40 | 40 | 7 "see also" names became ids, 8 terms gained `short` |

## What does not fit

- **2 graphics are not in `graphics.json`:** `science-heatwaves-start` and `science-bioluminescence-defences`. Their
  labels are bare strings, and the schema takes a list. The two science articles that draw them need the records:
  either the schema takes a string, or the records move without labels.
- **5 renders have no picture record** (the places `muskallunge`, `ribbon`, `lucky`, `challenger` and
  `gibraltar`): the mock-up gives a credit line and states no licence, and a record needs one. Those places move
  without a `pic` until the owner states how a render of ours is licensed.
- **The owner's two inline photographs of places** (`thistlegorm`, `cocos`) state no licence beside the credit
  line. The record takes the CC BY 4.0 that the mock-up states on the owner's source masthead. Their title is the
  caption, as is the title of `scalloped-hammerhead-owner`: the mock-up gives none.
- **The schema has no `description`** (the technical reference lists one). The 9 place records that have it keep
  the words as `caption`.
- **Picture paths gain their folder** (`img/assets/`, `img/places/`, `img/`), since one file now holds records
  from several.
- **`licence_id` for "Public domain" is `PD`:** no rule in the documents names one.
- `le-suroit` credits "Charles Limonier, null", as the source does.

## What a release refuses

`scripts/content_check.py` with the source check on, before and after this move.

| Group | Before | After |
|---|---|---|
| facts with no source | 164 | 206 |
| entries with no source | 3 | 3 |
| sample marks | 1 | 1 |
| missing years | 86 | 86 |
| missing positions (sketch labels at zero or without a position) | 0 | 5 |
| pieces with no source (the glossary) | 0 | 1 |
| missing picture licence fields (`licence_url`) | 0 | 25 |
| Total | 254 | 327 |

The glossary records the review of 2026-12-25 (`2026-12-25-science-openers-review.md`). That the definitions
follow its findings was not re-checked here.

## The converter from the mock-up

Before its removal, `content_from_mockup.mjs` ran on copies of its inputs into an empty folder, and the result was
compared with `content/mission` and `content/asset`. All 32 asset files and 9 of the 11 mission files are
identical. The two differences are the hand edit of D82: `go-ship` and `ocean-drilling` carry `no_operator` and no
`run_by` relation to `intl`, where the converter writes the relation. Its `external-ids.json` was identical to the
one in the tree.

The converter is removed, and with it `_schema/external-ids.json`: every organization and picture a mission or an
asset names now has a record, so a link to a missing one fails the check.

## Still to update

The technical reference (§contracts/curated-files and §contracts/open-points), RFC-004 §3 and RFC-016 still name
the converter and `external-ids.json`.

## Output of the move

```text
written: organization 24, pictures 60, graphics 53, glossary 40
source values dropped or not carried: 91
dropped or not carried, by record and reason: 57
  img/assets/credits.json sentry.reason: No properly licensed photograph of AUV Sentry found on Wikimedia Commons (no Sentry file or category locate... [no picture was found: the record does not move]
  img/assets/credits.json lulu.model_score: null [the schema takes a number]
  species-data.js credit sardine: Bathys illustration / CC BY 4.0 / ../graphics/plate-sardine.png [a drawing, recorded as graphic plate-sardine]
  species-data.js credit sardine-photo: ../places/sardine.jpg [the same picture as record sardine]
  species-data.js credit blue-whale: Bathys illustration / CC BY 4.0 / ../graphics/plate-blue.png [a drawing, recorded as graphic plate-blue]
  species-data.js credit blue-whale-photo: ../places/blue.jpg [the same picture as record blue]
  species-data.js credit gray-whale: Bathys illustration / CC BY 4.0 / ../graphics/plate-gray.png [a drawing, recorded as graphic plate-gray]
  species-data.js credit gray-whale-photo: ../places/gray.jpg [the same picture as record gray]
  species-data.js credit orca: Bathys illustration / CC BY 4.0 / ../graphics/plate-orca.png [a drawing, recorded as graphic plate-orca]
  species-data.js credit orca-photo: ../places/orca.jpg [the same picture as record orca]
  species-data.js credit scalloped-hammerhead: Bathys illustration / CC BY 4.0 / ../graphics/plate-hammer.png [a drawing, recorded as graphic plate-hammer]
  species-data.js credit scalloped-hammerhead-photo: ../places/hammer.jpg [the same picture as record hammer]
  species-data.js credit humpback-whale: Bathys illustration / CC BY 4.0 / ../graphics/plate-humpback.png [a drawing, recorded as graphic plate-humpback]
  species-data.js credit humpback-whale-photo: ../places/humpback.jpg [the same picture as record humpback]
  species-data.js credit marine-iguana: Bathys illustration / CC BY 4.0 / ../graphics/plate-iguana.png [a drawing, recorded as graphic plate-iguana]
  species-data.js credit marine-iguana-photo: ../places/iguana.jpg [the same picture as record iguana]
  places-data.js sardine-run.photo path: img/places/sardine.jpg [record sardine]
  places-data.js blue-whales.photo path: img/places/blue.jpg [record blue]
  places-data.js gray-whales.photo author_or_credit: Joe McKenna [record gray says "Joe McKenna from San Diego, California"]
  places-data.js gray-whales.photo path: img/places/gray.jpg [record gray]
  places-data.js southern-residents.photo path: img/places/orca.jpg [record orca]
  places-data.js galapagos-hammerheads.photo author_or_credit: Anthony Patterson [record hammer says "Anthony Patterson from Cork, Ireland"]
  places-data.js galapagos-hammerheads.photo path: img/places/hammer.jpg [record hammer]
  places-data.js humpbacks-polynesia.photo author_or_credit: Fanny Martre [record humpback says "Fanny MARTRE"]
  places-data.js humpbacks-polynesia.photo path: img/places/humpback.jpg [record humpback]
  places-data.js marine-iguanas.photo path: img/places/iguana.jpg [record iguana]
  places-data.js argo.photo path: img/assets/argo-float.jpg [record argo-float]
  places-data.js whoi.photo path: img/assets/alvin.jpg [record alvin]
  places-data.js muskallunge.photo: img/uc/model-muskallunge.png | NOAA's photogrammetry model of the wreck on our seafloor | Model: NOAA Ocean Exploration · our render [NOT MOVED: our render, and the mock-up states no licence for it]
  places-data.js ribbon.photo: img/uc/hero-ribbon.png | The ribbon reefs on our seafloor, with satellite imagery over the shallows | Our render · Sentinel-2 (Copernicus), GEBCO [NOT MOVED: our render, and the mock-up states no licence for it]
  places-data.js lucky.photo: img/uc/lucky-strike.png | The vent field's seafloor | Our render · EMODnet bathymetry [NOT MOVED: our render, and the mock-up states no licence for it]
  places-data.js challenger.photo: img/uc/challenger-deep.png | The trench on our seafloor | Our render · GEBCO [NOT MOVED: our render, and the mock-up states no licence for it]
  places-data.js gibraltar.photo: img/uc/section-gibraltar-salinity.png | Salinity in a section through the strait | Our render · Copernicus Marine model [NOT MOVED: our render, and the mock-up states no licence for it]
  data/graphics.json science-heatwaves-start: img/science/heatwaves-start.jpg | 16:9 | encyclopedia cutaway | image model | 2026-12-25 | An ordinary day | A deep mixed layer | Under high pressure | A thin warm layer | One way a marine heatwave starts. Not to scale. | the science article's source pack [NOT MOVED: its labels are bare strings, which the graphics schema does not take]
  data/graphics.json science-bioluminescence-defences: img/science/bioluminescence-defences.jpg | 16:9 | encyclopedia cutaway | image model | 2026-12-25 | A glowing cloud | The shrimp slips away | Plankton flash | A larger hunter | Two ways light may protect its maker. Not to scale. | the science article's source pack [NOT MOVED: its labels are bare strings, which the graphics schema does not take]
  organization/noaa: fact "Kind": Kind = Government agency [D104, equal to the type]
  organization/ifremer: fact "Kind": Kind = Government institute [D104, equal to the type]
  organization/jamstec: fact "Kind": Kind = Government agency [D104, equal to the type]
  organization/tamu: fact "Kind": Kind = University [D104, equal to the type]
  organization/soi: fact "Kind": Kind = Foundation [D104, equal to the type]
  organization/oet: fact "Kind": Kind = Non-profit [D104, equal to the type]
  organization/ioc: fact "Kind": Kind = Intergovernmental [D104, equal to the type]
  organization/oceanops: fact "Kind": Kind = Network [D104, equal to the type]
  organization/navy: fact "Kind": Kind = Navy [D104, equal to the type]
  organization/rs: fact "Kind": Kind = Scientific academy [D104, equal to the type]
  organization/rn: fact "Kind": Kind = Navy [D104, equal to the type]
  organization/sbma: fact "Kind": Kind = Government authority [D104, equal to the type]
  organization/cousteau: fact "Kind": Kind = Expedition team [D104, equal to the type]
  organization/cousteausoc: fact "Kind": Kind = Non-profit [D104, equal to the type]
  organization/deep: fact "Kind": Kind = Company [D104, equal to the type]
  organization/oceanx: fact "Kind": Kind = Non-profit [D104, equal to the type]
  ORGS.uaf.name: University of Alaska Fairbanks [a colour with no record: no organization file]
  ORGS.uaf.short: UAF [a colour with no record: no organization file]
  ORGS.uaf.color: #9bd1ff [a colour with no record: no organization file]
  ORGS.intl.name: International partners [a colour with no record: no organization file]
  ORGS.intl.short: International [a colour with no record: no organization file]
  ORGS.intl.color: #b9a6ff [a colour with no record: no organization file]
graphic records left out: 2
  science-heatwaves-start
  science-bioluminescence-defences
addresses repaired: 2
  organization/navy: closing bracket added to https://en.wikipedia.org/wiki/Trieste_(bathyscaphe
  organization/rn: closing bracket added to https://en.wikipedia.org/wiki/HMS_Challenger_(1858
drawings renamed: 7
  humpback -> sil-humpback
  blue -> sil-blue
  gray -> sil-gray
  orca -> sil-orca
  hammer -> sil-hammer
  sardine -> sil-sardine
  iguana -> sil-iguana
see-also names now ids: 7
  gl-abyssal-zone: "depth zone" -> gl-depth-zone
  gl-abyssal-zone: "hadal zone" -> gl-hadal-zone
  gl-abyssal-zone: "marine snow" -> gl-marine-snow
  gl-anomaly: "climatology" -> gl-climatology
  gl-anomaly: "marine heatwave" -> gl-marine-heatwave
  gl-baseline: "climatology" -> gl-climatology
  gl-bathypelagic-zone: "depth zone" -> gl-depth-zone
short labels: 8
  gl-anomaly: Anomaly (temperature) -> Anomaly
  gl-argo-program: Argo program -> Argo programme
  gl-bathypelagic-zone: Bathypelagic zone -> Midnight zone
  gl-dhw: DHW (degree heating weeks) -> Degree heating weeks
  gl-epipelagic-zone: Epipelagic zone -> Sunlit zone
  gl-gebco: GEBCO (General Bathymetric Chart of the Oceans) -> GEBCO
  gl-mesopelagic-zone: Mesopelagic zone -> Twilight zone
  gl-rov: ROV (Remotely Operated Vehicle) -> Remotely operated vehicle
captions taken from a place record: 8
  sardine
  blue
  gray
  orca
  hammer
  humpback
  argo-float
  alvin
ids that stand for an existing record (for the move of places and species): 17
  ../p01 -> hammerheads-owner
  sardine-photo -> sardine
  blue-whale-photo -> blue
  gray-whale-photo -> gray
  orca-photo -> orca
  scalloped-hammerhead-photo -> hammer
  humpback-whale-photo -> humpback
  marine-iguana-photo -> iguana
  sardine-run -> sardine
  blue-whales -> blue
  gray-whales -> gray
  southern-residents -> orca
  galapagos-hammerheads -> hammer
  humpbacks-polynesia -> humpback
  marine-iguanas -> iguana
  argo -> argo-float
  whoi -> alvin
```

## Output of the verification

```text
count organization: source 24, files 24
count pictures: source 60, files 60
count graphics: source 53, files 53
count glossary: source 40, files 40
picture records whose file is not on this disk: 0
graphic records whose file is not on this disk: 0
source values checked: 1924; found on the drop list instead: 26; references checked: 99
problems: 0
VERIFY PASS
```
