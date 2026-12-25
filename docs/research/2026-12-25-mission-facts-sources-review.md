# The sources of the mission facts: review

> Independent review of [the source record for the mission facts](2026-12-25-mission-facts-sources.md) and of the
citations in the eleven mission entries, 25 December 2026. Every cited page is opened again. Verdict: the diff is
sound in shape; nine changes are needed before it ships.

## Verdicts

The 37 facts and the 18 cited years give 55 citations: CONFIRMED 43, DERIVED 6, PARTIAL 2, WRONG 2, WEAK SOURCE 2,
UNREADABLE 0. The 37 count includes ex2605 `deepest`, which names no source and is judged DERIVED. Four `end_year`
fields are null (argo, go-ship, ocean-decade, ocean-drilling); all four missions are running, and `ocean-decade`
declares 2030 as its end.

Every quote in the record that comes from a text page is on that page word for word, after spacing and curly quotes
are normalised. The six Corliss quotes are from a scan; they match the page images (printed pages 1073 and 1074). No
quote is paraphrased or assembled.

Only fact `sources`, the `sources` list, `start_year` and `end_year` differ from the committed files. No value, label
or key differs, and no listed source is removed. No fact or year cites a wiki. The `sources` list of `conshelf-two`
holds one Wikipedia entry (s6, kind `pointer`) that predates this work and that no fact cites.

Pages read live, except where the table says otherwise. The Canadian Encyclopedia and oscars.org refuse a plain
client (403); both open through a fetch tool, and both archive copies (30 May 2024 and 14 December 2025) carry the
passage.

## The table

`start` and `end` are the year fields. "About" marks no verdict by itself; a rounded or converted number does.

| Mission | Key | Verdict | What the page shows | Change |
|---|---|---|---|---|
| argo | since | CONFIRMED | "Argo deployments began in 2000" | none |
| argo | floats | CONFIRMED | "close to 4000 active floats" | none |
| argo | nations | CONFIRMED | "Each of the 30 countries that operate floats" | none |
| argo | start | CONFIRMED | "Argo deployments began in 2000" | none |
| challenger | when | CONFIRMED | "on Dec. 21, 1872"; "Spithead on May 24, 1876" | record the 7 December departure |
| challenger | distance | DERIVED | "68,890 nautical miles (127,580 km)", rounded to 127,600 | none |
| challenger | deepest_sounding | WEAK SOURCE | "4,475 fathoms, or 8,184 m", 23 March 1875; a records publisher | change 9 |
| challenger | route | CONFIRMED | "in the Atlantic, Southern, Indian and Pacific oceans" | none |
| challenger | start, end | CONFIRMED | "the Challenger Expedition (1872–76)" | none |
| conshelf-two | when | WEAK SOURCE | s4: "Du 12 juin au 23 juillet"; an anonymous enthusiast page | change 4 |
| conshelf-two | depth | DERIVED | s2: 10 m and 30 m; s3: 10 m and "15 mètres plus bas" | change 3 |
| conshelf-two | lived_below | CONFIRMED | "five aquanauts lived and worked for a month"; "two divers for a week" | none |
| conshelf-two | where | CONFIRMED | "Sha'ab Rūmi ... 25 miles northeast of Port Sudan"; a caption places the port in Sudan | none |
| conshelf-two | film | PARTIAL | "released in 1964", "World without Sun"; no tie to Conshelf | change 2 |
| conshelf-two | start, end | CONFIRMED | "Conshelf II: The Starfish House (1963)" | none |
| deepsea-challenge | when | CONFIRMED | "on March 26, 2012" | none |
| deepsea-challenge | crew | CONFIRMED | "a one-person submersible", "piloted by James Cameron" | none |
| deepsea-challenge | place | CONFIRMED | "to Challenger Deep" | none |
| deepsea-challenge | start, end | CONFIRMED | "on March 26, 2012" | none |
| ex2605 | when | CONFIRMED | "conducted from 19 July to 13 August 2026" | none |
| ex2605 | dives | DERIVED | s1 lists Dive 01 to 14, Dive 10 "(Dive Aborted)"; s7: Dive 05 never reached the seafloor | none |
| ex2605 | mapped | CONFIRMED | "52,569 square kilometres of seafloor were mapped" | none |
| ex2605 | deepest | DERIVED | unsourced; Dive 07: "5,714-5,718 meters", the deepest range of the dive pages | change 7 |
| ex2605 | samples | CONFIRMED | "Almost 500 biological, water, sediment, and geological samples" | none |
| ex2605 | start, end | CONFIRMED | "conducted from 19 July to 13 August 2026" | none |
| galapagos-vents | when | CONFIRMED | "In February and March of 1977" | none |
| galapagos-vents | depth | CONFIRMED | "2.5-kilometer-deep axis"; Fig. 1: "about 2500 m" | none |
| galapagos-vents | alvin_dives | CONFIRMED | "a series of 24 dives" | none |
| galapagos-vents | photos_by_angus | CONFIRMED | "about 70,000 color photographs" | none |
| galapagos-vents | start, end | CONFIRMED | "In February and March of 1977" | none |
| go-ship | since | CONFIRMED | "was initiated in 2007" | change 8 (label) |
| go-ship | method | CONFIRMED | "a network of globally sustained hydrographic sections" | none |
| go-ship | start | CONFIRMED | "was initiated in 2007" | none |
| ocean-decade | when | CONFIRMED | "(2021-2030)" | none |
| ocean-decade | coordinated_by | CONFIRMED | "Intergovernmental Oceanographic Commission (IOC) to coordinate" | none |
| ocean-decade | start | CONFIRMED | "(2021-2030)" | none |
| ocean-drilling | since | WRONG | s3 dates the ship's acceptance to 1968 and the start of the project's Phase I to 1966 | change 1 |
| ocean-drilling | platforms | DERIVED | "Japan (Chikyu) and ECORD (MSP)"; the page does not expand "MSP" | none |
| ocean-drilling | before | CONFIRMED | "utilized the drillship Glomar Challenger"; "JOIDES Resolution began operations" | none |
| ocean-drilling | start | WRONG | "DSDP accepted the ship on August 11, 1968" is about a ship | change 1 |
| titanic-1985 | found | CONFIRMED | "Just after 1:00 a.m. on September 1, 1985" | change 5 (url) |
| titanic-1985 | depth | CONFIRMED | "about 12,500 feet (3,800 meters)" | none |
| titanic-1985 | dives_in_1986 | DERIVED | one WHOI page: "twelve dives"; another: "11 dives" | none |
| titanic-1985 | start | PARTIAL | s6 dates the discovery, not the start of the expedition | change 5 |
| titanic-1985 | end | CONFIRMED | "returned to Woods Hole July 28, 1986" | none |
| trieste | when | CONFIRMED | "On 23 January 1960", then the account of that day's dive | change 6 (url) |
| trieste | crew | CONFIRMED | "Lieutenant Don Walsh, and the pilot ... Jacques Piccard" | none |
| trieste | place | CONFIRMED | "bottom of Challenger Deep"; "reached the bottom" | none |
| trieste | start, end | CONFIRMED | "On 23 January 1960" | none |

