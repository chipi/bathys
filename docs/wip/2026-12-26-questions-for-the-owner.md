# Questions for the owner, 26 December 2026

The owner left on 25 December with the instruction to keep going and to leave the questions for the morning (D118).
This is that list. Each question says what it blocks, the options, and the coordinating session's recommendation.
The owner answered every question on 26 December as ten surveys; the answers are D119 to D157 in the
[decisions register](2026-12-24-owner-decisions.md), which is where they are read from. Where an answer differs from
the recommendation below, the register stands: A3 (detect from late 2019), B5 (another reef atlas, researched first),
C1 (keep "Global mean"), D3 (enlarge both) and the Grand Congloué quotations (three allowed there).

## A. The heatwave method (blocks detection, the event list and the event pages)

| # | Question | Options | Recommendation |
|---|---|---|---|
| A1 | What happens to the raw files of the baseline years, about 24 GB, once the thresholds exist (O104)? | Keep them; delete them after the method's decision record, with a record that supersedes the rule that raw files are kept | Keep them. The disk has room, and the long record of V2 needs them again |
| A2 | May the library scipy be added to the extension? | Yes; no | Yes. It labels connected areas, and it lets the published reference implementation check the method on single cells. A hand-written labeller is the kind of workaround the owner's rules ask about first |
| A3 | A heatwave already running on 1 January 2020: what start does it show? | "Began before the record"; a start found by running detection, unshown, from late 2019; six days of December 2019 read as input only, so the first days of 2020 are exact | Six days as input only, and "began before the record" on such events. It keeps D93 as worded |
| A4 | The newest four to six days of the heatwave share are always revised upward later, because a cell counts only after five days. How is the figure dated? | Show the newest day and mark it provisional; show the figure for the day six days back | Show the day six days back as the figure, and say why once, in its evidence |
| A5 | The smoothing window: the paper's text says 30 days, the reference code uses 31 and requires an odd width | 31, named as the reference code's; 30, with a centred even window | 31, and the method says so and why |
| A6 | Beside sea ice the threshold sits barely above the average, or below it, so a tiny excess reaches the highest category. On the full thresholds, of about 253 million cell-days of the year, the threshold is below the average on 7,980 (1982-2011) and 20,429 (1991-2020), by up to 0.09 degrees; a few hundred more cells a day have a gap under 0.01 degrees | A smallest gap below which a cell takes no category; leave such cells out of heatwaves where ice is present; leave it | A smallest gap. The counts are now measured; the value is the owner's to choose |
| A7 | When is a heatwave "at" a place? | The named sea the place lies in (needs a regions file and region ids in the content); the heatwave's cells cover the place | The cells cover the place |
| A8 | The smallest area that counts as an event, the lead-in shown before an event, one category for a whole area, the band for the share | The coordinating session sets them after measured counts and shows the table; the owner sets them now | Set after measured counts, shown as a table |

## B. Other data questions

| # | Question | Options | Recommendation |
|---|---|---|---|
| B1 | Pulse's globe picture (O108) | The browser draws a flat map from the day's data file; the job draws a picture (reopens D95); absent until the Globe exists | The browser draws it. It needs no drawing job |
| B2 | Pulse's ranges (O110). Built as: 30 days, one year, since 2020 | Keep; change | Keep |
| B3 | Floats (O109). Built as: each float's latest position in the last 30 days, not a record from 2020 | Keep; hold a record from 2020 | Keep |
| B4 | The Argo dataset's credit. RFC-014 records only "with the acknowledgement and DOI"; the programme publishes an acknowledgement sentence | Record the programme's sentence in RFC-014 and use it; other wording | Record and use the programme's sentence, after one reading of its page |
| B5 | Which reefs bleaching alerts cover | The curated reef places; the provider's own regional stations; another reef atlas (terms unread) | The curated reef places |
| B6 | The dataset list the Sources page reads at build time. Its path is ignored by git | Generate it before each build and never commit it; commit it | Generate it before each build. The file carries the operator's notes |
| B7 | Who reads the temperature dataset's terms again before a map is public (O99)? | An agent re-reads and records, the owner accepts; rely on the reading of 23 December | An agent re-reads and records |
| B8 | The three vent positions come from a database licensed for non-commercial use | Keep them; replace them with positions from the discovery papers; drop the positions | Replace them with the discovery papers' positions |
| B9 | The development database has no named volume, so recreating its container loses the load | Add a named volume before the real load | Add it. It changes a compose file, which is the owner's to approve |
| B10 | The share picture's font, and how preview tags are added to an event's address | An openly licensed font committed with its licence; a route of Bathys's own that answers the event address with the tags | Both as stated |

