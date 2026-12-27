# UXS-006 — Stories: the index and the written story

> **Status** · Draft v0.8 · 2026-12-27  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/stories-index.html`, `stories.html`,
> `mockup.js`, `base.css`, `flavors.css`)  
> **IA anchor** · IA §surfaces/stories · IA §url-structure · IA §shell-regions · IA §shared-tokens  
> **Related PRD** · PRD-003  
> **Related ADRs** · ADR-002, ADR-011, ADR-017, ADR-018  
> **Related RFC** · RFC-007 (credits), RFC-015 (the web application)

## Why this UXS exists

Stories is where Bathys is read from start to end. A story needs a page that keeps one column of reading and shows its
sources while it tells.

## Principles

- One column of reading. Nothing competes with the text beside it.
- A claim can be checked where it is made.
- Depth is literal: a collection's mark says how deep its subject lies.

## Scope

In scope · the Stories index and one written story's page, on desktop and phone.  
Non-goals · the evidence drawer and the shell (IA §shell-regions, UXS-003); the feature article (UXS-001); the dated
story inside an Atlas entry (UXS-002); how a story is written. Guided tours and their player are after V1: stories in
V1 are the written stories (D18).  
Boundary note · Behaviour rules belong in an RFC, not here. How the page moves to a chapter and how the current
chapter follows the reader belong to RFC-015.

Not drawn, so not specified: a collection's own page and its list of stories; the end of a story and its list of
sources; the index while fewer than twelve stories are written; the index with its collections, four since D185.

V1 needs twelve stories (D90); six are written first (D38). Cousteau's material is told as feature articles in the
Atlas and holds no story (D90). The mock-up still draws a Cousteau collection row; whether the index keeps it as a row
that leads to those articles, or drops it, is open (O105), and the index's layout with three rows is not drawn. The
first set has two forms, the written story of this
contract and the feature article of UXS-001 (D39). Open: the form of the rest, decided at the reassessment (O42).

Science Lens · UXS-003 draws the marks; a story adds nothing to them.

## Theme

Dark only. Only strong turquoise is ruled out; pale mint text and dark teal-leaning grounds stay (D46). The index sits on the ground of the Atlas pages; a story sits on the Register 2 ground, `#040e1b`.

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--rule`, `--link`, `--gutter`, `--radius-ctl`, `--chart`, `--chart-fill`, `--c-place`,
`--c-species`, and the display, text, name, label and mono families of IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| label text | `#7fa2b2` | Upper-case labels |
| depth bar | `linear-gradient(#f2b84b, #0b2a3a 50%, #000)`, 10px wide | A story's or a collection's depth |
| depth dot | 14px glow, white into `#8fd17a` | Where on the bar it lies |
| `--radius-img` | `14px` | The story's opening photograph |

## Layout

```text
index (up to 1240px)            story, 960px and up
┌──────────────────────────┐    ┌────────┬───────────────────────────┐
│ Stories                  │    │ photo  │ Title                     │
│ one line                 │    │ 300px  │ STORY · chapters · sources│
│ ├─●  LABEL               │    │ credit │ standfirst · published    │
│ │    Featured title      │    ├────────┴───────────────────────────┤
│ │    standfirst · date   │    │ 1 name  2 name  3 name  4 name     │
│ Collections              │    ├────────────────────────────────────┤
│ ├─●  name                │    │          text column, 700px        │
│ │    line · count        │    │          heading, text, note,      │
│ │    credit              │    │          chart and caption         │
│ …                        │    │ footer                             │
└──────────────────────────┘    └────────────────────────────────────┘
```