## The cases the record marks as composite or leaves open

- **conshelf-two `when`: accept the value, not the citation.** It is not a composite: s4 alone states both months and,
  in its title, the year. The same page also says "de mai à aout" and a return to port on 15 August, which the record
  omits. Cousteau's own article has a diary entry of 21 June ("We've been down for a week") and speaks of July, so it
  supports both months and belongs beside s4.
- **conshelf-two `depth`: accept after change 3.** "25–30 m" is a range across disagreeing sources. With s4 cited,
  10, 25 and 30 are each printed on a cited page. Cousteau's article gives 36 and 90 feet (about 11 and 27 m).
- **ex2605 `dives`: accept.** All fourteen NOAA daily pages are read. Only Dive 05 and Dive 10 end before the
  seafloor. The leg 1 report (s5) also says "One dive was aborted".
- **titanic-1985 `dives_in_1986`: accept.** The value states a disagreement between two pages of one institution, and
  both are cited.
- **challenger `distance`: accept.** 127,580 km rounds to "about 127,600 km"; The Canadian Encyclopedia gives
  127,663 km, which also rounds near it.
- **challenger `route`: accept.** The cited sentence names all four oceans. Royal Museums Greenwich names three.
- **conshelf-two `where`: accept.** The reef, the port and the country are all on the page, not in one sentence.
- **ex2605 `deepest`: cite it.** The entry accepts a count assembled from a list and a dive page; the maximum of the
  dive ranges is the same kind of reading. Dive 05 and Dive 10 never reach the bottom, Dive 04 starts at 2,900 m and
  climbs, and no other dive range passes 5,718 m. The deepest sample in the leg 1 report is 5,716 m.

## Required changes

Each change is in `content/mission/`. New source ids are the next free ones in their file.

1. `ocean-drilling.json`: set fact `since` `sources` to `["s6"]` and `start_year.sources` to `["s6"]`. s6 says DSDP
   "started operations in 1968".
