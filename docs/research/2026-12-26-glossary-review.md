# Scientific review: 23 glossary definitions and the new Lens patterns, 26 December 2026

No repository file was changed by this review.

**Result: 23 terms: 10 PASS, 13 PASS WITH CHANGE, 0 FAIL. Lens: 5 patterns to NARROW, 1 to DROP, the rest KEEP.**

## 1. Set B holds ten definitions, not eight

The glossary's `reviewed` record points to the openers review (mock-up commit 793c193, 25 December 10:38).

- **The eight the register names** differ between `content/glossary.json` at 3489120 (file move) and HEAD, changed by 42c6b58: abyssal plain, Argo program, bathypelagic zone, biological pump, Coral Triangle, eDNA, epipelagic zone, xenophyophore.
- **Two more are also newer than that review.** Found by comparing each HEAD `d` with the `GLOSSARY` list in `web/mockup/mockup.js` at 793c193, 71281ea and a5a4190:
  - `gl-climatology`, changed in 71281ea (10:42), the text present today;
  - `gl-bioluminescence`, changed in a5a4190 (12:05), after that article's own review.

All ten are reviewed below.

## 2. Verdict table

| Term | Set | Verdict |
|---|---|---|
| Sea surface temperature | A | PASS WITH CHANGE |
| Underwater habitat | A | PASS |
| Coral reef | A | PASS WITH CHANGE |
| Tracking tag | A | PASS WITH CHANGE |
| Upwelling | A | PASS |
| Sonar | A | PASS |
| Krill | A | PASS |
| Challenger expedition | A | PASS |
| Pod | A | PASS WITH CHANGE |
| Salinity | A | PASS WITH CHANGE |
| Scientific ocean drilling | A | PASS WITH CHANGE |
| Repeat hydrography | A | PASS WITH CHANGE (small) |
| Seabed minerals | A | PASS |
| Abyssal plain | B | PASS WITH CHANGE (judgement: sources differ) |
| Argo program | B | PASS WITH CHANGE |
| Bathypelagic zone | B | PASS |
| Biological pump | B | PASS |
| Coral Triangle | B | PASS WITH CHANGE |
| eDNA | B | PASS WITH CHANGE |
| Epipelagic zone | B | PASS WITH CHANGE |
| Xenophyophore | B | PASS |
| Bioluminescence | B | PASS |
| Climatology | B | PASS WITH CHANGE |

## 3. Changes, with sources

**Sea surface temperature.** "Very top" is not what the data measure. The "top millimetre" in the writer's note is NASA's wording for one satellite instrument. An infrared radiometer sees about 10 to 20 micrometres; ships and buoys measure lower, and OISST is referenced to buoys.
Replace with: "The temperature of the water at or near the top of the ocean. Maps of it are built from readings by satellites, ships, buoys and floats."
Sources: s8 (the four platforms); add CERSAT/GHRSST, <https://cersat.ifremer.fr/Thematics/Sea-Surface-Temperature/Defining-sea-surface-temperature>: "it represents the temperature of the water at a depth of approximately 10 - 20 µm"; "measured by a contact thermometer within the upper few metres of the water column".

**Coral reef.** "Each coral is made of many tiny ... polyps" is false: some corals are a single polyp. s89 says "Most".
Replace with: "A structure built up over a very long time from the limestone skeletons of hard corals. Most corals are made of many tiny, soft-bodied animals called polyps."
Source s89: "Most structures that we call “coral” are, in fact, made up of hundreds to thousands of tiny coral creatures called polyps." s90: "Coral reefs are created by hard, or stony, coral."

**Tracking tag.** Not every tag records its surroundings, and not every tag sends signals: archival tags must be got back.
Replace with: "A device fixed on or in an animal to follow where it goes; many tags also record what its surroundings are like. Some send their readings by radio, sound or satellite, while others must be got back to be read."
Sources: s91; add NOAA Fisheries, <https://www.fisheries.noaa.gov/feature-story/advanced-technologies-improve-protected-species-conservation>: "Data are stored in the tags and transmitted to researchers via radio, satellite, or acoustic signal." And NOAA Ocean Service podcast, <https://oceanservice.noaa.gov/podcast/may17/nop06-animal-telemetry.html>: "Generally, a researcher must recover a tag to download the data, we call that an archival tag."