| Region | Rule |
|---|---|
| Index head | Title `clamp(2.3rem, 5vw, 3.6rem)`; one line in `--muted`, at most 60 characters wide. |
| Featured story | One link between two hairlines: the depth bar in a 70px column, then the label (collection, chapters, sources), the title at `clamp(1.8rem, 4vw, 2.8rem)`, the standfirst in `--muted` 1.1rem at most 58 characters wide, and a date stamp. |
| Collections | Heading 1.4rem, then one link row per collection over a hairline: depth bar, name at 1.35rem, one line with the story count in `--muted`, a credit stamp. Three story collections: Living under the sea, The deep, Data stories; a Cousteau row is open (O105). Their counts add to twelve (D90); how they split is not set. The mock-up draws four rows and counts that add to eighteen. |
| Story opening | Photo at 3:2 with `--radius-img`, its lower third fading into the ground, never wider than 300px, the credit under it in `--muted` 13px. From 960px it stands left of the title, bottom-aligned; below, above it. Title `clamp(2.4rem, 5.6vw, 4.4rem)`; a label line; standfirst 1.2rem `--muted`; a publication stamp. |
| Chapter row | Between two hairlines, wrapping: numbered names at 0.92rem `--muted`, each at least 36px high, the number in mono 12px; the current one in `--ink`. |
| Text column | 700px, centred, 1.15rem with a 1.7 line height; chapter headings 1.7rem with 48px above. Names of species and places are italic linked names with a kind dot; a sourced claim ends in a round 24px evidence marker. |
| Note | In the column after its paragraph: the label "Note" and a sentence in `--muted` 0.95rem. |
| Chart | Full column width, 120px high, axis in mono 12px, then a stamp with region, measure, baseline and product. |
| Page foot | 120px of clear ground under the text, then the footer. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout. The first chapter is current. |
| Hover | The featured story's title and a collection row's name turn `--accent`. A link turns `--accent`. A linked name's underline takes its kind's colour. An evidence marker fills with `--accent`. |
| Active | The current chapter is in `--ink`. |
| Focus | A 2px outline in `--accent`, offset 3px, on rows, chapter names, links and markers. |
| Disabled | No control is drawn disabled. |
| Loading | Not drawn. The photo's box keeps its 3:2 shape. |
| Empty | Not drawn: a collection with no story, or no stories at all. |
| Error | Not drawn: a failed photo or chart, an address that names no story. |

## Accessibility

- `--ink` and `--muted` are above 6:1 on the story ground; the label text is above 6:1.
- The chapter row is a navigation list; the current chapter is marked as current for assistive technology.
- Every chart and photo has a text alternative.
- Touch targets are at least 44px on a phone, chapter names and markers included, though the mock-up draws the names at
  36px and the marker at 24px.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] Every collection row shows its name, its line, its count and its credit.
- [ ] A story's photo carries its author; a chart carries region, baseline and product.
- [ ] Each chapter named in the chapter row exists in the text.
- [ ] At release the story collections' counts add to twelve, and each count is the number of stories behind it (D90).
- [ ] No story is listed under Cousteau (D90).
- [ ] The current chapter is distinguishable from the others.
- [ ] No "sample" mark and no "Spot an error?" link is on these pages (D9).
- [ ] Neither page has a player or a control that starts a tour (D18).
- [ ] No strong turquoise is used; pale mint text and dark teal-leaning grounds stay (D46).
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each of the eight states above that is drawn matches the mock-up.

## As built

The pages Part 1 builds differ from this contract as listed. The list is what the builders reported (commit messages
of 2026-12-25) and the code shows; the document has not been verified against the built pages.

- Charts are plain SVG, the scorecard is built from the chapters' verdicts, and each marked claim has an evidence
  note; the pages read with scripts off.
- The index shows the collections of `content/order.json` and no Cousteau row (open: O105).
- A release tells no story without a recorded review (ADR-019).

## Changelog

- v0.8 · 2026-12-27 · At the end of a story, "Cite this page": title, Bathys, address and the day reviewed, as selectable text (UXS-007).
- v0.7 · 2026-12-26 · A fourth collection, "Life in the sea" (D185).
- v0.6 · 2026-12-26 · "As built": where Part 1's pages differ. The contract is unchanged.
- v0.5 · 2026-12-25 · ADR-017 records twelve stories and Cousteau as feature articles (D90). The row stays open (O105).
- v0.4 · 2026-12-25 · Twelve stories; no Cousteau stories, the row open (D90; O105). The index as drawn has four rows.
- v0.3 · 2026-12-25 · Eighteen stories, six first, in two forms for the first set (D38, D39); O40 closed and O42 open
  for the rest only; the colour rule reworded (D46). The pages and stylesheets were read as code and not opened in a
  browser.
- v0.2 · 2026-12-25 · Retitled: the index and the written story. The tour player and the story page's player are gone
  from the mock-up and from this contract; tours are after V1 (D18). No report link (D9); open points named (O40, O42).
  The pages, scripts and stylesheets were read as code and not opened in a browser.
- v0.1 · 2026-12-24 · Written from the mock-up. The pages, scripts and stylesheets were read as code and not opened
  in a browser. Loading and error states are not drawn.