2. `conshelf-two.json`: add source `{"id": "s7", "label": "BFI: 5 highs and lows from the deep-sea adventures of
   Jacques Cousteau", "url": "https://www.bfi.org.uk/lists/five-jacques-cousteau-best-moments-films", "kind":
   "report"}` and set fact `film` `sources` to `["s5", "s7"]`. The page heads an entry "World without Sun (Le Monde
   sans soleil, 1964)" and names the "Conshelf Two seabase".
3. `conshelf-two.json`: set fact `depth` `sources` to `["s2", "s3", "s4"]`. s4 prints "- 25 mètres".
4. `conshelf-two.json`: set fact `when` `sources` to `["s4", "s1", "s2"]`. Set the label of s3 to
   "Équipe Cousteau: Les expériences Précontinent I, II & III", the publisher the page names in its title.
5. `titanic-1985.json`: set `start_year.sources` to `["s1", "s6"]` (s1: "The first phase started on July 1, 1985").
   Set the url of s1 to
   `https://www.whoi.edu/ocean-learning-hub/ocean-topics/ocean-human-lives/underwater-archaeology/rms-titanic/1985-discovery-of-rms-titanic/`,
   where the listed address redirects.
6. `trieste-challenger-deep.json`: set the url of s2 to
   `https://web.archive.org/web/20230206005014/https://www.history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-041/h-041-6.html`.
   The listed address holds only a year and redirects to this capture; the live Navy address answers 404.
7. `ex2605.json`: add source `{"id": "s8", "label": "NOAA Ocean Exploration: Dive 07, Sawtooth Abyss (Take 2)",
   "url": "https://oceanexplorer.noaa.gov/ex2605-dailyupdates-jul27/", "kind": "operator"}` and set fact `deepest`
   `sources` to `["s8", "s1"]`. Set the label of s4 to "Seabed Minerals Authority: Cook Islands–U.S. science
   partnership delivers new maps, samples and deep-ocean knowledge".
8. `go-ship.json`: set the label of s3 to "Oceanography: PMEL's Contribution to Observing and Analyzing Decadal Global
   Ocean Changes Through Sustained Repeat Hydrography".
9. `challenger-expedition.json`: add source `{"id": "s8", "label": "University of Edinburgh: The first Challenger",
   "url": "https://impact.ed.ac.uk/research/climate-environmental-crisis/the-first-challenger/", "kind": "report"}` and
   set fact `deepest_sounding` `sources` to `["s8", "s6"]`. The university page prints "4,475 fathoms (26,850 ft;
   8,184 m)"; s6 stays for the year. Royal Museums Greenwich is not a substitute: it prints 8,183 m.

The record follows the files, and its "Disagreements" section gains two lines: Royal Museums Greenwich has HMS
Challenger leave Sheerness on 7 December 1872, where the fact gives the 21 December sailing from Portsmouth; and
Passion Calypso gives both "12 juin au 23 juillet" and "de mai à aout".

## Method

- **A year needs a sentence about the mission.** The quoted sentence names the mission or programme and says that it
  begins or ends. A ship's acceptance, a discovery date or a publication span does not qualify. This rule prevents the
  drilling error and the Titanic start year.
- **The whole page is read, not the matched sentence.** A script that finds a quote cannot see the other date on the
  same page. Every other date, depth and count on a cited page is compared with the value. This rule surfaces the 1966
  contract, the "de mai à aout" line and the 7 December departure.
- **A fact that ties a thing to a mission needs the tie on a cited page.** An awards list proves a film's year and
  title, not that it is this mission's film.
- **A composite names its operation.** The record states "range", "count", "maximum", "rounded" or "converted", and
  each number that enters the operation is printed on a cited page. One rule then covers `dives`, `depth` and
  `deepest`.
- **A records, enthusiast or anonymous page is never the only source** where an institution or a participant covers
  the same fact.
- **The url is the address that answers**, with a full timestamp for an archive copy, and the label carries the
  page's own title and publisher.

## Not covered

- Every cited page is opened. oscars.org and The Canadian Encyclopedia are read through a fetch tool and archive
  copies, not by a plain client.
- The Corliss paper is checked on the pages that carry the quotes; the rest of the paper is not read.
- The National Geographic article is read as served to a plain client; whether a browser shows it behind a paywall is
  not checked.
- No Challenger Report narrative page for the 1875 sounding is read.
- No primary source for the start and end days of Conshelf Two is found.
- The unifrance page on the film refuses (403); the Turner Classic Movies address returns a home page.
- Sources that no fact or year cites, the story beats, ledes, cards and relations are outside this review, apart from
  the two ex2605 leg reports, read for dive aborts and depths.