**Pod.** "Whales that stay together" generalises a killer whale fact; many whale groups are short-lived.
Replace with: "A group of whales swimming close together. Among killer whales, a pod is usually a lasting family group, related through their mothers."
Sources: add DOSITS, <https://dosits.org/glossary/pod>: "a social group of whales that are clustered together"; "Some toothed whales, such as orcas travel in large, sometimes stable pods." s96: "pods (groups of maternally related individuals seen together more than half the time)".

**Salinity.** The arithmetic is right (35 parts per thousand is 35 g in each kilogram; NOAA gives 3.5 percent by weight). The sentence never says 35 parts of what, and the unit is hard for a child.
Replace with: "The amount of salt dissolved in water. On average, seawater holds about 35 grams of salt in each kilogram."
Source s97: "The average salinity is about 35 parts per thousand. Stated in another way, about 3.5 percent of the weight of seawater comes from the dissolved salts."

**Scientific ocean drilling.** Without "research" the first sentence also describes drilling for oil.
Replace with: "Drilling into the seafloor from a ship or platform to bring up samples of sediment and rock for research. These samples record how Earth and its climate have changed."
Source s98: "uses" is in the past tense there ("was an international marine research collaboration that explores Earth's history and dynamics using ocean-going research platforms to recover data recorded in seafloor sediments and rocks"); s99: "understanding climate and environmental change".

**Repeat hydrography.** A child cannot tell how the sea is measured.
Replace with: "Measuring the sea from a ship, from surface to seabed, along the same lines again and again over the years. It shows changes in the deep ocean, much of it below the reach of most drifting floats."
Source s100: "ship-based hydrography remains the only method ... over the full water column".

**Abyssal plain.** The listed sources disagree on the upper limit: s1 says 4,000 m, s2 says 3,500 m. "3,500" covers both. The present text is carried by s1, so keeping it is defensible.
Replace with: "The flat, sediment-covered floor of the deep ocean, mostly 3,500 to 6,000 m down. With the hills around them, these plains make up much of the deep seafloor."
Source s2: "abyssal plains ... (-3,500 to -6,000 m)". s3: plains 27.9 percent and abyssal hills 41.3 percent of the seafloor.
Note: s2 also says abyssal plains cover "more than 50%" of the globe, which contradicts s3. The definition does not use it.

**Argo program.** "Each dives to 2,000m" is false: Deep Argo floats go to 4,000 or 6,000 m. The first sentence has no verb, and "autonomous profiling floats" is beyond a ten-year-old.
Replace with: "About 4,000 robot floats drift through the world's ocean, measuring its temperature and saltiness. Most dive to 2,000 m and come back up every 10 days to send their readings by satellite. Thirty countries operate floats."
Sources: s9 "close to 4000 active floats"; s10 "The standard Argo float mission is a 10-day cycle"; s11 "a fleet of robotic instruments that drift with the ocean currents", "Each of the 30 countries that operate floats"; add <https://argo.ucsd.edu/expansion/deep-argo-mission/>: "a new CTD sensor that will be accurate down to 6000 m".

**Coral Triangle.** The 76 percent is of reef-building corals, not of "all known coral species" (which includes soft and deep-sea corals). The second sentence has no verb, so the two-sentence note does not stand alone.
Replace with: "A region of tropical seas around Indonesia, Malaysia, the Philippines, Papua New Guinea, Timor-Leste and Solomon Islands. About three quarters of the world's kinds of reef-building coral live there, with more than 3,000 kinds of reef fish. It is the most biodiverse marine region on Earth."
Sources: add WWF 2009 summary report, <https://www.wwf.de/fileadmin/fm-wwf/Publikationen-PDF/climate_change___coral_triangle_summary_report.pdf>: "76% of the world’s reef building corals"; s34: "more than 3,000 reef fish species", "epicentre of marine biodiversity". NOAA (s36) gives over 2,000 reef fish, so the fish figure stays disputed.

