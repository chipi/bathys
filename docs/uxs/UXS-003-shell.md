# UXS-003 — The shell and the Science Lens

> **Status** · Draft v0.17 · 2027-01-01  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/mockup.js`, `base.css`, `flavors.css`,
> read on the pages of `web/mockup/`)  
> **IA anchor** · IA §topbar-patterns/global-bar · IA §topbar-patterns/mobile-bottom-bar · IA §shell-regions ·
> IA §navigation · IA §state-persistence · IA §shared-tokens  
> **Related PRD** · PRD-005 (the Science Lens), PRD-007 (the footer's pages)  
> **Related ADRs** · ADR-002, ADR-011, ADR-012  
> **Related RFC** · RFC-012 (search), RFC-013 (language), RFC-015 (the web application), RFC-020 (sharing)

## Why this UXS exists

Every page is read inside the same frame, and the Science Lens lays a second reading over any of them. This contract
fixes both once, so that no surface draws its own bar, its own search, its own mark for a dated value or its own way
into the science.

## Principles

- The frame is quiet: dark bars, hairlines, one amber sign of where the reader is.
- Nothing in the frame changes colour with depth. Only the page ground does.
- A phone reaches everything a wide screen reaches.
- The Lens adds to a page and takes nothing away: the page stays where it is, and one note stands beside it.

## Scope

In scope · the top bar (wordmark, six surface labels, Lens button, search button, share button, and after V1 the
language button), the phone's bottom bar and its "More" sheet, the search dialog, the language menu (after V1), the evidence
drawer and its marker, the footer, the state mark for dated values that every surface uses,
and the Science Lens: its button, its marks and its note panel; the TODO note and the citation
of a live value, which every surface uses.  
Non-goals · anything inside a page; the Globe's controls (UXS-004); the Atlas entry panel and the gallery (UXS-002);
how Science looks when a reader arrives from a Lens note (UXS-007). The strip at the top of each mock-up page that
lists pages and design flavours (classes `mk-`) is a review aid and is not part of the product.  
Boundary note · Behaviour rules belong in an RFC, not here. What search holds, how it matches and ranks, what it does
while loading and its keys belong to RFC-012; what the language button does and where the language lives, to RFC-013;
what the share button does, to RFC-020;
how the shell is built, to RFC-015. Which things on a page the Lens marks, and in what order, has no RFC yet.

Not drawn, so not specified: a skip link; a loading or failed search; search on the full screen of a phone; an
mark inside a dialog, the evidence drawer or a chart; where the note stands while an entry's panel is open (the
mock-up leaves it behind the panel's scrim); a depth indicator on the right edge (BA-05 §6.1); the snippet of a search
result found by a word inside the text (D27; RFC-012), which the mock-up's dialog does not have; the provider's error
estimate in the evidence drawer (D36).

The Lab has no label and no row in V1 (D44): its two instruments are part of Science (UXS-007).

After V1: the language button and menu. V1 has no language button; it appears when the first translated language goes
live (D26). They are specified here as drawn.

## Theme

Dark only. Only strong turquoise is ruled out; pale mint text and dark teal-leaning grounds stay (D46).

## Tokens

### Inherited from IA

`--bg`, `--ink`, `--muted`, `--rule`, `--accent`, `--link`, `--bar-bg`, `--drawer-bg`, `--gutter`, `--radius-ctl`,
and the display, text, label, mono and mark uses of the families in IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| sheet ground | `#0c1826` | The "More" sheet and the Lens note panel |
| on accent | `#1a1206` | Text on an amber fill: the pressed Lens button, a mark's number |
| note text | `#d7e3ea` | The sentences in the Lens note |
| pick light | `rgba(242, 184, 75, 0.10)` | A search result or language under the pointer or selected |
| search scrim | `rgba(2, 6, 12, 0.72)` with a 4px blur | Over the page behind the search dialog |
| lift shadow | `0 18px 50px rgba(0, 0, 0, 0.55)` | Under the Lens note; the sheet and menu carry lighter ones |
| bar blur | `blur(12px)` | Behind the bottom bar |

