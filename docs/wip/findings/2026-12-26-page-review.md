# The built site, page by page (2026-12-26)

## Summary

Every built page, 197 of them, was loaded and photographed at 390 and 1440 px, and the eight top-level pages
also at 900 px. The links all resolve, nothing is fetched from another origin and no page scrolls sideways with
the Lens off. What a visitor minds is visual: fifteen place entries with no picture draw a giant icon over their
text, phone layouts collide or become unreadable in several places, links on the paper reading surface are close
to invisible, and some live blocks say "unavailable" beside pages that show the figure.

Two builds were read, both served at <http://127.0.0.1:8480/>.

- **First build**, about 14:40, from the working tree: the first full set of screenshots.
- **Second build**, about 15:30, commit `f3cf3879`: a second full set. The counts and findings below describe
  this build unless a row says "first build".

Between about 15:22 and the return of the second build the site was stopped. Nothing fetched in that gap is
counted.

## Findings

Ordered by how much a visitor would mind. Paths of files are under `web/src/` unless they start elsewhere. The
file named is the most likely one; none of the causes was proved by a fix.

| # | Page | Width | What is wrong | Likely place | Pages | Severity |
|---|---|---|---|---|---|---|
| 1 | Place entries without a picture | both | The kind icon fills the panel (629 by 637 px at 390), covers tabs and tiles, "No picture yet" prints over the body text and the panel scrolls sideways (651 px in 390). | `lib/components/atlas/Shot.svelte` (the `cp-` branch drops the `cat-art` class) and `lib/styles/50-shared-pages-after-tour.css` | 15 | broken |
| 2 | Feature articles | 390 and 1440 | Credit links under figures on the paper surface are pale amber on cream, about 1.2 to 1, and cannot be read. | `lib/styles/30-lumen.css` (`--link`), `lib/styles/70-feature.css` | 11 | broken |
| 3 | Feature articles, opening | 390 | The photograph's credit has no side padding and prints over the last line of the standfirst. | `lib/styles/70-feature.css` (`.ft-credit`), `lib/components/feature/Article.svelte` | 6 of 12 | broken |
| 4 | Science: Marine heatwaves | both | "See it now" says the heatwave share is unavailable while Home and Pulse show 48.1%, and its link promises a heatwave layer that the Globe does not have. | `lib/components/science/SeeItNow.svelte`, `content/science-article/heatwaves.json` | 1 | broken |
| 5 | Stories with line charts | 390 | Axis figures are drawn about 5.5 px high and cannot be read. | `lib/components/stories/LineExhibit.svelte` | 3 | broken |
| 6 | Sources and credits (`/data`), El Niño table | 390 | The data table shows only its first column, with tall blank rows; the El Niño table stretches its rows to fit a column that is off screen. | `routes/data/+page.svelte`, `lib/components/science/Part.svelte` | 2 | broken |
| 7 | Pulse with the Lens on | 390 | A mark on a figure label widens the page to 437 px: the page scrolls sideways and the Lens note's close button and "Next" are cut. | `lib/components/shell/ScienceLens.svelte` (`.lens-mark` does not wrap), `lib/components/pulse/Figures.svelte` | 1 | broken |
| 8 | Feature article: the devil rays of La Ventana, end | 390 | The month's note prints over the heading "The year on the move". | `lib/components/feature/SeasonStrip.svelte` | 1 seen | broken |
| 9 | About, Privacy, Credits, Colophon, Library, event shell | all | The title touches the top bar: the gap is 0 px. | `lib/styles/`, the `vessels pv` page wrapper; `routes/atlas/event/+page.svelte` | 6 | poor |
| 10 | Every dated value: Home, Pulse, place pages, Globe legend | all | The provider's whole citation ("used in this study was acquired from …", DOI and file) is repeated under each figure; on a phone it is a wall of small text, three narrow columns on Home, two or three times in one place panel. | `lib/components/home/OceanToday.svelte`, `lib/components/atlas/HereToday.svelte`, `lib/components/ui/LiveFigure.svelte` | Home, Pulse, 48 place pages, Globe | poor |
| 11 | Home | 1440 | The right half of the first screen is empty where the mock-up draws the globe. UXS-010 records this as built. | `lib/components/home/Opening.svelte` | 1 | poor |
| 12 | Science section pages and "Go on in Science" | all | Visitors see "to write" chips, blank thumbnails, "This section's 101 is being written" and sections with "0 written"; UXS-007 says no V1 page shows a planned title. | `lib/components/science/Section.svelte`, `lib/components/science/Neighbours.svelte` | 11 sections and some articles | poor |
| 13 | Entry panel | all | The panel covers the Lens button, so a reader on an entry cannot turn the Lens on or off. | `lib/styles/`, `.cat-panel` stacking | 131 | poor |
| 14 | Place panels of Dominica, Magdalena Bay, La Ventana and Princess Alice Bank | both | "A heatwave state has not been worked out for this place yet", on four pages with feature articles. | the heatwave job's place list; `lib/strings/heatwave.ts` | 4 | poor |
| 15 | Live blocks on Upwelling, El Niño, Argo floats | both | "Live values are not available yet" under an "unavailable" mark. | `lib/components/science/SeeItNow.svelte` | 3 | poor |
| 16 | Feature maps, diagrams and openers that are not made | all | "The opening picture is not made yet" (one story) and "to draw" chips (two pages) are visible. | `content/`, `lib/strings/stories.ts` | 3 | poor |
| 17 | Trieste, US Navy, the Trieste dive, Credits | all | The credit reads "Unknown authorUnknown author" and ends cut off at "U.S. Navy El". | `content/pictures.json` | 4 | poor |
| 18 | Magdalena Bay | all | The entry is labelled "Strait"; it is a bay. | `content/place/magdalena-bay.json` (`kind: water`), `lib/strings/atlas.ts` | 1 and its list | poor |
| 19 | Entry panels | 390 | Words break inside a tile ("Massachus etts", "Challenge r Deep"). | `.cp-specs` in `lib/styles/` | several | poor |
| 20 | Library | all | Every one of 1170 sources says "no check date recorded". | `routes/library/+page.svelte`, `lib/strings/data.ts` | 1 | poor |
| 21 | Credits | all | Pictures are titled with raw file names ("File:… .jpg"). | `routes/credits/+page.server.ts`, `content/pictures.json` | 1 | poor |
| 22 | Globe, a card open | 1440 | The card covers the left end of the time bar, date included. | `lib/components/globe/Card.svelte`, `lib/components/globe/Stage.svelte` | 1 | poor |
| 23 | Globe without WebGL 2 | all | The two layer switches still show and can do nothing; the list of places below works. | `routes/globe/+page.svelte` | 1 | polish |
| 24 | Globe | 390 | With a layer on, the legend is below the first screen and the bottom bar cuts the credit line; the disc sits low under three rows of controls. | `lib/components/globe/Stage.svelte`, `lib/components/globe/Legend.svelte` | 1 | polish |
| 25 | Globe | 390 | The four Azores points overlap and Princess Alice Bank cannot be tapped at the opening view. | `lib/components/globe/Points.svelte` | 1 | polish |
| 26 | Shell, panels, feature articles | 390 | Targets under 44 px: the panel's close (36 px) and "Data" tab, the wordmark (23 px high), the search button (26 px wide), month buttons (28 by 22), evidence marks (26 px), breadcrumbs (16 px). | `lib/styles/`, `lib/components/shell/SiteHeader.svelte` | all | polish |
| 27 | Catalogue cards and panels | both | Tile labels are 9.9 px, status and kind chips 10.6 px. | `lib/styles/` (`.cat-figs`, `.cat-status`) | 162 | polish |
| 28 | Marine heatwaves diagram | 390 | The year is cut at May with no sign that it scrolls. | `lib/components/science/YearDiagram.svelte` | 1 | polish |
| 29 | Atlas, depth view | 390 | Zone names run into the axis and its dots. | `lib/components/atlas/DepthView.svelte` | 1 | polish |
| 30 | Feature article map (hammerheads) | 390 | "GALÁPAGOS" is cut to "LÁPAGOS". | `lib/components/feature/RouteMap.svelte` | 1 seen | polish |
| 31 | Entry panels with a long kind chip | 390 | The chip runs under the close button. | `.cp-head` in `lib/styles/` | several | polish |
| 32 | Alvin, Missions tab | 390 | A card reads "No entry in the catalogue yet" (first build). | `lib/components/atlas/EntryPanel.svelte` | 1 seen | polish |

