# The sources of the organization facts: review

> Independent review of [the source record for the organization facts](2026-12-25-organizations-facts-sources.md)
and of the citations in the 24 organization entries, 25 December 2026. Every cited page is opened again. Verdict:
two facts lose their citation until the owner decides (`fiu` `founded`, `cameron` `depth_reached`), and nine source
labels need a publisher and a title.

## Verdicts

The set holds 42 facts and no sourced single value: CONFIRMED 26, DERIVED 14, PARTIAL 0, WRONG 1, WEAK SOURCE 1,
UNREADABLE 0.

Every quote in the fact tables is on its page once spacing and curly quotes are normalised. The one exception to a
plain match is `oceanops` `run_by`: the source is a two-column PDF, and the quote is the left column read on its
own. It is there.

Against the committed files, only fact `sources`, the `sources` lists and two source entries differ (`ifremer` s2
and `scripps` s4, label and url). No value, label, key, lede, curio or relation differs, and no source is removed.
No fact cites a wiki.

Pages are read live, by a plain client. Archive copies are read where the file cites one.

## The table

| Entry, key | Verdict | What the page shows | Change |
|---|---|---|---|
| argo `since` | CONFIRMED | "Argo deployments began in 2000" | none |
| argo `countries` | CONFIRMED | "Each of the 30 countries that operate floats" | none |
| argo `floats` | CONFIRMED | "close to 4000 active floats" | none |
| cameron `solo_dive` | CONFIRMED | Woods Hole: "one-person submersible", "on March 26, 2012" | none |
| cameron `depth_reached` | WEAK SOURCE | a journal article: "10,908 m"; the partner: "35,756 feet (10,898 meters)" | 1 |
| cameron `partners` | CONFIRMED | "James Cameron, the National Geographic Society, and Rolex" | none |
| coriolis `since` | CONFIRMED | "Coriolis began in 2001 as a pilot program" | none |
| coriolis `founding_bodies` | DERIVED | "seven research institutes", six names and Shom listed | none |
| coriolis `data_centre` | CONFIRMED | "The French Argo Data Centre ... within Ifremer-Brest" | none |
| cousteau `led_by` | CONFIRMED | "(1910-1997)"; same page: "his expeditions aboard Calypso" | record 6 |
| cousteau `ship` | DERIVED | "discovered in Malta by Cousteau in 1950"; "In 1996 ... struck" | 3 |
| cousteausoc `founded`, `founder` | CONFIRMED | "Founded in 1973 by Captain Jacques-Yves Cousteau" | none |
| deep `founded` | CONFIRMED | DEEP: "Founded 2021" | none |
| deep `based_in` | DERIVED | "Registered Office: Deep Campus ... Tidenham, Chepstow" | none |
| fiu `founded` | WRONG | same page: "Florida International University was founded in 1969" | 2 |
| fiu `main_campus` | DERIVED | address "Miami, Florida 33199"; census place "Westchester CDP" | none |
| fiu `runs_aquarius_since` | CONFIRMED | "FIU stepped in to direct operations in 2013." | none |
| ifremer `based_in` | DERIVED | "L’Ifremer est l’institut français de recherche" | record 2 |
| ioc `based_in` | CONFIRMED | "The IOC Secretariat is located in Paris, France" | none |
| jamstec `based_in` | DERIVED | "Japan Agency for Marine-Earth Science and Technology" | none |
| navy `based_in` | DERIVED | "Owned by the U.S. Navy" | 4 |
| noaa `based_in` | DERIVED | "Washington, DC 20230" | 5 |
| oceanops `run_by` | CONFIRMED | "(WMO)- ... (IOC) Joint Centre ... (OceanOPS" | 6 |
| oceanx `launched` | CONFIRMED | "OceanX was launched in 2016"; a 2018 release announces the launch | none |
| oceanx `founders` | CONFIRMED | "Founded by Ray and Mark Dalio" | none |
| oet `based_in` | DERIVED | "headquarters in New London, CT", a page of 2019 | none |
| osu `oceanography_since` | CONFIRMED | "oceanography program begun in 1959" | 7 |
| osu `based_in` | DERIVED | "Corvallis, OR 97331-5503", the college's address | 7 |
| pogo `members`, `countries` | CONFIRMED | "58 Members in 34 Countries" | 8 |
| rn `based_in` | DERIVED | "The British Royal Navy" | 9 |
| rs `based_in` | CONFIRMED | "Carlton House Terrace London SW1Y 5AG" | none |
| sbma `based_in` | CONFIRMED | "PO Box 733, Rarotonga, Cook Islands", a postal address | none |
| scripps `founded` | CONFIRMED | "Since 1903" | none |
| scripps `based_in` | DERIVED | "La Jolla, CA 92093" | none |
| soi `based_in` | DERIVED | "Palo Alto, CA 94301" | 10 |
| tamu `based_in` | DERIVED | "College Station TX 77845 USA" | none |
| whoi `founded`, `based_in` | CONFIRMED | "Founded: 1930"; "Location: Woods Hole, Massachusetts" | 11 |
| whoi `ror`, `wikidata` | CONFIRMED | the registry record: `03zbnzt98`, `Q1404053` | none |

