# The sources of the species facts: review

> Independent review of [the source record for the species facts](2026-12-25-species-facts-sources.md) and of the
citations in the seven species entries, 25 December 2026. Every cited page is opened again. Verdict: the diff is
sound in shape and no citation is about the wrong thing; one citation comes out, two move to a better page, and three
facts left unsourced can be cited as they stand.

## Verdicts

The 33 cited facts and 7 scientific names give 40 citations: CONFIRMED 27, DERIVED 11, PARTIAL 2, WRONG 0, WEAK
SOURCE 0, UNREADABLE 0. Six facts name no source.

Every cited page opens to a plain client. The two PLOS ONE pages are also read as XML. Every quote in the record is
on the page it is given for. One differs by a character: the humpback krill sentence reads "high-fidelity", and the
record prints "highfidelity", a line-break artefact of the PDF text.

Only fact `sources`, the `sources` lists and the seven `scientific_name` sources differ from the committed files. No
value, label or key differs, and no listed source is removed or edited.

## The table

| Entry | Key | Verdict | What the page shows | Change |
|---|---|---|---|---|
| blue-whale | scientific_name | CONFIRMED | "Status accepted", species | none |
| blue-whale | average_adult | CONFIRMED | "average body length (23 m)", "∼70,000 kg" | none |
| blue-whale | food | CONFIRMED | "They feed almost exclusively on krill" | none |
| blue-whale | status | CONFIRMED | "listed as endangered under the Endangered Species Act" | none |
| blue-whale | eastern_north_pacific | CONFIRMED | "an estimate of 1,898 (CV=0.085) whales", 2015-2018 | none |
| blue-whale | song | CONFIRMED | "decreasing since first recorded in the 1960s"; "31% lower" | none |
| gray-whale | scientific_name | CONFIRMED | "Status accepted" | none |
| gray-whale | length | DERIVED | "grow to about 49 feet" (14.9 m); "42 to 49 feet" | none |
| gray-whale | weight | DERIVED | "approximately 90,000 pounds" (40.8 t) | none |
| gray-whale | eastern_north_pacific | DERIVED | "about 17,750"; doubt from "exceed expected growth rates" | none |
| gray-whale | calf_at_birth | DERIVED | "14 to 16 feet" (4.3-4.9 m) | none |
| humpback-whale | scientific_name | CONFIRMED | "Status accepted" | none |
| humpback-whale | adult | DERIVED | "grow to about 15 metres, and 40 tonnes"; "up to" is a reading | none |
| humpback-whale | status | CONFIRMED | Oceania stocks "are still listed as 'Endangered'" (IUCN) | none |
| humpback-whale | calf_at_birth | DERIVED | "about 13 to 16 feet" (4.0-4.9 m) | none |
| humpback-whale | oceania_whales | DERIVED | "about 6,404 ... in 2015", rounded | none |
| humpback-whale | food | PARTIAL | Southern Hemisphere only; the species also eats small fish | 1 |
| marine-iguana | scientific_name | CONFIRMED | "Status accepted" | none |
| marine-iguana | lives | CONFIRMED | "endemic to the Galápagos Archipelago" | none |
| marine-iguana | eats | CONFIRMED | "red and green algae"; "red Gelidium ... green Ulva" | none |
| marine-iguana | dives | CONFIRMED | "dive for algae (2–30 m depth" | none |
| marine-iguana | status | CONFIRMED | "Vulnerable", "11 subspecies"; the list names eleven | none |
| marine-iguana | numbers | CONFIRMED | "between 37,000 and 280,000"; "only very rough estimates" | none |
| orca | scientific_name | CONFIRMED | "Status accepted"; see below | none |
| orca | southern_residents | CONFIRMED | "76 individuals" on 1 July 2026 | none |
| orca | diet | CONFIRMED | Chinook "important prey item year-round", about 50% to nearly 100% | none |
| orca | pods | CONFIRMED | J 27, K 15, L 34 | none |
| orca | status | DERIVED | two pages: US "November 18, 2005"; Canada "in 2003" | none |
| sardine | scientific_name | CONFIRMED | "Status accepted" | none |
| sardine | run_fish | CONFIRMED | "mean CL of 17.4 cm" | none |
| sardine | age | PARTIAL | true of fish caught on the run; the label "Age" reads as the species | owner |
| sardine | water | CONFIRMED | "temperatures of 13-22°C"; papers put the upper limit lower | owner |
| sardine | share_on_the_run | CONFIRMED | "only a small portion (<10%)" | none |
| scalloped-hammerhead | scientific_name | CONFIRMED | "Sphyrna lewini (Griffith & Smith, 1834)", accepted | none |
| scalloped-hammerhead | length | DERIVED | "Maximum total length at about 4.2 m" | none |
| scalloped-hammerhead | iucn | CONFIRMED | "assessed globally as Critically Endangered" | none |
| scalloped-hammerhead | eats | DERIVED | "teleost fishes"; "squid, octopus"; "stingrays" | none |
| scalloped-hammerhead | young | CONFIRMED | "litter sizes of 15–31"; a better page is already listed | 2 |
| scalloped-hammerhead | range | DERIVED | read from a sentence about where declines occur | 2 |
| scalloped-hammerhead | taxonomy | CONFIRMED | the four ranks in the classification block | none |

