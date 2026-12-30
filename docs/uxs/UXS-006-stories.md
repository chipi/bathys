# UXS-006 — Stories: the index and the written story

> **Status** · Draft v0.12 · 2026-12-30  
> **Visual fidelity** · Drafted from textual descriptions (the index: the mock-up does not show this layout; the written
> story was verified against the mock-up: `web/mockup/stories.html`, `mockup.js`, `base.css`, `flavors.css`)  
> **IA anchor** · IA §surfaces/stories · IA §url-structure · IA §shell-regions · IA §shared-tokens  
> **Related PRD** · PRD-003  
> **Related ADRs** · ADR-002, ADR-011, ADR-017, ADR-018  
> **Related RFC** · RFC-007 (credits), RFC-015 (the web application)

## Why this UXS exists

Stories is where Bathys is read from start to end. A story needs a page that keeps one column of reading and shows its
sources while it tells. Its front page is put together as an issue: one story goes first, and each piece offers itself
by a question or a picture.

## Principles

- One column of reading. Nothing competes with the text beside it.
- A claim can be checked where it is made.
- Depth is literal: a collection's mark says how deep its subject lies.
- A story and a feature article do not look alike: a story leads with its question, an article with its picture.

## Scope

In scope · the Stories index and one written story's page, on desktop and phone.  
Non-goals · the evidence drawer and the shell (IA §shell-regions, UXS-003); the feature article (UXS-001); the dated
story inside an Atlas entry (UXS-002); how a story is written. Guided tours and their player are after V1: stories in
V1 are the written stories (D18).  
Boundary note · Behaviour rules belong in an RFC, not here. How the page moves to a chapter and how the current
chapter follows the reader belong to RFC-015.

Not drawn, so not specified: a collection's own page and its list of stories; the end of a story and its list of
sources; a collection's mark on the index, which holds name, line and count only.

V1 needs twelve stories (D90); six are written first (D38). Cousteau's material is told as feature articles in the
Atlas and holds no story (D90). The mock-up still draws a Cousteau collection row; whether the index keeps it as a row
that leads to those articles, or drops it, is open (O105). The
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
index (up to 1240px), 960px and up          index, below 640px
┌──────────────────────────────────────┐    ┌──────────────────┐
│ Stories + one line                   │    │ Stories          │
│ ┌──────── lead picture 16:9 ───────┐ │    │ [lead picture]   │
│ collection · question · title        │    │ question, title  │
│ standfirst · time, chapters, sources │    │ │ [picture]      │
│ Stories: one question each           │    │ │ question …     │
│ │ question            [picture 220]  │    │ [tile]           │
│ │ title, standfirst, tally           │    │ [tile]           │
│ Feature articles: places and animals │    │ All N …          │
│ [tile]      [tile]      [tile]       │    │ Collections      │
│ All N feature articles               │    └──────────────────┘
│ Collections                          │
└──────────────────────────────────────┘