## C. The site

| # | Question | Options | Recommendation |
|---|---|---|---|
| C1 | The figures are a mean over 60 S to 60 N and are labelled "Global mean", now with the band beside it | "Mean, 60°S to 60°N"; keep "Global mean" | "Mean, 60°S to 60°N". Existing tests name the old words, so the change needs the owner's go |
| C2 | Home shows "Ocean area in marine heatwave: unavailable". The rule is that what is not in V1 yet is absent (D19); Pulse says "not listed yet" | Remove the row until detection exists; keep it | Remove it. An existing test requires the row, so the change needs the owner's go |
| C3 | "Every page has at least one Lens note" (D43) is not met: 32 pages have none, 21 have one only behind the open panel | Add glossary terms for what those pages are about; accept the gap for V1; change the rule to "where Science explains something on the page" | Add about a dozen glossary terms, then accept what is left |
| C4 | A Lens note's line: the visual contract says two glossary sentences; the build shows the line of what the note links to | The glossary's sentences; the target's line | The glossary's sentences |
| C5 | The site framework's router writes three keys to the browser's session storage. The constraint says nothing is stored in the browser | Accept and say so in the constraint (they hold scroll position and are gone when the tab closes); find a way to turn them off | Accept and say so |
| C6 | The release check passes. May it join `make ci` and CI? | Yes; not yet | Yes, so that a regression is caught on every push |
| C7 | Drawings are not in git, so a deployed site has none (open since D24) | Commit Bathys's own drawings; fetch them at deploy time from storage outside the repository | Commit Bathys's own drawings, after the licence question C8 |
| C8 | Bathys's drawings are shown as CC BY 4.0 from the footer's statement; their records hold no licence. Some were checked against share-alike photographs | Record a licence per drawing; take advice on whether a reference photograph's licence reaches a drawing checked against it | Take the advice first |
| C9 | The gray whales chart's numbers live in the mock-up's code with no source; a chart block in a feature article carries no data | Give the chart block its data and a source in the article's file (a change to a shape); leave the chart out | Give it data and a source |

## D. Drawings

Six drawings were corrected from the existing ones (D117) and checked independently. Three points remain.

| # | Drawing | State | Options |
|---|---|---|---|
| D1 | Blue whale diagram | The krill and the feeding whale sit on the crest of the dome; krill gather west of it. The note under the drawing now says so | Leave it with the note; one more correction |
| D2 | Marine iguana plate | The tail is about 1.1 times head and body; published lengths give about 1.5. One correction did not reach it and was not used | Leave it; one more correction; a new drawing |
| D3 | The two corrected diagrams | About 1,400 pixels wide against 2,200 before | Leave them; enlarge them with the image service (costs credits) |

## E. Wording the reviews left to the owner

Each is a sentence that a source does not fully carry. Nothing is changed.

- Southern residents article: fishing is restricted when Chinook are "forecast" to be few. The source says limits apply
  when numbers "fall to a certain level" and speaks of no forecast.
- Humpbacks article: entanglement and collisions are both called "serious" threats. The sources support that for
  collisions only.
- Sardine run entry: "Each early winter". The research says "in most years", and failed runs grow more frequent.
- Scalloped hammerhead entry: "at night they hunt alone". The sources say they move offshore at night to forage.
- Humpbacks entry: "where" names two island groups; the lede names four.
- Grand Congloué article: three quotations, where the recipe allows two.
- The glossary's recorded review predates eight of its definitions (D116).
- Stories index: "every claim cited". Not every claim carries an evidence marker.

## F. Judgement calls made overnight, for the owner to confirm or reverse

- A test of the load had a made-up provider with a 61-day hole of old days. The new rule that stops a run when the
  provider seems gone reads that as a failure, so the test's start date moved. Its assertions are unchanged.
- The assertion of the downgrade test on the two region tables is kept, measured from below the newer migration.
- The scalloped hammerhead plate's head still barely reads as a hammer. It is not corrected.
- Home keeps the heatwave row (C2) and the labels keep "Global mean" (C1) until the owner answers.
