# The sources of the asset facts, second set: review

> Independent review of [the source record for the second set of asset facts](2026-12-25-assets-b-facts-sources.md)
and of the citations in its sixteen entries, 25 December 2026. Every cited page is opened again and read. Verdict: the
diff is sound in shape, one value is contradicted by the operator, two cited pages answer 404, and the changes below
are needed before it ships.

## Verdicts

The 69 facts, 16 start years and 7 end years give 92 judged items: CONFIRMED 73, DERIVED 12, PARTIAL 0, WRONG 1,
WEAK SOURCE 6, UNREADABLE 0. Eight `end_year` fields are null (nautile, nautilus, oceanxplorer, okeanos-explorer,
seirios, sentry, shinkai-6500, vanguard); all eight entries are in service or being commissioned. `sp-350` is retired
and has no `end_year` field.

All 131 quotes in the record are on the page the record cites, after spacing and quotation marks are normalised. The
two Trieste pages are matched in their archive copies.

Compared with the committed files, only fact `sources`, the `sources` lists and the single values differ. No value,
label, key, lede, curio, relation or position differs. No fact or year cites a wiki.

## The table

`start` and `end` are the year fields. A change number points to "Required changes"; "owner" points to "Decisions for
the owner".

| Entry | Key | Verdict | What the page shows | Change |
|---|---|---|---|---|
| joides-resolution | length | CONFIRMED | "the 143-meter ship"; "Length: 470.5 ft" | none |
| joides-resolution | years | CONFIRMED | "began operations" 1985; "last scientific ocean drilling expedition" August 2024 | none |
| joides-resolution | imo | CONFIRMED | "IMO Number: 7423081" | none |
| joides-resolution | programmes | CONFIRMED | ODP and IODP, both on the Texas A&M history page | none |
| joides-resolution | start | CONFIRMED | "In 1985 ... JOIDES Resolution began operations" | none |
| joides-resolution | end | CONFIRMED | "in August of 2024" | none |
| knorr | built | CONFIRMED | "Built: 1968 by Defoe Shipbuilding Co." | none |
| knorr | length | CONFIRMED | "the 245-foot Knorr"; "is now 279 feet" | record 244 ft |
| knorr | fate | CONFIRMED | "based out of Manzanillo, Mexico", 15 March 2016 | none |
| knorr | start | CONFIRMED | "operated by Woods Hole ... from 1970 to 2014" | none |
| knorr | end | CONFIRMED | the same sentence | owner |
| le-suroit | built | CONFIRMED | "Année de construction : 1975" | none |
| le-suroit | length | DERIVED | "56,34 m", rounded | none |
| le-suroit | start | CONFIRMED | ""commissioned": 1975" | none |
| le-suroit | end | CONFIRMED | "Depuis 2016, le navire ne fait plus partie de la flotte opérationnelle" | none |
| lulu | length | CONFIRMED | "Length: 105'"; "The 105-foot catamaran" | 1 |
| lulu | cruises | CONFIRMED | "Lulu made 119 cruises" | none |
| lulu | start | CONFIRMED | "began making regular trips with Alvin aboard in May 1965" | none |
| lulu | end | CONFIRMED | "Lulu, 1965-1984"; transferred September 1984; last trip August 1983 | none |
| nautile | crew | CONFIRMED | "avec trois personnes" | none |
| nautile | rated | CONFIRMED | "Profondeur maximale : 6000 m" | none |
| nautile | in_service | CONFIRMED | "mis en service en 1984" | none |
| nautile | start | CONFIRMED | the same sentence | record row |
| nautilus | length | CONFIRMED | "our 68-meter (224 foot) exploration vessel" | none |
| nautilus | built | CONFIRMED | "Built 1967, Rostock, Germany" | none |
| nautilus | crew | CONFIRMED | "Complement 17 crew; 35 science and operations" | none |
| nautilus | home_port | CONFIRMED | "Port of Los Angeles in San Pedro" | none |
| nautilus | imo | WEAK SOURCE | VesselFinder; the ICES platform register states 6711883 | 2 |
| nautilus | multibeam | CONFIRMED | "EM 304 MKII multibeam system" | none |
| nautilus | mission_na173_iron_bottom_sound | CONFIRMED | "Iron Bottom Sound", NA173, July 2025 | 8 (label) |
| nautilus | mission_na171_mariana_arc | CONFIRMED | "Mattingan: Mariana Arc Volcanic Exploration" | 8 (label) |
| nautilus | mission_na153_johnston_atoll | CONFIRMED | "Seamount Exploration near Johnston Atoll" | 8 (label) |
| nautilus | start | CONFIRMED | "its first operating season in 2009" | 2, owner |
| oceanxplorer | length | CONFIRMED | "vessel length87M" | 3 |
| oceanxplorer | beam | WRONG | the operator's specification sheet: "Breadth Overall 21,40 m" | 3, owner |
| oceanxplorer | aboard | CONFIRMED | "our crew72", "total capacity onboard" | none |
| oceanxplorer | built | CONFIRMED | "vessel in 2010" | 3 |
| oceanxplorer | subs | CONFIRMED | "two Triton submersibles ... up to 1,000-meters" | none |
| oceanxplorer | imo | WEAK SOURCE | VesselFinder; the operator's sheet and the ICES register state 9533373 | 3 |
| oceanxplorer | mission_red_sea_2022 | CONFIRMED | "Red Sea 2022", listed as an OceanXplorer expedition | 8 (label) |
| oceanxplorer | mission_azores_2023 | CONFIRMED | "Azores 2023" | 8 (label) |
| oceanxplorer | mission_around_africa_2025 | CONFIRMED | "Around Africa 2025" | 8 (label) |
| oceanxplorer | start | DERIVED | "today unveiled ... R/V OceanXplorer", 24 September 2020 | none |
| okeanos-explorer | length | DERIVED | "224.00 ft" is 68.3 m | none |
| okeanos-explorer | speed | CONFIRMED | "10.00 knots" | none |
| okeanos-explorer | range | CONFIRMED | "9600 nautical miles" | none |
| okeanos-explorer | built | DERIVED | launch reported December 1988, tied to Capable by NOAA | 4 |
| okeanos-explorer | home_port | CONFIRMED | "homeported in Newport, Rhode Island" | none |
| okeanos-explorer | imo | WEAK SOURCE | VesselFinder; the ICES register states 8835114 | 4 |
| okeanos-explorer | mission_ex2101 | CONFIRMED | EX2101 aboard Okeanos Explorer, 2021 | none |
| okeanos-explorer | mission_ex1902 | CONFIRMED | the page title carries "(EX1902)" | none |
| okeanos-explorer | start | CONFIRMED | "Since being commissioned in 2008" | none |
| saucer-hangar | depth | CONFIRMED | "à 10 mètres de profondeur"; "un garage pour la soucoupe plongeante" | owner |
| saucer-hangar | in_service | DERIVED | "Conshelf II ... (1963)" with "An Underwater Garage" | none |
| saucer-hangar | held | CONFIRMED | "the hangar of our two-man hydro-jet submarine" | none |
| saucer-hangar | today | WEAK SOURCE | a dive operator's page that carries injected spam | 5 |
| saucer-hangar | start | CONFIRMED | "Conshelf II: The Starfish House (1963)", which lists the garage | none |
| saucer-hangar | end | DERIVED | the year of the one experiment the hangar serves | none |
| seirios | size | CONFIRMED | 3.3, 1.1 and 1.2 m | none |
| seirios | weight | CONFIRMED | "4,035 pounds (1,830 kilograms)" | none |
| seirios | start | CONFIRMED | "Operating Since 2011" | none |
| sentry | rated | CONFIRMED | "6,000 meters" | none |
| sentry | first_science_cruise | DERIVED | "first scientific mission", release dated 8 August 2008 | none |
| sentry | start | DERIVED | the same release | none |
| shinkai-6500 | crew | CONFIRMED | "a three-person crew" | none |
| shinkai-6500 | rated | CONFIRMED | "a depth of 6,500 meters" | none |
| shinkai-6500 | in_service | CONFIRMED | "Since 1990, it has completed over 1,800 dives" | owner |
| shinkai-6500 | start | CONFIRMED | the same sentence | owner |
| sp-350 | depth | CONFIRMED | "as far as 350 meters down" | none |
| sp-350 | first_dived | CONFIRMED | "From 1959 on" | none |
| sp-350 | crew | CONFIRMED | "a crew of two"; "stretched out on mattresses" | none |
| sp-350 | width | DERIVED | "a diameter of 2.85 meters", given as about 2.8 m | none |
| sp-350 | dives | CONFIRMED | "more than 1,500 dives to its credit" | owner |
| sp-350 | start | CONFIRMED | "From 1959 on" | none |
| starfish-house | depth | CONFIRMED | "10 meters (33 feet) deep" | owner |
| starfish-house | in_service | DERIVED | "Conshelf II: The Starfish House (1963)"; the page is Cousteau's | none |
| starfish-house | crew | CONFIRMED | "five aquanauts lived and worked for a month" | none |
| starfish-house | built_in | CONFIRMED | "prefabricated of steel in Nice" | none |
| starfish-house | today | WEAK SOURCE | the same dive operator's page | 6 |
| starfish-house | start | CONFIRMED | "The Starfish House (1963)" | none |
| starfish-house | end | DERIVED | a programme year; a guidebook states the removal in 1963 | 6 |
| trieste | crew | CONFIRMED | "The crew of two rode in a sphere" | none |
| trieste | deepest | DERIVED | 35,797 ft is 10,911 m | record 35,814 ft |
| trieste | navy_from | CONFIRMED | "purchased by the U.S. Navy in 1958" | none |
| trieste | start | CONFIRMED | "In August 1953 ... placed in the water"; the cited address answers 404 | 7 |
| trieste | end | CONFIRMED | "decommissioned in 1966"; the cited address answers 404 | 7, owner |
| vanguard | depth | CONFIRMED | "Seabed depth 17 m"; "installed 17 meters below" | none |
| vanguard | unveiled | CONFIRMED | "has been unveiled today", 29 October 2025 | none |
| vanguard | crew | CONFIRMED | "It gives four crew a dry living environment" | none |
| vanguard | living_chamber | WEAK SOURCE | a dive magazine; DEEP's own release states both figures | 9 |
| vanguard | where | CONFIRMED | "Tennessee Reef, Florida Keys, US" | none |
| vanguard | start | CONFIRMED | "Installed in June 2026" | none |

