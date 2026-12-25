# Review: the hammerhead story, rewritten from the recipe

An independent review of the second version of "Where the hammerheads gather", which an agent wrote from scratch by following the story recipe. 25 December 2026. Science: not publishable as it stands (64 supported, 23 overstated, 2 unsupported, 5 wrong). Form: it now reads as a different thing from the feature article, and still repeats about a third of its facts; the reviewer recommends folding a short "Why that corner?" into the feature article and choosing another subject for the story. Nothing in it is applied yet: that is the owner's decision.

25 December 2026. Reviewed `web/mockup/stories/hammerheads.js` as committed in 6b676b3. No repository file was changed.

**Science: not publishable as it stands.** The main pattern holds. The story omits that the tagged sharks were tagged at the very corner where they were then "heard", it says the opposite of what the Cocos paper did about tagging bias, and it prints a count against the wrong total.

**Form: it is now a different thing from the feature article, but a thin one.** Recommendation in B7: fold it into the article and give Stories a different sixth subject.

## How the sources were read

| Source | What was read |
|---|---|
| Hearn et al. 2010 | Full text and table markup (Europe PMC XML) |
| Salinas-de-León et al. 2016 | Full text (Europe PMC XML); the 2018 correction (archived page: surname only) |
| Nalesso et al. 2019 | Full text (PLOS XML) |
| Ketchum et al. 2014, both | Abstracts, verbatim (University of Tasmania figshare record) |
| Klimley and Nelson 1984 | **Abstract, verbatim** (archived Springer page). The pack says not opened |
| Klimley 1993 | **Abstract, verbatim** (same, and the Tethys record). The pack says not opened |
| Klimley et al. 1988, Royer et al. 2023 | Abstracts (OpenAlex) |
| Royer, place of study | Search result summary of University of Hawaiʻi releases (six sharks, Hawaiʻi Island) |

Marks: **S** supported, **O** overstated, **U** unsupported, **W** wrong.

## The five that matter most

**1. The tagging place is missing, and it is the main confound (O, serious).** Hearn, Methods: "61 hammerhead sharks were tagged **between Rockfall and Shark Point**, in Wolf Island". Those two posts and East Bay are where "60" and "nearly fifty" come from. The story never says so, and then discounts the Cocos result because sharks were tagged at the site. The paper has two results without this bias, and the story uses neither: divers saw significantly more hammerheads at Shark Point than at Anchorage and Elephant Rock; and of the Darwin-tagged sharks that crossed to Wolf, all but one were detected at Shark Point.

- Text: "In 2007 divers tagged 61 hammerheads at that very corner, so hearing them there is not enough. But sharks tagged at Darwin turned up there too, and divers counted more at Shark Point than on the west."
- Dek and evidence entry `posts`: add "tagged at that corner".

**2. "It is a weak hint, because most of the sharks in the comparison had been tagged at Alcyone" (W).** The authors removed that bias. Nalesso: "To account for potential tagging bias (14 of the 17 sharks were tagged at Alcyone) we disregarded the first visit at the tagging location ... and then disregarded the subsequent portion of each track", starting each track when the shark reached another site or had been away 24 hours.

- Text: "It is only a hint, from another island. The authors trimmed the tracks to offset where the sharks were tagged, but did not compare cleaners between sites."
- Evidence `cocos` observed: "17 tagged sharks, 2011 to 2013; 14 tagged at Alcyone, which the authors corrected for by trimming the tracks".

