# RFC-015 — The web application: prerendering, routing, the shell, the globe's loading

> **Status** · Draft v0.1  
> **TA anchor** · TA §components/web-app · TA §components/globe-engine · TA §components/search-index · TA §contracts/curated-files · TA §contracts/route-table · TA §constraints/no-browser-storage · TA §constraints/performance-gate · TA §stack  
> **Related** · [ADR-003](../adr/ADR-003-prerendered-pages-own-origin-no-accounts.md), [ADR-006](../adr/ADR-006-one-card-and-panel-pattern.md), [ADR-012](../adr/ADR-012-fourteen-languages.md), [RFC-002](RFC-002-pages-api-conventions.md), RFC-004 (content model), [RFC-011](RFC-011-tiles.md), [RFC-012](RFC-012-search.md), [RFC-017](RFC-017-the-spike.md)  
> **Closes into** · ADR (pending)  
> **Closing slice** · [RFC-017](RFC-017-the-spike.md), the spike, then the part of the build that makes the web app (not yet named)  
> **Why this is an RFC** · One address has to be both a page and a panel, some entries do not exist at build time, and a phone budget has to hold with a large 3D engine on one of the pages.

## The question

The stack is set: SvelteKit with Svelte 5 and TypeScript, built by the
static adapter (TA §stack). Pages are prerendered from authored files and
call own-origin routes for what changes (ADR-003). The addresses are
decided: Home at `/`, the Globe at `/globe` (owner decision D2), every
Atlas entry a page of its own shown as the panel on its catalogue, its
feature article at `/atlas/{kind}/{id}/story` (D3). V1 is in English (D1).

Open: how files become pages, how one entry is both, what the address
holds when the browser stores nothing, how a panel behaves before its
route answers and when the API is down, how the engine loads only where
it is needed, how build time grows, what comes from Orrery and what
carries over from the mock-up.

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

- No accounts, no third-party call from the browser (ADR-003).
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

| Address | Built from | Data at run time |
|---|---|---|
| `/` | Files | Figures, record, changes |
| `/globe` | Files and the shell of the Globe | Tiles, layers, events |
| `/pulse` | Files | Almost everything on it |
| `/stories`, `/stories/{id}` | Files | None |
| `/atlas`, `/atlas/{kind}` | Files | Record counts on the index |
| `/atlas/{kind}/{id}` | One file | The entry's data blocks |
| `/atlas/{kind}/{id}/story` | The article file and the entry | None |
| `/atlas/event/{id}` | One shell for all events | The whole event |
| `/science`, `/lab`, `/data`, `/credits`, `/colophon`, `/library` | Files and `datasets.json` | None |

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

### 3. Events

An event is an Atlas kind and a row in the database, not a file. It cannot
be prerendered: it did not exist when the site was built. The proposal is
one prerendered shell that the web server answers for every address under
`/atlas/event/`, which then calls route 5. Its HTML holds no event, so a
shared link's preview is generic, an unknown id answers 200 with "no such
event", and nothing reads without scripts. This falls short of D3's
"every entry is prerendered" and ADR-003's reason for prerendering, and
the owner should see it (question 1).

### 4. What the address holds

The table of IA §url-structure is the whole list: the path names the thing,
and `img`, `hero`, `tour`, `ep` and `t` name what is open. Science uses
fragments. Parameters are read once the page is in the browser, since a
prerendered file is the same for every query. Filters, view, layers, zoom
and time are not in the address and reset on reload, as IA has it. The
quality tier is detected on each visit. A value read from the address that
matches nothing is ignored.

RFC-010 also puts the camera, a track stop and a quality chip in the
address. IA has none of them. One of the two changes (question 4).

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
picture, so none of them loads the engine. A browser without WebGL 2 gets
a 2D equivalent (TA §constraints/webgl2-with-fallback); the mock-up draws
none.