## The cases to look at hardest

- **humpback-whale `food`: the citation does not carry the value for this entry.** The paper (s16) is about Southern
  Hemisphere breeding populations. It samples Brazil, western and eastern Australia, New Caledonia and Colombia, not
  French Polynesia. New Caledonia belongs to the Oceania stock, so the paper does speak for part of the region. The
  fact has no hemisphere, and NOAA (s15) says "krill) and small fish" of the species. The Antarctic Program (s14) says
  "krill of various kinds" and small fish and plankton on migration. Seyboth and others (s3) state that "Antarctic
  krill is the main prey item in the diet of Southern Hemisphere humpback whales".
- **humpback-whale `adult`: accept.** 15 m and 40 tonnes is the size the whales grow to; NOAA's "Up to about 60 feet"
  (18 m) is a maximum. "up to 40 t" agrees with NOAA's "Up to about 40 tons".
- **scalloped-hammerhead `length`: accept.** FAO gives 4.2 m, FishBase 430 cm, the listing proposal 370-420 cm. NOAA
  prints "Up to 11 feet" (3.4 m), and the Florida Museum gives 219-346 cm with reports up to 430 cm. "About 4 m" is
  the fair reading.
- **scalloped-hammerhead `young`: accept, on FAO.** The FAO guide (s19) has "Number of young 15 to 31 per litter", and
  FishBase prints the same range first. FishBase also gives 13-23 and 12-41, and the Florida Museum 12-41 embryos.
- **The listing proposal (s14).** It is a government's secondary account. FAO states litter and range directly:
  "Essentially circumglobal in coastal warm temperate and tropical seas." The IUCN category stays on s14.
- **sardine `water`: keep, and the owner decides.** Teske and others say "normally constrained to an SST of <20°C"
  with warmer water possible on the run; Fitchett and others call 21 °C the maximum. SANBI's range is where sardines
  occur, which is a different measure from a limit. The SANBI sentence cites van der Lingen and others (2006) after
  its second clause, so "cites no study for the temperature range" in the record is not certain.
- **The derived facts.** Gray length, weight and calf; humpback adult, calf and Oceania count; hammerhead length, eats
  and range: the arithmetic in the record holds. This review also counts gray `eastern_north_pacific` and orca
  `status` as derived, because each combines two pages.

## The six unsourced facts

| Entry | Key | A correct value and source | Recommendation |
|---|---|---|---|
| blue-whale | length | 27 m is right for the North Atlantic and North Pacific (s1, "about 90 feet") | owner |
| gray-whale | round_trip | the value is the range of s1 and NOAA's eastern North Pacific page | change 3 |
| gray-whale | calves | the value is that of the 2026 memorandum, NMFS-SWFSC-742 | change 4 |
| marine-iguana | largest_males | s4 states both ends; 900 g (s3) rounds to "about 1 kg" | change 5 |
| scalloped-hammerhead | depth | 0 to about 1,240 m, not 0-275 m | owner |
| scalloped-hammerhead | cites | listed March 2013, in force 14 September 2014 | owner |

The three place citations that the record declines to copy are sound:

- **gray-whales `round_trip`.** 10,000 miles is 16,100 km, 12,000 miles is 19,300 km and 14,000 miles is 22,500 km.
  Each end of the value is on a cited page. The two NOAA pages differ on the typical trip, and the value states a range.
- **gray-whales `calves`.** The memorandum gives 89 for 2026 and "median = 60" for 2025, and calls 2025-2026 "the
  lowest recorded in the time series", which starts in 1994. The 85 on older NOAA pages is the earlier estimate for
  2025, which the memorandum replaces.
- **marine-iguanas `largest_males`.** Vitousek and others give "1 kg on the island of Genovesa to 12 kg on southern
  Isabela Island". The 900 g of Wikelski and Nelson is not a conflict with "about 1 kg".

## Scientific names

All seven WoRMS records are the accepted species, and each label matches its page. The orca entry is about the
Southern Residents, and the species name is right for them. The Society for Marine Mammalogy's list, version of April
2026, keeps them in *Orcinus orca* and treats resident killer whales provisionally as the subspecies *O. o. ater*.
Morin and others (2024) propose the species *O. ater*, which the list does not adopt. No change is needed. The list is
at <https://marinemammalscience.org/science-and-publications/list-marine-mammal-species-subspecies/>.