story, 960px and up
┌────────┬───────────────────────────┐
│ photo  │ Title                     │
│ 300px  │ STORY · chapters · sources│
│ credit │ standfirst · published    │
├────────┴───────────────────────────┤
│ 1 name  2 name  3 name  4 name     │
├────────────────────────────────────┤
│          text column, 700px        │
│          heading, text, note,      │
│          chart and caption         │
│ footer                             │
└────────────────────────────────────┘
```

| Region | Rule |
|---|---|
| Index head | Title `clamp(2.3rem, 5vw, 3.6rem)`; one line in `--muted`, at most 60 characters wide. |
| Lead | The story the order file names. Its picture at 16:9 across the page with `--radius-img`; under it the collection as a label, the question at `clamp(1.8rem, 4vw, 2.8rem)` at most 30 characters wide, the title in `--muted` 1.05rem, the standfirst in `--muted` 1.1rem at most 58 characters wide, and a stamp: "about N min · N chapters · N sources". A hairline closes it. |
| Stories | Headed "Stories: one question each": every other story, newest publication first, stories of one day in the order file's order. A row between hairlines with the 10px depth bar at its left: the question in the display family at 1.5rem, the title small under it in `--muted`, the standfirst, the collection as a label, and the tally of the chapters' verdicts in their own words ("Holds 2 · Open 1") where a story has verdicts. The picture, 220px at 3:2, stands at the right from 720px and above the question below it. With no picture the text takes the full width: no box, no icon. |
| Feature articles | Headed "Feature articles: places and animals": the six most recently reviewed, as feature tiles, one column below 640px, two from 640px, three from 960px; then "All N feature articles", a link to `/atlas/articles`, at least 44px high. |
| Feature tile | The picture at 4:3 with `--radius-img`, then the kicker in mono capitals 0.7rem `--muted`, the title in the name family at 1.4rem, the standfirst and "about N min". With no picture, a 4:3 block on the ground of register 1 under a hairline, holding the depth bar, the kicker and the title large (`clamp(1.8rem, 3vw, 2.4rem)`); the standfirst stands under the block. |
| Picture credit | Under every picture of the index, 0.7rem `--muted`: the author, licence and source of a photograph, or "Bathys illustration · CC BY 4.0". |
| Collections | Heading 1.4rem, then one row per collection over a hairline: name at 1.35rem, one line with the story count in `--muted`. Four story collections: Data stories, Life in the sea, The deep, Living under the sea; a Cousteau row is open (O105). |

Reading time is counted when the site is built, from a story's chapters or an article's text, at 200 words a minute,
rounded up. It is no field of a record. Each item of the index is one link, on its title or question, that covers the
whole item; a credit's own link lies above it.

| Region | Rule |
|---|---|
| Story opening | Photo at 3:2 with `--radius-img`, its lower third fading into the ground, never wider than 300px, the credit under it in `--muted` 13px. From 960px it stands left of the title, bottom-aligned; below, above it. The caption of a drawing is followed by "Bathys illustration" unless it names that already; a crop keeps the focal point of a photo or a drawing in view. Title `clamp(2.4rem, 5.6vw, 4.4rem)`; a label line; standfirst 1.2rem `--muted`; a publication stamp. |
| Chapter row | Between two hairlines, wrapping: numbered names at 0.92rem `--muted`, each at least 36px high, the number in mono 12px; the current one in `--ink`. |
| Text column | 700px, centred, 1.15rem with a 1.7 line height; chapter headings 1.7rem with 48px above. Names of species and places are upright linked names with a kind dot; a sourced claim ends in a round 24px evidence marker. |
| Note | In the column after its paragraph: the label "Note" and a sentence in `--muted` 0.95rem. |
| Chart | Full column width, 120px high, axis in mono 12px, then a stamp with region, measure, baseline and product. |
| Page foot | 120px of clear ground under the text, then the footer. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout. The first chapter is current. |
| Hover | The question of the lead or of a story row, and a feature tile's title, turn `--accent`. A link turns `--accent`. A linked name's underline takes its kind's colour. An evidence marker fills with `--accent`. |
| Active | The current chapter is in `--ink`. |
| Focus | A 2px outline in `--accent`, offset 3px, on rows, chapter names, links and markers. |
| Disabled | No control is drawn disabled. |
| Loading | Not drawn. A picture's box keeps its shape: 16:9, 3:2 or 4:3. |
| Empty | Not drawn. A group of the index with nothing in it is left out. |
| Error | Not drawn: a failed photo or chart, an address that names no story. |

## Accessibility

- `--ink` and `--muted` are above 6:1 on the story ground; the label text is above 6:1.
- The chapter row is a navigation list; the current chapter is marked as current for assistive technology.
- Every chart and photo has a text alternative.
- Touch targets are at least 44px on a phone, chapter names and markers included, though the mock-up draws the names at
  36px and the marker at 24px.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] The first story on the index is the lead; the rest descend by publication date.
- [ ] A release lists no story and no feature article without a recorded review.
- [ ] Every item of the index has a title link; no picture box is empty and every picture has its credit.
- [ ] Every collection row shows its name, its line and its count.
- [ ] A story's photo carries its author; a chart carries region, baseline and product.
- [ ] Each chapter named in the chapter row exists in the text.
- [ ] At release the story collections' counts add to twelve, and each count is the number of stories behind it (D90).
- [ ] No story is listed under Cousteau (D90).
- [ ] The current chapter is distinguishable from the others.
- [ ] No "sample" mark and no "Spot an error?" link is on these pages (D9).
- [ ] Neither page has a player or a control that starts a tour (D18).
- [ ] No strong turquoise is used; pale mint text and dark teal-leaning grounds stay (D46).
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each of the eight states above that is drawn on a story's page matches the mock-up.

## As built

The pages Part 1 builds differ from this contract as listed. The list is what the builders reported (commit messages
of 2026-12-25) and the code shows; the document has not been verified against the built pages.

- A chapter may hold one stored chart or map of ours, at the column's width, with its caption, linked at its full
  size.
- Charts are plain SVG, the scorecard is built from the chapters' verdicts, and each marked claim has an evidence
  note; the pages read with scripts off.
- The index shows the collections of `content/order.json` and no Cousteau row (open: O105).
- A release tells no story without a recorded review (ADR-019).

## Changelog

- v0.12 · 2026-12-30 · Linked names are upright.
- v0.11 · 2026-12-29 · A chapter may hold one stored chart or map of ours, at the column's width, with its caption and
  credit, linked at its full size.
- v0.10 · 2026-12-28 · A drawn story opening is called a Bathys illustration, once, and keeps its focal point in view.
- v0.9 · 2026-12-27 · The index as an issue: a lead with its picture across the page, question-led rows, the six newest
  feature articles as picture tiles with a link to all of them, reading time and verdict tallies. The mock-up does not
  show this layout; Visual fidelity changed for the index.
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