**eDNA.** "Rather than from an organism" invites a child to think the DNA does not come from living things.
Replace with: "Genetic material that living things leave behind, collected from water, sediment, soil or air. It can show many species that are present without catching any, though not all."
Sources s40: "genetic material that organisms leave behind in their environment"; s85: "seawater and sediment samples". s85 also counts whole microorganisms as eDNA.

**Epipelagic zone.** "Half of Earth's oxygen" reads as half of the stock in the air; it is half of what is made. "It" in the last sentence is unclear; cold-water reefs lie far deeper than 200 m.
Replace with: "The top layer of the ocean, from the surface to 200 m down, also called the sunlit zone. Almost all photosynthesis in the sea happens here. It is home to shallow coral reefs and to phytoplankton, which make about half of the oxygen produced on Earth each year. The zone is essential for fisheries."
Sources s44: "there is insufficient light to power photosynthesis deeper in the ocean", "essential for fisheries"; s45: reef-building species are restricted to where light penetrates; s68: "roughly half of the oxygen production on Earth comes from the ocean".

**Climatology.** In the two-sentence note, "each use their own" has no clear referent, and "day of year" is not true of every climatology (some are monthly).
Replace with: "The usual conditions for a place and time of year, worked out by averaging many years of measurements, often 30. Those years are called the baseline. The anomaly maps and the two heatwave detections each use their own baseline, and each is named."
Source s30: "a period of 30 years ... is recommended to define a baseline temperature climatology", "defined relative to the time of year".
The third sentence is a claim about the app. I did not verify that two heatwave detections are shown.

## 4. Passes, with what was checked and any remarks