## Required changes

Each change is in `content/species/`.

1. `humpback-whale.json`: set fact `food` `sources` to `[]`. Keep s16 in the `sources` list.
2. `scalloped-hammerhead.json`: set fact `young` `sources` to `["s19"]` and fact `range` `sources` to `["s19"]`.
3. `gray-whale.json`: add source `{"id": "s24", "label": "NOAA Fisheries: gray whales in the eastern North Pacific",
   "url": "https://www.fisheries.noaa.gov/west-coast/science-data/gray-whales-eastern-north-pacific", "kind":
   "source"}` and set fact `round_trip` `sources` to `["s1", "s24"]`.
4. `gray-whale.json`: add source `{"id": "s25", "label": "Eguchi, Lang and Weller 2026, NOAA-TM-NMFS-SWFSC-742: gray
   whale calf production 1994–2026", "url":
   "https://library.oarcloud.noaa.gov/noaa_documents.lib/NMFS/SWFSC/TM_NMFS_SWFSC/NOAA-TM-NMFS-SWFSC-742.pdf",
   "kind": "source"}` and set fact `calves` `sources` to `["s25"]`.
5. `marine-iguana.json`: set fact `largest_males` `sources` to `["s4"]`.

The record follows the files. Its humpback `food` verdict reads "differs"; its quote reads "high-fidelity"; its gray
whale and marine iguana rows and notes follow changes 3 to 5.

## Facts for the owner's decision

1. **humpback-whale `food`** (file: "Antarctic krill"; NOAA: krill and small fish). Either "Antarctic krill (Southern
   Hemisphere)" with `["s16", "s3"]`, or "krill and small fish" with `["s15"]`.
2. **blue-whale `length`** (file: "to about 27 m"; NOAA: 90 feet in the north, "Up to 110 feet", 33.5 m, in the
   Antarctic). Either "to about 27 m (Northern Hemisphere)" with `["s1"]`, which matches the lede, or both figures.
3. **scalloped-hammerhead `depth`** (file: "0–275 m"). Sources: 275 m (FAO for the family, the Florida Museum as a
   record), 1,043 m (FishBase), "over 1200 m" (s14), "a species record deep dive to 1240 m" (Anderson and others
   2022). The value "0 to about 1,240 m" takes `["s14", "s22"]`, with the source `{"id": "s22", "label": "Anderson et
   al. 2022, Journal of Fish Biology: a species-record deep dive", "url":
   "https://pmc.ncbi.nlm.nih.gov/articles/PMC9545296/", "kind": "source"}`.
4. **scalloped-hammerhead `cites`** (file: "Appendix II since 2013"). UN News: "taken by Parties on 14 March 2013, but
   the entry into effect was delayed until 14 September 2014". "Since 2013" is the date of the decision, not of the
   listing in force. The value "Appendix II since 2014" takes the source `{"id": "s23", "label": "UN News, September
   2014: new shark protections go into effect", "url": "https://news.un.org/en/story/2014/09/477342", "kind":
   "source"}`. The `s22` and `s23` ids assume that both changes are made.
5. **sardine `water`** (file: "13 to 22 °C"; papers: normally under 20 °C, 21 °C maximum). The citation is sound for
   where sardines occur.
6. **sardine `age`** (file: "mostly 1 to 3 years"). The source describes fish of the KwaZulu-Natal run. A label such
   as "Age on the run" says so. SANBI says sardines "can live up to six or eight years".

## Method

- **A species fact carries its scope.** A figure for one hemisphere, stock or catch is not the species' figure. The
  label or value names the scope, or the citation waits.
- **A range across pages is not a disagreement** when each end is printed on a cited page and the pages do not
  contradict the range. The place and species sets then treat the same value the same way.
- **The strongest page already listed is used first.** The FAO guide is in the hammerhead entry and states two facts
  that the entry takes from a listing proposal.
- **A depth or size "record" needs a search for the current record.** A compilation's figure is often decades old.

## Not covered

- cites.org answers 403: the CoP16 proposal and the CITES listing pages are not read.
- The IUCN Red List is not opened for any category.
- The primary studies behind FAO, FishBase, the Florida Museum and the SANBI page are not read.
- Long documents (the stock assessment, the gray whale memorandum, the listing proposal, the Frontiers review, the
  diet, genetics and iguana papers) are searched by words, numbers and units and read around the hits, not end to end.
- The CMS Word file is read as extracted text; its tables and figures are not viewed. No PDF figure is viewed.
- Listed sources that no fact cites, the ledes, curios, `about` texts and place facts other than the three above are
  not reviewed. One thing seen in passing, for the places review: NOAA's Southern Resident page gives a peak of "97
  animals in 1996", where the place fact `first_count` says 98 in 1995 and cites another page.