The wordmark is "bathys" in the display family at weight 300, 1.45rem, letter-spaced 0.06em, in `--ink`.

## Layout

```text
900px and up
┌──────────────────────────────────────────────────────────────────────┐
│ bathys   GLOBE PULSE STORIES ATLAS SCIENCE DATA   (◎ Lens) (⌕ Search) │  top bar
├──────────────────────────────────────────────────────────────────────┤
│ page                                              ┌──────────────────┤
│                  a marked term ⌷1⌷                │ ◎ SCIENCE LENS × │
│                                                   │ 1 of 3 on this…  │
│                                                   │ Term             │  note panel
│                                                   │ two sentences    │
│                                                   │ Read the article │
│                                                   │ [← Prev][Next →] │
├───────────────────────────────────────────────────└──────────────────┤
│ footer                                                               │
└──────────────────────────────────────────────────────────────────────┘

Below 900px
┌──────────────────────────────┐      "More" open
│ bathys            ◎   ⌕      │      ┌──────────────────────────────┐
│ page                         │      │ page                         │
│ ┌──── note panel ──────────┐ │      │ ┌ Science ─────────────────┐ │
│ └──────────────────────────┘ │      │ │ Sources and credits      │ │
│                              │      │ │ About this project       │ │
│                              │      │ │ Privacy                  │ │
├──────────────────────────────┤      │ └──────────────────────────┘ │
│ Globe Pulse Stories Atlas More│      │ Globe Pulse Stories Atlas More│
└──────────────────────────────┘      └──────────────────────────────┘
```

| Region | Rule |
|---|---|
| Top bar | At least 60px high, padding 10px by `--gutter`, 24px between parts, `--bar-bg` over a bottom hairline. It scrolls away with the page. Order from the left: wordmark, labels, Lens, search, share, and after V1 language (D26). |
| Surface labels | From 900px only. GLOBE, PULSE, STORIES, ATLAS, SCIENCE, DATA (D44) in the label family, upper case, 0.76rem, weight 600, letter-spaced 0.12em, `--muted`, 22px apart, each with a 2px underline that is transparent until current. |
| Lens button | A plate at least 44px high and wide: a target sign (two circles and four ticks, 18px) and the word "Lens", 0.85rem `--muted`, hairline border. Below 900px the sign alone, without border. |
| Search button | A plate at least 44px high: a magnifier and "Search", `--muted`, hairline border, at least 200px wide from 1024px. Below 900px the magnifier alone, without border. |
| Share button | A plate at least 44px high and wide: an arrow rising out of a tray (18px), no word, `--muted`, hairline border, 12px after the search button. Below 900px without border. Also in the head of an entry's panel, left of the Lens switch. Its spoken name and its tooltip are "Share this page". Not in the mock-up. |
| Share note | Under the button's right edge, 8px off it, at most 240px wide, `--drawer-bg`, hairline border, radius 10px, padding 8px 12px, `--ink` 0.85rem. "Link copied"; or "The link could not be copied. The address of this page:" over the address in mono 0.75rem, selected whole by one press. |
| Language button | After V1 (D26). A plate with the current language's short code in the mono family, 0.78rem, `--ink`, hairline border. |
| Language menu | After V1 (D26). 250px wide, under the button's right edge, radius 14px, `--drawer-bg`, a shadow. Fourteen languages, each in its own name, two to a row; the current one in `--accent`. |
| Bottom bar | Below 900px only, fixed to the bottom above the device's safe area, five equal columns, `--bar-bg` with the bar blur and a top hairline. Each item is at least 56px high: a 22px line icon over its name (Globe, Pulse, Stories, Atlas, More), 0.72rem, weight 600, `--muted`. The page leaves 64px below itself for it. |
| "More" sheet | Fixed just above the bottom bar, 8px from each side, radius 14px, sheet ground, hairline border, a shadow upward, no scrim. Four rows at least 56px high (D10, D44), a name in bold `--ink` over a line in `--muted` 0.82rem: Science, "Chapters, instruments and the glossary"; Sources and credits, "Where every number and picture comes from"; About this project, "What Bathys is, and who makes it"; Privacy, "What your visit leaves behind". |
| Search dialog | Centred, `min(680px, viewport - 32px)` wide and at most `min(78vh, 720px)` high, radius 16px, `--drawer-bg`, hairline border, over the search scrim. Top: a borderless field at 1.1rem with a small "Esc" key sign, over a hairline. Middle: the results, scrolling. Bottom: a line of help over a hairline. |
| Search results | Grouped by kind. A group's name in capitals, 0.72rem, letter-spaced 0.08em, `--muted`. Search is full text (D27). A result is two lines, name over a `--muted` 0.82rem description, radius 10px, and no line of the text around the found words; a name of an Atlas kind carries its kind dot. Group order in the mock-up: Places, Migration, Species, Research assets, Missions and events, Organizations, Science, Data sources, Glossary, Pages. |
| Evidence marker | A 24px circle with an `--accent` border and an "i", beside the value it explains. |
| Evidence drawer | From 900px the right edge, 420px wide, full height; below, the bottom edge, at most 70% of the screen high. `--drawer-bg`, one hairline on its open side, a shadow, no scrim, a 44px close button. Title "Evidence", then Claim, Observation (mono 0.82rem) and Source as three steps on a vertical hairline, each with an amber dot. The provider's error estimate is shown here and nowhere else (D36); its row is not drawn. |
| Footer | On every page but the Globe. A top hairline, padding 48px by `--gutter`, `--muted` 0.86rem. First a line in the display family, `--ink`, 1.2rem, at most 42 characters wide: "Bathys follows the ocean from the surface to the seabed, with the source of every number." Then "Text and illustrations CC BY 4.0 · code MIT · maps and data stay under their providers’ terms." Then two rows of links, each wrapping where the screen is narrow, 22px apart: "Sources and credits", "Credits", "Colophon", "Library"; and "About this project", "Privacy", "Source code ↗", the last a link that leaves Bathys, spoken as one. Below 900px each link is at least 44px to touch. One footer on every device. Lines at most 72 characters wide. |
| Privacy choice | On `/privacy`, under "Visits", only where visits are counted: a line saying whether this browser is counted, and a quiet plate at least 44px high, hairline `--rule` border, "Do not count my visits or send fault reports" or "Count my visits and send fault reports again". Drawn in the browser, not without scripts. Where the browser allows no storage, the line says so and there is no button. Where faults are reported too, the text above it says that the same choice stops them (ADR-023). |