## Required changes

Each file is in `content/asset/`. New source ids are the next free ones in their file.

1. `lulu.json`: set the url of s1 to `https://www.whoi.edu/ocean-learning-hub/multimedia/lulu/`, where the listed
   address redirects.
2. `nautilus.json`: add source `{"id": "s9", "label": "NERC Vocabulary Server (ICES platform codes): Nautilus",
   "url": "https://vocab.nerc.ac.uk/collection/C17/current/SV16/", "kind": "agency"}`; set fact `imo` `sources` to
   `["s9"]`; set `start_year.sources` to `["s8", "s9"]`. The register states `"IMO": 6711883` and
   `"commissioned": 2009`.
3. `oceanxplorer.json`: add source `{"id": "s7", "label": "OceanX: R/V OceanXplorer spec sheet (7 July 2025)",
   "url": "https://www.datocms-assets.com/160225/1752243632-oceanxplorer-spec-sheet_external_7jul2025.pdf",
   "kind": "operator"}`; set fact `beam` `sources` to `[]`; set fact `imo` `sources` to `["s7"]`; set fact `length`
   `sources` to `["s7", "s1"]`; set fact `built` `sources` to `["s7", "s4"]`. The sheet is linked from the cited
   OceanX page as "Download Specs" and states "Launched 2010", "IMO Number 9533373", "Length Overall 87,10 m" and
   "Breadth Overall 21,40 m".
