# RFC-009 — Usage analytics: cookieless, on our own origin, with a typed event list

> **Status** · Draft v0.1
> **TA anchor** · TA §components/web-app · TA §constraints/own-origin-only · TA §constraints/no-browser-storage
> **Related** · RFC-007 (Credits, the gallery), RFC-008 (guided tours), the mockup's catalogue, Globe and Map uses pages
> **Closes into** · ADR-NNN (pending): the analytics tool, its hosting and the event list
> **Closing slice** · The first slice deployed to a public address (provisional)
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
its collector cannot be Umami's cloud. And the catalogue, the map and
the tours bring questions Orrery does not measure: which side panels
are opened from a pin, a card, search or a link; which links are shared;
where a tour is abandoned. The question is the hosting, the event list,
and what Bathys never collects.

## Use cases

- The owner wants to know which Atlas entries are opened, and from where.
- The owner wants to know whether visitors reach the seafloor (zoom tiers)
  and which layers they turn on.
- The owner wants to know where tours are abandoned.
- A visitor wants to be sure nothing personal is collected.

## Goals

1. Cookieless, no browser storage, no personal data, no fingerprinting.
2. Served from Bathys's own origin.
3. One typed event list shared by the web app and the mobile app.
4. Measures discovery (which entry, from where), depth of exploration
   (zoom tier, layers), sharing and tours.
5. Silent everywhere except the production address.

## Constraints

- **Own origin only** (TA §constraints/own-origin-only).
- **No browser storage** (TA §constraints/no-browser-storage). Umami's
  tracker sets no cookie; Bathys turns off any optional storage it offers.
- **Public repository**: no host names, website ids or tokens in the repo
  (AGENTS.md, public-safe content); they come from deployment configuration.

## Proposed approach

### 1. Hosting

Umami, self-hosted by the owner, reached through Bathys's own origin: the
page loads `/stats/script.js` and sends to `/stats/api/send`, which the
web server passes to the Umami instance. The website id and the upstream
address live in deployment configuration, outside this repository. The
script is added only when the page is served from the production
address; development, previews, tests and forks send nothing.

### 2. The event list

One list of names, kebab-case `noun-verb`, typed so an unknown name is a
build error. Properties never carry free text except a search query cut
to 40 characters.

| Event | Properties | When |
|---|---|---|
| `app-load` | `build` | each page load in production |
| `route-enter`, `route-exit` | `route`, `from`, `dwell_ms` | page changes |
| `entry-open` | `kind`, `id`, `from` (card, pin, search, link, tour) | a side panel opens |
| `panel-tab` | `kind`, `id`, `tab` | a tab in a panel |
| `share-copy` | `kind`, `id` | Copy link |
| `gallery-open` | `kind`, `id`, `index` | an image opens in the gallery |
| `filter-change` | `surface`, `filter`, `value` | tiles, chips |
| `view-change` | `surface`, `view` (cards, list, depth, timeline) | view switches |
| `search` | `surface`, `query_len`, `query` (40 chars) | a search is run |
| `layer-toggle` | `layer`, `on` | the Globe's layers |
| `zoom-tier` | `tier`, `region` | the Globe crosses a tier |
| `dive` | `depth` | going below the surface |
| `tour-start`, `tour-progress`, `tour-end` | `tour`, `episode`, `at`, `reason` (finished, stopped, left) | tours |
| `locale-switch` | `from`, `to` | the language picker |
| `external-link` | `host` | a link leaves Bathys |

### 3. What is never collected

No cookies, no browser storage, no personal data, no IP addresses
stored, no fingerprint, no full URLs with query strings beyond the
route and an entry id, no free text but the capped query. The Colophon
says what is measured and why, in a short paragraph.

## Alternatives considered

- **Umami's cloud, as in Orrery.** Ruled out by the own-origin constraint.
- **No analytics.** Set aside: the owner wants to know which entries and
  tours work; without it the catalogue grows blind.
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

## Closing evidence

At the gate of the first public slice: the script loads from Bathys's
origin only on the production address; a planted unknown event name
fails the build; a page load sets no cookie and writes nothing to
storage (checked in a browser test); the owner sees `entry-open` and
`tour-end` in the dashboard.

## How this closes

- ADR: Umami self-hosted behind Bathys's origin, the event list, and the
  never-collected list.

## Links

- Orrery: `src/lib/analytics.ts`, README "Privacy", ADR-067
- RFC-007, RFC-008

## Changelog

- v0.1 · 2026-12-24 · Drafted from the owner's wish to use Umami as in
  Orrery, after a study of Orrery's analytics.
