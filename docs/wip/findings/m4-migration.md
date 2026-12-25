# Moving stories and feature articles into `content/`

Run on 2026-12-25. One script read the mock-up's data, wrote the files, checked them against the source and was
then deleted. The mock-up is unchanged.

## Counts

| Kind | In the source | In `content/` | Note |
|---|---|---|---|
| Story | 6 | 6 | 103 evidence notes, 7 to 10 chapters each |
| Feature article | 8 | 8 | `reviewed: false` on all 8 |
| `order.json` | 10 sections, 1 lead story, 3 collections | the same | Cousteau is left out |

The check of the move looked for 1,910 text values of the 14 pieces. 5 are on the drop list and the rest are in
the files, as they were or after a stated rewrite: the date, the collection id, link addresses, the hero picture id,
a chapter's verdicts and three chart values. 43 references were followed. Every `{ev:key}` marker has its note and
every note is marked.

## Evidence notes

Each note gains the ids of the entries in its story's list that its source wording names, matched by author, year
and title.

| Story | Matched | Unmatched |
|---|---|---|
| `antarctic-ice` | 21 | 0 |
| `murres` | 13 | 0 |
| `reef-2016` | 16 | 0 |
| `sealab` | 19 | 0 |
| `sst-2023` | 18 | 0 |
| `vents` | 16 | 0 |

One match is partial: `vents`, `rare` reads "Mullineaux et al. 2020, after Perfit and Chadwick 1998", and the list
has only the first. The note names that one source.

## Scorecards

The closing scorecard is not stored. Each row's idea is now the `idea` of a chapter's verdict, and the exhibit of
type `scorecard` keeps the title and caption. Rows rebuilt from the verdicts equal the mock-up's rows, in the same
order: `antarctic-ice` 7, `murres` 7, `reef-2016` 5, `sealab` 5, `sst-2023` 8, `vents` 5. No difference.

## Review records

All six stories name `2026-12-25-story-<id>-review.md` in `docs/research/`, and each file has a second pass.
Whether the story's text follows that review was not re-checked. The feature articles record no review: the owner's
decision is pending.

## Dropped

- The scorecard's three column heads, in each of the 6 stories.
- `vents`, `follow.data`: the link "Larvae caught at 9°50′N, 1998 to 2025 (BCO-DMO)" to an outside website that is
  already in the story's sources.
- `galapagos-hammerheads`: the credit written inside the article. The record `hammerheads-owner` holds the same four
  values, so no picture record was added.
- The Stories index's Cousteau row, "The man, the Calypso journeys, the diving saucer, Conshelf": no collection of
  stories is made for Cousteau (D90). Whether the index keeps a row is open (O105).

## What did not fit

Nothing was left out for want of a field. Three values of the sea-ice chart in `antarctic-ice` were written as text
and are now numbers: 1991 ("11.50"), 2009 ("12.00") and 2017 ("10.70"), so the trailing zeros are gone.

## Targets to reconcile

- **Data views** the stories name: `pulse`, `globe-heatwaves` and `sources`. `data-views.json` has no `sources`, so
  `make content-check` fails on the one link to it, in `antarctic-ice`.
- **Science articles** named: `argo`, `heatwaves`, `sst` (full) and `vents` (planned), the last from `vents`,
  `follow.science`.

## What is still drawn by code

A block of these types holds only its type. The page builder finds the data here.

| Block | Articles | Where the data is |
|---|---|---|
| `chart` | `gray-whales` | `web/mockup/feature.js`, `CH["gray-whales"]`: seven seasons with their 95% ranges, a title, a source line and the text read aloud |
| `sketch` | `sardine-run`, `blue-whales`, `southern-residents`, `galapagos-hammerheads`, `humpbacks-polynesia`, `marine-iguanas` | the record `sketch-<id>` in `content/graphics.json`. The drawings in `feature.js` (`SK`) are fallbacks the mock-up does not reach for these six |
| `scale` | the 7 articles about animals | `feature.js`, `SIZES` (article to silhouette); the records `sil-<name>` and `diver` in `content/graphics.json`; **the animal's length is only in `size` in `web/mockup/places-data.js`** |
| `plate` | the same 7 | the record `plate-<name>`, by the same `SIZES` |
| `map` | the same 7 | the place's `route`, `pts`, `segs`, `phases`, `callouts`, `mapLabels` and `labels`; `web/mockup/data/route-maps.json` and `heroes-views.json` |
| `season` | the same 7 | nothing of its own: the month bar is drawn under the map from the place's `months` and `phases` |

The lengths were not moved with the places (see [the move of places and species](m2-migration.md)), so no file in
`content/` can draw the scale figure's ruler.

## What a release refuses

`scripts/content_check.py` with the source check on, run on the same tree without and with the files of this move.

| Group | Without | With |
|---|---|---|
| references with no record | 0 | 1 |
| facts with no source | 321 | 321 |
| entries with no source | 8 | 8 |
| pieces not reviewed | 0 | 8 |
| pieces with no source | 8 | 8 |
| other groups | 129 | 129 |
| Total | 466 | 475 |

## Left to do

- The recipes' index and verification steps still name the mock-up's pages; only where a piece is written changed.
- The feature article recipe still writes the place record into `web/mockup/places-data.js`.

## Output of the verification

```text
count story: source 6, files 6
count feature-article: source 8, files 8
string values checked: 1910; found on the drop list instead: 5; references: 43
targets not there yet: view:sources
problems: 0
VERIFY PASS
```
