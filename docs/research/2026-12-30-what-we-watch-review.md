# What we watch: an independent review

> A review of the seven pages of What we watch and their overview, dated 30 December 2026. It covers science,
> consistency, quality of information and use. It was done by a reviewer who built none of it, in two passes.

In short: the numbers hold, worked out again from the providers' files. The first pass found five faults that
misled a reader; all five are mended. No finding of the second pass misleads badly enough to stop the pages.
Eight smaller points stay open.

The second pass read commit `911762e2`; the first read `a304449b`. The pages ran in Chromium on a stand-in
server: the built site, with the products' published answers. It marks every product late, so the real rule for
"late" was not seen.

## First pass, point by point

| Point | Now |
|---|---|
| Month labels one month late | Settled |
| Places counted on a day when new heatwaves cannot yet show | Settled: a week behind, 50 of 94 on 18 December, and a limit says why |
| Floats: the dot is not always the newest report | Settled: said, with the count of 23 |
| El Niño: NOAA's index not named and far lower | Settled: named, 2.15 °C checked against NOAA's table, "by our count" |
| Citations | Settled: value, day read, address, and Hobday for heatwaves |
| Two numbers for 1997; unnamed baselines; "far warmer"; "furthest from usual"; chart keys | Settled |
| Floats limit on shallow and enclosed seas | Settled differently: "shallow" left out for want of a source. Accepted |
| Floats "preliminary" with nothing dotted | Settled: "counts can still rise" |
| Claims without a source | Settled: sources added, the unsupported sentence cut |
| Plain words, the change note, method names | Settled |
| Saved picture; axis labels; order of sections; article links | Settled |
| Links to a section of Pulse | Settled differently: worded "Further down the page", not anchored, because the sections appear after loading. Accepted |
| Late notes above the overview | Open, see below |

## Reef heat

Worked out again from Coral Reef Watch's files, all 32 reefs, with a square of 11 by 11 cells and again with a
circle of 25 km. The 2024 yearly file, fetched afresh, is byte for byte the one the product read.

| Quantity | Again | Page | Pulse, Reefs |
|---|---|---|---|
| Reefs at 8 heat weeks or more, 29 December | 2 of 32 | 2 of 32 | 2 of 32 |
| The same, 2024 | 19 of 32 | 19 of 32 | 19 of 32 |
| Phoenix Islands, 29 December | 14.55 (circle 14.10) | 14.6 | nearly fifteen |
| Komodo, 29 December | 8.48 (circle 8.70) | 8.5 | more than eight |
| Tropical sea at 4 or more | 22.07% | 22.1% | 22% |

With the square, every reef's value for both days is the product's to 0.02. The yearly maxima of other years were not worked out
again.

"Usual": Coral Reef Watch's method page gives "1985-1990 plus 1993 only". This page is right. Pulse's "around
1985 to 1993" also takes in 1991 and 1992. Pulse should read "as it was in 1985 to 1990 and 1993".

The rest of the page agrees with the same source: the 1 °C threshold, twelve weeks, and what 8 heat weeks mean.

## Places: 50 of 94

The first pass got 51 and 49 where the product has 50 and 48. The three places that differ (Azores Current, Baa
Atoll, Blake Plateau) all lie on an edge between cells. The review's script gave such a point to the
south-western cell; the site's one rule gives it to the north-eastern. The product stands.

## Open

None of these stops the pages. In the order worth doing.

1. **Reef heat, the headline.** "The Phoenix Islands (14.6 heat weeks) and Komodo (8.5 heat weeks)." has no
   verb. Write "They are the Phoenix Islands (14.6 heat weeks) and Komodo (8.5)."
2. **Reef heat, words.**
   - Add the limit "Only the surface: corals live below it, at depths this does not read."
   - "Never beside the temperature scale" speaks to a designer. Write "Not a temperature", and "Heat weeks count
     time spent too warm, against another usual than ocean temperature's."
   - "14.6" and "24.1" under the chart need "heat weeks".
3. **A place's own page reads the newest day, this count the settled day** (read in the code; the place panel had
   no data here). Under "Atlas, the places" add "for the newest day, which can differ from this count".
4. **"See them on the Globe"** sits under a map coloured by heatwave. The Globe shows the places without that
   colour (no such code found). Write "See our places on the Globe".
5. **Late notes.** Three two-line notes are too heavy, and each row already says "To" its day. One line, naming
   only what is late: "Late: NOAA's newest day is 25 December." With more: "Late: NOAA to 25 December, Argo to
   27 December." By the rule in `state.py`, only NOAA would be late on 30 December, if every job had run.
6. **"Bathys gives out no files and has no address for programs."** The routes can be fetched by a script, and
   the technical reference says so. Write "Bathys offers no download and no interface for programs." ADR-016 does
   not carry this claim (it says a day file hands every value to anyone who asks); PRD-009 does.
7. **Text at 200%** (tried by doubling the root font size): on the overview the small table of the seas is
   clipped and its lines vanish. The site's top bar also overlaps; that is not these pages'.
8. **El Niño.** "2.15 °C for September to November" is dated and true, and NOAA's next value is due within
   weeks. Refresh it monthly with the article, or leave the number to the article.

## What was checked since the first pass

- **Atlas place pages:** the code of the panel and of its route. Not seen with data.
- **Pulse, Slow changes, against the floats page:** its words name Argo floats mapped by Roemmich and Gilson for
  temperature below the surface; it gives no count of floats to disagree with. The view's data did not load here.
- **The Globe's places:** the list of places and the code; no heatwave state there.
- **1024 px:** no sideways scroll, nothing cut. **200%:** point 7.
- **Empty state:** a page whose product holds nothing says "No day is held yet." The overview's empty state was
  not reached.
- **Saved pictures and copied citations:** tried on every page.

## Not checked

WebKit, a real screen reader, touch drag, a slow network, keyboard order down the overview, the real rule for
"late" against a running server, Coral Reef Watch's station method (the limit on station values), NOAA's
algorithm description, the strong-area count against Pulse, and the yearly heat maxima other than 2024.
