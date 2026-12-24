# Build backlog: what the mockup taught us to build or research

What the mockup work of 23 and 24 December leaves for the real build: things to build, data to fetch, and questions to
research before they can be built. It is a list to pick from, not a plan; nothing here is decided until it moves into a
PRD, an RFC or an ADR. The owner's open choices stay in the
[mockup completion plan](2026-12-24-mockup-completion-plan.md#5-choices-for-the-owner) (C1 to C13). Where the mockup
already shows an item, the page is named.

## 1. Stories

Each one is a data story: a place or an event told with the maps and records the mockup has already drawn.

| Story | Built from | State |
|---|---|---|
| The wrecks of the Strait of Gubal: the Thistlegorm and Abu Nuhas | EMODnet seafloor, Sentinel-2 reefs, wreck positions, the owner's photographs | Picture in Map uses; two wreck positions missing |
| Two seas at Gibraltar: the Mediterranean pouring out under the Atlantic | Model salinity, a side-on profile | Profile in Map uses |
| Why hammerheads gather at Cocos and Darwin and Wolf | Seamounts, OBIS sightings and eDNA, the owner's photographs | 103 Cocos records drawn; 209 Darwin and Wolf records fetched, not drawn |
| How deep a heatwave goes | OISST anomaly, model temperature below it | Needs real OISST and one detected event |
| The deepest place and the dives that reached it | GEBCO trench, the Trieste and DEEPSEA CHALLENGER missions | Picture in Map uses; dive positions missing |
| A float's ten days | One Argo float's track and profiles beside the model | One profile drawn against the model |
| Following a research cruise | A ship's R2R track over our seafloor, its swath and dives | Block cutaway drawn; tracks not fetched |
| A volcano that is mostly under water: Pico | Land and seafloor as one surface | Picture in Map uses |
| The Great Barrier Reef and Ningaloo | Sentinel-2 reefs (fetch running), GEBCO, Coral Reef Watch | Region set up; bleaching data not fetched |
| The Coral Triangle and the Mexican Pacific: fifteen sites | Regions set up on 24 December | Seafloor built; imagery after Australia |
| The owner's places: Vis, Raja Ampat, Galápagos, Cocos, the Red Sea, Fiji, the Azores | Regions rendered; owner's photographs | Pictures exist; no story written |

## 2. Lab: experiments to try

| Experiment | Why |
|---|---|
| Draw a line on the map, get the side-on profile | The profiles in Map uses read better than any 3D cross-section the prototype drew |
| Measurement beside the model: any Argo float near a chosen place | The one comparison drawn agrees within about 0.6 °C; it teaches trust in both |
| Height and depth under the cursor, summit to seafloor | Asked for by the Pico use case |
| Vertical exaggeration as a visible, labelled control | Every picture states its exaggeration; the Globe should too |
| Currents as drifting particles at a chosen depth | Already in the prototype; not in the mockup |
| A reuse kit per picture: values, source, licence, citation | The developer audience; every picture comes from a grid |
| Records on the globe: OBIS occurrences, wrecks, vents | Dots on a render work (Cocos); they need a layer and a legend |

## 3. Science: chapters and terms to add

The Science page has four chapters and a glossary of 40 terms from BA-00 §7.

- **Chapters:** pressure; currents and eddies; water masses and salinity; oxygen and its minimum zones; chlorophyll and
  the sunlit layer; seamounts; coral reefs; sound in the sea and the SOFAR channel; plate tectonics and ridges; eDNA;
  how a model differs from a measurement.
- **Glossary gaps:** multibeam sonar, seamount and mid-ocean ridge are used on Science but are not in BA-00 §7. They go into
  BA-00 first.

## 4. Atlas and catalogue

- Ship pages for more research ships, on the pattern of the four on the Research ships page.
- Missions with their real tracks and dive positions.
- Pages for the 15 new sites, the Great Barrier Reef and Ningaloo.
- Species pages fed by OBIS, with the licence of each record set shown.
- The Atlas kinds stay as drafted until C5 to C10 are decided.

## 5. Globe and explorer

- Layers: OBIS records, wreck markers, vent fields, protected-area boundaries (WDPA: shown, not redistributed), Coral
  Reef Watch heat stress, Argo float positions.
- The two island fixes of 24 December (heights and land colour, `prepare.elev` and `prepare_q10.no_water`) re-rendered
  in every region, not only the Red Sea.
- The 3D water cross-section reads as a thin ribbon from every camera tried; the flat profile replaces it until a better
  view exists.

## 6. Data to fetch

| Data | For | Terms |
|---|---|---|
| OISST daily, real | Pulse, heatwaves | NOAA CDR, no restrictions |
| Coral Reef Watch degree heating weeks | Reefs, bleaching | To read |
| Argo delayed-mode profiles | Lab, Science | Free, acknowledgement requested |
| OBIS occurrences for the featured species | Species, stories | Per dataset: CC0, CC BY, CC BY-NC |
| R2R cruise navigation for Nautilus and Falkor (too) | Missions, the cruise story | To read; R2R calls its products evaluation-only |
| NOAA NCEI tracks for Okeanos Explorer | Missions | Public domain stated by NOAA Ocean Exploration |
| Copernicus Marine fields for more areas (Cocos, the Red Sea, the Great Barrier Reef) | Water layers, profiles | Copernicus Marine licence |
| Wreck positions for the Giannis D and the Kimon M | The Gubal story | No reliable source found |

## 7. Research before building

- **Non-commercial records.** 36 of the 38 Cocos sightings are CC BY-NC (iNaturalist). Can the site show them?
- **Seafloor licences:**
  - BATNAS (Indonesia): licence not found.
  - The Great Barrier Reef 30 m model: CC BY 4.0, but an Australian Hydrographic Service notice forbids copying without
    consent.
  - Allen Coral Atlas: to read.
  - InterRidge vents database: to read.
- **Ship images.** NOAA's are public domain. Schmidt Ocean Institute's are CC BY-NC-SA. Ocean Exploration Trust and OceanX
  reserve all rights. Link out until each is settled.
- **Live ship positions.** NOAA's live map exists, terms not read. No feed was found for the other three ships.
- **Tiles in production.** Whether our derived tiles may be served and redistributed when the site goes live (asked on
  23 December, still open).

## 8. Translation

- Fourteen locales, as in the orrery. Serbian is in Cyrillic.
- Translated in the real build once it is stable, with the owner's translation service and the glossary as fixed terms.
- Right-to-left Arabic: numbers with units ("0–200 m") must stay left to right inside the text. The mockup's language picker
  shows the problem.

## 9. Prototype fixes still open

- The Vis coast keeps part of its dimples (fix D, C1).
- A faint pale line at 180° near Taveuni, Fiji.
- `make mockup-shots` and the progress page are the record of each round; critique round 4 follows the owner's review.

## Changelog

- 2026-12-24: First version, collected from the mockup work of 23 and 24 December.
