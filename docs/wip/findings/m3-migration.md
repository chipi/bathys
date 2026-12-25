# Moving the science content into `content/`

Run on 2026-12-25. One script read the mock-up's data and drawing code, wrote the files, checked them against the
source and was then deleted. The mock-up is unchanged.

## Counts

| Kind | In the source | In `content/` | Note |
|---|---|---|---|
| Science section | 10 | 10 | 7 have an opening text; `seafloor`, `journeys` and `how-we-know` have none |
| Science article | 48 (8 full, 10 short, 30 planned) | 48: 8 `full`, 40 `planned` | the short texts stay in the mock-up (D101) |
| Lens words | 15 | 15 | `lens.json` |
| Data views | none | 4 | `data-views.json`: `globe-floats`, `globe-heatwaves`, `globe-temperature`, `pulse` |
| Graphics records | 2 left out by the move of organizations and pictures | 2 added, without labels | `graphics.json` holds 55 |

The ten short texts that did not move: `below`, `vents`, `mapping`, `wrecks`, `migrations`, `bleaching`,
`hammerheads`, `mantas`, `ships` and `tracking`. Each has a `planned` file with its title.

## The full articles

| Article | Parts | Figures in `figs` | Sources | `explains` | Review file in `docs/research/` |
|---|---|---|---|---|---|
| `light-zones` | 7 | `waters`, `nightly` | 23 | 0 | `2026-12-25-science-article-light-zones-review.md` |
| `bioluminescence` | 7 | `defences`, `below` | 16 | 0 | `2026-12-25-science-article-bioluminescence-review.md` |
| `sst` | 7 | `measure`, `upwelling` | 16 | 3 | `2026-12-25-science-article-sst-review.md` |
| `heatwaves` | 7 | `year`, `start` | 25 | 3 | `2026-12-25-science-article-marine-heatwaves-review.md` |
| `upwelling` | 7 | `coast`, `equator` | 33 | 2 | `2026-12-25-science-article-upwelling-review.md` |
| `why-the-sea-is-salty` | 7 | `cycle`, `places` | 27 | 1 | `2026-12-25-science-article-why-the-sea-is-salty-review.md` |
| `how-sound-travels` | 7 | `reach`, `echo` | 19 | 1 | `2026-12-25-science-article-how-sound-travels-review.md` |
| `argo` | 6 | `float`, `blind` | 25 | 3 | `2026-12-25-science-article-argo-review.md` |

All eight review files are there. The seven sections with an opening text record
`2026-12-25-science-openers-review.md`. That each text follows its review's findings was not re-checked here.

## Taken from the drawing code

- The `start` explainer of `heatwaves`: alt text, marks, key and caption.
- The diagrams `year` and `below`: alt text and caption, with no marks, key or picture.
- The column headings of the table "Five that are remembered".

The words inside the two diagrams' drawings stay with the drawing.

## What does not fit

- **The labels of 2 graphics records** (`science-heatwaves-start`, `science-bioluminescence-defences`) are not
  carried. Each is a list of four titles with no position and no text, and the schema takes `[title, text]` or
  `[x, y, title, text]`. The titles are "An ordinary day", "A deep mixed layer", "Under high pressure", "A thin
  warm layer" and "A glowing cloud", "The shrimp slips away", "Plankton flash", "A larger hunter".
- **The figure `profile`** of `how-sound-travels` is named by a part and described nowhere. The part keeps the name;
  `figs` has no entry for it.
- **The 7 sections with an opening text have no source list**: the mock-up holds none. A release refuses them.

## Dropped or changed