The footer carries no "Spot an error?" link: the report link is not in V1 (D9). The mock-up's closing
sentence about sample figures is not part of the product.

### Not found, and a printed page

| Region | Rule |
|---|---|
| Not found | In a readable column: the title "Not found", one line, the main action "Search Bathys" that opens the search dialog, then links to the six surfaces and to "Every science article", each at least 44px high, then "Go to Home". |
| On paper | Black on white. The bars, the footer, the scrim, the tabs of a panel and the chapter rails and the tree of Science are left out, the columns of a science article become one, every section of an entry's panel stands, and a drawing made by the page keeps its own dark ground. |

### The Science Lens

The Lens is in V1 (D5). Whether it is on is carried in the address, as `lens=on`, and follows the links the reader
takes; nothing is stored (IA §state-persistence). With an entry's panel open, the Lens marks inside the panel first and
then on the page behind it.

| Region | Rule |
|---|---|
| Button on | Filled with `--accent`, sign and word in the on-accent colour. Below 900px the filled shape is a circle. |
| Mark | A marked thing keeps its own look and gains a 1px dashed `--accent` outline, 3px off it, radius 3px. One subject is marked once on a page. |
| Mark's number | Inside the outline, after the text, 6px from it: an amber pill at least 18px across and 18px high, 9px radius, the number in the mono family, bold, 10px, on accent, with the help pointer. It is a control of its own, apart from the thing it marks, and reaches 44px to touch. |
| Current mark | The same, with the outline solid and 2px. |
| Note panel | Fixed 20px from the right and bottom, `min(360px, viewport - 32px)` wide, radius 14px, sheet ground, a 1px `--accent` border and the lift shadow, padding 16px 18px 14px. Below 900px it spans the screen 12px from each side and stands 68px above the bottom edge and the safe area, over the bottom bar. |
| Note head | The sign and "Science Lens" in mono capitals 0.7rem `--accent`; a 32px square close button at the right. |
| Note body | "n of N on this page" (mono 0.72rem, `--muted`, the first number bold in `--ink`); the term in the display family, weight 500, 1.3rem; two sentences from the glossary at 0.92rem in the note text colour; one link in `--accent` 0.9rem, "Read the chapter: name" or "In the glossary", with an arrow. |
| Note foot | "Previous" and "Next", two equal buttons 40px high, radius 8px, mono 0.72rem, hairline border. |
| Nothing to mark | A safety net: every page has at least one note before V1 (D43). The head, "Nothing on this page has a note yet." and a link "Open Science". No count and no foot. |
| On Science | No marks. The head and "You are in Science. The Lens marks, on every other page, what these science articles explain." (D60; the mock-up still says "chapters", and "Read the chapter" on a note) |

