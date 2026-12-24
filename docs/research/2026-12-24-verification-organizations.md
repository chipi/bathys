# Verification of the organization entries

> Claim-by-claim check of the 19 organization entries of the mockup that carried the mark "to verify", each against a page that was opened. 24 December 2026.

Loaded in node: 19 entries, 19 flagged.

Marks: [read] = page fetched with curl (UA `BathysMockup/0.1`) and the quoted text seen in it; PDFs read as text through macOS PDFKit. [read-s] = fetch-tool summary. [snippet] = search result only.

`kind` codes (`inst`, `gov`, ...) and `pic` were not treated as claims. Existing link type `agency` (NOAA) is not one of the five allowed types.

## 1. whoi

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Home of Alvin | SUPPORTED | "Operated by the Woods Hole Oceanographic Institution (WHOI)" <https://www.whoi.edu/press-room/news-release/alvin-60> [read] | |
| curio | has carried people to the deep sea since 1964 | OVERSTATED | Commissioned 1964, but the 1964 dives were shallow: "Alvin made its first free dive, to a depth of 35 feet. The following year ... the first deep dives" (same page) [read] | "Home of Alvin, the crewed submersible in service since 1964." |
| lede | independent research institute | SUPPORTED | "independent, non-profit organization dedicated to ocean research" <https://www.whoi.edu/who-we-are/about-us/> [read] | |
| lede | on Cape Cod | SUPPORTED (two steps; second is Wikipedia only) | "Location: Woods Hole, Massachusetts" <https://www.whoi.edu/who-we-are/> [read]; Woods Hole "lies at the extreme southwestern corner of Cape Cod" <https://en.wikipedia.org/wiki/Woods_Hole,_Massachusetts> [read] | |
| lede, years, specs | founded 1930 | SUPPORTED | "Founded: 1930" <https://www.whoi.edu/who-we-are/> [read] | |
| lede | runs Alvin | SUPPORTED | as above [read] | |
| lede | runs Jason and Sentry | SUPPORTED | NDSF (WHOI) pages list "Jason ROV", "Sentry AUV" <https://ndsf.whoi.edu/> [read] | |
| lede | runs Atlantis, owned by the US Navy | SUPPORTED | "R/V Atlantis is owned by the U.S. Navy and operated by WHOI" <https://www.whoi.edu/what-we-do/explore/ships/ships-atlantis/> [read] | |
| specs | Based in Woods Hole, Massachusetts | SUPPORTED | as above [read] | |
| specs | ROR 03zbnzt98 | SUPPORTED, resolves to WHOI | name "Woods Hole Oceanographic Institution", "established":1930 <https://api.ror.org/v2/organizations/03zbnzt98> [read] | |
| specs | Wikidata Q1404053 | SUPPORTED, resolves to WHOI | en label "Woods Hole Oceanographic Institution", P6782 = 03zbnzt98 <https://www.wikidata.org/wiki/Special:EntityData/Q1404053.json> [read] | |
| type, status | research institute, active | SUPPORTED | as above [read] | |

**Links to carry:** WHOI, <https://www.whoi.edu/>, operator (opens). Optional: National Deep Submergence Facility, <https://ndsf.whoi.edu/>, operator.
**Conclusion: CLEAR AFTER THE LISTED EDITS** (curio).

## 2. noaa

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | the only US federal ship dedicated to exploring the deep ocean | SUPPORTED with one word to adjust ("deep") | "As the only U.S. federal vessel dedicated to exploration of our largely unknown ocean, NOAA Ship Okeanos Explorer" <https://oceanexplorer.noaa.gov/technology/noaa-ship-okeanos-explorer/> [read]. The source says "ocean", not "deep ocean". NOAA's own description of itself. | "Runs the only US federal ship dedicated to exploring the ocean." |
| lede, kind | US ocean and atmosphere agency | SUPPORTED | "National Oceanic and Atmospheric Administration (NOAA)", Department of Commerce, <https://oceanexplorer.noaa.gov/about/> [read] | |
| lede | Ocean Exploration office runs expeditions from Okeanos Explorer | SUPPORTED | "NOAA Ocean Exploration ... will conduct a 26-day cruise on NOAA Ship Okeanos Explorer" <https://oceanexplorer.noaa.gov/expedition/ex2605/> [read] | |
| specs, type, status | United States, government agency, active | SUPPORTED | as above; <https://www.usa.gov/agencies/national-oceanic-and-atmospheric-administration> [read] | |

