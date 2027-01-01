# UXS-009 — Sources and credits, Credits, Colophon and Library

> **Status** · Draft v0.18 · 2027-01-01  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/sources.html`, `credits.html`,
> `colophon.html`, `library.html`, `prov.js`, `mockup.js`, `base.css`, `flavors.css`, and the records in `data/`)  
> **IA anchor** · IA §surfaces/data · IA §url-structure · IA §shell-regions · IA §shared-tokens  
> **Related PRD** · PRD-007  
> **Related ADRs** · ADR-002, ADR-008, ADR-011, ADR-018, ADR-032  
> **Related RFC** · RFC-007 (provenance records, licences and these pages), RFC-014 (sources and their freshness),
> RFC-009 (what is measured)

## Why this UXS exists

Four pages say where everything on Bathys comes from. This contract fixes how they look, so that a dataset, a
photograph, a drawing and a link each stand beside who made them and on what terms.

## Principles

- A name, a licence and a way to the original stand together.
- Plain lists and one table. These pages are read for one line, so nothing competes with the line.
- A long page opens with its count and its contents.
- What is Bathys's own is kept apart from what is reused.
- A thing whose terms are unread is absent, not listed with a warning.

## Scope

In scope · Sources and credits (`/data`), Credits (`/credits`), Colophon (`/colophon`) and Library (`/library`), on
desktop and phone.  
Non-goals · the top bar, search, the Science Lens, the phone bar and footer (UXS-003); the evidence drawer (the
shell's, IA §shell-regions); credit lines under pictures elsewhere (UXS-001, UXS-002); how records are made,
validated and served.  
Boundary note · Behaviour rules belong in an RFC, not here. The records behind these pages, the licence allowlist, the
non-commercial mark, the link checker and the served provenance record are RFC-007 content; where freshness comes from
is RFC-014 content.

Decided, and part of this contract:

- Bathys is not an API hub: no API documentation and no data downloads (owner, 2026-12-23).
- No error-report link and no form on any of the four (D9).
- That pictures are generated is said once, on the Colophon, for the section, without naming a product (ADR-008).
- That Bathys is made with AI is said once, on the Colophon, and on no other page (ADR-032). The first release is in English.
- A picture or video licensed for non-commercial use is shown with that licence named on its credit line, and each is
  recorded (D16). One whose licence forbids derivatives is shown like any other, marked the same way (D48).
- The photographer's own photographs are all rights reserved, shown with the photographer's permission, for Bathys
  only (D202). Credits keeps them in a section of their own.
- One source of any kind is enough for a fact, and a primary source is preferred (D11).
- The Library groups every source by kind, sorted before V1, without the link audit's codes. Credits lists pictures and
  datasets with licence and credit (D47).
- The Colophon states once per section that the illustrations are generated from written briefs and checked against
  references, with their count, and prints no brief (D49).

Not drawn, so not specified: datasets on Credits (D47); the kinds of source that head the Library, their names and
order (D47); texts and models on Credits; a mark on a source beyond its name; maps as a Colophon section; search or filtering on any of the four pages. No picture in the mock-up's records carries a
non-commercial or no-derivatives licence, so that credit line is not drawn.

## Theme

Dark only. Only strong turquoise is ruled out; pale mint text and dark teal-leaning grounds stay (D46). Sources and
credits has its own ground: `#040e1b` at the top through `#030913` to `#010309`, fixed behind
the page, with a faint amber glow at the upper right. Credits, Colophon and Library stand on the ground of Pulse and
the Atlas: `#061626` through `#050b14` to `#030913`, with an amber and a green glow.

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--rule`, `--link`, `--warn`, `--chart`, `--chart-fill`, `--gutter`, and the display,
text, label and mono families of IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| table hairline | `rgba(230, 244, 247, 0.08)` | Between table rows and between fact rows |
| table head rule | `rgba(230, 244, 247, 0.3)` | Under the column headings |
| row light | `linear-gradient(90deg, rgba(242, 184, 75, 0.1), transparent 80%)` | Under a pointed-at table row |
| panel light | amber radial glow at `rgba(242, 184, 75, 0.06)` from the upper right | Behind "Reuse a chart" |
| summary ink | `#cfe3ea` | The opening line of Credits, Colophon and Library |

The accent is amber.

## Layout

All four pages are centred, up to 1240px, with `--gutter` at each side and 72px at the foot.