The prototype's main script is 1,047 kB gzipped and its workers 294 kB,
before the assets the engine fetches on demand, against a cap of 1.5 MB.
The number is checked on the first build, and the build fails above the
cap.

### 7. The shell

One root layout holds the global bar, the phone bar below 900 px with its
"More" sheet (D10), the footer (not on the Globe), the search dialog over
the static index (RFC-012), the evidence drawer and the gallery (IA
§shell-regions). The depth register is set by the page as an attribute on
the root element.

### 8. Pictures

The repository ignores picture files, and of the mock-up's pictures it
tracks none: only their credit records. A build from a clean checkout has
no pictures. The proposal:

- our own drawings and renders that are safe to publish are added on
  purpose, after their rights are checked;
- other people's pictures are fetched at build time from the address in
  their credit record, checked against a stored checksum and cached, as
  RFC-007 has it for provider files;
- renders that hold provider-derived values come from the tile and render
  pipeline, not from the repository;
- sized WebP and AVIF variants are made in the build (BA-04 §4.3). The
  library that does it is a new dependency and needs approval.

### 9. Build time

Pages grow with entries, stories and articles, multiplied by languages:
one in V1, fourteen later, unless untranslated pages are not repeated.
Picture variants grow with pictures, not languages, and are cached by
content so an unchanged picture is not processed again. Nothing is
measured. The spike builds 43, 602 and 2,000 pages
([RFC-017](RFC-017-the-spike.md), step 4); the build then records the time
and size of every run.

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
| Stories and Science written into HTML | Extracted into files; no data file exists for them |
| `articles-data.js` and `feature.js` | Article files, and one component per block type |
| `base.css`, the chosen flavour in `flavors.css`, `feature.css` | Tokens of IA §shared-tokens and each surface's styles |
| The flavour switcher, the page switcher, `?f=` | Removed |
| The language menu and its localStorage | No storage; whether the menu shows in V1 is open |
| Fonts | Self-hosted files, carried over |
| Credit records, `data/graphics.json`, route maps | Files with a provenance record (RFC-007) |

## Alternatives considered

- **Render pages on a server at request time.** It solves events and
  previews. Set aside: ADR-003 decides prerendering, and it adds a running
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
  the catalogue instead of closing the panel (question 2).
- Pulse has little to show when the API is down.
- The web server needs one rule of its own for events.

## Open questions

1. May event pages be a client-rendered shell, or must they be prerendered
   and previewable?
2. Should opening a panel add a history entry on a phone, so that back
   closes it?
3. Which design flavour is the product's? IA takes the dark one for its
   tokens and says flavours are not part of the product.
4. Camera, track stop and quality chip in the address, or not?
5. Does V1 show the language menu with one language in it, or none?
6. Do fourteen languages multiply every page, or are untranslated pages
   served in English from one address?
7. Where do the research-ships page and the person kind go (IA
   §url-structure, D6)?
8. Is there a build time above which the plan changes?
9. Which page does the Lighthouse gate measure, and does `/globe` have a
   budget of its own?

## Closing evidence

From the spike (RFC-017, steps 3, 4 and 6): two prerendered pages that
read with scripts off and the platform stopped; the build times and sizes;
a page that calls a route, makes no call to another host and says "data
unavailable" when the platform stops.

From the part of the build that makes the web app: the panel and page from
one component on every kind; an event address opened cold; the engine
absent from every page but `/globe`, by a check on the output; the engine
under its cap; Lighthouse on the gating phone; and a build from a clean
checkout with its pictures.

## How this closes

- ADR: the web application's routes, page-and-panel rule and data states.
- ADR: how pictures reach the build.
- TA §components/web-app, §stack and §map change in the same commit.

## Links

- [TA](../adr/BA_TA.md), [IA](../uxs/BA_IA.md),
  [ADR-003](../adr/ADR-003-prerendered-pages-own-origin-no-accounts.md)
- BA-04 §4, §7, §10, §12

## Changelog

- v0.1 · 2026-12-24 · First draft.