**Links to carry:** NOAA, <https://www.noaa.gov>, operator (returns 403 to an automated client; not seen to open). NOAA Ocean Exploration: Okeanos Explorer, <https://oceanexplorer.noaa.gov/technology/noaa-ship-okeanos-explorer/>, operator.
**Conclusion: CLEAR AFTER THE LISTED EDITS** (curio).

## 3. ifremer

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Runs Nautile, a crewed submersible | SUPPORTED | "the Nautile submersible ... operated by Ifremer and its commissioning subsidiary, Genavir" <https://en.ifremer.fr/Latest-news/Exploration-of-the-abysses-a-second-life-for-the-Nautile> [read] | |
| curio | rated to 6,000 m | SUPPORTED | "manned submarine which can dive to a depth of 6,000 metres" <https://www.flotteoceanographique.fr/en/Facilities/Vessels-Deep-water-submersible-vehicles-and-Mobile-equipments/Deep-water-submersible-vehicles/Nautile> [read] | |
| curio, status | still in use | SUPPORTED | 2026 campaign: "The manned submersible Nautile ... carried out 20 dives" <https://www.cnrs.fr/en/press/radioactive-waste-dumped-atlantic-scientific-mission-document-its-interactions-ecosystems> [read] | |
| lede, specs, type | France's national institute for ocean science; government institute | SUPPORTED | "France's only public institute entirely dedicated to marine science" <https://www.ifremer.fr/en> [read] | |

**Links to carry:** Ifremer, <https://www.ifremer.fr/en>, operator (opens). French Oceanographic Fleet: Nautile (URL above), operator.
**Conclusion: CLEAR THE MARK.**

## 4. jamstec

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Runs the drilling ship Chikyu | SUPPORTED | "CHIKYU ... is a deep-sea scientific drilling vessel" <https://www.jamstec.go.jp/e/about/equipment/ships/chikyu.html> [read] | |
| curio | Runs the submersible Shinkai 6500 | SUPPORTED | "SHINKAI 6500 is a manned submersible that can dive to depths of 6,500 meters" <https://www.jamstec.go.jp/e/about/equipment/ships/shinkai6500.html> [read] | |
| lede, specs, type | Japan's agency for marine-earth science and technology; government agency | SUPPORTED | "Japan Agency for Marine-Earth Science and Technology"; 2015 "National Research and Development Agency" <https://www.jamstec.go.jp/e/about/> [read] | |

**Links to carry:** JAMSTEC, <https://www.jamstec.go.jp/e/>, operator (opens).
**Conclusion: CLEAR THE MARK.**

## 5. tamu

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Operated JOIDES Resolution | SUPPORTED | "the ship was operated by the JOIDES Resolution Science Operator (JRSO) at Texas A&M University" <https://joidesresolution.org/about-the-jr/> [read]. Same page: the owner was Overseas Drilling Limited (Siem Offshore); A&M was the science operator. | |
| curio | to 2024 | SUPPORTED | Last expedition 403, "4 June- 2 August 2024" <https://iodp.tamu.edu/scienceops/past_exped.html> [read]; "ended operations in August 2024" <https://en.wikipedia.org/wiki/JOIDES_Resolution> [read] | |
| lede | ran it for the ocean drilling programmes | SUPPORTED | "Texas A&M University was the Science Operator" (Ocean Drilling Program) <https://www-odp.tamu.edu/> [read]; IODP JRSO <https://iodp.tamu.edu/> [read] | |
| specs, type, status | US university, active | SUPPORTED | as above [read] | |

