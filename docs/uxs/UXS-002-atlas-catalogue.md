# UXS-002 — Atlas catalogue: card and panel

> **Status** · Draft v0.26 · 2027-01-01  
> **Visual fidelity** · Drafted from textual descriptions: the search and filter section, and the first views of
> places, species and organizations, have no drawing. The card view and the panel were verified against the mock-up
> (`vessels.html`, `missions.html`, `organizations.html`, `places.html`, `species.html`, with `catalog.js`,
> `atlas-places-data.js`, `assets-data.js`, `orgs-data.js`, `base.css` and `flavors.css` in `web/mockup/`)  
> **IA anchor** · IA §surfaces/atlas · IA §url-structure · IA §topbar-patterns/global-bar · IA §shared-tokens  
> **Related PRD** · PRD-004  
> **Related ADRs** · ADR-002, ADR-026  
> **Related RFC** · RFC-007 (credits and image variants), RFC-010 (places of interest and tracks), RFC-015 (the web
> application)

## Why this UXS exists

Every catalogue of the Atlas has the same head, kind tiles and entry panel. Places, species and organizations lay
their lists out by the fact a reader looks that kind up by; missions and research assets open on picture cards that
can be searched and filtered (owner, 2026-12-29). One contract keeps a ship, a mission, an
institute, a reef and a whale recognisably the same object.

## Principles