## Automatic results (second build)

| Check | Result | Worst |
|---|---|---|
| Console errors and warnings | 1 page | the not-found page's own 404 |
| Failed requests | 1 page | the same |
| Requests to another origin | 0 | |
| Sideways scroll, Lens off | 0 pages | |
| Sideways scroll, Lens on (390) | 1 page | Pulse, 437 px; 390-wide pictureless panels also scroll inside the panel |
| Internal links | 842 links, 275 addresses, 0 dead | |
| Links to an anchor that does not exist | 0 | |
| Broken or stretched pictures, figures without caption or credit | 0 | |
| "undefined", "NaN", "[object Object]" in text | 0 | the word "sample" appears in prose seven times, all in its ordinary sense |
| Pages with a tap target under 44 px (390) | 197 | row 26 |
| Pages with text under 11 px | 162 | rows 5 and 27 |
| Pages with a contrast ratio under the threshold, outside pictures | 12 | the feature articles' byline, 2.8 |
| Pages with no Lens mark, outside Science | 13 | event shell, Missions, Organizations, Species, Colophon, Privacy and seven entries |
| Largest Contentful Paint | not obtained | the headless browser reported no entry |

Two full-page shots of long catalogue lists at 390 (Missions and Organizations) fail in the headless browser in
the second build; their first screen and end were read, and the first build's full Organizations shot.

## What looks right and should be left alone

- The footer: on every page but the Globe, two rows of links, readable and spaced at 390 px.
- The Globe at 1440: centred disc, readable point names, one credit line, the two layers with legend and time
  bar. Its Atlas panel opens over the map, and without WebGL 2 the page lists the places by region.
- The feature articles' opening photographs: chosen and cropped well on a phone, each with a credit.
- Entry panels with a picture: title, picture, credit, tabs and tiles hold together at both widths.
- Species cards: our plates and the photographs sit well side by side.
- Stories index: four collections with counts that add to ten, and a clear featured story.
- Stories' bar exhibits and verdict rules: readable at 390 px, each with its source line.
- Science articles: one column, pictures with captions, sources at the end.
- Search: grouped results, and a plain line when nothing matches.
- The not-found page, the "More" sheet, Pulse's charts.

## Not covered

- Real devices and other browsers: only headless Chromium with software WebGL.
- Landscape phones, tablets other than 900 px, and browser zoom or large text settings.
- Keyboard use, focus order, screen readers and reduced motion.
- Hover states, the evidence drawer's content, the gallery and videos.
- Tabs other than Overview were opened on one entry only; story-view chapters, month buttons and Pulse's range
  buttons were not pressed.
- The Globe's zoom, drag, value readout, other days on the time bar and the region buttons.
- Not every screenshot was read by eye: every page type and several of each repeated type were; the rest were
  covered by the automatic checks only.
- Loading and error states of live blocks under a slow or absent API.
- The truth of the text itself.