4. `okeanos-explorer.json`: add source `{"id": "s8", "label": "NERC Vocabulary Server (ICES platform codes):
   Okeanos Explorer", "url": "https://vocab.nerc.ac.uk/collection/C17/current/334A/", "kind": "agency"}`; set fact
   `imo` `sources` to `["s8"]`; set fact `built` `sources` to `["s8", "s4", "s1"]`. The register states
   `"built": "1988-10-28"`, `"previous_name": "USNS Capable"` and `"IMO": 8835114`.
5. `saucer-hangar.json`: add source `{"id": "s8", "label": "Bradt Guides: Conshelf II (archived)", "url":
   "https://web.archive.org/web/20230811051424/https://www.bradtguides.com/destinations/africa/sudan/conshelf-ii/",
   "kind": "report"}` and set fact `today` `sources` to `["s8"]`. The page says "the submarine garage remains, now
   totally covered with soft corals" and "A dive here".
6. `starfish-house.json`: add source `{"id": "s7", "label": "Bradt Guides: Conshelf II (archived)", "url":
   "https://web.archive.org/web/20230811051424/https://www.bradtguides.com/destinations/africa/sudan/conshelf-ii/",
   "kind": "report"}`; set fact `today` `sources` to `["s7"]`; set `end_year.sources` to `["s5", "s7"]`. The page
   says "The 'starfish' living quarters were removed in 1963".
7. `trieste.json`: set the url of s2 to
   `https://web.archive.org/web/20251208125841/https://www.history.navy.mil/research/histories/ship-histories/danfs/t/trieste.html`
   and the url of s3 to
   `https://web.archive.org/web/20251209012221/https://www.history.navy.mil/our-collections/art/exhibits/exploration-and-technology/bathyscaphe-trieste.html`.
   Both live addresses answer 404 on 25 December 2026; both captures open.
8. Labels that name no publisher: `nautilus.json` s2 to "Nautilus Live (Ocean Exploration Trust): Expeditions";
   `oceanxplorer.json` s2 to "OceanX: Missions"; `okeanos-explorer.json` s2 to "NOAA Office of Marine and Aviation
   Operations: Okeanos Explorer".
9. `vanguard.json`: add source `{"id": "s13", "label": "DEEP: Vanguard installed at Tennessee Reef", "url":
   "https://www.deep.com/article/vanguard-installed-at-tennessee-reef", "kind": "operator"}` and set fact
   `living_chamber` `sources` to `["s13"]`. The release says "10.7 meters (35 ft) long x 2.5 meters (8 ft) wide".

