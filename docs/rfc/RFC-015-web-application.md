# RFC-015 — The web application: prerendering, routing, the shell, the globe's loading

> **Status** · Draft v0.8  
> **TA anchor** · TA §components/web-app · TA §components/science-lens · TA §constraints/hermetic-build · TA §components/globe-engine · TA §components/search-index · TA §contracts/curated-files · TA §contracts/route-table · TA §constraints/no-browser-storage · TA §constraints/performance-gate · TA §stack  
> **Related** · [ADR-013](../adr/ADR-013-prerendered-pages-own-origin-and-event-share-picture.md), [ADR-006](../adr/ADR-006-one-card-and-panel-pattern.md), [ADR-012](../adr/ADR-012-fourteen-languages.md), [RFC-002](RFC-002-pages-api-conventions.md), RFC-004 (content model), [RFC-011](RFC-011-tiles.md), [RFC-012](RFC-012-search.md), [RFC-017](RFC-017-the-spike.md)  
> **Closes into** · ADR (pending)  
> **Closing slice** · The spike (RFC-017) for build time and routing, then Part 1, the static site  
> **Why this is an RFC** · One address has to be both a page and a panel, some entries do not exist at build time, and a phone budget has to hold with a large 3D engine on one of the pages.

## The question

The stack is decided: SvelteKit with Svelte 5 and TypeScript, built by the
static adapter, the stack of the sister project Orrery (D23; TA §stack). The
spike's code is the start of the app (RFC-017). Pages are prerendered from
authored files and call own-origin routes for what changes (ADR-013). The
addresses are
decided: Home at `/`, the Globe at `/globe` (owner decision D2), every
Atlas entry a page of its own shown as the panel on its catalogue, its
feature article at `/atlas/{kind}/{id}/story` (D3). V1 is in English (D1).
It has no `/lab`: the two instruments sit inside Science (D44). Science is an
encyclopedia of science sections and science articles (D60).
D-numbers and O-numbers are rows of the
[owner's decisions](../wip/2026-12-24-owner-decisions.md).

Open: how files become pages, how one entry is both, what the address
holds when the browser stores nothing, how a panel behaves before its
route answers and when the API is down, how the engine loads only where
it is needed, how build time grows, what comes from Orrery and what
carries over from the mock-up.

## What exists

The spike built the first pages, and its code is kept (D23;
[RFC-017](RFC-017-the-spike.md), steps 3, 4, 6 and 13). TA §components/web-app
holds the list; in short:

- the app in `web/`, at the versions of TA §stack (SvelteKit 2 with its static
  adapter, Svelte 5, TypeScript, Vite 5);
- the entry page `/atlas/{kind}/{id}`, prerendered from `content/`, with its
  facts, its own relations and its sources. It is a page, not yet a panel, and
  it links to no catalogue;
- a place page, which is the entry page with a timeline that calls route 8,
  run on a place file made up for the test;
- one event shell, which the web server answers for every address under
  `/atlas/event/`. Without scripts it reads as a heading and a line saying that
  it needs them;
- `release.json`, the commit the content was read at, to compare with route 17;
- a schema check of every data file in the build, with Ajv
  (`web/src/lib/server/schema.ts`), and a test that builds the site on a file
  that breaks its schema and expects the build to fail
  (`web/tests/build.test.ts`);
- the gate `make web-check`: format, lint, type check, unit tests and the
  production build (RFC-016 §2).

No other page of the mock-up is built.

## Use cases

- A shared address of Alvin opens on a phone and reads before any script
  runs.
- A reader opens a card in a catalogue, closes it and is where they were.
- A link to yesterday's heatwave opens, though the site was built before
  the event existed.
- Pulse is opened while the platform is down.
- A contributor adds a mission file and commits.

## Goals

1. Authored content readable with scripts off and the platform stopped.
2. One entry, one address, one set of words, as page and as panel.
3. The engine costs nothing on pages without a globe.
4. A build whose time and output are known before they hurt.
5. No state in the browser.

## Constraints

- No accounts, no third-party call from the browser (ADR-013).
- No cookies, localStorage or sessionStorage
  (TA §constraints/no-browser-storage).
- No route is needed at build time (TA §contracts/route-table).
- The mock-up is the reference for each screen; its code is not carried
  into the build (TA §components/web-app).
- Logical CSS properties from the first line
  (TA §constraints/rtl-from-day-one).
- Mobile Lighthouse gates; the engine module is lazy-loaded and capped at
  1.5 MB gzipped (TA §constraints/performance-gate).

## Proposed approach

### 1. From files to pages

One loader reads each kind's files, checks them against the kind's schema
and resolves links by id (RFC-004). Page routes ask it for what they
show, and each route lists its own addresses to the prerenderer, so a
file that no page links to is still built. A file that fails the check
fails the build.

As built, the loader checks each file against its kind's schema with Ajv (D81),
the same files and the same rule as `scripts/content_check.py`, and fails on a
folder with no schema, on an id that is not the file's name and on a relation to
a missing file of a kind that has files. An organization has no file, so its
relation reads as the bare id. The build does not check that a fact has a
source; that is `content-check`'s ([findings](../wip/findings/toolchain.md)).

| Address | Built from | Data at run time |
|---|---|---|
| `/` | Files | Figures, record, changes |
| `/globe` | Files and the shell of the Globe | Tiles, layers, events |
| `/pulse` | Files | Almost everything on it |
| `/stories`, `/stories/{id}` | Files | None |
| `/atlas`, `/atlas/{kind}` | Files | Record counts on the index |
| `/atlas/{kind}/{id}` | One file | The entry's data blocks |
| `/atlas/{kind}/{id}/story` | The article file and the entry | None |
| `/atlas/event/{id}` | One shell for all events, and a share picture per event (§3) | The whole event |
| `/science` (the landing) | Science files and the glossary | None |
| `/science/{section}` (proposed) | The section's file and the titles of its science articles | None |
| `/science/{section}/{article}` (proposed) | The science article's file | The "See it now" figure, where it has one |
| `/credits`, `/colophon`, `/library` | Files and `datasets.json` | None |
| `/data` | Files and `datasets.json` | Freshness per dataset (route 21) |

The two instruments, and the echo timer, are components inside the science
section pages, not a page of their own (D44; RFC-018).

**Science is built from files** (D60; the shapes are RFC-004 §3). One file per
science section holds its name, its line, its 101, its instrument where it has
one and the ordered list of its science articles; one file per science article
holds its content and its relations. The loader reads both, and each route
lists its addresses to the prerenderer: the ten sections and every science
article under its section. The check fails the build when a section lists a
science article that has no file, when a file's section does not list it, or
when a related entry, term or data view does not exist. Proposed: a release
build also fails on a science section with no 101, and on a science article
that is not full (the mock-up's "short piece" and "planned" states, UXS-007),
because V1 ships neither. The addresses are the V1 scope note's proposal, on
the model of the sister project Orrery, and are not decided.

The "See it now" box is the one part of a science article filled at run time.
It is a data block like any other (§5), with its state, date, source and
baseline; the text around it is whole without it. Which route gives each
figure is open: the mock-up's figure, the share of ocean area in a heatwave, has
no route in TA (question 9). A science article whose subject Bathys does not
measure has no box.

**Old addresses redirect.** An address into the former single page,
`/science#{id}` naming a science section or a science article, goes to that
page. A fragment never reaches the server, so the landing does it in the
browser, from a list of ids the build writes into it, replacing the history
entry. With scripts off the reader is left on the landing. The mock-up does
this in `science.js`; its zone and glossary fragments stay on the landing.

**Locale prefixes come later** (D52): `/{locale}/...`, with English
unprefixed. This RFC proposes that V1's routing already allows it: every
internal link to a page is built by one helper that can add a prefix; page
routes are laid out so that an optional locale segment can wrap them without
moving an English address; no first segment of a V1 address is a locale code;
`lang` and `dir` are set per page; and route calls, pictures and other files
are addressed without a prefix.

### 2. One entry, page and panel

The catalogue is a layout for `/atlas/{kind}`, and an entry is a page
inside it.

- **Reached directly**, the entry's HTML holds the entry's content, placed
  as the panel. The cards behind it are filled after load from a small
  index of the kind. With scripts off, the entry reads and links to its
  catalogue.
- **Reached from the catalogue**, the browser navigates inside the layout:
  the cards, filter and scroll position stay, and the panel renders the
  same component with the same file. The address is replaced, not added
  to history (IA §state-persistence). Closing returns to the catalogue's
  address.

The cards are not written into every entry page. If they were, the output
would grow with the square of a kind's size.

A feature article is a page of its own outside the panel layout.

On the Globe, a press opens a small card whose button opens the same panel,
over the Globe; there is no separate side panel (D17). What the address
holds while that panel is open is not decided.

### 3. Events

An event is an Atlas kind and a row in the database, not a file. It cannot
be prerendered: it did not exist when the site was built. The owner has decided
how it is served: all events share one prebuilt page, filled in the browser,
and each event has a share picture so that a shared link previews properly
(D33). The web server answers the shell for every address under
`/atlas/event/`, and it calls route 5. The shell's file holds no event, so an
unknown id answers 200 with "No such event." and no value of an event reads
without scripts. Step 13 ran this.

**The picture and the preview tags are made by Bathys's own extension** (D79,
which amends D33), not by the platform's share-card seam. Step 14 failed: the
platform's card kinds are a fixed set that an extension cannot add to, and it
adds preview tags only to page paths of its own
([findings](../wip/findings/spike-step-8-13-14.md)).

The application needs two things, neither built:

- for each event id, a picture at route 24, under the `ocean` prefix that the
  edge already forwards;
- preview tags naming that event and that picture in the HTML answered at
  `/atlas/event/{id}`, before any script runs, so the shell cannot be served
  there unchanged.

TA §contracts/event-share-picture holds the proposed contract and the two ways
of adding the tags, by a route of the extension or by the web server. Neither
has been tried.

### 4. What the address holds

The path names the thing. In V1 the query holds what IA §url-structure
lists: `img` and `hero` for what is open, and `lens=on` for the Science
Lens. It also carries the reader's choice of heatwave baseline (D59): Pulse,
an event's page and the Globe's heatwave layer open on 1982-2011, a choice of
1991-2020 is a query as `lens=on` is, and the Globe follows it. Proposed: the
query is `baseline`, the links on a page keep it, and a prerendered page reads
it once it is in the browser. `tour`, `ep` and `t` belong to the tour player, and V1 has none
(D18). Science uses paths for a science section and a science article, and fragments
only for the landing's zones and glossary terms. Parameters are read once the
page is in the browser, since a prerendered file is the same for every query. Filters, view, layers, zoom
and time are not in the address and reset on reload, as IA has it. The
quality tier is detected on each visit. A value read from the address that
matches nothing is ignored. None of this is built: the pages of the spike read
no query, and every route call sends `baseline=1982-2011`.

The Lens is in V1 on every surface (D5) and is drawn in the mock-up
(`web/mockup/mockup.js`, function `scienceLens`): switched on, it stays on
along the links that are followed. A prerendered page reads `lens=on` once
it is in the browser. TA §components/science-lens holds what the Lens is:
what is marked comes from a vocabulary file, where the mock-up hard-codes
a list of patterns. Whether marks are matched in the browser or resolved
at build, which does not reach the blocks filled from routes, is open
(question 6). Every page gets at least one note before V1, and the empty
message stays as a safety net (D43).

RFC-010 gives each track stop an id that can be part of the address. IA has
no such query (question 2).

### 5. Panels that call routes

One small module in the web app makes every call. Each data block has four
states:

| State | Shows |
|---|---|
| Loading | The block's title and space of its final size; no number, no placeholder figure |
| Ready | The values with their "as of" and evidence |
| Empty | A sentence saying nothing is recorded |
| Unavailable | "Data unavailable", and a button to try again |

A call has a time limit and is dropped when the reader leaves. There is no
automatic retry loop. Answers are kept in memory for the visit; between
visits the HTTP cache of RFC-002 does the work. A block never holds back
the authored content, and one failed call does not blank the others. The
mock-up's sample figures and drawn sample charts do not ship.

One module makes the calls today, on the page's own origin, with a time limit
and a "Try again" button (TA §components/web-app). Step 6 showed the authored
content and "Data unavailable" with the platform stopped. With scripts off, a
place's timeline is a heading over an empty space.

**Every data block also shows its state: current, late or unavailable** (D35).
One component does it for every block; its three appearances are the visual
contracts' matter. A block learns the state from its own route's call. A call
that fails or times out is unavailable, decided in the browser. A route that
returns a dated value says its `state`, `current`, `late` or `unavailable`
(TA §contracts/route-table), by the rule RFC-001 proposes; the page keeps no
list of its own of how often each source publishes.

With the API down, content pages are whole, the Globe shows its ground and
places, and Pulse is mostly the "unavailable" state under its authored
headings and method block.

A page left open across a deployment still asks for the old build's
scripts and may call a changed route. The previous build's hashed files
stay served, and route changes are additive (RFC-002).

### 6. The engine

Only `/globe` imports CesiumJS, by a dynamic import made after the page's
own shell has rendered. Its workers and assets are copied into the static
output under a versioned path, as the prototype's build copies them. The
terrain, imagery and layers come from RFC-011 and the routes.

Home and Pulse show a globe as a picture, and a place page a locator
picture, so none of them loads the engine. TA §components/rendered-assets
proposes that Pulse's picture comes from route 22 and that Home's is a
file of the site. A browser without WebGL 2 gets
a 2D equivalent (TA §constraints/webgl2-with-fallback); the mock-up draws
none.

The prototype's main script is 1,047 kB gzipped and its workers 294 kB,
before the assets the engine fetches on demand, against a cap of 1.5 MB.
The number is checked on the first build, and the build fails above the
cap.

### 7. The shell

One root layout holds the global bar, the phone bar below 900 px with its
"More" sheet (D10), neither with a Lab item (D44), the footer (not on the Globe), the search dialog over
the static index (RFC-012), the evidence drawer, the gallery (IA
§shell-regions) and the Science Lens's panel (D5). The depth register is
set by the page as an attribute on the root element.

### 8. Pictures, and a build that calls nothing

**The build of a commit makes no network call and gives the same output
each time** (TA §constraints/hermetic-build;
[RFC-007](RFC-007-provenance-manifests-and-credits.md) §5 and
[RFC-013](RFC-013-translation-at-build-time.md) §3). What the build needs
from elsewhere is brought by a command run before it:

- other people's pictures, by a fetch command (D24);
- translations, by the translation command, once there are any (RFC-013);
- `datasets.json`, by the extension's export command
  (TA §components/ocean-extension). It reads the platform's `ocean` tables
  and is run before the build by whoever updates the credits, not by the
  build. Its output is committed (proposed, RFC-016), and the build reads
  the committed file. D24 is about pictures and does not decide where this
  file lives.

The repository ignores picture files, and of the mock-up's pictures it
tracks none: only their credit records. A build from a clean checkout has
no pictures. "Ours committed, others fetched before the build" (D24):

- our own drawings, renders and the owner's photographs are committed, added
  on purpose after their rights are checked;
- other people's pictures are fetched by a separate command, run before the
  build, from their recorded source, checked against a stored checksum (TA
  §contracts/curated-files) and kept beside the repository, not in it. A
  picture that a record names and that is missing or differs fails the build
  (proposed);
- a finished picture we rendered for a page is committed, with its sources
  credited; tile sets and data grids never are (D56). They come from the tile
  and render pipeline and are in place before the build;
- sized WebP and AVIF variants are made in the build (BA-04 §4.3). The
  library that does it is a new dependency beyond what D23 approves and needs
  approval. Its version
  is pinned, and whether it gives the same bytes on each run is checked,
  not assumed.

### 9. Build time

Pages grow with entries, stories and articles, multiplied by languages:
one in V1, fourteen later, unless untranslated pages are not repeated.
Picture variants grow with pictures, not languages, and are cached by
content so an unchanged picture is not processed again. The spike built 43 and
2,000 entry pages in seconds ([RFC-017](RFC-017-the-spike.md), step 4, which
holds the numbers; a page per locale is after V1, D1). Those pages are short
and hold no picture, so they say nothing about the full site. The build records
the time and size of every run (proposed).

### 10. From Orrery

Read in an Orrery checkout at version 0.7.0-wip; later versions are not
read.

| Taken as a pattern | Orrery's file |
|---|---|
| Static adapter configuration and explicit prerender entries, per language | `svelte.config.js`, `scripts/gh-pages-compat.mjs` |
| Paraglide through its Vite plugin | `vite.config.ts` |
| Build gates: every expected page was built; size budgets | `scripts/check-prerender-completeness.mjs`, `scripts/check-precache-budget.mjs` |
| Data checked against schemas; licence allow list | `scripts/validate-data.ts`, `scripts/license-allowlist.ts` |
| Picture provenance | `scripts/build-image-provenance.ts` |
| Catalogue, panel tabs, lightbox | `src/lib/styles/`, `PanelTabRow.svelte`, `PanelLightbox.svelte` |

Not taken: its service worker and native shells, its cookie for the tour's
position (no browser storage), and its 3D code.

### 11. From the mock-up

| In the mock-up | In the build |
|---|---|
| HTML pages and their scripts | Rewritten as routes and components; the mock-up stays as the reference |
| `*-data.js` | One file per entry (RFC-004) |
| The two sliders of `lab.html`, also in `science.html` | Two components inside Science; no Lab page (D44) |
| Stories written into HTML | Extracted into files; no data file exists for them |
| `science-data.js`, `science-article-data.js` | One file per science section and per science article (RFC-004) |
| `science.js`, the three Science pages | Three route templates: the landing, a science section, a science article; the fragment redirect on the landing |
| `articles-data.js` and `feature.js` | Article files, and one component per block type |
| The tour player | Not built: guided tours are after V1 (D18) |
| `base.css`, the chosen flavour in `flavors.css`, `feature.css` | Tokens of IA §shared-tokens and each surface's styles |
| The flavour switcher, the page switcher, `?f=` | Removed |
| The language button, menu and its localStorage | No button in V1; it appears when the first translated language goes live (D26). No storage |
| Fonts | Self-hosted files, carried over |
| Credit records, `data/graphics.json`, route maps | Files with a provenance record (RFC-007) |

## Alternatives considered

- **Render pages on a server at request time.** It solves events and
  previews. Set aside: ADR-013 decides prerendering, and it adds a running
  service to the public surface.
- **A single-page application with no prerender.** One build artefact.
  Set aside for the same reason: nothing to read without scripts.
- **Rebuild the site when events change, to prerender them.** Real pages
  for events. Set aside: a build would depend on the running platform,
  which TA rules out, and the site would be built at least daily. It stays
  the answer if the owner wants previews for events.
- **Two components, a panel and a full page.** Each fits its place. Set
  aside: two descriptions of one entry drift, and ADR-006 has one pattern.
- **The panel as client state with no route of its own.** Simple. Set
  aside: D3 gives every entry its own prerendered page.
- **The whole catalogue in every entry's HTML.** No second load. Set
  aside: output grows with the square of a kind.
- **The mock-up's scripts carried over as they are.** Fastest. Set aside:
  TA rules it out, and they inject their markup from scripts, so nothing
  is prerendered.

## Trade-offs

- Event pages are weaker than every other entry page.
- A directly opened entry shows an empty catalogue behind it for a moment.
- Because the panel replaces the address, the phone's back button leaves
  the catalogue instead of closing the panel (question 1).
- Pulse has little to show when the API is down.
- The web server needs one rule of its own for events.
- The share picture and its tags are code of Bathys's own to keep, and one of
  the two ways of adding the tags makes an event's page need the server.
- The web toolchain carries 10 audit findings, all in tools of the build and the
  tests (open question 11).

## Open questions

1. Should opening a panel add a history entry on a phone, so that back
   closes it?
2. Does a track stop get a place in the address?
3. Which design flavour is the product's? IA takes the dark one for its
   tokens and says flavours are not part of the product.
4. Where do the research-ships page and the person kind go (IA
   §url-structure, D6)?
5. Is there a build time above which the plan changes?
6. Are the Science Lens's marks matched in the browser, or resolved at
   build time?
7. Which page does the Lighthouse gate measure, and does `/globe` have a
   budget of its own?
8. What is the address of the Atlas panel opened over the Globe (D17)?
9. Which route gives each "See it now" figure of a science article (D63)?
10. Do the addresses `/science/{section}/{article}` stand (the V1 scope note)?
11. What is done about the audit findings in the web toolchain? O101 names 7;
    since the tools of D81 were installed there are 10 (2 low, 4 moderate, 1
    high, 3 critical). The fixes are new major versions, and the findings were
    not assessed one by one (open: O101).
12. Which of the two ways adds an event's preview tags
    (TA §contracts/event-share-picture)?

## Closing evidence

Produced by the spike (RFC-017, steps 3, 4, 6 and 13): two prerendered pages
whose text is in the HTML, built with the platform stopped and no network
attempt; the build times and sizes; a page that calls a route, makes no call to
another host and says "data unavailable" when the platform stops; and the event
shell loaded with scripts on and off. Not produced: the share picture and
preview tags of one event, since step 14 failed; with D79 they are Bathys's own
to build.

From Part 1: the panel and page from one component on every kind; `lens=on`
kept across followed links; no page but `/globe` carrying the engine, by a
check on the output; and a build from a clean checkout, after the commands
of section 8, that makes no network call, holds its pictures and gives the
same output twice.

Two checks need later parts: an event address opened cold (Part 2), and the
engine under its cap with Lighthouse on the gating phone (Part 3). They do
not hold this RFC open.

## How this closes

- ADR: the web application's routes, page-and-panel rule and data states.
- ADR: how pictures reach the build.
- TA §components/web-app, §stack and §map change in the same commit.

## Links

- [TA](../adr/BA_TA.md), [IA](../uxs/BA_IA.md),
  [ADR-013](../adr/ADR-013-prerendered-pages-own-origin-and-event-share-picture.md)
- BA-04 §4, §7, §10, §12

## Changelog

- v0.8 · 2026-12-25 · The toolchain is built (D81): the build validates each data file against its schema, with a
  test, and `web-check` is its gate. The audit now counts 10 findings. ADR-013 supersedes ADR-003.
- v0.7 · 2026-12-25 · The app as spike steps 3, 4, 6 and 13 built it: versions, the entry and place pages, the one
  event shell and `release.json`. Schema checks in the build are the toolchain's job (D81). An event's picture and
  preview tags are the extension's, since step 14 failed (D79). The audit findings are an open point (O101).
- v0.6 · 2026-12-25 · Science as an encyclopedia (D60 to D63): a route per science section and per science article,
  built from files; old addresses into the single page redirect in the browser; the "See it now" box as the one
  run-time block; the data views and science articles link both ways.
- v0.5 · 2026-12-25 · The address carries the reader's choice of heatwave
  baseline, 1982-2011 by default (D59); seven "101" openers (D58).
- v0.4 · 2026-12-25 · An event's page is one shell with a share picture per
  event, and what that needs of the platform (D33, closes O31); every data
  block shows its state (D35); no `/lab`, the instruments inside Science
  (D44); six "101" openers (D45); locale prefixes later and what routing
  allows now (D52); finished renders committed, tiles and grids never (D56);
  the empty Lens (D43).
- v0.3 · 2026-12-25 · The stack stated as decided, Orrery's (D23); our
  pictures committed and others fetched, checked and kept beside the
  repository (D24); no language button in V1 (D26).
- v0.2 · 2026-12-24 · The build is hermetic and pictures are fetched by a
  command before it (O93); one account of `datasets.json`; `lens=on` in the
  address and the Lens in the shell (D5); no tour player (D18); the panel
  over the Globe (D17); the share-card seam noted under O31; D1, D2, D3;
  closes at the spike and Part 1 (D20).
- v0.1 · 2026-12-24 · First draft.