The sentences of a note are the glossary's own. A note never carries text written for it alone.

### The state mark

A value says when it is unavailable (D35). No reader page says that a value is current or late: its date stands, and
lateness is an alert for whoever runs the site. Only the data catalogue at `/data` says a dataset's status, in
words of its own (UXS-009). This is the one mark; other contracts cite it and add nothing to it.

| Part | Rule |
|---|---|
| Mark | A word in mono capitals 0.6rem, weight 600, letter-spaced 0.08em, padding 2px 6px, radius 5px, a 1px border in the word's own colour, no fill, never wrapping, 6px before the text that follows it. |
| Where | First in the value's stamp. |
| Current or late | No mark. The stamp keeps the date the value is from. |
| Unavailable | "unavailable" in `#ff8f7a`, in front of a sentence that says what is not there. |

The word carries the state and the colour repeats it.

A second switch stands in the head of an Atlas entry's panel, which covers the bar (UXS-002, D208). It is the same
button with the same state: pressed, filled, `lens=on` in the address. From 900px it carries the word "Lens"; below,
the sign alone. The focus stays on it when it is pressed. Turning the Lens off from its note gives the focus to the
panel's switch while a panel is open.

### The TODO note

What is not finished is marked in one way (D213), on every surface and in the generated TODO list: "TODO", a middle
dot, the category, a colon and what has to be done, as an action: "TODO · picture: make the opening picture of this
story". There are four categories.

| Category | What is missing |
|---|---|
| picture | A photograph, an opening picture or a drawing |
| text | A piece, an entry or a section's 101 that is not written, or a draft nobody has reviewed |
| data | A value Bathys does not measure or has not worked out |
| source | A check of a number or a record of when a source was read |

| Part | Rule |
|---|---|
| Note | Mono 0.8125rem, sentence case, `--muted` (the muted ink of paper on a feature article), padding 3px 8px, a 1px dashed border in the text's colour, radius 6px, no fill. It is as wide as its text and never wider than its column; it wraps anywhere. |
| Where | Where the missing thing would be. |
| Never | On a value that has failed: that is the state mark's. In a release build: no note is printed. |

A TODO note is no error: it takes none of the state colours, and the Science Lens marks nothing inside it.

### A live value's source

A live value shows the short name of its dataset and its date, never the citation (D206). The short name is the
one the dataset's record holds, in the provider's usage; where a server sends none, it is the dataset's identifier. The citation and the licence are one press away.