The record follows the files, with these corrections.

- The row "nautile, in service 1984" leaves "Disagreements". The Ifremer annual report's "1985–2025 : Le Nautile,
  quatre décennies" counts from the first dive to 6,000 m: "les 40 ans de la première plongée à 6 000 mètres".
- "Disagreements" gains: WHOI Oceanus gives Knorr "At 244 feet" as built; VesselFinder gives Nautilus 64.23 m and the
  ICES register 64 m against 68.23 m; the 2008 WHOI release gives Sentry "as deep as 5,000 meters"; the Navy art
  exhibit page gives the 1960 dive as "35,814 feet"; Ifremer's 2024 release has Shinkai "mis en service en 1989";
  Cousteau in National Geographic has the saucer go "a thousand feet down"; the ICES register dates OceanXplorer's
  commissioning 2021.
- The oceanxplorer beam row names the operator's sheet, not only the trade page. The Freire page describes the ship
  before the refit, and the Baird text says the refit results "in an increased beam" above a table that prints 18 m.
- "Pages that do not open" gains the two Trieste addresses and the Navy museum page named in the Trieste row, which
  opens only as
  `https://web.archive.org/web/20251210085614/https://www.history.navy.mil/content/history/museums/nmusn/explore/photography/underwater-search-and-recovery-equipment/bathyscaph-trieste.html`.
- The provence7.com page heads itself as Wikipedia public-domain text. It is a wiki copy and is never a source.

## Decisions for the owner

| Entry | The file says | The sources say | State of the citation |
|---|---|---|---|
| oceanxplorer beam | 18 m | OceanX's sheet: 21.40 m overall; shipbuilder before refit and VesselFinder: 18 m | removed (change 3) |
| nautilus start 2009, `years` 2009– | 2009 | OET ship page: "Since 2008, Nautilus has explored waters"; OET's supplement: arrives "in late 2008", "first operating season in 2009"; OET's expedition list starts in 2009 | kept; 2009 is better supported |
| trieste end 1966, `years` 1953–1966 | 1966 | Navy exhibit: "decommissioned in 1966"; Navy museum: "Retired by the Navy following this mission" (1963); DANFS: "taken out of service", no year | kept; the two events differ |
| knorr `years` 1970–2016 against end 2014 | both | WHOI: operated "from 1970 to 2014"; leaves for Mexico 15 March 2016 | kept |
| shinkai-6500 1990 | 1990 | JAMSTEC: "Since 1990", "built in 1990"; JAMSTEC QUELLE page: "completed in 1989", first research dive 1991; Ifremer: in service 1989 | kept |
| starfish-house and saucer-hangar depth | 10 m, about 10 m | Cousteau Society and Équipe Cousteau: 10 m; Cousteau in 1964: a ledge "36 feet" down (11 m) | kept |
| sp-350 dives | more than 1,500 | Cousteau Society; passioncalypso.com: "plus de 1050", the 1,000th in 1979 | kept |

Two further points need the owner. `sp-350` has no `end_year`: the record finds none, and one further search by this
review finds none. The dive operator's page (saucer-hangar s4, starfish-house s6) carries an injected drug
advertisement; after changes 5 and 6 no fact cites it, and removing both entries from the lists keeps a public file
from linking to it.

## Method

- **Look for the operator's specification sheet.** The OceanX page that states the length links the sheet that
  contradicts the beam. A trade table and a builder's page for the ship before a refit are not substitutes.
- **A national platform register answers IMO numbers.** The NERC C17 collection gives IMO, build and commissioning
  dates for ships without a login.
- **Request the live address at the end.** A quote matched earlier or in a cache does not show that the url opens.
- **A heading with two years is read with its first paragraph.** The Nautile anniversary counts a dive, not a
  commissioning.
- **`kind` follows the publisher.** Several pages of the operator itself are listed as `report` (Ifremer, WHOI,
  JAMSTEC, Cousteau Society, DEEP). `operator` fits them; no fact depends on it.

## Not covered

- The Ifremer annual report and the OET supplement are searched for the Nautile and Nautilus passages, not
  read end to end. Every other cited page is read as fetched text; images, videos and linked files are not.
- Pages are read by a plain client, not in a browser.
- Sources that no fact or year cites are not reviewed, apart from those named above.
- Ledes, curios and `about` paragraphs are compared only where a cited page speaks to them.
- No primary or register source is found for what stands on Sha'ab Rumi today; Bradt Guides is a guidebook.
- The IMO numbers are not checked in the IMO's own register, which asks for a login.
- Two other pages on the Sha'ab Rumi remains, at scubadiving.com and guillenphoto.com, refuse a plain client
  and are not read.
- The other sixteen asset files are outside this review.
