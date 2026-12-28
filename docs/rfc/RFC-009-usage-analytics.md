# RFC-009 — Usage analytics: cookieless, on our own origin, with a typed event list

> **Status** · Draft v0.7
> **TA anchor** · TA §components/web-app · TA §components/stack-folder · TA §constraints/own-origin-only · TA §constraints/no-browser-storage · TA §constraints/no-accounts · TA §stack
> **Related** · ADR-013, RFC-002 (limits and what the edge forwards), RFC-007 (Credits, the gallery), RFC-008 (guided tours, after V1), PRD-007, the mock-up's catalogue and Globe pages
> **Closes into** · ADR-NNN (pending): the analytics tool, its hosting and the event list
> **Closing slice** · Part 1, the static site
> **Why this is an RFC** · The owner wants Umami, as in Orrery; Orrery loads it from Umami's cloud, which Bathys's own-origin constraint rules out, so hosting, the event list and what is never collected are open.

## The question

Orrery measures use with Umami: a cookieless script loaded only on the
production address, a typed list of event names so a typo fails the
build, generic events (`item-click` with a kind and an id, `filter-change`,
`search` with the query cut to 40 characters, `gallery-image-open`,
`layer-toggle`), route enter and exit with dwell time, and an `app-load`
event carrying the build version to catch phones stuck on an old build.
It has no consent banner, because it sets no cookie and collects no
personal data.

Bathys wants the same, with two differences. The browser may call only
Bathys's own origin (TA §constraints/own-origin-only), so the script and
its collector cannot be Umami's cloud. And the catalogue and the map
bring questions Orrery does not measure: which panels are opened from a
pin, a card, search or a link, and which links are shared. The question
is the hosting, the event list, and what Bathys never collects.

## Use cases

- The owner wants to know which Atlas entries are opened, and from where.
- The owner wants to know whether visitors reach the seafloor (zoom tiers)
  and which layers they turn on.
- A visitor wants to be sure nothing personal is collected.

## Goals

1. Cookieless, no browser storage but the opt-out flag (ADR-023), no personal data, no fingerprinting.
2. Served from Bathys's own origin.
3. One typed event list shared by the web app and the mobile app.
4. Measures discovery (which entry, from where), depth of exploration
   (zoom tier, layers) and sharing.
5. Silent everywhere except the production address.

## Constraints

- **Own origin only** (TA §constraints/own-origin-only).
- **No browser storage** (TA §constraints/no-browser-storage), with one
  exception (ADR-023; D190). The tracker (read at version 3.3.1) sets no cookie,
  writes nothing, and reads one key of localStorage, `umami.disabled`.
- **No accounts** (ADR-013): there is no user id and no event ties a
  visit to a person.
- **Its own line at the edge.** The edge forwards only the `ocean` routes
  of the platform (TA §constraints/no-accounts). Analytics is another
  service and another line of the edge's list (RFC-002).
- **Public repository**: no host names, website ids or tokens in the repo
  (AGENTS.md, public-safe content); they come from deployment configuration.

## Proposed approach

### 1. Hosting

Umami, self-hosted by the owner, reached through Bathys's own origin: the
page loads `/stats/script.js` and sends to `/stats/api/send`, which the
web server passes to the Umami instance (built at `/s/script.js` and
`/s/api/send`, ADR-023). The website id and the upstream
address live in deployment configuration, outside this repository. The
script is added only when the page is served from the production
address; development, previews, tests and forks send nothing.

The collector is the one address on the site that accepts writes from
anyone, and it cannot be private. It is limited by design as the routes
are (owner, 2026-12-24; RFC-002): no cross-origin access, a limit per
address at the edge and a cap on the size of a request. A determined
sender can still forge counts.

### 2. The event list

One list of names, kebab-case `noun-verb`, typed so an unknown name is a
build error. Properties never carry free text.

| Event | Properties | When |
|---|---|---|
| `app-load` | `build` | each page load in production |
| `route-enter`, `route-exit` | `route`, `from`, `dwell_ms` | page changes |
| `entry-open` | `kind`, `id`, `from` (card, pin, search, link) | the Atlas panel opens, on a catalogue or over the Globe, or an entry's page is reached directly |
| `panel-tab` | `kind`, `id`, `tab` | a tab in a panel |
| `gallery-open` | `kind`, `id`, `index` | an image opens in the gallery |
| `filter-change` | `surface`, `filter`, `value` | tiles, chips |
| `view-change` | `surface`, `view` (cards, list, depth, timeline) | view switches |
| `layer-toggle` | `layer`, `on` | the Globe's layers |
| `zoom-tier` | `tier`, `region` | the Globe crosses a tier |
| `dive` | `depth` | going below the surface |
| `locale-switch` | `from`, `to` | the language picker, once a second language is public |
| `external-link` | `host` | a link leaves Bathys |