### Sources and credits

```text
┌────────────────────────────────────────────────────────────────┐
│ Sources and credits                                            │
│ every dataset, who made it, its licence, where to get it       │
│ SOURCE   PROVIDER   LICENCE   CADENCE   FRESHNESS   GET IT     │
│ ────────────────────────────────────────────────────────────── │
│ name     …          …         daily     date        provider   │
│ licences read on …                                             │
│ How each dataset is cited                                      │
│ citation, one paragraph for each dataset                       │
│ Reuse a chart                                                  │
│ ┌──── chart ─────────────┐   Citation   …                      │
│ │ caption                │   Image      PNG · SVG              │
│ └────────────────────────┘   Credit     …                      │
└────────────────────────────────────────────────────────────────┘
```

| Region | Rule |
|---|---|
| Head | 34px above, 24px below, at most 70 characters wide. Title in the display family, `clamp(2.3rem, 5vw, 3.6rem)`, 12px under it; the sentence in `--muted`. |
| Source table | Six columns with a dataset snapshot: Source, Provider, Licence, "Published, we ask", Freshness, Get it. Four without one: Source, Provider, We ask, Freshness. Headings in capitals 0.7rem weight 600 `--muted`, letter-spaced 0.1em, on one line each, over the table head rule. Cells 0.9rem, 11px above and below, aligned to the top, over the table hairline. The source name is weight 600 and does not wrap from 700px; below it wraps in a column 58% of the screen wide, and every other column is at least 9rem. "Published, we ask" is one cell on two lines: how often the provider publishes, then "we ask" and how often: "once a week", "twice a week", "four times a year", "with a new edition", or "not again" for a dataset loaded once. Freshness is on two lines: the status, then "to" and the newest day held, or, for a dataset allowed more than 60 days between values, "newest published:" and that day, so that its age does not look like a fault. The status is the shell's state mark in shape (UXS-003), with words that wrap: "up to date" in `#8fd17a`, "waiting for" and the provider's name or "update delayed" in `#ffd166`, "unavailable" in `#ff8f7a`. A dataset that cannot be late has the day alone. Both columns are mono. "Get it" is a link to the provider. |
| Table on a narrow screen | The table keeps its columns and scrolls sideways inside itself. Below 700px its right edge fades over 36px. |
| Table stamp | One line in the stamp style under the table, saying when the licences were read. No "sample" mark. |
| Citations | Under the table and before the base map's wordings, only with a dataset snapshot: the heading "How each dataset is cited" at 1.3rem, then one paragraph for each dataset the table lists from the snapshot, in the table's order, at 0.85rem, 32px below what stands above. Each is the provider's citation in full, as plain text, its DOIs included and not linked. The section's id is `cite`; a paragraph's is `cite-` and the dataset's id in lower case, each run of other characters a hyphen. Nothing of a dataset whose terms are not read is printed (D236). |
| Reuse a chart | 56px below the table, on the panel light. Heading 1.5rem, one sentence in `--muted` at most 64 characters wide, then 18px and the kit. |
| Kit | Two equal columns from 900px, one below; 28px apart. Left, the chart 120px high (line in `--chart`, fill in `--chart-fill`, a dashed zero line in `--muted`, a dot on the last day) with its caption in the stamp style. Right, three fact rows. |
| Fact row | Label in `--muted` 0.86rem in a column of 38% and at least 7rem, value beside it; 9px above and below, a table hairline over each. Citation is mono. Image offers the chart as PNG and SVG. Credit names the chart's licence and the data's provider. No row offers data. |

A row stands in the table, and a citation under it, only for a source whose terms are read.

### Credits, Colophon and Library: the shared frame

```text
┌────────────────────────────────────────────────────────────────┐
│ Title                                                          │
│ one line on what the page holds                                │
│ 60 images from 2 sources. … does not imply endorsement …       │
│ (Source A 56) (Source B 4)                                     │
│ Source A                                                       │
│ licence · host ↗                                               │
│ ────────────────────────────────────────────────────────────── │
│ ▉▉▉  title                                                     │
│ ▉▉▉  author                                                    │
│      licence · original ↗ · changed: …                         │
│      Used on …                                                 │
└────────────────────────────────────────────────────────────────┘
```

