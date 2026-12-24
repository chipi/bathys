# BA_IA — UX reference

> **Status** · v0.7 · 2026-12-24  
> **Mode** · Reference. Read by linking into a section, never end to end.  
> **Sources** · BA-02 Project Concept, BA-05 Design System, the owner's decisions, the mock-up (`web/mockup/`)  
> **Visual fidelity** · Verified against prototype (the mock-up's pages, shell code and stylesheets, read as code).
> A line that says "open", "proposed" or "not in the mock-up" is not verified.

IA holds what is true about the shape of Bathys across every UXS: which
surfaces exist, how they connect, where persistent chrome lives, and the
tokens all surfaces share. A UXS anchors to it by section (for example
`IA §surfaces/globe`) and inherits tokens by name. When a UXS needs a
surface, a region or a shared token that is not here, amend this
document first.

## overview

Bathys has seven surfaces under one shell: Globe, Pulse, Stories, Atlas,
Science, Lab, and Sources and credits (labelled "Data" in the bar, at
`/data`). In front of them stands Home, the platform's front screen,
reached by the wordmark and not one of the seven. Three footer pages,
Credits, Colophon and Library, belong to Sources and credits.

The Atlas is where an object's facts live once. The Globe, Pulse,
Stories and search all open Atlas entries.

Two things run through every surface: the depth register (the page
ground darkens as content goes deeper) and the evidence drawer (a claim
opens to its source). The design is dark throughout, with one paper
reading surface in the feature article (UXS-001), an amber accent and no
turquoise (owner, 2026-12-24). It is mobile first.

The Science Lens of BA-02 is in V1 (owner, 2026-12-24). It is not in the
mock-up yet and is drawn there before its visual contract is written.

## surfaces

One entry per surface. The anchor is `IA §surfaces/<name>`. The register
is the one the mock-up's page carries.

| Surface | Route | Register | PRD | UXS |
|---|---|---|---|---|
| globe | `/globe` | 1 | PRD-001 | UXS-004 (planned, wave 3) |
| pulse | `/pulse` | 1 | PRD-002 | UXS-005 (planned, wave 3) |
| stories | `/stories` | 2 | PRD-003 | UXS-006 (planned, wave 3) |
| atlas | `/atlas` and below | 1; 3 on a deep place's page | PRD-004 | UXS-001, UXS-002, UXS-010 (planned, wave 3) |
| science | `/science` | 2 | PRD-005 | UXS-007 (planned, wave 3) |
| lab | `/lab` | 1 | PRD-006 | UXS-008 (planned, wave 3) |
| data | `/data` | 3 | PRD-007 | UXS-009 (planned, wave 3) |

The shell (bar, phone bar, search, language, footer) is UXS-003
(planned, wave 3).

### home

The front screen, not one of the seven surfaces. A globe with points for
a place, a vessel and an event beside one line of purpose and a search
field; then the ocean today with its freshness stamps, the four depth
zones, what changed in the data, and entries to continue with. On a
phone the ocean today comes first (owner, 2026-12-24). Its visual
contract is UXS-010 (planned, wave 3). Its address is open, because the
Globe holds `/`.

### globe

A full-viewport globe under the top bar. A highlights point or a pin
opens a side panel that ends in a link to the Atlas entry. "Go below the
surface" takes the view into the water. A layer panel, view controls
(zoom, reset, north up, relief), a time scrubber from 1981 to today and
a "Take the tour" button stand around it. The layers are grouped as
Highlights, Now, Life, Seafloor and places, and Vessels and instruments;
the single list of layers is BA-04 §3.1. A switch with nothing to draw
says so. The Globe has no footer.

### pulse

The ocean now. The sea surface anomaly on a globe with four headline
figures around it, each with its change and freshness stamp; a range
control from today to the whole record; a table of events (event, place,
since, severity, verification badge); "this month in the ocean"; and a
method block. An event opens its own page. The tone is a calm instrument
panel.

### stories

An index with one featured story and a card per collection (Cousteau,
Living under the sea, The deep, Data stories), each with its story count
and source credit. A story page is long-form, with chapters, linked
Atlas objects, charts with citation lines and a story player.

### atlas

The Atlas index is the surface's first page, not a surface of its own:
kind tiles with counts, the journeys (the feature articles about animal
movements), ocean and depth filters, a view by depth or as a table, and
expeditions over time. Under it, one catalogue page per kind uses one
pattern (owner, 2026-12-24): kind tiles, a grid of cards, and a side
panel with its own address that covers the whole screen on a phone
(UXS-002). An object with a story to tell also carries a feature article
(UXS-001). Catalogue pages exist for places, species, research assets,
missions and organizations; the mock-up has none for people or events.

The mock-up also has a full page for one place (Lucky Strike), one for
one event, and one on four research ships. Which of the place page and
the place panel is the product's place entry is open.

### science

An ocean cross-section with four depth zones, a row of pillars (Light,
Pressure, Temperature, Currents, Chemistry, Life), a 101 section,
chapters (the seafloor, ocean heat, watching the ocean, life) and a
glossary with a letter index. BA-02 names six other pillars; which set
holds is open.

### lab

Instruments on sliders: light at depth and pressure at depth. A dive
profile is shown as planned: the decompression simulator comes after V1
(owner, 2026-12-24). It is not a dive-planning tool.

### data

Sources and credits (owner, 2026-12-23: Bathys is not an API hub): a
source table (provider, licence, cadence, freshness, a link to the
provider), a reuse kit for a chart (citation, image, credit line, no
data) and the "Spot an error?" form. There is no API documentation and
there are no downloads.

The footer pages stand beside it: **Credits** (every reused image and
text, with author, licence and where it is used), **Colophon** (what
Bathys makes itself and how, and what it measures) and **Library**
(every outbound link and when it was last checked).

## topbar-patterns

### global-bar

A dark bar at the top of every page: the wordmark "bathys" at left,
which opens Home; from 900px up, seven upper-case labels (GLOBE, PULSE,
STORIES, ATLAS, SCIENCE, LAB, DATA) with an accent underline on the
current surface; a search button; and a language button showing the
current language's short code. It does not shift register with the
content and it scrolls away with the page. Below 900px the labels leave
the bar, and search is an icon.

### mobile-bottom-bar

Below 900px a fixed bar of five, each an icon over its label: Globe,
Pulse, Stories, Atlas, More. More opens Sources and credits and is
marked current on Science and Lab. It opens no menu, so the bar gives no
way to Science or Lab; how a phone reaches them is open.

### globe-chrome

The Globe carries the global bar and its own controls from the first
load. BA-02 §3 and BA-05 §6.2 describe a first load with no chrome; the
mock-up has none of that.

## navigation

How surfaces connect.

- The Globe is the entry point. Every other surface is reachable from it
  through the bar; on a phone see §topbar-patterns/mobile-bottom-bar.
- A Globe point, a Pulse event, a search result and an object named in a
  story or article open the Atlas entry or event page for that thing.
  Entries link to the entries they belong with, by name.
- Search is one dialog over everything, opened from the bar, with
  Command or Control K, or with `/`. Results are grouped by kind: places,
  journeys, species, research assets, missions and events, organizations,
  Science, data sources, glossary and pages. It is a catalogue search;
  there is no text corpus behind it.
- A claim with a marker opens the evidence drawer: claim, observation,
  source.
- A tour moves the Globe and pauses when the visitor takes the controls.
- A dive site's entry has a "Plan This Dive" button into the Lab
  (BA-02 §6). Neither the button nor the simulator is in the mock-up.
- A story flies the Globe to a place and moves the time scrubber, so the
  two agree on the time (BA-02 §3, §5). The mock-up does not show it.

## url-structure

One address per thing. "Locked" is BA-04 §7.1; "proposed" is not yet
decided; "open" has no address yet. The mock-up's `?f=` chooses between
design flavours and is not part of the product.

| Page | Address | Mock-up | Status |
|---|---|---|---|
| Home | `/` | `index.html` | Decided (owner, 2026-12-24) |
| Globe | `/globe` | `explore.html` | Decided (owner, 2026-12-24); amends BA-04 §7.1 |
| Pulse | `/pulse` | `pulse.html` | Locked |
| Stories index | `/stories` | `stories-index.html` | Locked |
| A story | `/stories/{id}` | `stories.html` | Proposed |
| Atlas index | `/atlas` | `atlas.html` | Proposed |
| Catalogue of a kind | `/atlas/{kind}` | `places.html`, `species.html`, `vessels.html`, `missions.html`, `organizations.html` | Proposed |
| An Atlas entry | `/atlas/{kind}/{id}` | `vessels.html?id=alvin`, `place.html`, `event.html` | Locked. Each entry is a page of its own, prerendered; on its catalogue it opens as the panel, and reached directly it shows the same content. The mock-up's separate full page for a place folds into the panel and the feature article (owner, 2026-12-24) |
| A feature article | `/atlas/{kind}/{id}/story` | `migration.html?id=sardine-run` | Decided (owner, 2026-12-24) |
| Science | `/science`, with `#` for a chapter or term | `science.html#vents` | Locked; fragments as built |
| Lab | `/lab` | `lab.html` | Locked |
| Sources and credits | `/data` | `sources.html` | Locked |
| Credits, Colophon, Library | `/credits`, `/colophon`, `/library` | `credits.html`, `colophon.html`, `library.html` | Proposed (RFC-007) |
| Research ships | open | `ships.html#falkor` | Open |

Atlas kinds: place, species, asset, mission, organization, person,
event (BA-00 §7; owner, 2026-12-24). An id that exists in the platform
is the platform's stable id, so a link survives a re-ingest. A journey
is a place entry, not a kind.

State carried in a query on those addresses:

| Query | Meaning | Where |
|---|---|---|
| `img={n}` | The gallery is open at picture n | A catalogue or entry address (RFC-007) |
| `hero={id}` | A highlight is open | The Globe |
| `tour={id}&ep={id}&t={seconds}` | A tour's position; it reopens paused | The Globe (RFC-008) |

The mock-up's `?id=` stands for the path segment `{id}`: the product
address of `vessels.html?id=alvin` is `/atlas/asset/alvin`.

## shell-regions

The persistent regions of the shell, and where each sits.

| Region | Placement | Notes |
|---|---|---|
| Global bar | Top | Every page |
| Phone bar | Fixed to the bottom, below 900px | Five items |
| Footer | End of the page | One line on Bathys, the licences, Sources and credits, "Spot an error?", Credits, Colophon, Library. Not on the Globe |
| Search dialog | Over the page | §navigation |
| Language menu | Under the language button | The fourteen languages, each in its own name |
| Evidence drawer | From the right, 420px wide, from 900px up; from the bottom below | Claim, observation, source |
| Entry panel | Right edge, 520px; the whole screen below 600px | Atlas catalogues (UXS-002) |
| Globe side panel | Right, 380px; in the page flow below 900px | Ends in the Atlas link |
| Layer panel | Left, 270px; in the page flow below 900px | Globe only |
| View controls | Top of the Globe | Altitude, go below the surface, zoom, reset, north up, relief |
| Time scrubber | Bottom edge of the Globe; in the page flow below 900px | 1981 to today, with 1 y, 10 y and All ranges |
| Tour player | Bottom right; above the phone bar on a phone | Captions, episodes, transcript |
| Story player | Under a story | Play, chapter marks, progress and time |
| Gallery | Over the page | Opens a picture large, with its credit |

The mock-up has no depth indicator on the right edge and no Science Lens
panel, both of which BA-05 §6.1 and §8 name.

## state-persistence

What state is shared across surfaces and what survives a visit.

- Nothing is stored in the browser: no cookies, no localStorage, no
  sessionStorage (TA §constraints/no-browser-storage; owner, 2026-12-23).
  State that must survive a reload or a share lives in the address
  (§url-structure).
- The open Atlas entry, the open gallery picture, a Globe highlight and a
  tour's position are in the address. The address is replaced, not added
  to history, as each changes.
- Catalogue filter, view and panel tab, Globe layers, zoom and time are
  not in the address and reset on reload.
- The depth register follows the page; it is not user state.
- The time cursor is one state, shared by the Globe and data stories.
- The Lab saves nothing.
- V1 is public in English, so it has no language choice to keep (owner,
  2026-12-24). The mock-up keeps the choice in localStorage, which the
  constraint rules out; whether the language becomes part of the address
  when the other thirteen arrive is open.
- The quality tier is detected again on each visit.

## entry-points

How a visitor arrives.

| Entry | Lands on | Typical next step |
|---|---|---|
| The wordmark | Home | Search, the Globe, the ocean today |
| The site root | Globe | A highlight, a layer, the descent, an Atlas entry |
| A shared Atlas address | The entry, its panel open over the catalogue | Linked entries, its feature article |
| A shared picture or tour address | The picture, or the tour paused at its place | Play, or close and look around |
| A search result | An entry, article, Science chapter, source or term | The same |
| A Pulse event | The event's page | The evidence drawer, the place, the Globe |
| The Sources and credits page | `/data` | A source and its provider |

## surface-map

Which surface links to which, and which documents define each. Update
this table when a PRD or UXS is added. UXS-003, the shell, applies to
every row.

| Surface | Links out to | Linked from | PRD | UXS |
|---|---|---|---|---|
| globe | atlas (side panel) | the bar, home, pulse (event page), science | PRD-001 | UXS-004 (planned, wave 3) |
| pulse | atlas (events, places) | the bar, home, science | PRD-002 | UXS-005 (planned, wave 3) |
| stories | atlas (places, species) | the bar, home | PRD-003 | UXS-006 (planned, wave 3) |
| atlas | globe, pulse, data ("Spot an error?"), atlas (linked entries, articles) | every surface but lab, and search | PRD-004 | UXS-001, UXS-002, UXS-010 (planned, wave 3) |
| science | atlas, globe, pulse, lab | the bar, home | PRD-005 | UXS-007 (planned, wave 3) |
| lab | none | the bar, science | PRD-006 | UXS-008 (planned, wave 3) |
| data | providers | the bar, the footer, home, entries ("Spot an error?") | PRD-007 | UXS-009 (planned, wave 3) |

Home's visual contract is UXS-010 (planned, wave 3).

## shared-tokens

The tokens more than one surface uses with one value, as the mock-up's
chosen flavour sets them (`base.css`, `flavors.css`, the block
`[data-f="lumen"]`). A surface-specific token is defined in its own UXS.

### colour-tokens

| Token | Value | Purpose |
|---|---|---|
| `--bg` | `#050b14` | Page ground |
| `--ink` | `#e6f4f7` | Text |
| `--muted` | `#9db3bf` | Secondary text, stamps, labels |
| `--rule` | `rgba(230, 244, 247, 0.12)` | Hairlines and borders |
| `--accent` | `#f2b84b` | Interactive and current elements, focus |
| `--link` | `#f6d999` | Links in text |
| `--bar-bg` | `rgba(5, 11, 20, 0.97)` | Global bar and phone bar |
| `--drawer-bg` | `#071624` | Evidence drawer |
| `--ui-bg` | `rgba(7, 22, 36, 0.78)` | Panels floating over the globe |
| `--ui-blur` | `blur(10px)` | Behind `--ui-bg` |
| `--field` | `rgba(230, 244, 247, 0.04)` | Form fields |
| `--btn-bg` / `--btn-ink` | `#f2b84b` / `#03131c` | The primary button |
| `--chart` | `#8fd17a` | A chart's data line |
| `--chart-fill` | `rgba(143, 209, 122, 0.07)` | Under the line |

### depth-register-tokens

A register changes the page ground and nothing else: text, accent and
the other tokens hold at every depth.

| Register | Ground | Where |
|---|---|---|
| 1 | `#061626` | Globe, Pulse, Atlas, Lab |
| 2 | `#040e1b` | Stories, Science |
| 3 | `#030913` | Sources and credits, a deep place |
| 4 | `#000000` | The abyss zone |

Registers 0 (surface) and 5 (Cousteau) of BA-05 §2.1 are not in the
mock-up. Whether the Cousteau collection gets a register of its own is
open.

### semantic-tokens

| Token | Value | Purpose |
|---|---|---|
| `--ok` | `#8fd17a` | Confirmed; a strong rating |
| `--warn` | `#ffb86b` | Detected; a moderate rating; "to verify" in the mock-up |
| `--muted` | `#9db3bf` | Retracted, struck through; a weak rating |
| `--iucn-cr` | `#ff8a94` | Critically Endangered |
| `--cool` / `--mid` / `--warm` | `#3a6fd8` / `#0b2a3a` / `#ff7a5a` | The diverging anomaly scale |
| `--c-place` | `#f2b84b` | Kind dot: places |
| `--c-species` | `#8fd17a` | Kind dot: species |
| `--c-vessel` | `#ffb86b` | Kind dot: research assets, organizations, people |
| `--c-exp` | `#d86bff` | Kind dot: missions, events, journeys |

A status, a kind and a scale always carry a word or a legend, never
colour alone. The other IUCN categories and a danger colour have no
value yet.

### type-tokens

| Token | Value | Purpose |
|---|---|---|
| `--display-font` | Figtree, weight 300, tracking -0.02em | Headings |
| `--text-font` | Figtree | Body |
| `--label-font` | Figtree, upper case, letter-spaced | Labels and bar items |
| `--name-font` | Bodoni Moda italic | Names of places, species and linked objects |
| `--mono-font` | JetBrains Mono, tabular figures | Data, depths, dates, stamps |

The feature article adds a serif for reading (UXS-001). Fonts are served
by Bathys. The fonts for Arabic, Devanagari and Chinese, Japanese and
Korean are open.

### motion-tokens

| Use | Value |
|---|---|
| Panel and drawer opening | 300ms, `cubic-bezier(0, 0, 0.2, 1)` (ocean ease in) |
| A section emerging as it is scrolled to | 1200ms, `cubic-bezier(0, 0, 0.6, 1)` (drift) |

Under reduced motion every animation and transition is off. The other
names of BA-05 §4 stay there until a surface uses them. The behaviour
motion drives belongs in RFCs.

### layout-tokens

| Token | Value |
|---|---|
| `--gutter` | `clamp(16px, 4vw, 40px)` |
| Shell breakpoint | 900px: below it the phone bar, above it the top labels |
| `--radius-ctl` | 999px: buttons, chips, badges |
| Tap target | 44px minimum |

Written mobile first. Other breakpoints, panel widths and corner radii
differ by surface and are each UXS's own. Line length is capped at 72
characters; contrast is WCAG 2.1 AA (BA-05 §10.1).

### what-the-mock-up-replaced

| BA-05 | Now |
|---|---|
| Six registers, each a full palette (§2.1), light aqua at Register 0 | Four dark grounds; one set of colours above them |
| Accent `#00B4D8`, `#48CAE4`, `#0096C7` | `--accent` `#f2b84b`; no turquoise |
| Text `#CAF0F8`, `#90E0EF` | `--ink` `#e6f4f7`, `--muted` `#9db3bf` |
| Grounds `#023E8A`, `#03045E`, `#010018` | `#061626`, `#040e1b`, `#030913` |
| `--color-*` token names | The names in the tables above |
| Inter for all text, weight 200 display (§3) | Figtree, Bodoni Moda for names, weight 300 |
| Breakpoints 768px and 1200px (§9) | The shell switches at 900px |
| Glow and bioluminescence tokens | No shared token; glows are each surface's own |

### surface-specific

Not shared: the paper tokens of the feature article (UXS-001), the
catalogue's grounds, status colours and operator colour (UXS-002), and
the Cousteau accents of BA-05 §2.1.

## Changelog

- v0.7 · 2026-12-24 · Rewritten against the mock-up: Home and the footer pages, the bars as built, the address of
  every page type, shell regions, state in the address, and the chosen flavour's token values in place of the
  proposals. `globe-no-chrome` becomes `globe-chrome`. PRD and UXS numbers follow the definition set.
- v0.6 · 2026-12-24 · UXS-002 (the Atlas catalogue card and panel) added to `surfaces` and `surface-map`.
- v0.5 · 2026-12-24 · Owner decision: every Atlas kind uses the one card-and-panel pattern; only feature articles differ.
- v0.4 · 2026-12-24 · UXS-001 (the Atlas feature article) added to `surfaces` and `surface-map`.
- v0.3 · 2026-12-24 · Owner decision (mockup plan C5 to C10): the Atlas kinds are place, species, asset, mission, organization, person, event; asset, mission and organization replace vessel, habitat, fleet, expedition and institution.
- v0.2 · 2026-12-23 · Owner decision: Bathys is not an API hub. The Data surface becomes Sources and credits: no API documentation and no downloads.
- v0.1 · 2026-12-23 · Created from BA-02 and BA-05. Drafted from text;
  to be verified against the mock-up. Tokens are proposals pending the
  moodboard.