The numbers in the last column are those of the required changes; "record" points to the method recommendations.

The 14 verdicts the record calls derived hold as derivations. Twelve rest on one page. `fiu` `main_campus` chains
three: the locations page says the Maidique campus is the main one, the contact page gives its street address, and
the Census geocoder places that address in Westchester CDP. FIU itself writes "Miami" in the address. The campus
interior also falls in Westchester CDP when the geocoder is asked by coordinates (25.756 N, 80.375 W, a point this
review chooses). `ship` joins two sentences of one page; 1950 is the year Cousteau finds the ship, and the next
sentence has it bought and converted, with no year of its own.

## The disputes the brief names

- `fiu` `founded`. The cited page gives both: the founding bill is signed "into law in June 1965", and, further
  down, "Florida International University was founded in 1969 with Charles E. Perry as president". The record
  reports the law and the 1972 opening and misses the 1969 sentence. The operator states a different founding year,
  so the owner decides.
- `cameron` `depth_reached`. National Geographic, a partner in the dive, gives "35,756 feet (10,898 meters)", and
  Cameron's own account gives "Depth is 35,756 feet". The 10,908 m of the Oceanography article refers to the
  expedition's website; the archived copy of that site read here (18 January 2014) shows no figure for this dive.
  Guinness prints 10,908 m. The primary figure is 10,898 m, so the owner decides.
- `cameron` `solo_dive`. 26 March is the better-supported day: it is the local date, given by Woods Hole, by
  Cameron's log and by the expedition's site. Guinness's 25 March does not call for a change.
- `oceanx` `launched`. The operator's current page states 2016. Its release of 5 June 2018 announces the launch.
  The entry's text gives both dates. The citation stands.
- `deep` `founded`. DEEP states 2021, and Divernet reports a company "set up in Bristol in May 2021". The
  incorporation of 30 August 2023 is that of the registered company, not a statement of when DEEP begins. The
  citation stands.

## The curios

| Entry | Support | What the listed pages state |
|---|---|---|
| argo, cameron, coriolis, fiu, ioc, noaa | whole sentence | as the record quotes, or elsewhere on the same page |
| cousteau | whole sentence | "Co-invented in 1943"; "self-contained underwater breathing apparatus" |
| cousteausoc | whole sentence | s2: "the iconic ship sank in port"; "now undergoing repairs", undated |
| ifremer | whole sentence | s3, page header: "French oceanographic fleet operated by Ifremer" |
| navy | whole, weak | the price is on EBSCO only (s2), as the record says |
| oceanops, oceanx, oet, osu, pogo | whole sentence | as the record quotes |
| sbma | whole sentence | s2: "officers were given opportunities to serve as science leads" |
| scripps | whole sentence | s5 and s2: "newspaper magnate"; s3: first research vessel in 1907 |
| soi, tamu, whoi | whole sentence | as the record quotes |
| rs | whole sentence | s1: organized by the Royal Society; a "Royal Navy sailing vessel" |
| jamstec | part | the two ship pages sit on JAMSTEC's site; no sentence read says JAMSTEC runs Chikyu |
| deep | part | a flooded quarry at Tidenham, "near the English-Welsh border", not on it |
| rn | part | "converted", "removed 15 of its 17 cannons"; no page quoted says the ship is lent |