| Where | Rule |
|---|---|
| A figure with an evidence drawer | The short name is underlined text in the stamp and opens the drawer, which holds the citation, the licence and the source files. |
| A block with no drawer | A disclosure in mono 0.75rem `--muted` with a 44px summary: the short name, or "Citation and licence" where the block prints the name already. It opens on the citation, the licence and the source files. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | The bar with no label current on Home, Credits, Colophon, Library, About and Privacy, the current surface's label in `--ink` with an `--accent` underline elsewhere. The bottom bar's current item in `--accent`; "More" is current on Science, Sources and credits, Credits, Colophon, Library, About and Privacy. Sheet, dialog, menu, drawer closed. Lens off. |
| Hover | A surface label turns `--ink`. The search button's text and border turn `--ink`. A search result and a language take the pick light. A link turns `--accent`. The evidence marker fills with `--accent`. The Lens button does not change. |
| Active | The current label and item as above. "More" is `--accent` while its sheet is open, and the current page's name in the sheet is `--accent`. The Lens button is filled. The current mark has a solid outline. The selected search result has the pick light. |
| Focus | A 2px `--accent` outline, offset 3px, on every link, button and mark number of the shell. The search field shows its caret and no outline. A language under the keyboard also takes the pick light. |
| Disabled | "Previous" on the first note and "Next" on the last are at 35% opacity with the ordinary pointer. |
| Loading | Not drawn. |
| Empty | Search with no query shows one line in `--muted` suggesting things to try; with no match, one line saying that nothing matches the query, quoted. A page with nothing to mark shows the note of "Nothing to mark". |
| Error | Not drawn. |

### The share button

| State | Appearance |
|---|---|
| Default | As in Layout; no note. |
| Hover | Text and border `--ink`. |
| Active | Pressed: sign and border `--accent`. |
| Focus | A 2px `--accent` outline, offset 3px. |
| Disabled | While the share sheet is open: 35% opacity, the ordinary pointer. |
| Loading | The same as Disabled, spoken as busy. |
| Empty | None: every page has an address. The note is empty and unseen. |
| Error | The note with the address, where it can be neither shared nor copied. |

## Accessibility

- `--ink` and `--muted` are above 8:1 on the bar and the sheet; on accent is above 10:1 on `--accent`.
- Each of the three state colours is above 8:1 on `--bg`, on the Atlas panel's ground `#071322` and on the sheet
  ground.
- The bar and the bottom bar are navigation landmarks with different names; the current page is marked for a screen
  reader as well as by colour and underline.
- The labels, the bottom bar, the sheet and the dialog are reached by keyboard. The sheet, menu, dialog and drawer
  close on Escape and give focus back to what opened them.
- The share button is reached by keyboard and has a spoken name; what happened is announced by a live region.
  Escape removes the note with the address.
- "More" and the language button say whether they are open; the Lens button says whether it is pressed.
- The search dialog is modal and labelled; its results are a list with one selected option.
- The bottom bar's items, the sheet's rows, the Lens button and the search button are at least 44px to touch. Every
  other control of the shell and the Lens reaches 44px as well, though the mock-up draws the language button, the
  note's close button and the foot buttons smaller.
- A mark's number is reached by keyboard and opened with Enter or the space bar, and is spoken with its term. A change
  of note is announced.
- No horizontal page scroll at 390px or at 900px.
- Under reduced motion nothing in the shell moves.

## Acceptance criteria

- [ ] Every page has the same top bar; below 900px it also has the bottom bar, and at 900px and up it does not.
- [ ] The current surface is marked in the top bar and in the bottom bar.
- [ ] The top bar has six surface labels and no page of V1 names the Lab in the bar or the sheet (D44).
- [ ] On a phone, Science, and Sources and credits, are each two presses away: "More", then its row (D10, D44).
- [ ] Every dated value on every page carries one of the three state words (D35).
- [ ] A V1 page shows no language button (D26).
- [ ] Every page has a share button, in the top bar and in the head of an entry's panel, and a press is answered
  by the share sheet or by a note.
- [ ] After V1, the language button and menu look as specified.
- [ ] The footer is on every page but the Globe, with no report link and no sample sentence.
- [ ] The footer holds two rows of links: Sources and credits, Credits, Colophon, Library; About this project,
  Privacy, Source code.
- [ ] On a phone, About this project and Privacy are each two presses away: "More", then its row.
- [ ] With the Lens on, every mark has a number and the note names the same number.
- [ ] With an entry's panel open, its marks and their note can be seen and used.
- [ ] Every page of V1 has at least one note; a page with nothing to mark says so in the note (D43).
- [ ] A link that is followed with the Lens on opens with the Lens on.
- [ ] A mark changes no element's position, and a marked link or control can still be used.
- [ ] Search lists no page that the product does not have.
- [ ] No strong turquoise is used; pale mint text and dark teal-leaning grounds stay (D46).
- [ ] There are no console errors.
- [ ] Each drawn state above matches the mock-up.