- One entry is one screen. The panel is sized so that on a phone it is the screen.
- The picture is the entry. A card and a panel both open on the picture that the picking-pictures recipe puts first
  ([What a page opens with](../recipes/picking-pictures.md#what-a-page-opens-with)); a drawing says it is a drawing.
- A card answers "what is it" in a glance: a name, a kind, two figures, one curious sentence.
- Each kind opens on the list a reader finds it in, and shows only what its record holds.
- Nothing is said twice. The operator is a chip, not a section; a figure is a tile or a table row, not both.
- Entries are a network. A panel links to the entries it belongs with, by name.
- Every picture and every fact says where it comes from.

## Scope

In scope · the catalogue page (head, search and filters, kind tiles, count, the first view of each kind, the card view) and the entry panel (head, picture, tabs and
their contents, the blocks that arrive at run time), on desktop and phone, for research assets, missions,
organizations, places and species. The same panel opens over the Globe (D17).  
Non-goals · the feature article (UXS-001); the Atlas index page (UXS-010); the Globe and its card (UXS-004); the
Lens's button, marks and note (UXS-003); how an entry is researched and its pictures chosen (the catalogue entry and
picking pictures recipes).  
Boundary note · Behaviour rules belong in an RFC, not here. What a thumbnail does to the picture is RFC-007
content; how the panel opens and closes, how the address changes, when the run-time blocks
are fetched and when they count as unavailable are RFC-015 content; what a place record holds is RFC-010's. The
routes are in TA §contracts/route-table.

Not in V1 until it has a real source, so not specified: the "Where it has been" picture the mock-up draws with a
sample track (D19). Not drawn: a timeline that is loading or unavailable.

## Theme

Dark only. The catalogue sits on the deep ground of the Globe; it does not follow the viewer's light or dark setting.
A species plate keeps its own cream paper inside the dark card.

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--rule`, `--gutter`, and the display, text and mono families of IA
§shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| page ground | `#050b14` | The whole page, to its bottom edge |
| card ground | `rgba(10, 24, 38, 0.85)` | A card |
| panel ground | `#071322` | The entry panel |
| scrim | `rgba(2, 6, 12, 0.55)` | Over the page behind an open panel |
| `--org` | per organization | The operator's colour: its chip, a card's hover and selected border, a link's tint |
| soft ink | `#cfe3ea` | The curio line and tile counts |
| status active | `#8fd17a` | Active, running |
| status retired | `#ffb86b` | Retired |
| status historic | `#9db3bf` | Historic, completed |
| status caution | `#ffd166` | Status to verify; installed, not yet lived in |
| plate paper | `#f4efe4` | Behind a species plate |

The accent is amber. Only strong turquoise is ruled out; pale mint text and dark teal-leaning grounds stay (D46).
The state mark and its colours are the shell's (UXS-003).

Type: an entry's name in the display family, 1.25rem on a card and 2rem in the panel; chips, figures, tab labels,
counts and every reference line in the mono family, upper case where they are labels, letter-spaced 0.06em to 0.08em.

## Layout

```text
┌────────────────────────────────────────────────────────────┐
│ Atlas / Research assets                                    │
│ Title                                                      │
│ one or two lines on what the list is                       │
│ ┌─All──┐ ┌─Ships┐ ┌─Crewed┐ ┌─Robots┐ ┌─Habitats┐          │  kind tiles
│ │ ▚▚   │ │ photo│ │ photo │ │ photo │ │ photo   │          │
│ └──────┘ └──────┘ └───────┘ └───────┘ └─────────┘          │
│ 32 RESEARCH ASSETS                                         │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       ┌────┴─────────────┐
│ │ picture 16:10│ │             │ │             │       │ [ORG] [KIND] [×] │
│ │ Name    years│ │             │ │             │       │ Name             │
│ │ [ORG][STATUS]│ │             │ │             │       │ curio            │
│ │ fig  fig  fig│ │             │ │             │       │ picture 16:10    │
│ │ curio        │ │             │ │             │       │ credit line      │
│ └─────────────┘ └─────────────┘ └─────────────┘       │ OVERVIEW STORY … │
│                                                        │ three tiles      │
│                                                        │ paragraphs       │
│                                                        │ links to entries │
└────────────────────────────────────────────────────────┴──────────────────┘
```

| Region | Rule |
|---|---|
| Search and filters | On missions and research assets only, above the list: a search field that takes the room left in its row, and one menu each for operator, status, and decade (missions) or working depth (assets), all 44px high with 10px corners; then the kind tiles; then the choices made, as removable plates with an accent border, and "Clear all". A menu is offered only where it would narrow the list, a choice or a tile only where it would leave a card. From 1000px the tiles of this section stand in one row where they fit. Below 600px the field and one "Filters" button, which counts the choices made, stand alone; the menus, two across, and the tiles are behind it. With scripts off the section is absent. The choices and the view are in the address. |
| Empty list | Where nothing matches: one line, "No missions match." or "No research assets match.", and a "Clear all" button. |
| Kind tiles | On missions and research assets a tile shows a photograph of its kind where one of its entries has one, and only then a drawing or the stand-in. One row of up to six equal tiles, 108px high at least, each a photo of that kind under a dark gradient with the kind's name and its count. "All" is first and shows four pictures in a square. A tile exists only for a kind that has an entry. Three across below 1000px, two below 600px. |
| Count | The number in ink at 1.4rem, the noun in mono capitals beside it. |
| Grid | Cards at least 260px wide filling the row, 16px apart. Missions run by start year, newest first, as on the timeline, with those of no year last; research assets run by name. |
| Card | A picture at 16:10, cropped on its recorded focal point; then the name with its years at the right, the years on a line of their own where the name needs the width; chips for the operator, where there is one (an organization's short name, or the names of the people who ran it), and the status; a row of figures over a hairline (three for assets, two elsewhere); an asset's depth is said once, in the words of its own fact where that fact gives it again, and the next fact follows, which takes a second line before it cuts a word; the curio line. Corner radius 14px, one hairline border. Under a picture that is a drawing, a stand-in included, the line "Bathys illustration · CC BY 4.0" in the reference style, above the name; a photograph has no line. |
| Assets, by depth | One block with 12px corners on a ground that darkens downwards, in bands from 0 to 200 m, 200 to 1,000 m, 1,000 to 4,000 m and 4,000 to 11,000 m, each named in mono; a band with no asset is left out. In a band, one line per asset, shallowest first: the operator's dot, the name and the depth, in columns at least 260px wide, each line 32px high, 44px below 960px. A stamp says how they are grouped. |
| View buttons | Small plates, 36px high, 44px below 960px. |
| Stand-in picture | An entry with no picture at the bar shows the blueprint drawing of its kind, with a caption in the panel saying it is a typical one and not the entry itself. Places and species never show one: a place with no picture shows a line icon on a tint of its colour, with a TODO note under it (UXS-003). A stand-in drawing carries the same note under its caption. |
| Panel | Fixed to the right edge, full height, 520px wide or the viewport if narrower, scrolling inside itself, over a scrim. Below 600px it is the whole screen with no left border. |
| Panel over the Globe | The same panel, at the same place and size, with the same scrim, over the Globe and its bars (UXS-004). |
| Lens in the panel | With the Science Lens on, what Science explains is marked inside an open panel, before anything on the page behind it (UXS-003). |
| Panel head | Chips first: the operator, then the kind and the status. An organization's chip links to its own entry (D40). A person who ran an asset or a mission is named in the chip, with no link and no colour of an organization, and two people share one chip (D263). Then the name, the curio line, a square close button at the top right and, at its left, the Science Lens switch (UXS-003, D208). No copy-link button and no "Run by" section. |
| Panel picture | One picture at 16:10 (16:9 below 560px), radius 12px, with its credit line under it in the reference style. Under a photograph of a place, an expedition or an organization the line opens with the record's caption, as the picture is seldom the thing itself. Under one of our drawings the record's caption stands first, on its own lines, then "Bathys illustration · CC BY 4.0", or the licence alone where the caption already names the illustration. A picture or video under a non-commercial or no-derivatives licence is shown like any other, its licence named on that line (D48). |
| Tabs | One row, never wrapping: Overview, Story, Missions, Timeline, Pictures, Data, Sources. Story, Missions and Timeline exist only when the entry has one; Missions and Pictures carry a count. The chosen tab is in the accent with a 2px underline. Below 560px the labels tighten, each at least 44px high, and the row scrolls sideways and fades at its right edge when they do not fit. |
| Overview | One row of exactly three tiles (for an asset: depth, built, in service), then the overview paragraphs, then the entry's maps, then "The sea here" where the entry has one, then a "Read" block with tinted links when a feature article exists, then the linked assets as photo cards at least 140px wide, under their own heading; a drawn one carries the card's line under its picture. |
| Maps | A place or a mission with a map shows each, at most two, under its paragraphs, 16px apart: the whole picture at the width of the panel and at its own shape, never cropped and with no rounded corner; the words "Open at full size" under it in mono 0.72rem, the picture and the words one link to the stored file, which opens beside the entry; then, in the reference style, the record's caption, which names the map's data, and on a line of its own its credit, "Bathys · CC BY 4.0". Under 600px a map that holds a narrow file (ADR-028) shows it in its place, at its own shape; the link opens the wide one. An entry with no map has no region, no heading and no note. |
| The sea here | A heading in the panel's small capitals (mono 0.7rem weight 600 `--muted`), then one ruled box, 10px corners and a hairline border. A row is two columns, 0.8 to 1.2, 12px apart, padding 10px by 12px, a hairline between rows: the label in mono capitals 0.66rem `--muted`, and the value in mono 0.95rem with its stamp under it at 0.68rem: "as of date · source", the source the short name of the dataset, with its citation and licence in a disclosure under the box (UXS-003). The last row counts the records nearby and carries no mark; with none it reads "none yet" and says why. A value whose source's terms are not read has no row (D19). The marine heatwave line stands in a second box of the same make, 8px under the first (D175). |
| Story | For an expedition or a dive: one drawing in a story style with its caption, then six to eight dated beats, each a date in mono, a short title and two or three sentences. |
| Missions | One row per mission, when an entry has any. A mission with no entry is its name and a TODO note. |
| Pictures | Thumbnails only: the entry's own (a place's `pic`, then its `gallery`), then those of what it links to, then the entry's video. Five items at most, one of them at most a video. |
| Video tile | Under the thumbnails, the width of the panel at 16:9, at least 180px high, radius 12px, one hairline border: a picture of ours dimmed (the one the video names, else the entry's own), or the plain card ground where there is none; never a still or thumbnail of the video. The play sign in its round, and at the foot the title, then the channel and the length. Under it, in the reference style: title, channel, date, licence. The tile is a link that opens the video at its own site in a new tab. No player is embedded and nothing is loaded from the video's host, before the press or after it. Its name is "Watch: {title}, {channel}, opens in a new tab". |
| Timeline | Dated lines on a 2px rule, each with an amber 10px dot: the date in mono capitals `--muted`, one sentence under it, 2px apart. A line for a mission or an asset shows its year or years and no day (D91); whether it is one line or two is open (O107). A stamp at the foot, in the reference style, says where the lines come from. A heatwave's line is dated by the day its area began, and says how strong it was at its warmest, how long it lasted or that it is still on, and how warm the area was against the baseline's years. It says "began here" only where the area was over the place that day; else that it began elsewhere and when it reached the place, or that it began in the region. |
| Data | A table of every figure, label left and value right. |
| Sources | The pages the facts were read on, as links, then a note on how they were read, then links to the Library and Credits. There is no error-report link (D9), no list of corrections and no date of checking. |
| Reference style | Every credit, caption source and note on sources is one style wherever it sits: mono, 0.72rem, `--muted`, breaking anywhere. |

### The first view of each catalogue

The first view is the one in the prerendered page. Missions and research assets open on "Cards"; the timeline and the sheet are
their second views. "Cards" is the second view of the other three. Assets, missions and organizations keep "List",
and assets keep "By depth". The buttons are "By region", "Plates", "Sheet", "Timeline" and "Register". An item that shows a drawing says so with the card's line, by its words; a plate on plate paper does not. A kind tile narrows the first view as it narrows the cards, and a group with nothing in it is left out.
Each entry appears once, as a link to its own address. Group headings are display type at 1.4rem.

| Kind and view | Grouped and ordered | Each item | Wide | Below 600px | Without the fact |
|---|---|---|---|---|---|
| Places, by region | The side of the globe its position faces, by the Globe's six names; A to Z | Picture or the kind's line icon, name, kind, `where`, depth | Jump links, then compact cards four across (two from 600 to 959px) | Jump links wrap; one row per place with a 96px picture | A place with no position stands under "No single point", last. No coordinate is shown |
| Species, plates | Kind; A to Z | Plate on plate paper, shown whole, common name, scientific name in italic in the reading serif, status, length, or the width where the record has no length, under the record's own label | Four across (three from 600 to 959px) | Two across | A species with no plate shows its photograph in the plate's box; a status or a size the record lacks is left out |
| Research assets, sheet (second view) | Kind; deepest first | Picture (the asset's drawing where that is its picture), name, years, status, depth in mono 1.5rem with its note, a bar on the stretched depth scale, two facts | One row per asset, columns aligned | Picture and name, then depth, bar and facts (the same below 960px) | An asset with no depth figure, such as a surface ship with no vehicle's depth recorded, has no figure, no bar and no empty column (its facts take the place), and stands after the rest of its kind, by name |
| Missions, timeline (second view) | Decade of the start year, newest first | `years` as written, name, type, status, the summary line | A rail 160px wide with the decade, entries two across (one below 960px) | The decade is a heading over its entries | A mission with no year stands under "Year not recorded", last |
| Organizations, register | Kind; A to Z. No pictures | Colour dot, name, short name, type, years, the card's facts | One table per kind, columns aligned | The name, then the facts under it (the same below 960px) | A short name or years the record lacks leave an empty cell |

A status "Critically Endangered" is in `--iucn-cr`, in its words. "Running" is in status active. A stamp under the
sheet says that the bars stretch the depth scale near the surface.

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout. "All" is the chosen tile and the kind's first view the chosen view; no search or filter is set and no panel is open. |
| Hover | In a first view an item's name takes the accent. A card rises 2px and its border takes `--org`. A tile's picture brightens. Links underline. |
| Active | The chosen tile has an accent border. In a first view the item whose panel is open has its name in the accent (a place card, the ring below). The card whose panel is open has a border and a 1px ring in `--org`. The chosen tab is in the accent with its underline. The chosen thumbnail is outlined. |
| Focus | A 2px outline in the accent, offset 3px, on every tile, card, link and the close button; on the panel's tabs, which stand in a row that scrolls and clips, inside the tab's edge. A focused card also takes the hover appearance. |
| Disabled | No control is shown disabled: a tile for a kind with no entry, and a Story, Missions or Timeline tab with nothing behind it, are absent. |
| Loading | A picture holds its 16:10 box on the card ground until it arrives. A video's tile shows its picture of ours as any picture does. In "The sea here" each row keeps its label and shows, for its value, a bar 14px high and 60% wide with 4px corners in `rgba(255, 255, 255, 0.08)`; the record row is absent until it arrives. Over the Globe the scrim stands alone until the panel is drawn. |
| Empty | A tile or a menu choice cannot be empty, because only one that would leave a card is offered; a search can, and says so (Layout, Empty list). An entry with no pictures keeps its Pictures tab, which holds a TODO note to find one. One with no source links shows only the note on how its facts were read. An entry with nothing measured at run time has no "The sea here" block, save a place with no position, whose "The sea here" is one line in the unavailable box's make saying that nothing measured at sea is shown for it, in words that carry no Lens note; a record count with nothing to count reads "none yet". |
| Error | A picture that fails leaves its box and its credit line. An address that names no entry shows the catalogue with no panel. When the run-time values cannot be had, "The sea here" keeps its heading over one box with a dashed hairline, 10px corners, padding 12px, in `--muted` 0.9rem: the "unavailable" state mark, then "Today's values are not available right now. The rest of this entry does not depend on them." The record row is absent. |

Which map an entry may show is the content check's to hold (ADR-026): none that marks a withheld position, none but a
map of a region on a place with no position or a mission related to one, and a map never as the panel's picture, in
the gallery or as an opening picture, where a frame would crop it.

The maps of an entry, state by state:

| State | A map |
|---|---|
| Default | The whole picture, "Open at full size", caption, credit |
| Hover | The words underline |
| Active | As hover |
| Focus | The 2px accent outline, offset 3px, round the picture and the words together |
| Disabled | None: a map is shown or it is not |
| Loading | A box of the picture's own shape on the card ground, where the shape is known, and 240px of it where not |
| Empty | No map: the region is absent |
| Error | A file that is missing or fails: a box with a dashed hairline, 10px corners, padding 12px, reading "This map cannot be shown. In words:" and the text alternative; no link; the caption and the credit stay |

A status says what is true today and takes one of four colours. Every fact shown has a source: one of any kind is
enough, nothing in the mock-up is dropped, and a missing source fails the release build (D11, D99). The mock-up's "to
verify" and
"sample" marks have no place in the product.

## Accessibility

- Tiles, cards, tabs and the close button are buttons or links with visible focus; a card is one control with one name.
- The tab row is a tab list; each panel section is labelled by its tab.
- The open panel holds focus, closes on Escape and returns focus to its card. The page behind does not scroll.
- Where a picture is what the reader looks at (the panel's picture, the gallery, the Globe's card, a feature
  article, a model's still), its text alternative is what the picture record says it shows (`alt`), else its caption
  or the thing's name. A catalogue card's picture is named by the thing, so a list of links stays a list of names. A
  picture beside its own name in a list, a thumbnail or a tile is silent; a thumbnail's button carries the
  description. A stand-in drawing says it is a drawing of a typical one.
- A map's text alternative says what the picture shows and marks, because its own words are part of the picture. The
  link to the full size is reached by the keyboard, and its name is the text alternative and "Open at full size".
- Status is given in words on the chip; colour only repeats it.
- Touch targets in the tab row are at least 44px high on a phone.
- No horizontal page scroll at 390px, in the page or in the open panel.

## Acceptance criteria

- [ ] The page ground is dark to the bottom edge at every width.
- [ ] With scripts off every entry of a kind is on its catalogue page once, as a link, in that kind's first view.
- [ ] Missions and research assets open on cards; the search ignores case and accents and finds a card by name,
  operator, place, kind, year and curio line.
- [ ] No tile and no menu choice leaves an empty list; the count is announced when it changes.
- [ ] The search and the filters are in the address, and are still there after a panel is opened and closed.
- [ ] At 390px the first card starts on the first screen while the filters are folded.
- [ ] Every card has a picture: the entry's own, or the stand-in drawing of its kind.
- [ ] Species carry the scientific name in italic; assets descend in depth inside a kind; decades descend; the register
  holds no picture.
- [ ] Items of a first view are at least 44px high below 960px.
- [ ] A tile exists for every kind that has an entry and for no other; "All" shows four pictures.
- [ ] "The sea here" shows a date and a source under every dated value (D35), and has its loading and
  unavailable states.
- [ ] An entry shows no date of checking and no list of corrections.
- [ ] A map is shown whole at every width, and can be opened at full size by a tap, a click or the keyboard.
- [ ] Every organization's operator chip leads to an entry (D40); a person's chip is a name with no link, and no person
  is in the Organizations register (D263).
- [ ] No row and no dated line reads "sample" or "to verify".
- [ ] A Timeline tab exists only for an entry with dated lines.
- [ ] Over the Globe the panel has the place, size and contents it has on its catalogue, and everything it opens can be
  seen.
- [ ] With the Lens on, an open panel carries its marks and their note can be read.
- [ ] No panel carries an error-report link.
- [ ] No two cards on a page show the same picture.
- [ ] The panel's first row of figures is exactly three tiles on one row.
- [ ] The operator appears once in a panel, as the first chip.
- [ ] All tabs are reachable at 390px, and none is covered by the picture.
- [ ] Every picture carries author, licence and a link to its source; every drawing says it is ours.
- [ ] Every reference line uses the reference style.
- [ ] No strong turquoise is used; pale mint text and dark teal-leaning grounds stay (D46).
- [ ] The pages have no horizontal scroll at 390px and no console errors.
- [ ] Each of the eight states above matches the mock-up.

## Changelog

- v0.26 · 2027-01-01 · A place shows a small gallery, as a species does (owner): its `pic`, then up to four more
  pictures, in the Pictures tab.
- v0.25 · 2027-01-01 · Headings over live data no longer say "today": the data is asked for once a week. A stamp in
  "The sea here" carries no mark of being current or late. A photograph on an expedition's or
  organization's panel says what it shows, as a place's does.
  Choices made and view buttons are plates, not pills (IA §shared-tokens/the-control).
- v0.24 · 2026-12-31 · An entry shows no date of checking, in the panel or in "Cite this page" (owner).
- v0.23 · 2026-12-30 · Names are upright; the catalogues are headed Expeditions and Ships and machines.
- v0.22 · 2026-12-29 · A place with no position says that nothing is measured for it.
- v0.20 · 2026-12-29 · A picture record's `alt` is read where the picture is looked at.
- v0.21 · 2026-12-29 · A picture record's `alt` is read where the picture is looked at.
- v0.20 · 2026-12-29 · Under 600px a map that holds a narrow file shows it; the link to the full size is unchanged
  (ADR-028).
- v0.19 · 2026-12-29 · A video in a gallery is a tile that links to its own site, with a picture of ours, never a
  still of the video; no player is embedded (owner).
- v0.18 · 2026-12-29 · Missions and research assets open on their cards again (owner), with one section that
  searches and filters them; the timeline and the sheet are their second views. Places, species and organizations
  are unchanged. Mission cards run newest first; an asset card prints its depth once; a tile there prefers a
  photograph; the view is in the address.
- v0.17 · 2026-12-29 · An asset with a craft model has a Model tab, second after Overview: the model's still, whole on the model stage's ground, with its
  credit, its one line, its disclosure and a primary button to the Model view (UXS-011, ADR-024). The row of tabs
  has 2px between them and 6px inside each, and wraps where it does not fit, so that no tab is cut off.
- v0.16 · 2026-12-29 · A place or a mission shows its maps in Overview, whole, each with a link to the full size, its
  caption and its credit, and its states (ADR-026).
- v0.15 · 2026-12-28 · The focus ring of a panel tab is drawn inside the tab, where the row of tabs cut it off.
- v0.14 · 2026-12-28 · A drawing says it is one wherever it is an entry's picture: the line on a card, a place or sheet
  item and a linked entry, and the record's caption above it in the panel. A photograph is unchanged.
- v0.13 · 2026-12-28 · A person may be the operator of an asset or a mission (D263): the chip is the name, with no
  link.
- v0.12 · 2026-12-28 · The assets by depth are listed in bands of depth, where names placed on one scale covered each
  other; a card's years drop under a long name and its figures never cut a word; the view buttons are 44px high below
  960px.
- v0.11 · 2026-12-27 · Each catalogue opens on a view of its own kind (by region, plates, sheet, timeline, register);
  the card grid is the second view. Visual fidelity is now "Drafted from textual descriptions".
- v0.10 · 2026-12-27 · At the foot of an entry's panel, "Cite this page": title, Bathys, the entry's own address and, where its record holds one, the day checked, as selectable text (UXS-007). On paper every section of the panel prints.
- v0.9 · 2026-12-27 · A heatwave's timeline line is a sentence with its strength, length and warmth.
- v0.8 · 2026-12-26 · The panel head carries the Lens switch (D208). A missing picture, entry or mission is a TODO note (D213).
  "Here today" names the dataset, with the citation and licence one press away (D206).
- v0.7 · 2026-12-26 · A card and a panel open in the order of the picking-pictures recipe, "What a page opens with"
  (D200). The mock-up's species cards still open on the plate.
- v0.6 · 2026-12-26 · "Here today" has a marine heatwave line, in its own ruled box under the temperature rows: "In a
  marine heatwave since" the date, the days and the category, or "Not in a marine heatwave", or why there is no
  state; under it the state mark, date, baseline, dataset and credit, the distance of the cell where it is not the
  place's own, and the source (D175).
- v0.5 · 2026-12-25 · A missing source fails the release build and not every build (D99).
- v0.4 · 2026-12-25 · A timeline shows missions and assets at year precision (D91). Open: O107.
- v0.3 · 2026-12-25 · The state mark on "Here today" (D35); the checked date and no list of corrections (D42); every
  operator chip leads to an entry (D40); non-commercial and no-derivatives items shown and marked (D48); the colour
  rule reworded (D46). The pages, scripts and stylesheets were read as code and not opened in a browser.
- v0.2 · 2026-12-25 · Realigned to the redrawn mock-up: "Here today" with its loading and unavailable states; the
  Timeline tab; the panel over the Globe (D17); the Lens inside an open panel (D5); no error-report link (D9); a source
  for every fact (D11); unsourced values absent (D19). The pages were read as code and not opened in a browser.
- v0.1 · 2026-12-24 · Written from the mock-up after the owner's reviews of the card, the panel, its tabs, the
  tiles, the stand-in drawings and the phone layout. Not yet checked in the mock-up: that the open panel holds focus
  and returns it; that no two cards share a picture on the Organizations page, where ten entries still borrow one.