**3. Pinnacle "19" under the heading "Tagged sharks heard, of 61" (W), and Anchorage has an unstated gap (O).** Hearn: the Pinnacle receiver "was lost after the October 2007 download, so results for this site only reflect a 3-month period and are limited to those sharks tagged in July". July tags number 39 (31 + 5 + 3). Table 3 footnote on Anchorage: "Monitors not replaced until 7/22/08" (the table's dates for it are garbled, so the length of the gap cannot be told). So one of the "two posts on the west" was out for part of the year.

- Cell: "19 of 39, Jul to Oct 2007 only".
- Caption add: "The Anchorage receiver was also missing for part of the year."

**4. "Hammerheads had been watched while the current changed, and the schools did not move to match it" (O).** The 1984 abstract: 13 sharks tracked; "They did not swim in different directions to reduce swimming effort when currents changed from a parallel to a perpendicular orientation to the ridge." It tested the swimming direction of tracked sharks against current direction, not whether schools move to slack water. Hearn's paraphrase says position; the original is now readable and should be used.

- Text: "At a seamount in the Gulf of California, 13 tracked hammerheads swam along the ridge, and did not change direction to save effort when the current swung across it."
- Evidence `steady`: "13 sharks tracked by ultrasound; the abstract was read" / "Klimley and Nelson 1984, Behavioral Ecology and Sociobiology".
- The source label "(not opened)" becomes "(abstract)", for 1993 too. Its figures: eight homing movements by three sharks.

**5. "Fish as a whole weighed far more on the south-east sides, much of it in sharks" (O).** 26.9 against 4.4 t/ha includes the hammerheads whose presence is being explained. Without sharks: "58% higher at the SE (5.4 ± 5.3) compared to the NW (3.4 ± 4.7)", reported as no significant difference. Planktivores: 29% higher, not significant. So the "first half" of the food idea is much weaker than the text and the verdict ("more fish on the current side") suggest. The story also leaves out the stronger reason to doubt daytime feeding, in the same paragraph of Hearn: "Hammerheads tend to feed at night on epipelagic prey".

- Text: "Counting sharks, fish weighed six times more on the south-east sides. Leave the sharks out and the gap was far smaller, too uncertain to call real."
- Verdict: "Weakened. Measured at Darwin and Wolf: no hammerhead was seen eating there, and the fish they might follow were not clearly more plentiful on the current side."

## Part A: statement by statement

### Head matter

| # | Statement | Mark | Reason | Replacement |
|---|---|---|---|---|
| 1 | Title | S | | |
| 2 | Question: why the Wolf hammerheads crowd into one corner | S | Hearn: "confined to the southeastern corner" | |
| 3 | Dek: tagged sharks kept to the SE corner, where the current arrives | O | Tagged there (finding 1) | "Hammerheads at this small Galápagos island crowd its south-eastern corner, where the current arrives." |
| 4 | Dek: five ideas, each rests on something seen or measured, none shown | O | Easy water and the way out rest on proposals and one shark | "Each has something in its favour" |
| 5 | Collection "Islands and seamounts" | W | Not one of the four (PRD-003, recipe) | Owner's call; report, do not invent |
| 6 | Hero alt and credit | S | Three hammerheads, blue water. The corrected recipe asks a photograph of unknown place or date to say so; this one does not | Add "Place and date not recorded" |

### 1. A shark that stayed put

| # | Statement | Mark | Reason | Replacement |
|---|---|---|---|---|
| 7 | 12:18, 2 November 2007, Hearn's team began following one hammerhead off Wolf | S | Fig. 9: "11/2/2007 12:18 to 11/4/2007 8:01". The paper does not say Hearn was aboard; "Hearn's team" is safe | |
| 8 | Male, 2.2 m, tag sending depth and temperature every second, boat followed | S | Methods and Fig. 9 | |
| 9 | 44 hours, hardly gone anywhere | S | "tracked for 44 and 48 h" | |
| 10 | Half his time in about five hectares, SE side | S | "50% kernel: 0.05 km²" | |
| 11 | Left the immediate surroundings once, less than 1 km | S | "0.93 km to the southeast" | |
| 12 | Second shark, a year later, roamed further and came back | S | 5.6 km east, "returning before dawn" | |
| 13 | Quotation "Neither individual ..." | S | Verbatim | |
| 14 | "Two sharks prove little. Many more say the same" | S | With finding 1's caveat | |

### 2. One side of the island

| # | Statement | Mark | Reason | Replacement |
|---|---|---|---|---|
| 15 | Wolf is small, sea on every side | S | 134 ha | |
| 16 | 61 tagged "there" in 2007; seabed posts noted passes | O | Tagged at the corner (finding 1) | "at that corner" |
| 17 | 60 at Shark Point, nearly 50 at each post beside it | S | "All but one", "46 and 48" | |
| 18 | West posts heard about half | O | Anchorage gap (finding 3) | Add "one of them missing for part of the year" |
| 19 | One day or none against eight to eleven | S | Medians 1, 0 and 8 to 11 | |
| 20 | Later study, both seasons | S | "preference for the up-current habitat on the eastern side" (abstract). It is not independent: same team, overlapping years | |
| 21 | The current strikes first; flow SE to NW | S | Hearn and PeerJ | |
| 22 | Video surveys: crowding SE sides of Wolf and Darwin | S | 92%, 59% | |
| 23 | "In July 2008 divers counted more hammerheads at Wolf's northern point than anywhere else" | W | A rate told as a count: "site of highest **abundance**" (sharks per diver-hour), with 2 divers there and 2 to 3 elsewhere. November: none | "In July 2008 divers' hourly rate was highest at the northern point; in November they saw none there." |
| 24 | "A reason to gather ... each idea must explain a place" | S | Argument | |
| 25 | Chart: title, unit, 92, 59, 9, 9 | S | "92% of transects at SE Darwin, 59% at SE Wolf, and 9% at both NW Darwin and Wolf" | |
| 26 | Caption: 50 m strips, 20 m, Nov 2013, Aug 2014, cool season, source | S | Both months fall in the paper's cool season | |

### 3. Is dinner there?

| # | Statement | Mark | Reason | Replacement |
|---|---|---|---|---|
| 27 | Current stalls, holds plankton; small fish, then hunters; Hearn set it out | S | Doty and Oguri as Hearn reports | |
| 28 | Fish measured 2013 and 2014 | S | | |
| 29 | Fish "far more" on SE sides, much in sharks | O | Finding 5 | As above |
| 30 | Plankton eaters leaned the same way, not a difference | S | "29% higher in the SE ... neither comparison was significant" | |
| 31 | Dolphins and Galapagos sharks seen feeding; quotation | S | Verbatim | |
| 32 | "The watching was done in shallow water by day" | O | Censuses were; the two tracks ran day and night | "The dive counts were shallow and by day" |
| 33 | Might sense prey upstream; a lookout, not a table | S | Hearn: "detect areas of high prey density upstream" | |
| 34 | Verdict Weakened | O | "more fish on the current side" leans on the shark-inclusive biomass; feeding was watched at Wolf only | Finding 5 |

### 4. An easy place to wait

| # | Statement | Mark | Reason | Replacement |
|---|---|---|---|---|
| 35 | A hammerhead never stops swimming | S | General knowledge; no listed source says it | |
| 36 | Hearn raised weaker currents for resting | S | "It is possible ..." | |
| 37 | "Their tracked sharks ... averaged under half a metre a second" | O | Five other sharks from unpublished work, not this study's two | "Five sharks in unpublished tracking, circling at Shark Point, averaged under half a metre a second." |
| 38 | "an unhurried pace that suits resting" | U | No source compares it with any other speed | Delete; keep "says nothing about the water" |
| 39 | "In the same passage they doubted it" | S | "which suggests that rheotaxis is unlikely" | |
| 40 | Schools did not move with the current | O | Finding 4 | |
| 41 | Divers scored current on every census dive; weak at corner 0.75 to 1 | S | Methods; Table 1 | |
| 42 | As weak or weaker on the west; Rockfall sometimes strong | S | Table 1. But this is the writer's own comparison, which the corrected recipe says is not a test | Keep "rough look"; do not let it carry the verdict |
| 43 | Scores are diving notes, 15 to 20 m; no flow or effort measurement found | S | | |
| 44 | Verdict Open; "no one has measured the current around the sharks" | O | An absolute; only our search supports it | "Open. Proposed for Wolf; the one test we found was at another seamount, and we found no measurement of the current around the sharks." |
| 45 | Table: 24 current values, "no score", "not dived" | S | Checked cell by cell against the XML, including the empty cells and "Neither Rockfall nor Pinnacle was surveyed in May" | |
| 46 | Table: 60, 48, 46 | S | | |
| 47 | Table: "about half" (Anchorage, Elephant) | O | Anchorage gap | Caption sentence, finding 3 |
| 48 | Table: Pinnacle "19, post soon lost" of 61 | W | Finding 3 | "19 of 39, Jul to Oct 2007" |
| 49 | Table title and caption | S | "Our arrangement" is honest about whose it is. The arrangement is not neutral (B4) | |

### 5. The cleaners

| # | Statement | Mark | Reason | Replacement |
|---|---|---|---|---|
| 50 | Small fish pick parasites; cleaning seen often at Shark Point and Darwin | S | "Cleaning behavior was observed frequently at both" | |
| 51 | Which came first; no count of cleaners found | S | | |
| 52 | "nothing we read names the cleaner fish there" | O | The story's own Cocos source names barberfish and continues "Similar cleaning stations occur at Darwin and Wolf". Diver accounts name barberfish and king angelfish at Wolf (search result) | "A Cocos study names barberfish and says similar stations occur at Wolf; we found no count of them, side by side." |
| 53 | Cocos is far to the north-east; three known stations among the posts; longest visits at Alcyone | S | Nalesso | |
| 54 | A station alone does not settle where a shark lingers | S | Offered as a hint | |
| 55 | "weak ... because most had been tagged at Alcyone" | W | Finding 2 | |
| 56 | Verdict Open | S | | |

### 6. The right water

| # | Statement | Mark | Reason | Replacement |
|---|---|---|---|---|
| 57 | "A shoreline map does not show ..." | S | Harmless, but the page has no map | "Where they are is not only a matter of shore." |
| 58 | Ketchum with Hearn followed seven, measured the water column | S | | |
| 59 | "mostly chose 23 to 26 °C, at the top of the thermocline, where warm gives way to cold" | O | Two findings merged: preferred 23 to 26 °C "found **above** the thermocline", mostly from offshore movements; while refuging, the "top of the thermocline" | "preferred water of 23 to 26 °C, and at the island kept near the top of the thermocline" |
| 60 | Depth shifted with season, apparently with the boundary | S | | |
| 61 | Quotation on cleaning and thermoregulation | S | Verbatim in the abstract. Note the abstract says "cleaning and thermoregulation" of habitat **and** depth, up-current side included | |
| 62 | Hawaii: past 800 m, 5 °C, apparently holding breath, fast cooling late | S | Abstract; six sharks per releases | |
| 63 | "A day in warm water might be time to recover" | U | Royer's abstract has cooling late in each ascent and nothing about days on reefs. No listed source links it to the Wolf refuge | "Ketchum's team names temperature control, without saying how it would work." or label it "Our guess" |
| 64 | "Nobody has measured a shark's body heat at Wolf" | O | Absolute | "We found no measurement of ..." |
| 65 | "the summary we read reports no difference in temperature between one side and another" | O | Reads as "found none". The abstract does not address it | "the summary we read says nothing about temperature on one side against another" |
| 66 | Verdict Open | S | | |

### 7. The way out

| # | Statement | Mark | Reason | Replacement |
|---|---|---|---|---|
| 67 | Schools break up at night, presumably to hunt; is the corner the best start | S | Hearn: "the most suitable site from which to stage nightly foraging trips" | |
| 68 | One shark's night trips east or south-east; anecdotal | S | Verbatim sense | |
| 69 | Espiritu Santo: grouped by day, separate at night, back to the tagging site and not one under 240 m away | S | 1988 abstract. Note the same tagging-site design as finding 1: it shows fidelity, not that the site is a landmark | |
| 70 | Klimley proposed magnetism | S | 1993: "geomagnetic topotaxis". Worth saying Klimley is also a co-author of the Wolf study | |
| 71 | Hearn: light and seabed unlikely; something must tell this corner from the next | S | | |
| 72 | A fine marker explains keeping to a spot, not choosing it; no test found at Wolf | S | | |
| 73 | Verdict Open | S | | |

### 8. What would settle it, scorecard

| # | Statement | Mark | Reason | Replacement |
|---|---|---|---|---|
| 74 | Known is where; surveys years later "found the schools there still" | O | The surveys measured share of strips and biomass, not schools | "found hammerheads there still" |
| 75 | Food is the one idea that has lost ground | S | With finding 5 | |
| 76 | The missing comparison; how each result would count | S | Our own test, and it reads as ours | |
| 77 | "The taggers ended on the same puzzle" | W | The sentence is mid-Discussion; the paper ends on reserve zoning. The pack's "end theirs by asking" is wrong too | "The taggers asked the same question, and not only of hammerheads." |
| 78 | Other large animals favoured the corner; quotation | S | Verbatim | |
| 79 | Scorecard rows against verdict lines | S | All five match word for word (string comparison run) | |
| 80 | Scorecard caption | S | | |

### Evidence entries

| # | Key | Mark | Reason |
|---|---|---|---|
| 81 | male | S | |
| 82 | posts | O | Tagging place and Anchorage gap |
| 83 | seven | S | |
| 84 | plank | S | |
| 85 | feed | O | "by day": tracking also ran at night |
| 86 | steady | O | Finding 4; the original is readable |
| 87 | scores | S | |
| 88 | cocos | O | Omits the correction for tagging bias |
| 89 | temp | O | As row 59 |
| 90 | deep | S | Add "six sharks" |
| 91 | spot | S | |
| 92 | magnet | O | Now readable: eight homing movements by three sharks, "more often" along magnetic maxima and minima than along ridges and valleys of the seabed |

### Links and sources

| # | Item | Mark | Reason |
|---|---|---|---|
| 93 | `follow` links and in-text links | S | Target pages and the `cocos` and `galapagos-hammerheads` entries exist in the data; anchors not clicked |
| 94 | Source list | O | "(not opened)" on Klimley 1984 and 1993 can now be "(abstract)" |

**Count, 94 rows: S 64, O 23, U 2, W 5.** W: rows 5, 23, 48, 55, 77. U: rows 38, 63. O: rows 3, 4, 16, 18, 29, 32, 34, 37, 40, 44, 47, 52, 59, 64, 65, 74, 82, 85, 86, 88, 89, 92, 94.

### The conflict between Hearn's and Ketchum's core areas

Not shown to be a conflict. Ketchum's abstract speaks of "the central activity space or kernel off the southeast side", mean 0.25 km², none above 0.6. Hearn's female had a 50% kernel of 1.15 km² over tracks with nightly trips offshore. The kernel definitions and the handling of offshore trips may differ, and the full Ketchum paper was not read. Printing neither is right; the pack should say "may not be the same measure".

### Ideas missing

- **Company and mates.** Hearn, the story's main source, gives it beside cleaning: "Additional benefits to this include the ease of social interactions and mating". The story drops it. It explains the crowd more than the corner, and the story should say that in one sentence.
- **Night feeding as the known habit** (finding 5).
- Downstream enrichment (chlorophyll trails north-west, away from the sharks) is the one oceanographic result that cuts against food. The pack has it; the story does not.

## Part B: the form

### 1. Is it a different thing from the article?

Yes, more than the first version. It has one narrow question the article does not ask (why that corner), five named ideas with verdicts, and an ending that says nobody knows. The article gives the matter a paragraph and a half ("The day shift", "Why these two rocks") and then goes to the year, the migration and fishing.

What still makes it feel like the article: the two tracked sharks, the feeding quotation, the 92 and 9, cleaning at Shark Point and Darwin, barberfish at Cocos, night trips, the magnetic map. A reader of the article meets these again in the same order.

**Overlap.** Method: one checkable statement each, setting left out, about 63 in the story including the chart values. Shared: the November 2007 boat tracking; the male staying close; the second shark tracked a year later; her night trips; the south-east corner; the side facing the current; 92%; 9%; the 2013 and 2014 surveys; the sharks' share of fish weight; the current may carry food; no hammerhead seen feeding (with the quotation); must keep swimming; cleaners remove parasites; cleaning often at Shark Point and Darwin; cleaning at Cocos; Cocos to the north-east; leaving at night; east of the island; magnetism from the Gulf of California; untested here; tagging at Wolf in 2007; the female came back. That is **23 of 63, about 37%**. Dropping the six loosest matches gives 17, **27%**. The pack says about a quarter. On every count it is over a fifth.

**Is a fifth the right measure?** Not alone. It moves with how finely a fact is cut, and it charges a story for stating the background a reader needs. Better: keep the fifth as a flag, and gate on the argument: **no more than one test chapter may rest on a result the article already prints.** This story fails that too: food (no feeding seen) and the way out (female's trips, magnetism) both rest on the article's facts.

**The gate and shape.** Question: met. Three to five ideas: met. "Tested": met narrowly (no feeding seen; 1984 swimming direction; Mexican homing). The current-score table is the writer's own comparison and does not count under the corrected rule. Article not asking: met. A fifth: not met, so under the corrected recipe the writer "stops after the pack" and the owner decides. Words: 1,418, within limits (137, 188, 192, 205, 182, 198, 176, 140). One verdict to a sentence: met. Scorecard: met. Collection: not met. Chain or rivals: declared rivals. Two exhibits of real data: met. No margin note, which PRD-003 describes.

### 2. Do the chapters advance?

- **A shark that stayed put**: a clear opening, but no person sees or says anything. It is a measurement with a date.
- **One side of the island**: the best chapter once finding 1 is fixed.
- **Is dinner there?**: advances; it is the only verdict that moves.
- **An easy place to wait**: advances from food. The table distracts.
- **The cleaners**: stalls. No data at Wolf; the evidence is from Cocos.
- **The right water**: admits "what does not fit is the question itself". Honest, and a sign the idea answers another question (depth).
- **The way out**: **weakest.** Two ideas in one chapter (a launch point for night hunting; a magnetic landmark), against the recipe's first rule, and the chapter's own last paragraph says the landmark does not explain why this corner.
- **What would settle it**: good.

Apart from food to rest, the chapters can be shuffled ("The corner has another attraction", "Perhaps the day matters less"). By the recipe's own test it is partly a list: in substance, the Discussion section of one 2010 paper, taken idea by idea.

### 3. Is it a good read?

Sentences are short and clear; a twelve-year-old follows chapters 1 to 4. It drags from "The cleaners" on. It reads as research notes because of the repeated "we found no", "nothing we read", "the summary we read" (seven times); say once how the search was done and use plain "no one we know of has". "Seamount" is never explained, though PRD-003 promises it. "A lookout, not a table" will puzzle a child. The opening needs the dive or the boat, not a kernel area.

Length is right for five ideas; it is long for how little is known. Four Open and one Weakened is a let-down when "Open" means "nobody looked". It can satisfy if the reader learns how one would look, and if the ending is earned by tests that failed. The recipe should require **at least two ideas tested with a result at the story's own place**, and should not publish one where no idea was tested there beyond one observation. Its new sentence "A story in which no idea holds may be written" is too permissive without that.

### 4. Exhibits

The bar chart is right, though it answers for Darwin as much as for Wolf. The current table is the wrong exhibit: it sets a few divers' notes beside tag counts from another period and protocol, in six rows of "0.75 · 1 · 1 · 1" that no child reads, to show nothing.

A great version:

1. **A map of Wolf** with the six posts, sharks heard at each (with tagging spot and receiver gaps marked), diver abundance, and a current arrow. All from printed numbers; draw our own outline (Hearn is CC BY-NC, so restate, do not copy).
2. **A clock of one shark's detections** by hour, day against night. Only if the values can be had; Hearn prints it as a figure only.
3. A sketch of the missing test: two sides of the island, four instruments.
A year of temperature beside shark counts answers "when", not "which corner", and does not belong here.

The photograph is small and dark at 1440 and shows three sharks, not a gathering.

### 5. Evidence markers

Claim, observation and source is clear, and saying "only the abstract was read" is good. Missing for a sceptic: a link from the marker to the source; page or table; "here or elsewhere"; the known bias (tagging place, receiver gaps). Unmarked claims that need one: the July northern point, the 0.44 m/s, the female's night direction, the closing quotation.

### 6. Against the murre story

They read as one series in skeleton: question, scene, measured puzzle, tests with verdicts, scorecard. The murre story is the better of the two: its links depend on each other, its opening has a man on a beach and a sentence he said, and several of its ideas were tested in the event itself. Differences that show: murres has a margin note and an "Afterwards"; its verdict lines carry up to three verdicts; the two scorecards head the third column differently; the hammerheads sit in a collection that does not exist. The stories index now leads with murres and has no card for hammerheads. Both scorecards, copied whole, are long walls of text on a phone.

**Changes to `docs/recipes/story.md`:**

1. Gate: at least two ideas tested with a result, at the story's place or in the story's event.
2. Gate: no more than one test chapter rests on a result a sibling article already prints; keep the fifth as a flag.
3. A fixed line in every test chapter and ledger row: **"What could bias this?"** (tagging place, instrument gaps, unequal effort). Findings 1 to 3 would have been caught.
4. For any count of tagged animals, the ledger says where they were tagged.
5. "Read the abstract before reporting another paper's report": try the repository records and web archive before "not opened".
6. A share's denominator is printed in the cell when it differs from the column's.
7. Opening: a named person doing or seeing something, and their words if any exist.
8. No exhibit built from the writer's own comparison.
9. A scorecard row is the word plus a short scope; the script checks the word, not the whole string. (If whole-string copy stays, cap verdict scope at 20 words.)
10. Say "we found no" at most once a chapter.

### A fixed shape

| Part | Words | Holds |
|---|---|---|
| Scene | 100 to 180 | A named person, a day, one number, then the question |
| The puzzle | 180 to 280 | The pattern, its bias, one map or chart |
| Test 1 to 3 (to 4) | 200 to 280 each | Idea, the test, where and on how many, result, what could bias it, verdict of 20 words |
| Untested ideas | up to 120 together | One sentence each: who proposed it, why nobody has tested it |
| What would settle it | 120 to 200 | The missing observation, scorecard |

The change from today: untested ideas no longer get a chapter each. Total 1,000 to 1,400.

### 7. The owner's decision

**Recommendation: for hammerheads, merge. Keep two forms in general.** Put a tightened "Why that corner?" (about 400 words, the map, the five ideas and the honest verdicts) into the feature article in place of "Why these two rocks", and take another subject as the sixth story.

Why: the difference now comes from narrowing the question until it rests almost wholly on one 2010 paper and two abstracts, with no idea tested both well and at Wolf. It still repeats a quarter to a third of the article. The murre story shows the story form works where there are tests to follow, so this is evidence about the subject, not about the form. If the owner wants to keep it as a story, the condition is: fix Part A, cut to three tested chapters, add the map, and reduce the article's section to two sentences and a link. PRD-003's opening scene names this story, so a merge changes the PRD too.

## Not checked

- Full texts of both Ketchum papers, Klimley 1984, 1988 and 1993, and Royer 2023 (abstracts only).
- Ketchum's 2011 thesis and Bessudo 2011, which could hold current measurements or a test this review calls missing.
- A systematic search for later studies of the Wolf corner: two searches found none.
- The Hearn figures as images (receiver chart, tracks, range test): text and tables only.
- The photograph's rights, place and date; link anchors; keyboard use and the evidence drawer by clicking; screen readers; light theme.
- Screenshots were taken at 1440 and 390: no script error, no sideways scroll.