| Region | Rule |
|---|---|
| Head | 34px above, as on the other pages; title in the display family at 2rem, weight 300; one line in `--muted` 6px under it, at most 62 characters wide. |
| Summary | Summary ink, at most 70 characters wide; the counts in bold. |
| Contents | Plain links in a wrapping line, 20px apart, 18px above and 28px below, as the sides of the sea on the catalogue of places: a section's name in `--link` and its count in mono 0.8rem `--muted`, no border, at least 44px to touch. One link for every section on the page. |
| Section | A heading at 1.4rem, an optional stamp under it, a `--rule` hairline with 8px above and 12px below; 36px between sections. A link's target stops 90px below the top of the window. |
| List | No bullets; 14px between items. Inside an item the lines are 3px apart and long addresses and names break anywhere. |

### Credits

| Region | Rule |
|---|---|
| Summary | The number of images and of sources, then: use of an agency's or institution's imagery does not imply its endorsement; trademarks belong to their owners. |
| Thank you | Between the summary and the contents, at most 70 characters wide: a heading at 1.4rem, one sentence, then "For data and maps:" with the makers of the Globe's base map, Natural Earth, whose coastline the maps drawn by code stand on, NOAA ETOPO1, whose relief the Bathys maps are drawn from, where a page shows one, and the provider of each listed dataset, a line naming CesiumJS as what draws the Globe with its licence as a link, and "For pictures:" with each name a listed picture by others is credited to, once, separated by middle dots. The names are read from the records, and none is typed for the page. It has no contents pill. |
| Words and sources | Under Thank you and before the contents, in the same column and heading size: one paragraph saying that the texts are compared with the sentences the research notes record from their sources, that a passage too close to a source's wording is reworded, and that the check covers the recorded sentences and not every page of every source. It has no contents pill. |
| Section | One per source. Its stamp: the source's licence terms, then its host as a link marked ↗. |
| Item | A thumbnail 96 by 64px, cropped to fill, radius 8px, 14px left of the text: the title in bold, the author, a stamp with the licence (a link where it has an address), "original ↗" and "changed:" with what was done, then "Used on" and every page as a link, 0.82rem `--muted`. |
| Non-commercial, no derivatives | The licence name in the stamp says it. No badge and no other colour; the item looks like any other (D48). |
| Own photographs | Their own section. Under its head, one paragraph in the summary style: all rights reserved by the photographer, shown with permission that is for Bathys only, ask before reuse. Each stamp reads "All rights reserved, shown with the photographer's permission", as plain text with no link. |
| Videos | Where an entry links to one, a last section, "Videos, linked at their own sites", built as a section of pictures with no thumbnail: each item the video's title, its channel, its licence, with "non-commercial" or "no derivatives" where the licence forbids and its name does not say so, the original as the link to its page, and the entry that links to it. It has a contents pill like any section. |
| Datasets | Credits lists each dataset with its licence and credit line beside the pictures (D47). How that list looks is not drawn. |

### Colophon

| Region | Rule |
|---|---|
| Summary | Everything Bathys makes itself, and how, with links to Credits and the Library. |
| Made with AI | Under the summary, one paragraph in the summary style: the texts, drawings, code and checks are made with AI; the photographs are by the people credited with them and the measurements come from the sources each page names. No other page says how a text was drafted or reviewed. |
| Sections | Renders, Profiles and charts, Diagrams, Maps, Generated illustrations, Photographs, Fonts, Code, Contact, in that order, then What we measure. |
| Item | No thumbnail: the name in bold, what it is, how it was made in the stamp style, and "On" with up to eight pages as links, then "and n more pages". |
| Maps | Where a page shows one, one item for the set: "Bathys maps", what they are, and a stamp saying they are drawn by code from NOAA ETOPO1 and Natural Earth, then the pages they stand on. |
| Charts | Where a page shows a stored chart, one item for the set, "Bathys charts", under Profiles and charts: what they are, that code draws them from the data each names, then the pages they stand on. Credits lists them under "Bathys charts". |
| Illustrations | One item for the set, not one per drawing: a name that carries the count ("39 illustrations for the Atlas"), a line saying what they are, and a stamp saying once that they are generated with an image model from written briefs and checked against reference photographs or descriptions, then where they are used. The count is of the drawings Credits lists under "Bathys illustrations", by the same rule. It prints no brief and no check note, and names no tool and no model (D49). The section's contents pill counts its items, not the drawings. |
| Photographs | One item for the set: what it is, the terms of the photographer's own photographs in the stamp style (all rights reserved, shown with permission for Bathys only), and the pages they stand on. |
| Fonts | One item for each typeface the site serves a file of. A stand-in face cut from a system font is not listed. |
| Contact | The one way to reach the maker: one item that says what to write about, then the address as a link. With no address set, its stamp says that a contact address is coming. No form (D9). |
| What we measure | A heading and one paragraph in `--ink`: page views and a few actions, counted without cookies, without storing anything in the browser and without personal data, on Bathys's own address. It has its contents pill like any section. |