Search words are never sent anywhere (D50). The `search` event that v0.3
proposed, after Orrery's, is removed: there is no search event. What search
leads to is still seen, as `entry-open` with `from` set to search.

Guided tours are not in V1 (D18), so V1's list has no tour events; RFC-008
keeps the design they would measure. The `zoom-tier`, `layer-toggle` and
`dive` events arrive with the Globe, in part 3 of the build.

The panel has no copy-link button (UXS-002), so sharing has no event: a
shared address is seen only when someone arrives on it. The route is
recorded as the address without its query (IA §url-structure carries the
open picture, highlight and tour position there). The same holds for every
address and referrer the tracker sends on its own, so that a typed word never
leaves in an address (D50). Whether Umami's tracker can be made to strip both
is not verified.

### 3. What is never collected

No cookies, no browser storage, no personal data, no IP addresses
stored, no fingerprint, no full URLs with query strings beyond the
route and an entry id, no free text and no search word (D50). The Colophon
says what is measured and why, in a short paragraph.

### 4. What is built

ADR-023 settles the tool, the two paths, the storage exception and that the one
opt-out stops fault reports too. Page views
are counted, off until a site id is set. No event of the list in section 2 is
sent, and no typed list exists. The tracker drops the query and the part after
`#`; open questions 1, 2 and 4 stand.

## Alternatives considered

- **Umami's cloud, as in Orrery.** Ruled out by the own-origin constraint.
- **No analytics.** Set aside: the owner wants to know which entries and
  layers work; without it the catalogue grows blind.
- **A heavier tool (Matomo, Plausible) or the platform's own metrics.**
  Set aside for now: Umami is what the owner already runs and knows;
  the platform's metrics measure jobs, not visitors.
- **A consent banner.** Not needed while nothing is stored and nothing
  personal is collected; a banner would be needed if that changed.

## Trade-offs

- Self-hosting is an instance to keep running and backed up.
- The proxy path on the web server is a piece of deployment
  configuration to keep in step with Umami's versions.
- Ad blockers may still block a path named like analytics; the numbers
  are a floor, not a count.

## Open questions

1. Whether the mobile app sends the same events through the same
   collector, and how it marks itself (an `app` property).
2. Whether `zoom-tier` and `layer-toggle` are sampled, to keep volume low.
3. The proxy path name, and whether it must avoid common block lists.
4. Whether the tool's server-side visit identifier, which as understood
   here is derived from address and browser string (not verified), is
   within "no fingerprint".

## Closing evidence

At the gate of part 1, the static site: the
script loads from Bathys's origin only on the production address; a
planted unknown event name fails the build; a search for a planted word, then
a followed result, puts that word in no request to the collector; a page load sets no cookie
and neither writes to nor reads from browser storage (checked in a
browser test); a cross-origin request to the collector is refused; the
owner sees `entry-open` in the dashboard.

## How this closes

- ADR: Umami self-hosted behind Bathys's origin, the event list, and the
  never-collected list.

## Links

- Orrery: `src/lib/analytics.ts`, README "Privacy", ADR-067
- ADR-013; RFC-002, RFC-007, RFC-008 (after V1)

## Changelog

- v0.7 · 2026-12-28 · ADR-023 supersedes ADR-021: the reader's opt-out stops fault reports as well (D238).
- v0.6 · 2026-12-27 · ADR-021 (D189, D190): the paths, the storage exception and what the tracker reads; page
  views built, the event list not.
- v0.5 · 2026-12-25 · References repointed: ADR-013 supersedes ADR-003 (D79).
- v0.4 · 2026-12-25 · Search words are never sent: the `search` event is
  removed, with a test that says so (D50, closes O72).
- v0.3 · 2026-12-24 · Closing slice named: part 1, the static site (D20). Tour events and tour evidence removed from V1 (D18); the panel that `entry-open` counts is the Atlas panel (D17); sending search words marked open (O72).
- v0.2 · 2026-12-24 · Checked against ADR-003, the no-storage constraint, the edge's forwarding rule and the limits-by-design decision: the collector's own edge line and limits; no accounts; the copy-link event removed with the button; queries stripped from the route; open questions on the search query and the visit identifier.
- v0.1 · 2026-12-24 · Drafted from the owner's wish to use Umami as in
  Orrery, after a study of Orrery's analytics.