- **Underwater habitat.** s87 "live and work underwater 24/7 for missions that average ten days"; s88 "significantly more dive time". Correct for saturation habitats.
- **Upwelling.** s92 carries both sentences.
- **Sonar.** s93 carries both (active and passive).
- **Krill.** s94: "found in open oceans"; the dependence sentence is Antarctic and says so. Krill are not only Antarctic ("found in all of the world's oceans", <https://en.wikipedia.org/wiki/Krill>). "In all the world's oceans" would be a useful optional addition to sentence one. The source's sentence is about Antarctic krill, one species.
- **Challenger expedition.** s95 carries 1872 to 1876 and "created modern ocean science". The "British" flag is resolved: the same page says "The British Royal Navy and civilian scientists worked together".
- **Seabed minerals.** s101: "Over millions of years ... manganese nodules ... form atop sediment covering the abyssal plains"; "enriched in many metals".
- **Bathypelagic zone.** s4 carries the depths, s21 the darkness and bioluminescence, s22 the fishes. The two-sentence note is true but is two fragments and says nothing of darkness. Optional: "The layer of the ocean from 1,000 to 4,000 m down, also called the midnight zone. No sunlight reaches it."
- **Biological pump.** s23 carries both. It is hard for a child ("via", "organic matter"), and animals that migrate also carry carbon down. Optional plainer text: "The way living things move carbon from the sunlit surface into the deep ocean, much of it as sinking dead matter and droppings."
- **Xenophyophore.** s49 "up to 25 cm", "largest single-celled organisms"; s84 "from ~500 m to >10,900 m". s84 gives only "10-15 cm or more".
- **Bioluminescence.** s24 and s25 carry it: "probably bioluminescent organisms accounted for 76%" of observations whose capability could be judged. "Whose kind could be judged" is clumsy but accurate.

**Style.** British spelling is right in set A. Set B mixes "1,000m", "0–200m" and "6,000 m"; "Argo program" is the existing American title with a British `short`. Canonical glossary `docs/concept/BA-00-introduction.md` needs the same changes, and each new source needs an `s` id and `kind`.

## 5. Lens patterns

Judged against the strings in `content/` (excluding lens and glossary) and a grep of `web/src`. Proposed narrowings were run in Node against sample strings; the repository's lens tests were not run, so a page losing its only note was not checked.

| Term | Pattern | Verdict | Why / new pattern |
|---|---|---|---|
| gl-mpa | `marine (?:mammal )?sanctuar(?:y\|ies)` | KEEP | 2 hits, both protected areas |
| gl-rov | `robot SuBastian` | KEEP | |
| gl-rov | `robot Jason` | KEEP | hits are "robot Jason Junior", a tethered robot |
| gl-rov | `Deep Discoverer` | KEEP | |
| gl-hov | `bathyscaphes?` | KEEP | |
| gl-hov | `diving saucer` | KEEP | |
| gl-hov | `crewed dives?` | KEEP | |
| gl-hov | `Alvin` | KEEP | every hit is the submersible; the person is "Allyn Vine" |
| gl-sea-surface-temperature | `sea surface` | NARROW | `sea surface(?! (?:height\|salinity\|level))`. All current hits concern temperature; this guards the obvious others |
| gl-sea-surface-temperature | `sea surface temperatures?` | KEEP | |
| gl-underwater-habitat | `underwater habitats?`, `underwater laboratory`, `Starfish House`, `Deep Cabin` | KEEP | |
| gl-coral-reef | `coral reefs?(?! watch)` | NARROW | `coral reefs?(?! (?:watch\|studies\|alert))`: it marks "ARC Centre of Excellence for Coral Reef Studies" |
| gl-coral-reef | `corals?(?! (?:reef\|triangle\|restoration))` | NARROW | `(?<!soft \|deep-sea \|cold-water )corals?(?! (?:reef\|triangle\|restoration\|and sponges))`: it marks "soft corals, sea pens" (bioluminescence) and deep-sea "corals and sponges" at about 2,400 m (EX2605) with a note about reef building |
| gl-coral-reef | `reef system` | KEEP | 1 hit, the Great Barrier Reef |
| gl-tracking-tag | `tagged`, `satellite tags?`, `acoustic tags?` | KEEP | every hit is an animal |
| gl-upwelling | `upwellings?` | KEEP | |
| gl-sonar | `sonar` | KEEP | |
| gl-krill | `krill` | KEEP | |
| gl-challenger-expedition | `Challenger expedition`, `HMS Challenger` | KEEP | |
| gl-pod | `pods?` | KEEP | all 15 hits are orca pods; no seed or habitat pod today |
| gl-salinity | `salinity(?!\.\w)`, `saltier` | KEEP | all seawater |
| gl-scientific-ocean-drilling | `drilling ship`, `ocean drilling` | KEEP | |
| gl-scientific-ocean-drilling | `drilling programmes?` | DROP | its one hit is inside "ocean drilling programmes", already matched; alone it would catch oil drilling |
| gl-repeat-hydrography | `repeat (?:ship )?sections?`, `repeat hydrography` | KEEP | the second has no hit yet |
| gl-seabed-minerals | `seabed minerals?` | NARROW | `seabed minerals?(?! authority)`: all 3 hits are the name "Cook Islands Seabed Minerals Authority" |
| gl-seabed-minerals | `minerals of its seabed`, `manganese nodules?`, `polymetallic nodules?` | KEEP | |
| gl-hadal-zone | `hadal`, `ocean trench(?:es)?`, `Mariana Trench`, `Challenger Deep` | KEEP | the hadal definition itself was not in either set |
| gl-endemic | `endemic`, `Galápagos only` | KEEP | |
| gl-endemic | `nowhere else` | NARROW | `(?:Galápagos and\|found\|lives?) nowhere else`: a common English phrase; keeps today's one hit |

## 6. Not opened or not judged

- argo.ucsd.edu did not answer; its four pages were read from Wayback captures (30 October to 23 December 2026).
- DOSITS refused curl and was read through WebFetch only.
- Refused (403 or timeout), and so not relied on: Smithsonian Ocean pages, PO.DAAC.
- Listed sources not reopened because another carried the claim: s19, s35, s41, s43, s46.
- The krill "all oceans" and pod sources are Wikipedia and a glossary page; no agency page was found for either.
- The other 30 glossary entries, translations, and rendered pages were not reviewed.
- Other sessions were changing files in the working tree during the review; verdicts apply to the text as read.