### Library

| Region | Rule |
|---|---|
| Summary | The number of links and of sources, then: links go to the original wherever possible, the operator's own page first. |
| Section | One per kind of source, every source sorted into one before V1 (D47). Its heading is the kind, with a contents link like any section. Books and textbooks stand under one heading, and so do news, press and media. |
| Item | The link's label in weight 600, marked ↗; a stamp with host and language; then "From" and the pages it stands on. No tier, no answer code and no "unclassified" (D47). No thumbnail. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout. Every section is open and every item is listed. |
| Hover | A link turns `--accent`. A table row takes the row light. |
| Active | No control holds a chosen state. A contents link jumps to its section and keeps its appearance. |
| Focus | A 2px outline in `--accent`, offset 3px, on every link. |
| Disabled | No control is drawn disabled. |
| Loading | On Credits, Colophon and Library the head stands alone and the space under it is empty until the records arrive. On Sources and credits a table with no row yet has a stamp under it saying it is loading. |
| Empty | A section exists only when it has an item. An item with no page lists none; a licence with no address is plain text. A page with no records at all is not drawn. |
| Error | Credits, Colophon and Library keep the head and replace the rest with one line in body text: "The records could not be read:" and the reason. A thumbnail that fails leaves its text. Where route 21 fails, Sources and credits offers "Try again" under the table. |

## Accessibility

- `--ink`, `--muted`, `--link` and summary ink are above 8:1 on the page grounds.
- The source table is a table with column headings; where it scrolls, it can be scrolled by keyboard.
- Each "provider", "original ↗", "PNG" and "SVG" link says to a screen reader which source, picture or chart it is for.
- A link that leaves Bathys carries the ↗ mark and says that it leaves.
- The contents row is a navigation region named "Contents"; each section has a heading under the page's one title.
- A thumbnail beside its title is decorative and has an empty text alternative; the chart has one that says what it
  shows.
- Contents links, table links and chart links are at least 44px to touch on a phone.
- Status in the Library is given in words and figures, never by colour.
- No horizontal page scroll at 390px; only the table scrolls inside itself.

## Acceptance criteria

- [ ] With a dataset snapshot, every dataset in the table has a provider, a licence, both cadences, a newest day and a
  link that leaves for the provider.
- [ ] With a dataset snapshot, every dataset listed from it has its citation in full under the table, and no dataset
  whose terms are not read has one; without a snapshot the page has no citation section (D236).
- [ ] No row carries "to verify", "terms unclear" or a "sample" mark.
- [ ] No page offers data to download, API documentation, or an error-report link or form.
- [ ] Every image on Credits has a title, an author, a licence, what was changed and every page it is used on.
- [ ] A non-commercial or no-derivatives picture or video is shown like any other and shows its licence by name (D48).
- [ ] Credits lists every dataset with its licence and credit, beside the pictures (D47).
- [ ] The Colophon says once per section that the illustrations are generated from written briefs and checked against
  references, gives their count, prints no brief and names no product (D49).
- [ ] Every contents link matches a section and every section, "What we measure" included, has a link.
- [ ] The Library has one section per kind of source, every source is in one, and no item shows a code of the link
  audit (D47).
- [ ] Every Library item shows its host and no date: a source records the day it was checked, and the Library does not
  show it (D211).
- [ ] No strong turquoise is used; pale mint text and dark teal-leaning grounds stay (D46).
- [ ] No console errors, and no horizontal page scroll at 390px.
- [ ] Each of the eight states above matches the mock-up.

## As built

The pages Part 1 builds differ from this contract as listed. The list is what the builders reported (commit messages
of 2026-12-25) and the code shows; the document has not been verified against the built pages.