**Out of date to note:** the ship was sold for recycling: "Rig Partner Decom has acquired the drilling vessel Joides Resolution ... towing to Izmir/Turkey" <https://rig-partner.no/rig-partner-decom-has-acquired-the-drilling-vessel-joides-resolution/> [read]. "In the summer of 2026, the JOIDES Resolution was scrapped" is on Wikipedia only [read]; I found no second source.
**Links to carry (now none):** JOIDES Resolution Science Operator, <https://iodp.tamu.edu/>, operator. JOIDES Resolution: about, <https://joidesresolution.org/about-the-jr/>, pointer.
**Conclusion: CLEAR THE MARK.**

## 6. soi

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Gives scientists ship time on Falkor (too) at no cost | SUPPORTED | "SOI provides investigators and teams with free access to the full range of the capabilities of R/V Falkor (too)" <https://schmidtocean.org/apply/> [read] | |
| lede, specs, type | philanthropic foundation | SUPPORTED | "501(c)(3) private non-profit operating foundation established in March 2009"; "Eric and Wendy Schmidt established" <https://schmidtocean.org/about/> [read] | |
| lede | operates Falkor (too) and SuBastian | SUPPORTED | "ROV SuBastian ... for use on R/V Falkor (too)" <https://schmidtocean.org/technology/robotic-platforms/4500-m-remotely-operated-vehicle-rov/> [read] | |
| specs, status | United States, active | SUPPORTED | "Palo Alto, CA 94301" <https://schmidtocean.org/contact/> [read] | |

**Links to carry:** Schmidt Ocean Institute, <https://schmidtocean.org>, operator (opens).
**Conclusion: CLEAR THE MARK.**

## 7. oet

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Streams its dives live from E/V Nautilus | SUPPORTED | "E/V Nautilus has done exactly that ... with dives broadcast live" <https://nautiluslive.org/about> [read] | |
| lede, specs, type | non-profit that explores from Nautilus | SUPPORTED | "As a 501(c)(3) non-profit organization"; "expeditions are launched aboard Exploration Vessel (E/V) Nautilus" (same) [read] | |
| specs | United States | SUPPORTED (by the US tax status 501(c)(3); I saw no postal address) | same [read] | |

**Links to carry:** Nautilus Live, <https://nautiluslive.org>, operator (opens). Optional: <https://nautiluslive.org/about>, operator.
**Conclusion: CLEAR THE MARK.**

## 8. ioc

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Coordinates the UN Ocean Decade | SUPPORTED | "As the coordinator of the UN Ocean Decade of Ocean Science for Sustainable Development (2021-2030), the IOC leads global efforts" <https://www.ioc.unesco.org/en> [read] | |
| curio | co-manages the GEBCO grid | SUPPORTED | "GEBCO operates under the joint auspices of the International Hydrographic Organization (IHO) and the Intergovernmental Oceanographic Commission (IOC)" <https://www.gebco.net/about-us/overview> [read] | |
| lede, specs | IOC of UNESCO, based in Paris | SUPPORTED | "Intergovernmental Oceanographic Commission of ... UNESCO, 7, place de Fontenoy, 75352 Paris" <https://unesco.org.uk/site/assets/files/3028/the_united_nations_decade_of_ocean_science_for_sustainable_development_2021-2030_implementation_plan-_summary.pdf> [read] | |
| type, status | intergovernmental, active | SUPPORTED | "Bringing together 153 Member States" <https://www.ioc.unesco.org/en> [read] | |

**Links to carry (now none):** IOC-UNESCO, <https://www.ioc.unesco.org/en>, operator. GEBCO: about, <https://www.gebco.net/about-us/overview>, partner.
**Conclusion: CLEAR THE MARK.**

