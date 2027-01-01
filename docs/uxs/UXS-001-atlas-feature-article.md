# UXS-001 — Atlas feature article

> **Status** · Draft v0.14 · 2027-01-01  
> **Visual fidelity** · Verified against prototype (the mock-up, `web/mockup/migration.html`)  
> **IA anchor** · IA §surfaces/atlas · IA §topbar-patterns/global-bar · IA §shared-tokens  
> **Related PRD** · PRD-004  
> **Related ADRs** · ADR-002, ADR-032  
> **Related RFC** · RFC-010 (places of interest and tracks), RFC-007 (credits and image variants)

## Why this UXS exists

A journey, a wreck or a reef deserves more than a catalogue card. The feature article is the long form of an Atlas
entry: a magazine piece with one editorial photo, one map, one drawing and a few hundred words, and it looks the same
for every subject.

## Principles

- The picture carries the page. Text explains what the picture cannot.
- The globe stays dark; reading happens on paper. Anything that annotates a map sits on the paper, not on the imagery.
- What is known and what is inferred look different. A solid line is a published place; a dotted line is inferred.
- A magazine page, not a stack. The margin carries what places the story; the text starts at the top beside it.
- One width per figure. A map, its legend, its calendar and its caption share the map's edges.
- Every image, drawing and number says where it comes from.

## Scope

In scope · the layout, tokens and states of one feature article, on desktop and phone.  
Non-goals · the catalogue card and side panel of an Atlas entry; the Globe's own panel for a place of interest; how an
article is researched and written (the feature article recipe).  
Boundary note · Behaviour rules belong in an RFC, not here. What a month button does to the map, and how the gallery
opens, are RFC-010 and RFC-007 content.

## Theme

Both in one page: a dark opening over the photo, then a paper reading surface. The paper does not follow the viewer's
light or dark setting; it is the Atlas's reading mode.

## Tokens

### Inherited from IA

`--mono-font` for labels, stamps and numbers; the display, text and mono families of IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| `--paper` | `#f4efe4` | Reading surface |
| `--paper-2` | `#ebe4d4` | Sketch, calendar and box ground |
| `--ink-p` | `#1d1b17` | Text on paper |
| `--muted-p` | `#6b6355` | Stamps, axis labels |
| `--rule-p` | `#d6ccb8` | Hairlines |
| `--hl` | `#b8862b` | The rules over the columns and the fact band |
| `--hl-ink` | IA §shared-tokens | Text in the highlight colour on paper: the drop cap, section labels, the byline, the place line |
| `--sk-route` | `#8a4fb8` | The subject's line in a sketch |
| marker yellow | `#f7d154` | Kicker, numbered markers |
| detail red | `#c0392b` | The locator's detail box |

Phase colours belong to the article's data: feeding green `#3b8a6b`, calving or winter blue `#5f9fc9`, travel out
sand `#c9a25a`, travel back orange `#e07a4a`, return or inferred leg violet `#8a7fb0`.

Type: titles and pull quotes in the display face, upright, the title at weight 300; body in Source Serif 4 at 1.16rem with a 1.7 line height; labels
in the mono family, upper case, letter-spaced 0.1em to 0.22em; map place names in Figtree 600.

## Layout

```text
┌──────────────────────────────────────────────────────┐
│ opening: full-bleed photo, dark gradient             │  up to 86vh
│ [KICKER]  Title (display), in the free corner │
│ dek, 40 characters wide                  photo credit│
├───────────────┬──────────────────────────────────────┤
│ margin 340px  │ BATHYS ATLAS · SUBJECT   (one line)  │
│ ───────────── │ ──────────────────────────────────── │
│ plate + label │ First paragraph, raised initial      │
│ six facts     │ text …                               │
│ [globe link]  │ section label                        │
│ small map     │ Section head                         │
│ locator+legend│ text …                               │
│ calendar      │ ┌── figure at column width ───────┐  │
│ month line    │ └─────────────────────────────────┘  │
│ ① ② notes    │ text, at least three paragraphs …    │
│ to scale      │ pull quote · photo · diagram         │
│ (paper below) │ text …                               │
├───────────────┴──────────────────────────────────────┤
│ the science · the data · sources · more journeys     │
└──────────────────────────────────────────────────────┘
```

