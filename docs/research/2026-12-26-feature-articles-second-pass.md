# Feature articles: the second pass

Seven feature articles are read here in place by a reviewer who did not write their changes, as row D109 of the
[owner's decisions](../wip/2026-12-24-owner-decisions.md) asks. 26 December 2026. The starting points are the
[confirmation record](2026-12-25-feature-articles-review-confirmation.md), the
[prose alignment proposal](2026-12-25-prose-alignment-proposal.md), its
[review](2026-12-25-prose-alignment-proposal-review.md) and each article's first review.

## Verdict

None of the seven is marked reviewed: each has at least one sentence that has to change. No content file is changed.
There are fifteen required changes, and each is a replacement of one sentence.

| Article | Items checked | Holds | Drifted | Wrong | Required changes | Marked |
|---|---|---|---|---|---|---|
| `sardine-run` | 26 | 24 | 2 | 0 | 2 | no |
| `blue-whales` | 19 | 16 | 3 | 0 | 3 | no |
| `gray-whales` | 17 | 15 | 2 | 0 | 2 | no |
| `southern-residents` | 13 | 12 | 1 | 0 | 1 | no |
| `galapagos-hammerheads` | 9 and the new section | 7 | 2 | 0 | 3 | no |
| `humpbacks-polynesia` | 29 | 27 | 2 | 0 | 2 | no |
| `marine-iguanas` | 12 | 10 | 2 | 0 | 2 | no |

HOLDS means the wording says what the review asked and what the source says. DRIFTED means it says more, less or
other than that, or the edit leaves the sentence broken or at odds with its neighbour. A sentence of a place entry is
counted with its article. An item is one sentence, or one field or cut of a place entry.

## The three added statements

All three have a source, and each source is now in its place entry's list. None is cut.

| Statement | Source opened | What it says | Result |
|---|---|---|---|
| Humpback tooth scars: "many whales carry tooth scars, most picked up young" | s20, Capella and others 2018, abstract | "11.5% of adults and 19.5% of calves had rake marks"; the marks "were most probably acquired when whales were calves". The sample is from the eastern South Pacific and the Antarctic Peninsula | keep |
| Western gray whales feed off Sakhalin | s27, US Marine Mammal Commission page | "Summer, fall feeding grounds at Sakhalin Island, Russia" | keep, reworded (gray whales, change 2) |
| Iguanas died again in 2024 | s23, Galapagos Conservation Trust, 26 November 2024 | On Española, May 2024: "dead iguanas along the coast and many adult individuals looking small and malnourished", with "many healthy juvenile iguanas" | keep, reworded (iguanas, change 2) |

## The Greatest Shoal (`sardine-run`)

| Sentence | Source read | Verdict |
|---|---|---|
| Beach-seine crews there row or motor a net round a shoal | s3, review's wording | HOLDS |
| 16 June about 23.5 °C; 18 June quiet; 22 June "in limbo"; scientist | s12 | HOLDS |
| We found no report of how the season ended | a statement of our search | HOLDS |
| Most early winters (dek) | review | HOLDS |
| Most early winters (second paragraph) | review | HOLDS |
| Farther north, past Mdoni, the sightings crowd the shore | s18, abstract | HOLDS |
| Most nitrogen goes south again; what stays is comparable | s21, abstract | HOLDS |
| Which suggests the sardines are not going for food | s17, abstract | HOLDS |
| Eggs "appeared" off Park Rynie every June | s8, abstract | HOLDS |
| "would settle it" cut | review | HOLDS |
| A first-arrival date for most years | s27 | HOLDS |
| 10 June, then 22 June, in a series ending 2012 | s27 | HOLDS |
| A delay of 1.3 days a decade, short of significance | s27, p = 0.07 | HOLDS |
| In 2022 about 25 permits were issued for it each year | s10 | DRIFTED: one year and "each year" in one sentence |
| In those years eggs appeared suddenly every June | s8 | DRIFTED: "those years" now points at 1946 to 2012, the newspapers' span; the eggs are 1987 to 2007 |
| About 17 to 18 million rand | s24, abstract: "could amount to R17–18 million" | HOLDS |
| A pilchard herpesvirus, not previously reported | s13 | HOLDS |
| Fishing paused 31 October, resumed 5 November | s16 | HOLDS |
| Survey began 19 November to set 2027 limits | gov.za statement of 24 November 2026 | HOLDS |
| What this means for the run of May 2027 | review | HOLDS |
| Place: fact "2026" | s15, s16 | HOLDS |
| Place: month 4, phase "Gathering", Bank point | review (no source for them) | HOLDS |
| Place: month 6 | s18, s27 | HOLDS |
| Place: month 7 | s27 | HOLDS |
| Place: Durban lit in June and July | s27 | HOLDS |
| Place: data, the OBIS and GBIF clause cut | review | HOLDS |

Required changes to `content/feature-article/sardine-run.json`:

1. Present: `In 2022 about 25 permits were issued for it each year.`
   Replacement: `A report of 2022 put the number issued for it at about 25 a year.`
   Source: s10, "around 25 beach-seine permits issued annually for sardines in KZN", in a volume dated 2022.
2. Present: `In those years eggs appeared suddenly at Park Rynie every June and lasted until early summer.`
   Replacement: `From 1987 to 2007 eggs appeared suddenly at Park Rynie every June and lasted until early summer.`
   Source: s8, weekly collections from 1987 to 2007.

Catalogue: no sentence states a number, date or season other than the sourced facts of the place or of `sardine`.

Blockers:

- Text: the two above.
- Drawings: the first review says of `plate-sardine` that "the pale belly and flank are semi-transparent from
  background removal, so on a dark background it looks holed and speckled". It is not among the drawings being remade.
- Other: the place lede still says "Each early winter" where the article says "Most early winters". The statement of
  24 November that carries the survey date is not in the place's source list.

Not marked: two sentences have to change.

## Following the Bloom (`blue-whales`)

| Sentence | Source read | Verdict |
|---|---|---|
| Tags on 14 whales, set beside krill measurements | s6, full text | HOLDS |
| A third idea concerns the other journey, the autumn departure | s13 | DRIFTED: see change 1 |
| 18 a year modelled, July to November; 40 with no avoidance | s5 | HOLDS |
| 20 ship passes; no sideways move | s22, abstract | HOLDS |
| Arrival more than a month earlier in 2017 than 2008 | s9, full text | HOLDS |
| Baleen: "other ways of not making the journey" | s12, full text | DRIFTED: see change 2 |
| 96 in 2012, 13 in 2018 and 2019, about 45 in 2020 | s20, full paper | HOLDS |
| 97 percent, uncertainty 62 to 99 | s18, abstract | HOLDS |
| Northern Hemisphere blue whales about 27 metres | s1 | HOLDS |
| Maturity five to fifteen, calves every two or three years | s1, review's wording | HOLDS |
| Latest estimate 1,898, photographs of 2015 to 2018 | s5 | HOLDS |
| 4.1 a year for US waters | s5 | HOLDS |
| 3,411 (range 2,593 to 4,114), about a third | s17, full text | HOLDS |
| Branch, a co-author, 2014 | s19 | HOLDS |
| Entanglement, 0.61 a year, a minimum | s5 | HOLDS |
| Tags set off California miss the whales that never go there | s3, abstract, and the review | HOLDS |
| Ship strikes "are not what holds the numbers level" | s18, abstract | DRIFTED: see change 3 |
| Place: data | s3, s33 | HOLDS |
| Place: months 9 and 10, "and farther north" | s5 | HOLDS |

The three changes:

- The first review asked for "A third idea concerns the other journey, the autumn departure south". It also asked for
  a new sentence before it that already speaks of autumn departure. Together, "the other journey" is the one just
  discussed.
- The review asked for "show other ways of not making the journey". The article has "other ways", and then lists whales
  that swing between regions, which is making the journey.
- The article: "found that ship strikes are not what holds the numbers level". The source: "These results suggest
  density dependence, not ship strikes, is the key reason for the observed lack of increase." The article also says two
  paragraphs earlier that the present trend is unknown, so "level" contradicts it.

Required changes to `content/feature-article/blue-whales.json`:

1. Present: `A third idea concerns the other journey, the autumn departure south, and comes from a computer model, not
   observation: simulated whales reproduced the real timing only when they could also use one another's songs.`
   Replacement: `A third idea also concerns the autumn departure, and comes from a computer model, not observation:
   simulated whales reproduced the real timing only when they could also use one another's songs.`
2. Present: `Baleen plates, which keep a record of years, show other ways of not making the journey: of six, a very
   small sample, three swung yearly between regions, while three, all from males, stayed in the California Current for
   years.`
   Replacement: `Baleen plates, which keep a record of years, show both habits: of six, a very small sample, three
   moved between regions, while three, all from males, stayed in the California Current for years.`
3. Present: `The modelled toll is more than four times that limit, yet the team whose model gives the 97 percent found
   that ship strikes are not what holds the numbers level.`
   Replacement: `The modelled toll is more than four times that limit, yet the team whose model gives the 97 percent
   concluded that crowding near the environment's limit, not ship strikes, is the key reason no increase has been
   seen.`

Catalogue: no difference from the place facts or from `blue-whale`.

Blockers:

- Text: the three above.
- Drawings: `sketch-blue-whales`. The first review: "The picture puts a krill cloud on the crest, at and above the sea
  surface, with whales feeding there ... Better: redraw." The label and note are corrected; the picture is not among
  those being remade.
- Other: none found.

Not marked: three sentences have to change.

## The Long Way to the Lagoons (`gray-whales`)

| Sentence | Source read | Verdict |
|---|---|---|
| Dek: most gray whales, west coast | s24 | HOLDS |
| Grows to about 15 metres | s1 | HOLDS |
| Calf about 900 kilograms | s1, "about 2,000 pounds" | HOLDS |
| Most whales spend summer in the Bering and Chukchi | s24 | HOLDS |
| It then spent from late May in the Chirikov Basin, feeding, until | s3 | DRIFTED: the sentence is ungrammatical |
| The word eastern sets all of these whales apart | s27 | DRIFTED: "all of these whales" follows a sentence on the coastal group and reads as that group |
| Stranded to the end of 2021; 61 examined | s15 | HOLDS |
| A study published in 2011 at Unimak | s12, abstract | HOLDS |
| Make for the shallows | s12: attacks abandoned at 3 m or less | HOLDS |
| Counted southbound whales in many winters | review | HOLDS |
| In shifts | review | HOLDS |
| No survey in 2020 because of COVID | s25 | HOLDS |
| Suggest they grow less long | s14, abstract | HOLDS |
| Spokesperson Michael Milstein | s21 | HOLDS |
| Warming first gave more time to feed | s8: warming "may have provided sufficient benefit" for a time; access peaked in 2019 | HOLDS |
| Place: lede, round trip | s1, s24 | HOLDS |
| Place: data, round trip | s1, s24 | HOLDS |

Required changes to `content/feature-article/gray-whales.json`:

1. Present: `It then spent from late May in the Chirikov Basin, feeding, until the tag stopped in July.`
   Replacement: `From late May the whale was in the Chirikov Basin, feeding, until the tag stopped in July.`
2. Present: `The word eastern sets all of these whales apart from a far smaller western population, which feeds off
   Sakhalin in Russia.`
   Replacement: `The whales in this story are called eastern to set them apart from a far smaller western population,
   which feeds off Sakhalin in Russia.`

Catalogue: no difference from the place facts or from `gray-whale`.

Blockers:

- Text: the two above.
- Drawings: `plate-gray`. The first review: "the dorsal hump is drawn as a pointed, backswept peak that reads like a
  small fin ... and long grooves run back along the belly past the flipper, like a rorqual's pleats". A corrected
  version is being made.
- Other: none found.

Not marked: two sentences have to change.

## Seventy-Six (`southern-residents`)

| Sentence | Source read | Verdict |
|---|---|---|
| 56 percent of transits met the target speeds | s23 | HOLDS |
| Judged probably dead | s1, "likely deceased" | HOLDS |
| Three round-ups in 1970 | s7 | HOLDS |
| Start with food | review | HOLDS |
| The population is small | review | HOLDS |
| NOAA's Northwest Fisheries Science Center | s17 | HOLDS |
| Holt quotation, moved after the noise sentences | s19 | HOLDS |
| A level of PCBs associated with harm | s20 | HOLDS |
| Certain lines of evidence, the 1990s decline | s20 | HOLDS |
| Known maternal grandmother, 378 whales | s11, full text | HOLDS |
| 47 percent, data published in 2005, used as a target | s4 | HOLDS |
| Below 623,000; not below that threshold since 2007 | NOAA feature story on the threshold | DRIFTED: see the change |
| Place: phase "Outer approaches and shifting" | s4 and the month texts | HOLDS |

The NOAA page is the one of 2023 that resets the threshold. It says "The last time numbers would have fallen low enough
under the new threshold to trigger the fishing limits was in 2007." The article carries that to the end of 2026.

Required change to `content/feature-article/southern-residents.json`:

1. Present: `Salmon fishing is closed in season on parts of the whales' feeding grounds, and on the outer coast it is
   restricted in years when Chinook are forecast to be few, below 623,000; abundance has not been below that threshold
   since 2007.`
   Replacement: `Salmon fishing is closed in season on parts of the whales' feeding grounds, and on the outer coast it
   is restricted in years when Chinook are forecast to be few, below 623,000 adults; by the US fisheries agency's
   account of 2023, the last year that low was 2007.`
   Source: <https://www.fisheries.noaa.gov/feature-story/sharper-picture-salmon-ocean-resets-threshold-fishing-limits>.

Catalogue: no difference from the place facts or from `orca`.

Blockers:

- Text: the one above.
- Drawings: `plate-orca` and the orca silhouette, "Both ... draw the flukes like an upright fish tail"; the diagram
  `sketch-southern-residents`, "the salmon ... read as rainbow trout or steelhead more than ocean Chinook. The same four
  whales appear in both panels, although the winter caption is K and L pods." Corrected versions are being made.
- Other: the NOAA threshold page is not in the place's source list.

Not marked: one sentence has to change.

## The Hammerhead Islands (`galapagos-hammerheads`)

| Sentence | Source read | Verdict |
|---|---|---|
| Pregnancy is usually given as about nine months | punctuation only | HOLDS |
| Many of them as long as a person or longer | s1: 1.2 to 2.3 m | HOLDS |
| Spent a little over half their journey outside | s6: 47.4 percent inside | HOLDS |
| "said Pelayo Salinas de León ... in 2018" | s20 | HOLDS |
| One Galápagos shark turned up at Cocos | s2 | DRIFTED: "Galápagos shark" is a species; the review asked for a shark from the Galápagos |
| The median of the five trips took 52 days | s2, table 2 | DRIFTED: a median takes no days |
| North-east of the Galápagos | review | HOLDS |
| 45 percent fall, early 1990s to about 2013 | s25, abstract | HOLDS |
| National bans in Ecuador and Costa Rica; export limits | s14 | HOLDS |

### "Why that corner?", reviewed as new

| Statement | Source read | Verdict |
|---|---|---|
| The schools lean to the south-east, where the current arrives | s1, full text; Ketchum 2014, abstract | SUPPORTED |
| 60 of 61 sharks tagged in 2007 heard at Shark Point | s1: "All but one" | SUPPORTED |
| They had been tagged at that corner | s1: between Rockfall and Shark Point | SUPPORTED |
| About half at Anchorage and Elephant Rock; a receiver missing | s1 and its table 3 | SUPPORTED |
| Darwin-tagged sharks: all but one at Shark Point | s1 | SUPPORTED |
| Divers counted significantly more than at either western site | s1 | SUPPORTED |
| 59 percent of camera runs, south-east Wolf | s7, full text | SUPPORTED |
| Five ideas, mostly untested at Wolf | the section itself and our search | SUPPORTED |
| Fish six times heavier south-east; without sharks, not significant | s7: 26.9 to 4.4 t; 5.4 to 3.4 t | SUPPORTED |
| Nobody has seen them eat at Wolf | s1: none seen "Throughout this study"; the first review's own wording | SUPPORTED |
| An easy place to hold position, proposed and doubted | s1 | SUPPORTED |
| 13 tracked hammerheads did not change direction to save effort | see below | OVERSTATED |
| Similar cleaning stations occur at Wolf; no count by side | s2; Hearn also saw cleaning at Shark Point | SUPPORTED |
| Seven sharks, 23 to 26 °C, top of the thermocline, up-current side | Ketchum 2014, abstract | SUPPORTED |
| The way out; one female's trips, "anecdotal" | s1 | SUPPORTED |
| We found no study that records all four together | a statement of our search | SUPPORTED |

The test at the seamount is read in the 1984 chapter as it stands in Klimley's thesis
(<https://escholarship.org/uc/item/2qg6s9t5>); the journal page does not open. Its abstract: "They did not appear to
position themselves differently when currents changed from a parallel to a perpendicular orientation to the ridge."
The finding is about where the sharks stayed, not about turning to save effort.

Two remarks that ask for no change. Divers' highest count in July 2008 was at the northern point of Wolf, which the
section does not mention. "Proposed an easy place to hold position" is compressed to the edge of clarity.

Verdict on the section: supported but for one sentence.

Required changes to `content/feature-article/galapagos-hammerheads.json`:

1. Present: `The median of the five trips from the Galápagos to Cocos took 52 days and the fastest 15.`
   Replacement: `The five trips from the Galápagos to Cocos took a median of 52 days, and the fastest 15.`
2. Present: `One Galápagos shark turned up at Cocos 1,298 days after it was last heard.`
   Replacement: `One shark turned up at Cocos 1,298 days after it was last heard in the Galápagos.`
3. Present: `The one test we found was at a seamount in the Gulf of California, where 13 tracked hammerheads did not
   change direction to save effort when the current swung across their path.`
   Replacement: `The one test we found was at a seamount in the Gulf of California, where 13 tracked hammerheads did
   not appear to shift position to save effort when the current swung from along the ridge to across it.`
   Source: the chapter named above, and Hearn and others 2010.

Catalogue: no difference from the place facts or from the facts of `scalloped-hammerhead`.

Blockers:

- Text: the three above.
- Drawings: `plate-hammer`. The first review: "the scalloped edge and the hammer width barely read ... a reader could
  not identify the species from the head's front outline", and "a large area of partial transparency around the animal
  (a noisy cut-out)". It is not among the drawings being remade.
- Other: the place's map still draws Cocos to Malpelo in the dashed style of the birth road. The `scalloped-hammerhead`
  entry's text says "at night they hunt alone", which the first review says no source shows.

Not marked: three sentences have to change.

## Winter Songs of Moorea (`humpbacks-polynesia`)

| Sentence | Source read | Verdict |
|---|---|---|
| Dek: fatten mainly on Antarctic krill | s3 | HOLDS |
| Survey of 1997 to 2002, mostly inshore, 83 percent | s1 | HOLDS |
| Antarctic krill is the main food | s3; the next sentence, s19 | DRIFTED: see change 1 |
| 228 whales photographed; fatter later; breed off Colombia | s10 | HOLDS (two sentences) |
| On their way south | review | HOLDS |
| Mothers minus 17 percent, calves nearly fivefold | s12 | HOLDS |
| Grooves reach at least to the navel | a search result only | HOLDS |
| Tooth scars | s20 | HOLDS |
| None during the one survey of the Marquesas | s1 | HOLDS |
| Nor is it the end of the line: themes off Ecuador by 2018 | Schulze and others 2022, full text | DRIFTED: "it" has nothing to stand for since "at the end of the line" went |
| Soviet catches "across the Antarctic" | s4 | HOLDS |
| An estimated 1,057; assessed as Endangered in 2008 | s3 | HOLDS |
| Permits article amended; interim judge declined in July | tribunal list; TNTV, 25 July 2026 | HOLDS |
| Entanglement and collisions; ferry programme begun 2018 | French biodiversity office (OFB) page, 2023 | HOLDS |
| Krill in the south, breeding water too warm, 38 and 69 percent | s13 | HOLDS |
| More than 84 islands, 1,745,000 square kilometres | s1 | HOLDS |
| Photo label: one inshore-weighted survey | s1 | HOLDS |
| The calf photograph, moved to the end of "The fast" | three paragraphs from the diagram | HOLDS |
| Place: lede, the four island groups and both seasons | s2 | HOLDS (two sentences) |
| Place: lede, "We found no published satellite track" | a statement of our search | HOLDS |
| Place: data, the note on our photographs cut | none needed | HOLDS |
| Place: fact "Endangered (assessed 2008)" | s3 | HOLDS |
| Place: months 1 to 3, 6 and 12 marked inferred | inference | HOLDS |
| Place: month 11 | s2 | HOLDS |
| Place: phase "South (inferred)" | inference | HOLDS |
| Place: Rurutu lit as Moorea | s1, s2 | HOLDS |
| Place: callout 2 | a statement of our search | HOLDS |

Required changes to `content/feature-article/humpbacks-polynesia.json`:

1. Present: `A chemical study of five southern populations, New Caledonia's among them, found that all of them ate it,
   with no sign of any other diet.`
   Replacement: `A chemical study of five southern populations, New Caledonia's among them, found that all of them ate
   it, and saw no sign yet of a shift to other food.`
   Source: s19, "there is no evidence of a divergence from a high-fidelity krill diet". As it stands, "no sign of any
   other diet" contradicts "the main food" in the sentence before.
2. Present: `Nor is it the end of the line: a later study reported themes from French Polynesia sung off Ecuador by
   2018.`
   Replacement: `Nor do the songs stop there: a later study reported themes from French Polynesia sung off Ecuador by
   2018.`
   Source: <https://doi.org/10.1098/rsos.220158>.

Catalogue: no difference from the place facts or from the facts of `humpback-whale`.

Blockers:

- Text: the two above.
- Drawings: none. The first review's faults in the plate and diagram are in their captions, which are corrected.
- Other: the place's `where` names two island groups where its lede names four. The source list lacks the song study,
  the tribunal list and press report, and the OFB page.

Not marked: two sentences have to change.

## The Lizard That Goes to Sea (`marine-iguanas`)

| Sentence | Source read | Verdict |
|---|---|---|
| Smallest divers near three kilograms on Fernandina | s4: 3,000 g | HOLDS |
| 95 percent of 24 hours ashore; feeding roughly an hour | s1 | HOLDS |
| The Foundation measured water 4 to 7 degrees warmer | Primicias, 30 November 2026 | HOLDS |
| Numbers can come back within four years | s3 | HOLDS |
| Snout to vent (the body without the tail) | review | HOLDS |
| A big male. Many adults are far smaller | review | HOLDS |
| Photo label: swims with tail and body in an S | review | HOLDS |
| No count of deaths had been published by 24 December | review | HOLDS |
| Researchers reporting in 2004, western Isabela | s3 | HOLDS |
| The 1986 study: few special physiological adaptations | s1 | HOLDS |
| The largest and the very smallest die first | s3, s4 | DRIFTED: see change 1 |
| It happened again in 2024 | s23 | DRIFTED: see change 2 |

The sources give "the largest animals starve first" (s3) and the highest mortality among the largest and the smallest
(s4). None says the smallest die first. "It happened again" points back to losses of 60 to 90 percent; the 2024 account
is one research visit that reports dead and thin animals and many healthy juveniles.

Required changes to `content/feature-article/marine-iguanas.json`:

1. Present: `The animals starve, and the largest and the very smallest die first.`
   Replacement: `The animals starve, and the losses are heaviest among the largest and the very smallest.`
2. Present: `It happened again in 2024: on Española researchers found dead iguanas and many adults looking small and
   malnourished.`
   Replacement: `In 2024, during another El Niño, a research team on Española found dead iguanas along the coast and
   many adults looking small and malnourished.`

Catalogue: no difference from the place facts or from `marine-iguana`.

Blockers:

- Text: the two above.
- Drawings: the diagram, "The swimming animal has its legs spread like a skydiver"; a corrected version is being made.
  `plate-iguana` and the silhouette, "Tail looks too short" and, on the plate, "Tail reads round"; these two are not
  among the drawings being remade.
- Other: the Primicias report that carries the 4 to 7 degrees is not in the place's source list; the Foundation page
  listed as s18 does not give the figure.

Not marked: two sentences have to change.

## What this pass does not check

- Sentences that neither pass changed, apart from the "Why that corner?" section and the catalogue comparison. The
  first reviews stand for them.
- Rows marked "review" rest on the first review's finding: a cut, a rewording with no new fact, or a source the review
  read and this pass does not reopen.
- Abstracts only, where a table says so, and also: the Ketchum 2014 summary (through an index record) and the
  Monnahan 2015 abstract (through Crossref).
- Not opened: the journal version of Klimley and Nelson 1984; the full Ketchum paper; the NSW page on throat grooves,
  for which a search result is all this pass saw.
- The tribunal's ruling itself, and a further request listed for 4 August 2026.
- The graphics records, the pictures and the interface caption that the proposal changes: they are not sentences of an
  article or a place entry. No drawing is looked at; the faults are quoted from the first reviews.
- No page is rendered, so the moved quotation, the moved photograph and label positions are not seen.
- The mock-up under `web/mockup/` is not compared.