| What | Where |
|---|---|
| Six sample or one-off values of "See it now", each with its date line | `sst` (2), `heatwaves` (1), `upwelling` (2), `argo` (1) |
| The link "One heatwave, day by day" to the sample event page | `heatwaves` |
| The short texts that the full article had replaced (body, links, caption) | `sst`, `heatwaves`, `argo` |
| The 10 short texts, with their pictures, captions and links | the ten ids above |
| `fig: null` on the part "How the light is made" | `bioluminescence` |
| `opener: null` | `seafloor`, `journeys`, `how-we-know` |
| The term label "Argo program"; the glossary says "Argo programme" | `sst`, `why-the-sea-is-salty`, `argo` |
| Source keys; each file numbers its own sources `s1` onwards | all eight full articles |
| `checked`, equal to the review's date, is `reviewed.on` | all eight full articles |
| The ignore-case flag of the Lens patterns; the alternatives are now separate items of `match` | `lens.json` |

The source key `WOA23` has two labels in the source; each article keeps its own.

A row's label keeps its words, so `argo`'s still names the dates of a count whose number is gone.

## Lens targets

A target that is not written points to its section, and the old link label is dropped.

| Term | Was | Now |
|---|---|---|
| `gl-bleaching-alert` | `bleaching` | section `journeys` |
| `gl-bathymetry` | `mapping` | section `seafloor` |
| `gl-hydrothermal-vent` | `vents` | section `seafloor` |
| `gl-rov`, `gl-auv`, `gl-hov` | `ships` | section `how-we-know` |
| `gl-thermocline` | `below` | section `temperature` |

`gl-mpa`, `gl-obis` and `gl-iucn-red-list` target their own glossary term.

## Links from places to Science

Of the 24 links the [move of places and species](m2-migration.md) left, 4 are `explains` relations on the article:
`sardine-run` and `blue-whales` from `sst`, `ribbon` from `heatwaves`, `argo` from `argo`.

`marine-iguanas` to `science.html#enso` has no article. The other 19 wait for their article to be written:

| Article | Places |
|---|---|
| `migrations` | `sardine-run`, `blue-whales`, `gray-whales`, `southern-residents`, `humpbacks-polynesia` |
| `tracking` | `blue-whales`, `gray-whales`, `southern-residents`, `galapagos-hammerheads`, `humpbacks-polynesia` |
| `hammerheads` | `galapagos-hammerheads`, `cocos` |
| `wrecks` | `thistlegorm`, `muskallunge` |
| `bleaching` | `ribbon` |
| `vents` | `lucky` |
| `mapping` | `challenger` |
| `below` | `gibraltar` |
| `ships` | `whoi` |

## For the pages

- The mock-up's page adds "Bathys illustration." after an opening caption and "Bathys illustration; not to scale."
  after an explainer's. The files do not hold those words, except in the `start` explainer, whose caption had them
  in the code.
- An `explains` relation gives an Atlas entry a link to a science article's address. No science route exists yet.

## What a release refuses

`scripts/content_check.py` with the source check on. Stories and feature articles were moved into the same checkout
while this ran, and the check's rule for an entry with no source changed, so the second column is the same checkout
without this move's files.

| Group | Without this move | With it |
|---|---|---|
| reference faults | 29 | 1 |
| facts with no source | 321 | 321 |
| entries with no source | 8 | 8 |
| sample marks | 1 | 1 |
| values with no source | 7 | 7 |
| places with no 'where' | 2 | 2 |
| missing positions | 8 | 8 |
| missing years | 86 | 86 |
| pieces not reviewed (the feature articles) | 8 | 8 |
| pieces with no source | 1 | 8 |
| missing picture licence fields | 25 | 25 |
| Total | 496 | 475 |

Before this move started, on a checkout without stories, the total was 455.

The one reference fault left is `content/story/antarctic-ice.json` naming the view `sources`, which
`data-views.json` does not list. It also fails `make content-check`.

## Output of the verification

```text
count science-section: source 10, files 10
count science-article: source 48, files 48 (full 8 of 8)
count lens: source 15, items 15
source values checked: 1355; found on the drop list or rewritten instead: 211; references checked: 219
problems: 0
VERIFY PASS
```