| Region | Rule |
|---|---|
| Page | Paper up to 1340px wide with equal gutters left and right. From 1000px up: a 340px margin column, a 48px gap, and the text column on the rest. Both columns start at the top of the paper under a 4px rule in `--hl`. |
| Margin column, in order | The plate with its label; six facts in two columns; the link to the globe, the main action on paper (IA §shared-tokens/the-control); the map with its key; the scale figure. Nothing else. |
| Text column | One intro line in mono capitals, "Bathys Atlas · subject", on one line from 600px up and wrapping below it. Body in Source Serif 4 at 1.3rem. The first paragraph opens on a raised italic initial in `--hl-ink`. |
| Figures in the text column | Each takes the full column width: a diagram, a photo, an annotated photo, a chart, a pull quote. No two sit next to each other; at least three paragraphs separate them. |
| Plate | One ink and wash illustration of the subject on the paper, with no ground of its own. Under it, centred: the common name in mono capitals, the scientific name in display italic, one line on what to look for, and a stamp reading "Bathys illustration" with what it was checked against. That it is generated is said on the Colophon, not here. |
| Map | The route's bounding box with margin, between 0.8 and 1.25 wide to high, north up, at the margin's width. |
| On the map | The route coloured by phase, direction marks, place dots and names, letter-spaced sea and land names, numbered yellow markers. No months, no boxes, no legend, no locator. |
| Under the map | The locator (84px) beside the legend; then the calendar, the chosen month's line, the numbered notes and the caption, each at the margin's width. |
| Locator | A pale two-tone globe (blue water, cream land) with a soft shadow, a red box on the mapped area and the word DETAIL. |
| Calendar | Twelve month columns with hairlines. One row per phase: a coloured band over its months, a pointed end when the phase is travel, no text in the band (the legend names it). A vertical marker on the chosen month. |
| To scale | The subject's flat silhouette (slate `#2b3440`) and a diver 1.8m tall on one ruler, with the length at the ruler's end. No other animals. |
| Diagram | An ink and wash picture with no text in it; the page sets a mono label and one line above each scene, and a caption under it says what is not to scale. |
| Annotated photo | Labels in mono capitals with one line of text, a thin white leader and a yellow dot on the subject. |
| Below 1000px | One column: the margin's items in their order, then the text. |
| Opening, from 600px (a drawing from 1400px) | The picture fills the opening and the title block lies over it, in the lower corner away from the record's focal point: at the left where the point lies at or past the middle, at the right where it lies before. The block is no wider than the distance from its edge to the focal point, between 20 and 40rem, and the title's size follows the block. A photograph's credit stands in the other lower corner from 900px, and under the standfirst below that. A record with no focal point keeps the block at the left at its full width. |
| Opening, no free area | A record may say that its subject fills the frame (`no_free_area`). The picture is then shown whole, at most 62vh high and centred on the dark ground, and kicker, title, standfirst and caption or credit stand under it. |
| Opening, below 600px (a drawing below 1400px) | The picture is shown whole at the screen's width and its own proportions, and kicker, title and standfirst stand under it on the dark ground, the caption or credit after them. No text lies on the picture. A picture higher than 80vh is cropped to that, keeping the focal point in view. |
| More journeys | A small tile: picture at 4:3, kicker, title. Under a drawing, "Bathys illustration · CC BY 4.0", as the tiles of the Stories index say it. |
| Opening, when it is a drawing | The record's caption (`note`), in the photo credit's type and colour, on its own line under the standfirst at every width. The page adds "Bathys illustration" unless the caption names it already. A drawing with no caption carries the two words alone. The same label follows the caption of a drawing among the figures. A crop keeps the drawing's focal point in view, as a photo's. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout. The calendar marks the current month when the subject has a record for it, otherwise the first month that has one. |
| Hover | Links underline. Photos show a zoom-in cursor. |
| Active | The chosen month is underlined in the month row; its band is at full strength with an ink outline; places with no record that month are greyed on the map. |
| Focus | A 2px outline in the ink colour on paper, in white on the opening photo. |
| Disabled | A month with no published record is chosen like any other; its line reads "No published record for this month." Nothing is hidden. |
| Loading | The opening holds its height on the dark ground; figures hold their aspect ratio on `--paper-2`. |
| Empty | An article with no route has no map figure; one with no drawing has no sketch. An article with no opening picture carries a TODO note under its standfirst, which a release does not print. |
| Error | A photo that fails to load leaves its caption and credit in place. A failed map leaves the legend, calendar and notes. |