## As built

The pages Part 1 builds differ from this contract as listed. The list is what the builders reported (commit messages
of 2026-12-25) and the code shows; the document has not been verified against the built pages.

- One flavour of the mock-up's styles is carried over; the other two and the tour player are not.
- Globe is a placeholder page. Pulse is built in part: two figures and a series chart, with no events listed
  (TA §components/web-app). A destination no route serves is shown without a link.
- Search is built (RFC-012); with scripts off the header's search button does nothing.
- The Science Lens marks the first occurrence of each term, on no Science page; 32 pages have no mark and 21 entry
  pages have marks only behind the open panel (D43 not met; TA §components/science-lens).
- There is a styled not-found page.
- The framework's router keeps the open tab's scroll position in `sessionStorage`, which the constraint now accepts
  (TA §constraints/no-browser-storage; D141).

## Changelog

- v0.17 · 2027-01-01 · §the state mark: a value is marked only where it is "unavailable"; a dataset's
  status is the data catalogue's (owner).
  Every control of the shell is a plate (IA §shared-tokens/the-control).
- v0.16 · 2026-12-28 · §privacy choice: the choice stops fault reports too, and the page says so (ADR-023).
- v0.15 · 2026-12-27 · On paper the tree of Science is left out, as the rail of sections was.
- v0.14 · 2026-12-27 · The not-found page offers the search, the surfaces and the list of science articles; what a printed page leaves out and keeps.
- v0.13 · 2026-12-27 · The share button and its note, in the top bar and in an entry panel's head (RFC-020).
  The search button's 200px starts at 1024px, to make room. Checked on built pages at 1440, 900 and 390px, not
  against the mock-up, which has none.
- v0.12 · 2026-12-27 · The footer's licence line says maps and data stay under their providers' terms, after the
  providers' terms were read for renders of the Globe.
- v0.11 · 2026-12-27 · The Privacy page's choice not to be counted (ADR-021). Checked on a built page with counting on, not
  against the mock-up, which has none.
- v0.10 · 2026-12-26 · A live value's source is the short name the dataset's record holds (D206).
- v0.9 · 2026-12-26 · The TODO note (D213), the source of a live value (D206) and the Lens switch in an entry panel's head
  (D208). Checked on the built pages.
- v0.8 · 2026-12-26 · The footer has two rows of links, with About this project, Privacy and Source code; the
  "More" sheet gains About this project and Privacy.
- v0.7 · 2026-12-26 · "As built": Pulse is built in part and no longer a placeholder. The contract is unchanged.
- v0.6 · 2026-12-26 · "As built": where Part 1's pages differ. The contract is unchanged.
- v0.5 · 2026-12-25 · Consolidation (D60): the Lens note leads to a science
  article; the mock-up's strings still say "chapter".
- v0.4 · 2026-12-25 · Six labels and a two-row "More" sheet, no Lab (D44, D10); the state mark specified here (D35);
  the Lens's empty note a safety net (D43); search full text with the snippet not drawn (D27); the error estimate in
  the evidence drawer (D36); the colour rule reworded (D46). The pages, scripts and stylesheets were read as code and
  not opened in a browser.
- v0.3 · 2026-12-25 · The language button and menu are after V1 (D26, closes O80); the snippet that full-text search
  calls for (D27) is named as not drawn.
- v0.2 · 2026-12-25 · Realigned to the redrawn mock-up: the Lens mark as an outline with its number as a separate
  control, keyboard and spoken name included; marks inside an open panel; `lens=on` named (D5); the language button's
  place in V1 left open (O80); D1, D9 and D10 cited. Blocking a marked control and the two keyboard and spoken-name
  gaps of v0.1 are fixed in the mock-up. The script and stylesheets were read as code and not opened in a browser.
- v0.1 · 2026-12-24 · Written from the mock-up. The script and stylesheets were read as code and not opened in a
  browser. Loading and error states are not drawn. Two acceptance lines (marks moving nothing and blocking nothing)
  and two accessibility lines ask more than the mock-up does.