- The Sources page (`/data`) fills its table from route 21 in the browser. Without a dataset snapshot, and none is
  committed, it has four columns and a shorter opening line. Freshness is the status with "to" (a slow dataset: "newest published:") and the newest day held,
  or "retrieved" and a date. With no row it says the list of datasets is not available yet.
- Without a dataset snapshot the Sources page prints no citation. The made-up sample holds no snapshot, so a sample
  build shows none. The dataset's name under Home's picture leads to `/data#cite` only where the section is there.
- The Sources page has no table stamp and no "Reuse a chart".
- Credits lists no dataset.
- Credits, Colophon and Library are generated from the content.
- The Colophon says only what holds today.
- The Library's groups are the sources' kinds, by name. A source with no kind would stand under "Unsorted", last, and
  sources in the content are still without one. No link shows a check date (D211).
- The contact address is a setting of the build, `PUBLIC_BATHYS_CONTACT` (`web/.env.example`), and is not set.
- Our drawings are shown on Credits as CC BY 4.0, from the footer's statement; their records hold no licence.

## Changelog

- v0.18 · 2027-01-01 · The table says each dataset's status, its newest day and how often its provider is asked
  (owner).
  §Contents: plain links with their counts, not pills (owner). §Source table: a slow dataset’s day is
  "newest published".
- v0.17 · 2026-12-31 · §Colophon: one paragraph says Bathys is made with AI; the Writing section and every word of review are gone.
- v0.16 · 2026-12-29 · §Credits, §Colophon: stored charts stand under "Bathys charts".
- v0.15 · 2026-12-29 · §Credits: the videos entries link to have a section of their own (RFC-007).
- v0.14 · 2026-12-29 · §Credits: the maps and sections Bathys draws from data stand under "Bathys maps", apart from
  the illustrations; NOAA ETOPO1 is thanked among the data and maps, and the Colophon says how the maps are drawn
  (ADR-026). Not drawn in the mock-up.
- v0.13 · 2026-12-28 · §Credits: Natural Earth is thanked among the data and maps.
- v0.12 · 2026-12-28 · §Credits: how the texts are checked against their sources. Not drawn in the mock-up.
- v0.11 · 2026-12-27 · Thanks on Credits; on the Colophon the reviewer named as an AI, only typefaces that are served, the illustrations counted as Credits lists them, and a Contact section; the Library's headings for books and for news. Not drawn in the mock-up.
- v0.10 · 2026-12-27 · The Sources page prints each cleared dataset's citation under its table (D236). The section is
  not drawn in the mock-up.
- v0.9 · 2026-12-26 · The Library shows no check date and no phrase about one (D211).
- v0.8 · 2026-12-26 · The photographer's own photographs: all rights reserved, a section of Credits with its
  sentence, and a Photographs section on the Colophon (D202). Not verified against a prototype.
- v0.7 · 2026-12-26 · The head of Credits, Colophon and Library (About and Privacy share it) stands 34px below the bar.
  On a phone the source name wraps and the other columns keep a width, so that a row is not stretched by a column
  off the screen.
- v0.6 · 2026-12-26 · The source table has six columns with a dataset snapshot and three without; the Sources page's
  loading and retry looks; "As built" brought to the pages as they are.
- v0.5 · 2026-12-26 · "As built": where Part 1's pages differ. The contract is unchanged.
- v0.4 · 2026-12-25 · The Writing section names the independent review, not the owner's (D102, ADR-018).
- v0.3 · 2026-12-25 · The Library by kind of source without audit codes, and datasets on Credits, specified where drawn
  and named where not (D47); the Colophon's one statement with its count and no brief (D49); non-commercial and
  no-derivatives items shown and marked (D48); the colour rule reworded (D46). O64 and O71 are closed. The pages,
  scripts, records and stylesheets were read as code and not opened in a browser.
- v0.2 · 2026-12-25 · Checked against the decisions and the mock-up as it is: D9, D11 and D16 cited; the Colophon's
  section named as drawn; the printed brief, stated as settled in v0.1, is open (O71), and so is O64. The pages,
  scripts, records and stylesheets were read as code and not opened in a browser.
- v0.1 · 2026-12-24 · Written from the mock-up and the owner's decisions. The pages, scripts, records and stylesheets
  were read as code and not opened in a browser. Where a decision differs from the mock-up (the Colophon's
  illustrations, unread sources in the table, "sample" marks), the decision is written here.