## Accessibility

- Body text on paper is `--ink-p` on `--paper`, above 12:1. Text in the highlight colour is `--hl-ink`, above 4.5:1 on
  `--paper` and on `--paper-2`. Band labels are white on the phase colour at full strength.
- Every map, sketch and chart has a text alternative that states its content, not its type.
- The month row is a group of buttons with a pressed state; the month line is a polite live region.
- The numbered notes repeat in text what the markers mark, so nothing depends on seeing the map.
- No motion is needed to read the page. The calendar marker moves without animation when reduced motion is set.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] The map, legend, calendar and caption share one left and one right edge.
- [ ] Nothing but the route, its marks and names sits on the map imagery.
- [ ] Inferred legs are dotted, and the legend says so.
- [ ] Every photo carries author, licence and a link to its source; every drawing says it is drawn for Bathys and from which study.
- [ ] The sources block says nothing about how the text was drafted or reviewed; the Colophon alone says that Bathys is
  made with AI.
- [ ] No text lies on the opening picture below 600px, below 1400px where it is a drawing, or at any width where the
  record says it has no free area.
- [ ] No two figures in the text column are adjacent.
- [ ] The page has no horizontal scroll at 390px and no console errors.
- [ ] Each of the eight states above matches the mock-up.

## As built

The pages Part 1 builds differ from this contract as listed. The list is what the builders reported (commit messages
of 2026-12-25) and the code shows; the document has not been verified against the built pages.

- The route map stands on a plain ground, and there is no locator globe: the mock-up's pictures for them have no
  record.
- The gray whales chart is left out: its numbers have no source.
- No picture zoom.
- A sketch's labels stand as titled lines with the drawing; no position is asked of them (D113).
- No page says whether an article was reviewed; a release gives an article with no recorded review no page (ADR-019).

## Changelog

- v0.14 · 2027-01-01 · The link to the globe is the plate of the main action in the article’s highlight and ink (owner).
- v0.13 · 2026-12-31 · No line about drafting or review under an article.
- v0.12 · 2026-12-30 · No italics but scientific names; titles, quotes and raised initials take the display face.
- v0.11 · 2026-12-28 · A drawn opening is stacked below 1400px, the picture whole and the title under it, as every
  opening is below 600px: on a tablet and a narrow desktop window the tall crop put the title on the drawing's
  subject. A photograph keeps 600px.
- v0.10 · 2026-12-28 · The layout rule of the opening changes, asked for by the owner after the title block was seen over
  the subject. Below 600px the picture is shown whole and the title stands under it. From 600px the title block takes
  the lower corner away from the focal point and stops at it. A picture record may say it has no free area
  (`no_free_area`), and its title stands under it at every width. A drawing among "More journeys" is labelled.
- v0.9 · 2026-12-28 · A drawn opening and a drawn figure are captioned and called a Bathys illustration, once. A
  drawing may record a focal point.
- v0.8 · 2026-12-28 · Below 600px the intro line wraps, so that the subject's name is read whole.
- v0.7 · 2026-12-27 · Under "Cite this page", a link to the list of every feature article (UXS-010).
- v0.6 · 2026-12-27 · Under the notes, "Cite this page": title, Bathys, address and the day reviewed, as selectable text (UXS-007).
- v0.5 · 2026-12-26 · Text in the highlight colour on paper is `--hl-ink` (D212). A missing opening picture and an unreviewed
  draft are TODO notes (D213).
- v0.4 · 2026-12-26 · "As built": where Part 1's pages differ. The contract is unchanged.
- v0.3 · 2026-12-24 · The owner's review: a margin column (plate, facts, small map, scale) beside the text; one intro
  line; the scale figure shows the subject and a diver only; diagrams are generated in the house style.
- v0.2 · 2026-12-24 · The plate figure added; the scale figure uses house silhouettes.
- v0.1 · 2026-12-24 · Written from the mock-up after the owner's review of the map, calendar, locator, callouts and
  the composition under the map. The scale silhouettes are house graphics; the plates do not exist yet.