## 9. oceanops

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Keeps the register of the world's ocean observing platforms | SUPPORTED (paraphrase) | "By managing unique identifiers for each platform, enriching and quality controlling every metadata set" <https://emodnet.ec.europa.eu/en/use-case/emodnet-physics-win-win-cooperation-oceanops-improve-performance-monitoring-ocean> [read] | |
| lede, specs | joint centre of WMO and IOC-UNESCO | SUPPORTED | "The World Meteorological Organisation (WMO) - Intergovernmental Oceanographic Commission (IOC) Joint Centre ... (OceanOPS, formerly named JCOMMOPS)" <https://www.ocean-ops.org/strategy/> [read] | |
| lede | tracks floats, gliders, buoys and ships | SUPPORTED | same EMODnet page: funded through "Argo, DBCP, OceanSITES, GO-SHIP, SOT, GLOSS, OceanGliders" (floats, buoys, ships, gliders) [read] | |
| lede | "The fleet figure once shown here was a sample." | UNSUPPORTED (editorial history of the mockup, not checkable against any source; not for readers) | none | Delete the sentence. Check whether `sample: true` should go too. |
| type, status | network, active | SUPPORTED ("centre" is the sources' word) | as above [read] | |

**Links to carry (now none):** OceanOPS strategy, <https://www.ocean-ops.org/strategy/>, operator (a PDF). GOOS: OceanOPS, <https://goosocean.org/who-we-are/structure/oceanops/>, partner.
**Conclusion: CLEAR AFTER THE LISTED EDITS** (delete the sample sentence).

## 10. pogo

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio, specs | 58 members in 34 countries | SUPPORTED, as of 24 December 2026 (a changing number; I did not count the list) | "58 Members in 34 Countries" <https://pogo-ocean.org/who-is-pogo/members/> [read] | Optionally "(December 2026)". |
| lede | Partnership for Observation of the Global Ocean | SUPPORTED | same site; "founded in 1999 by directors of oceanographic institutions" <https://pogo-ocean.org/who-is-pogo/members/> [read] | |
| type, status | network, active | SUPPORTED | "POGO-27 - Colombia - Feb 2027" (same site) [read] | |

**Links to carry (now none):** POGO, <https://pogo-ocean.org/>, operator. POGO members, <https://pogo-ocean.org/who-is-pogo/members/>, operator.
**Conclusion: CLEAR THE MARK.**

## 11. navy

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Bought Trieste in 1958 | SUPPORTED | "the Office of Naval Research, which purchased the Swiss-Italian-made bathyscaphe ... in 1958" <https://www.onr.navy.mil/media-center/news-releases/office-naval-research-recalls-role-vessels-record-breaking-deep-sea-dive> [read] | |
| curio | for $250,000 | SUPPORTED, but sources differ | "sold the Trieste to the U.S. Navy in 1958 for $250,000" https://www.ebsco.com/research-starters/history/deepest-underwater-dive-history/ [read]. Wikipedia says US$267,000 <https://en.wikipedia.org/wiki/Trieste_(bathyscaphe)> [read]. The Navy history office's H-Gram 041-6 is reported to say $250,000 [snippet]; that site would not open to me. | Safer: "for about $250,000". |
| lede | Its research office bought Trieste | SUPPORTED | ONR release above [read] | |
| lede | paid to develop Argo | SUPPORTED | "Argo was developed at the Woods Hole Oceanographic Institution with funds provided by the Office of Naval Research" <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/ships-technology/> [read] | |
| lede | Argo found the Titanic | SUPPORTED. It was a WHOI and Ifremer expedition. | "WHOI and France's IFREMER located the wreck on September 1, 1985, using the towed imaging vehicle Argo" <https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/> [read] | |
| lede | owns Alvin | SUPPORTED | "Owned by the U.S. Navy, Alvin has been in operation since 1964" <https://oceanexplorer.noaa.gov/multimedia/hov-alvin/> [read] | |
| specs, type, status | US navy, active | SUPPORTED | as above [read] | |

**Links to carry (now none):** ONR: Trieste (URL above), participant. WHOI: ships and technology of the Titanic expeditions (URL above), report.
**Conclusion: CLEAR THE MARK.**

## 12. rs

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio, lede | Organised the Challenger expedition with the Royal Navy | SUPPORTED | "The expedition was organized by Britain's Royal Society. ... Challenger was a Royal Navy sailing vessel outfitted for science." <https://utmsi.utexas.edu/science-and-the-sea/radio-program/challenger-expedition/> [read]; "The Royal Society of London obtained the use of Challenger from the Royal Navy" <https://en.wikipedia.org/wiki/Challenger_expedition> [read] | |
| lede | 1872 to 1876 | SUPPORTED | "circumnavigated the world between 1872 and 1876" <https://www.rmg.co.uk/collections/research-guides/research-guide-challenger-expedition-1872-1876> [read] | |
| lede, type | UK's academy of sciences | SUPPORTED | "National Academy"; "oldest scientific academy in continuous existence" <https://royalsociety.org/about-us/who-we-are/> [read] | |
| specs | Based in London | SUPPORTED (Wikipedia only for the present address) | "6-9 Carlton House Terrace, London" <https://en.wikipedia.org/wiki/Royal_Society> [read] | |

**Links to carry (now none):** The Royal Society: history, <https://royalsociety.org/about-us/who-we-are/history/>, operator. Royal Museums Greenwich: Challenger research guide (URL above), report.
**Conclusion: CLEAR THE MARK.**

## 13. rn

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Lent a corvette | SUPPORTED | "a 200-foot, 2300-ton wooden steam-assisted corvette. The Royal Navy converted this warship for science." <https://www.noc.ac.uk/who-we-are/our-history/the-challenger-expedition> [read]; "obtained the use of Challenger from the Royal Navy" (Wikipedia, above) [read] | |
| curio | took out her guns | OVERSTATED | "They removed 15 of its 17 cannons." (NOC, above) [read]; "all but two of Challenger's guns had been removed" <https://en.wikipedia.org/wiki/HMS_Challenger_(1858)> [read] | "Lent a corvette, took out most of her guns and gave science a ship." |
| lede | navy of the UK; provided HMS Challenger and her crew | SUPPORTED | "Captain George Nares commanded around 220 officers and crew"; "The British Royal Navy and civilian scientists worked together" (NOC) [read] | |
| specs, type, status | UK, navy, active | SUPPORTED | as above [read] | |

**Links to carry (now none):** National Oceanography Centre: the Challenger expedition (URL above), report.
**Conclusion: CLEAR AFTER THE LISTED EDITS** (curio).

## 14. scripps

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Its first research vessel was a newspaper owner's yacht | WRONG | Scripps history: "the biological association's first vessel, R/V Alexander Agassiz" <https://scripps.ucsd.edu/about/history> [read]. UC San Diego: "acquired its first research vessel, Alexander Agassiz, in 1907"; the yacht Loma is listed among "borrowed vessels" <https://today.ucsd.edu/story/a_fleet_of_our_own> [read]. A UCSD library text does call Loma "the institution's first ship" <https://library.ucsd.edu/scilib/hist/day_scripps_benefactions.pdf> [read], so the sources disagree on "first ship", not on Agassiz being the first research vessel by the institution's account. Loma wrecked July 1906 <https://tos.org/oceanography/assets/docs/16-3_shor.pdf> [read]. E.W. Scripps as "newspaper magnate": same PDF [read]. | "Before it had a research vessel of its own, it went to sea in a newspaper owner's yacht." |
| lede | institution of oceanography at UC San Diego | SUPPORTED | "Scripps Institution of Oceanography at UC San Diego" <https://scripps.ucsd.edu/about> [read] | |
| lede, years, specs | founded 1903 | SUPPORTED | "Since 1903" (same) [read] | |
| lede | its 1976 cruise marked the spot; vents found a year later | SUPPORTED | "headed to a likely hydrothermal spot marked the year before by the Pleiades expedition" <https://www.whoi.edu/feature/history-hydrothermal-vents/discovery/1977.html> [read]; Pleiades: Scripps, R/V Melville, May 1976 .../discovery/1976.html [read] | |
| specs, type, status | La Jolla, research institute, active | SUPPORTED | "9500 Gilman Drive La Jolla, CA 92093" <https://scripps.ucsd.edu/about> [read] | |

**Links to carry:** Scripps, <https://scripps.ucsd.edu/about>, operator (opens). Scripps: history, <https://scripps.ucsd.edu/about/history>, operator. WHOI: 1976, homing in, <https://www.whoi.edu/feature/history-hydrothermal-vents/discovery/1976.html>, report.
**Conclusion: CLEAR AFTER THE LISTED EDITS** (curio).

## 15. osu

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio, lede | Corliss, Dymond and Gordon, three scientists of the 1977 cruise, came from it | SUPPORTED | "Jack Corliss, Jack Dymond, and Louis Gordon of Oregon State University" <https://www.whoi.edu/feature/history-hydrothermal-vents/discovery/1977.html> [read]. The source names these three; I did not check that no other OSU scientist sailed. | |
| curio | one of the two scientists on the first dive | SUPPORTED | "Jack Corliss and Tjeerd van Andel were the scientific observers" (Alvin dive 713) (same) [read] | |
| lede | sailed to the Galápagos Rift | SUPPORTED | same [read] | |
| lede, specs | oceanography programme began 1959 | SUPPORTED | "A storied oceanography program begun in 1959" <https://ceoas.oregonstate.edu/about> [read] | |
| specs, type, status | Corvallis, university, active | SUPPORTED | "Corvallis, OR 97331" (same) [read] | |

**Links to carry (now none):** OSU College of Earth, Ocean, and Atmospheric Sciences, <https://ceoas.oregonstate.edu/about>, operator. WHOI: 1977 discoveries (URL above), report.
**Conclusion: CLEAR THE MARK.**

## 16. sbma

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Its own staff served as science leads on the 2026 expedition | SUPPORTED | "both senior staff and Knowledge Management officers were given opportunities to serve as science leads" <https://www.sbma.gov.ck/s/3007_PCLR_EX2605_signed.pdf> [read]. NOAA's team page names one SBMA co-lead: "Cruise Science Co-Lead (Leg 2) - Knowledge Management Director" (John Parianos) <https://oceanexplorer.noaa.gov/exploration-team-ex2605/> [read] | |
| curio | in their waters | SUPPORTED | "2026 Cook Islands ROV Exploration" <https://www.sbma.gov.ck/news-3/article-286> [read] | |
| lede, type | government authority for seabed minerals | SUPPORTED | "Agency responsible for the regulation of seabed minerals activities undertaken in areas under the jurisdiction of the Cook Islands." <https://www.sbma.gov.ck/> [read] | |
| lede | NOAA's partner on EX2605 (one of several) | SUPPORTED | "a partnership between the U.S. and Cook Islands governments, including NOAA, the Seabed Minerals Authority, ..." <https://oceanexplorer.noaa.gov/expedition/ex2605/> [read] | |
| specs, status | Rarotonga, active | SUPPORTED | "Avarua, Rarotonga, Cook Islands" <https://www.sbma.gov.ck/> [read] | |

**Links to carry:** Seabed Minerals Authority (news on EX2605), <https://www.sbma.gov.ck/news-3/article-286>, partner (opens, about the entry). Add: Seabed Minerals Authority, <https://www.sbma.gov.ck/>, operator. NOAA: EX2605 team, <https://oceanexplorer.noaa.gov/exploration-team-ex2605/>, report.
**Conclusion: CLEAR THE MARK.**

## 17. cousteau (team)

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | Its leader co-invented the Aqua-Lung in 1943 | SUPPORTED | "Co-invented in 1943 by ... Jacques-Yves Cousteau and engineer Émile Gagnan" <https://www.cousteau.org/know/inventions/aqua-lung/> [read] | |
| curio | the gear that let divers swim free | SUPPORTED | "the first truly self-contained underwater breathing apparatus" (same) [read] | |
| lede | people who worked with Cousteau from Calypso | SUPPORTED (a definition; "engineers and film crew" is a summary) | Calypso: "a floating laboratory, film studio, and home to Captain Ja[cques]..." <https://www.cousteau.org/know/vessels/calypso/> [read]; engineer Jean Mollard <https://www.cousteau.org/know/inventions/diving-saucer/> [read] | |
| lede | several bodies stood behind them | SUPPORTED | "French Center for Undersea Research" (diving saucer page) [read]; the Cousteau Society, 1973 [read]; Équipe Cousteau (below) [read] | |
| lede | we could not establish which body ran each mission | Not a claim about the world; consistent with what I saw. I did not search each mission's legal operator. | | |
| specs | Led by Cousteau, 1910-1997 | SUPPORTED | "JACQUES-YVES COUSTEAU (1910-1997)" <https://www.oceano.org/en/organization/the-great-figures/> [read] | |
| specs | Ship: Calypso, 1950-1996 | SUPPORTED | "discovered in Malta by Cousteau in 1950"; "In 1996, Calypso was tragically struck by a barge in Singapore" <https://www.cousteau.org/know/vessels/calypso/> [read] | |
| years, status, type | from 1950, historic, expedition team | SUPPORTED ("from 1950" is the Calypso era; Cousteau's diving team is older) | as above | |

**Links to carry:** Cousteau Society: Conshelf, <https://cousteau.org/know/inventions/conshelf>, operator (opens). Musée océanographique: the great figures, <https://www.oceano.org/en/organization/the-great-figures/>, report (opens; about Cousteau, not the team). Add: Cousteau Society: Calypso, <https://www.cousteau.org/know/vessels/calypso/>, operator.
**Conclusion: CLEAR THE MARK.**

## 18. cousteausoc

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | It owns Calypso | UNSUPPORTED as written: sources conflict | The Society: "Calypso was transferred to the Cousteau Society" <https://www.cousteau.org/know/vessels/calypso/> [read]; Wikipedia says the same, 2006 <https://en.wikipedia.org/wiki/RV_Calypso> [read]. But a December 2004 report says Guinness sold her for one euro to the French association Équipe Cousteau <https://www.tourmag.com/La-Calypso-vendue-1-euro-symbolique_a5495.html> [read], and Équipe Cousteau speaks as the party restoring her <https://fr.cousteau.org/cousteau--mise-a-jour-concernant-calypso_cd2_555.html> [read]; the two bodies are "financièrement distincts" (same page). A 2025 French article naming Équipe Cousteau as owner since 2007 [snippet]. No current registry record found. | "Its ship Calypso sank in 1996 and has not been back in service since." |
| curio | Calypso sank in 1996, not back in service | SUPPORTED | sank: Society page [read]; "Calypso is now undergoing repairs" (same) [read]; fire in Turkey 12 September 2017, work to resume after insurance (Équipe Cousteau page) [read]. I found no 2026 update. | |
| lede, years, specs | founded 1973 by Cousteau to explore and protect the ocean | SUPPORTED | "Founded in 1973 by Captain Jacques-Yves Cousteau, The Cousteau Society is dedicated to exploring and protecting the ocean." <https://www.cousteau.org/know/who-we-are/> [read] | |
| lede | did not exist at the time of Conshelf | SUPPORTED | Conshelf 1962-1965 <https://cousteau.org/know/inventions/conshelf> [read] against founding 1973 | |
| lede | keeps their record today | SUPPORTED (it publishes the account) | Conshelf page [read] | |
| specs, type | Foundation | WRONG | "Tous deux à but non-lucratif, leur financement provient majoritairement de donateurs et adhérents." (both bodies are non-profit, funded by donors and members) <https://fr.cousteau.org/cousteau--mise-a-jour-concernant-calypso_cd2_555.html> [read]. I found nothing calling it a foundation. | type "Non-profit"; specs Kind "Non-profit"; review `kind: "found"`. |
| status | active | SUPPORTED | site copyright and pages live; "For over 50 years" [read] | |

**Links to carry:** The Cousteau Society: who we are, <https://www.cousteau.org/know/who-we-are/>, operator (the current `/about-us/` redirects here). Add: Cousteau Society: Calypso, <https://www.cousteau.org/know/vessels/calypso/>, operator.
**Conclusion: CLEAR AFTER THE LISTED EDITS** (ownership claim, foundation).

## 19. deep

| Field | Claim | Verdict | Source | Replacement |
|---|---|---|---|---|
| curio | campus is a flooded quarry near Chepstow, on the England-Wales border | SUPPORTED | "a large flooded quarry at Tidenham, Gloucestershire, England, near to the border with Wales at Chepstow" <https://en.wikipedia.org/wiki/National_Diving_and_Activity_Centre> [read]; "flooded quarry at the former ... (NDAC) site in Tidenham" <https://www.theforester.co.uk/news/business/former-diving-centre-could-be-used-to-trial-underwater-living-515713> [read]; the quarry became DEEP Campus <https://divernet.com/scuba-news/secrets-out-uk-dive-site-now-deep-campus/> [read] | |
| lede | British ocean engineering company building habitats | SUPPORTED | "DEEP is an international ocean engineering company ... We design and operate subsea human habitats"; "Registered in England" <https://www.deep.com/press> [read]. It calls itself international. | |
| lede | Vanguard, pilot habitat, installed in the Florida Keys June 2026 | SUPPORTED | "installed in June 2026 at Tennessee Reef, Florida Keys National Marine Sanctuary" (same) [read] | |
| lede | Sentinel is a concept, not built | SUPPORTED | "Sentinel: A concept for living at depth for weeks" <https://www.deep.com/vanguard> [read] | |
| years, specs | founded 2021 | SUPPORTED (company's own statement) | "Founded 2021" <https://www.deep.com/press> [read]. The registered company on that page, 15105319, was incorporated 30 August 2023 <https://find-and-update.company-information.service.gov.uk/company/15105319> [read]; a later legal entity, not a contradiction of the brand's date. | |
| specs | Tidenham, near Chepstow, UK | SUPPORTED | "Deep Campus, A48, Tidenham, Chepstow, United Kingdom, NP16 7LQ" (same) [read] | |
| type, status | company, active | SUPPORTED | Companies House "Active" [read] | |

**Links to carry:** DEEP: press, <https://www.deep.com/press>, operator (opens). Replace "DEEP: Sentinel" (<https://www.deep.com/sentinel> now redirects to /vanguard-partnerships) with DEEP: Vanguard and Sentinel, <https://www.deep.com/vanguard>, operator. MIT Technology Review, November 2025, report (opens, about Vanguard).
**Conclusion: CLEAR THE MARK** (and fix the redirecting link).

## Summary

| Entry | Conclusion | Edit |
|---|---|---|
| whoi | CLEAR AFTER EDITS | curio: in service since 1964, not "deep sea since 1964" |
| noaa | CLEAR AFTER EDITS | curio: drop "deep" |
| ifremer | CLEAR | |
| jamstec | CLEAR | |
| tamu | CLEAR | add links; ship since sold for recycling |
| soi | CLEAR | |
| oet | CLEAR | |
| ioc | CLEAR | add links |
| oceanops | CLEAR AFTER EDITS | delete the "sample" sentence |
| pogo | CLEAR | member count is time-bound |
| navy | CLEAR | optional "about $250,000" |
| rs | CLEAR | |
| rn | CLEAR AFTER EDITS | "most of her guns" |
| scripps | CLEAR AFTER EDITS | yacht was not the first research vessel |
| osu | CLEAR | |
| sbma | CLEAR | |
| cousteau | CLEAR | |
| cousteausoc | CLEAR AFTER EDITS | drop "It owns Calypso"; not a "Foundation" |
| deep | CLEAR | replace redirecting link |

Counts: CLEAR THE MARK 13; CLEAR AFTER THE LISTED EDITS 6; KEEP THE MARK 0.

## Not checked

- Legal owner of Calypso today: no registry record read; sources conflict.
- US Navy history office pages (history.navy.mil) would not open (404 to curl, certificate error in the fetch tool), so the Navy's own $250,000 is [snippet] only. The figure rests on EBSCO.
- <https://www.noaa.gov> (link target) returned 403; not seen to open.
- JOIDES Resolution actually scrapped in 2026: Wikipedia only.
- POGO member list not counted against the "58" heading.
- DEEP's founding year rests on the company's own statement.
- No 2026 update on the Calypso restoration found.
- `pic` images and their rights, `org`/`kind` code values, and the `sample` flag's effect in the UI.
- Links added in the proposals were opened, except where noted; redistribution or terms of the linked sites were not checked.
