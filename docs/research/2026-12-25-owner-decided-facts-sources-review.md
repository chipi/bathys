# The sources of the fourteen facts decided by the owner: review

> Independent review of [the source record for the facts of decision D106](2026-12-25-owner-decided-facts-sources.md)
and of the thirteen facts it changes or removes in eleven entries, 25 December 2026. Every cited page is opened again.
Verdict: the values are the decided ones; one page view loses the Great Barrier Reef, and that needs a fix before this
ships.

## Verdicts

Ten values are cited: CONFIRMED 7, DERIVED 2, PARTIAL 1, WRONG 0, WEAK SOURCE 0, UNREADABLE 0. Three facts are
removed, and all three are gone. Each of the ten values reads exactly as D106 words it. `card` names only facts that
exist: `reef` on `ribbon`, nothing on `sargasso-sea`.

In the eleven files, `git diff` shows only the named values, their `sources`, `card`, the removed facts and the added
sources `aquarius` s4 and `scalloped-hammerhead` s22 and s23. No edit to `end_year_unknown`, `no_position` or
`reviewed` appears in these files. The record's quotes are on the pages word for word, after line breaks are joined.

## The table

| Entry, key | Verdict | What the page shows | Change |
|---|---|---|---|
| oceanxplorer `beam` | CONFIRMED | "Breadth Overall 21,40 m (70,21 ft)" | none |
| falkor-too `berths` | CONFIRMED | "outfitted with 98 berths"; the FAQ has "70 berths" | none |
| aquarius `depth` | CONFIRMED | "Deployed 19 metres underwater"; "approximately 63 feet deep" | none |
| fiu `founded` | PARTIAL | law "in June 1965", opening 1972; also "founded in 1969" | owner |
| great-barrier-reef `depth` | CONFIRMED | "oceanic waters over 2,000 metres deep" | change 1 |
| humpbacks-polynesia `in_polynesia` | CONFIRMED | "De juillet à fin octobre" | none |
| blue-whale `length` | DERIVED | "about 90 feet", "about 110 feet" | none |
| humpback-whale `food` | CONFIRMED | "shrimp-like crustaceans (krill) and small fish" | none |
| scalloped-hammerhead `depth` | DERIVED | "from the surface"; "deep dive to 1240 m" | change 3 |
| scalloped-hammerhead `cites` | CONFIRMED | "delayed until 14 September 2014" | change 2 |
| sargasso-sea `depth` | removed | fact and card entry are gone | none |
| ribbon `imagery` | removed | fact and card entry are gone | none |
| ribbon `seafloor` | removed | fact is gone | none |

## The cases looked at hardest

- **scalloped-hammerhead `depth`.** The paper is about this species: its title names *Sphyrna lewini*, and it reports
  one tagged female off Hawaii Island, "a species record deep dive to 1240 m". A plain client gets a browser check at
  the cited PubMed Central address. The same address opens through a fetch tool, and the web.archive.org copy of
  5 February 2025 carries the full text. The older record it replaces is 1,042 m. The value combines two pages: s14
  gives "from the surface to depths of over 1200 m", s22 the 1,240 m.
- **falkor-too `berths`.** 98 is the ship's total. The launch release says scientists, students, media and others take
  part through these berths, and a Baird Maritime refit article says "a total of 98 berths for the crew, scientists,
  technicians, and other visitors". The label "Berths" means that total. The institute's undated FAQ still says 70,
  and the entry still lists it as s3. The owner has decided between the two.
- **fiu `founded`.** The page says the 1965 law "instructed" the boards "to begin planning for the development of a
  state university", and that FIU "was on its way to becoming a reality". Lower down it says "Florida International
  University was founded in 1969". The wording "1965 by state law" is a reading of the first passage; the page's own
  founding year is 1969. The record lists the 1969 sentence but says the page states the decided value.
- **blue-whale `length`.** 90 ft is 27.43 m and 110 ft is 33.53 m. The page ties the first to "the North Atlantic and
  North Pacific" and the second to "the Antarctic". The page hedges both figures with "about"; in the value, "about"
  reads most naturally with the first.
- **great-barrier-reef `depth`.** The sentence is about the depth range of the property, which reaches from the shore
  "beyond the continental shelf to oceanic waters". The label "Depth" on an entry of kind reef does not say that, and a
  reader can take it that the reef reaches 2,000 m.
- **aquarius `depth`.** 63 ft is 19.20 m, so "19 m" is fair. The manual gives the depth of the sand patch, which is the
  seabed, as the entry's `depthNote` says. The operator's fact sheets give 60 ft (18 m).
- **humpbacks-polynesia `in_polynesia`.** The leaflet says July to the end of October for arrival and occupation. Its
  window of 20 July to 20 November governs authorised observation.

## Text that still says something else

These are listed, not judged wrong.

- `content/place/humpbacks-polynesia.json`: `lede` "from about July to November"; `months` 6 "First arrivals at
  Rurutu" and 11 "Leaving south"; `phases` "Breeding and calving" covers months 7 to 10.
- `content/graphics.json`: "French Polynesia · July to November".
- `content/feature-article/humpbacks-polynesia.json`: "From July" agrees; the leaflet paragraph gives the
  observation window.
- `content/organization/fiu.json`: `curio` and `about` give Aquarius as 60 feet down; `about` says the Legislature
  founded the university in 1965.

## Required changes

1. **The Great Barrier Reef leaves the Atlas view by depth.** `placesByDepth` in
   `web/src/routes/atlas/views.server.ts` takes `depth_m`, or else `metresOf` of the depth fact
   (`web/src/lib/components/atlas/depth.ts`). Its pattern reads "0–100 m" and returns null for "to over 2,000 m", and
   the entry has no `depth_m`. The reef therefore drops from both the figure and the table. In
   `content/place/great-barrier-reef.json`, add `"depth_m": 50`, the point where the committed value put it; the view
   then prints "to over 2,000 m" beside it. If the owner wants it placed deeper, the number is theirs to choose.
2. `content/species/scalloped-hammerhead.json`: set the label of s23 to
   "UN News: New UN-backed protections for sharks, manta rays enter into effect".
3. Same file: set the label of s22 to "Anderson et al. 2022, Journal of Fish Biology: Observations of a
   species-record deep dive by a central Pacific female scalloped hammerhead shark (Sphyrna lewini)".

The record then needs one line changed: under "Not as decided", `fiu` `founded` is partial, since the cited page does
not state a founding in 1965 and gives 1969.

The `sargasso-sea` entry also leaves the view by depth. That follows from removing its only depth and needs no change
unless the owner expects the sea to stay there.

## For the owner

| Fact | Decided value | What the sources say | Question |
|---|---|---|---|
| fiu `founded` | 1965 by state law; opened 1972 | same page: "founded in 1969" | keep the wording |
| great-barrier-reef `depth` | to over 2,000 m | waters in the property | relabel, e.g. "Water depth" |

## Method

- **A changed value is followed to the code that reads it.** `depth` facts of places are parsed by a pattern; new
  wording can remove an entry from a view without failing any check.
- **A label is checked against what the sentence measures**, here the property and not the reef.

## Not covered

- `make web-check` and the other test targets are not run; change 1 rests on reading the code and on testing the
  pattern against both values with Node. The built page is not opened.
- The PubMed Central page is not read by a plain client. Wiley refuses (403) at the DOI address.
- Whether CITES changed the hammerhead listing after November 2025 is not checked.
- Baird Maritime is read for `falkor-too` only; it is not cited.
- Only the thirteen facts are judged. Other facts, ledes and relations in these files are not.
- The search for text that repeats old values covers `content/` by keyword, not by reading every article.