The record's curio table quotes less than the sentence needs for cameron (film director), coriolis (Brest),
cousteau (swim free), ifremer (runs), sbma (staff, plural) and scripps (newspaper owner, research vessel).

## Required changes

1. `content/organization/cameron.json`, fact `depth_reached`: set `"sources": []`. Keep source s6 in the list.
2. `content/organization/fiu.json`, fact `founded`: set `"sources": []`. Keep source s5 in the list.
3. `content/organization/cousteau.json`, source `s4`: set `"label": "The Cousteau Society: Calypso"`. In
   `content/organization/cousteausoc.json`, source `s2`: set the same label.
4. `content/organization/navy.json`, source `s6`: set `"label": "NOAA Ocean Exploration: HOV Alvin"`.
5. `content/organization/noaa.json`, source `s5`: set
   `"label": "USAGov: National Oceanic and Atmospheric Administration (NOAA)"`.
6. `content/organization/oceanops.json`, source `s2`: set `"label": "OceanOPS: 5-Year Strategic Plan"`.
7. `content/organization/osu.json`, source `s2`: set
   `"label": "Oregon State University, College of Earth, Ocean, and Atmospheric Sciences: About"`.
8. `content/organization/pogo.json`, source `s1`: set `"label": "POGO: Members"`.
9. `content/organization/rn.json`, source `s1`: set
   `"label": "National Oceanography Centre: The Challenger Expedition"`.
10. `content/organization/soi.json`, source `s5`: set `"label": "Schmidt Ocean Institute: Contact Us"`.
11. `content/organization/whoi.json`, source `s4`: set
    `"label": "Woods Hole Oceanographic Institution: Who We Are"`.
12. The record: change the `fiu` `founded` and `cameron` `depth_reached` rows to `differs`; add the 1969 sentence
    to Disagreements; replace "None: all 42 facts have a source" with "None" and say that two facts are left
    without a citation because their sources disagree.

## For the owner

| Fact | File | Sources give | Choice |
|---|---|---|---|
| fiu `founded` | 1965 | law signed June 1965; "founded in 1969"; opens 14 September 1972 | which year |
| cameron `depth_reached` | 10,908 m | 10,898 m (35,756 ft, partner and pilot); 10,908 m (journal, Guinness) | figure |

The choice for FIU also touches `years` ("1965–") and the second sentence of `about`; the choice for Cameron
touches `about`. A release refuses a fact without a source, so both wait for the decision.

## Method recommendations

1. Read a cited page to its end. The 1969 sentence stands a few lines below the quoted one.
2. `ifremer` `based_in`: the cited page also says, in English, "As France's only public institute entirely
   dedicated to marine science". Quote that.
3. `scripps` s4: the live library address answers this review's plain client with the PDF, not a bot check. The
   archive copy also opens, so the file may keep it; the record should say the refusal is not constant.
4. `ifremer` s2: the correction is right; the live address lands on the home page.
5. `deep`, `jamstec`, `rn` curios: find a sentence for "on the border", for JAMSTEC running Chikyu, and for the
   loan of the ship, or record each as unsupported in that part.
6. `cousteau` `led_by`: add "With his expeditions aboard Calypso and Alcyone" to the record, since the dates alone
   do not tie the man to the team.

## Not covered

- `https://www.noaa.gov` (`noaa` s1) answers 403 to a plain client. No fact or curio quote rests on it, and no
  archive copy is read. The record says every listed address answers 200; this one does not for this review.
- Ledes and `about` texts are not checked sentence by sentence.
- Listed sources that neither a fact nor a curio cites are fetched and not read through.
- Long documents (the FY24 annual report, the Ocean Decade summary, the OceanOPS plan, the Scripps timeline) are
  searched for the relevant words and years, not read end to end.
- Scanned pictures and figures on the pages are not examined.
- A search for a live FIU page that states 1965 as the founding year finds two addresses that answer 404; the
  search results' other FIU pages are not all opened.
