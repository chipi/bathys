# ADR-003 — Pages are prerendered from authored files; the browser calls its own origin only; there are no accounts

> **Status** · Superseded by [ADR-013](ADR-013-prerendered-pages-own-origin-and-event-share-picture.md)  
> **Date** · 2026-12-24  
> **Decider** · the owner  
> **TA anchor** · TA §components/web-app · TA §constraints/own-origin-only  
> **Related RFC** · RFC-002 (the pages' API), RFC-015 (the web application)

## Context

Bathys is an open site that has to be found and shared. BA-04 §4.1 and §7.1
lock which pages are prerendered and that the browser calls its own platform
origin and no third party. The owner confirmed the design on 2026-12-24
("proposal is sound") and confirmed that there are no accounts.

## Decision

Content pages are prerendered at build time from authored files and a
snapshot exported from the platform; they need no API call to have content.
Only what depends on changing data is fetched at run time, from routes on
Bathys's own origin. The browser calls no third-party API. There are no
accounts: everything is open, and the edge forwards only the routes that the
`ocean` extension adds.

- **Addresses.** "Home at /, Globe at /globe" (D2). Each Atlas entry has a
  page of its own, which [ADR-006](ADR-006-one-card-and-panel-pattern.md)
  decides (D3).
- **The Globe's data layers** come from those routes, "Everything from
  routes" (D8). Protected-area outlines are the exception (D15,
  [ADR-010](ADR-010-static-tiles-on-own-origin.md)).
- **The API is limited by design** and cannot be made private: what a page
  can fetch, a script can fetch. There is no cross-origin access, every route
  is capped by window and count, no route returns everything, data whose
  licence forbids passing it on is never returned raw, answers are cached,
  and there is a limit per address at the edge. There is no token and no bot
  challenge in V1 ("Limits by design", D13).
- **One exception to the one-origin rule.** A video in a gallery plays in an
  embedded player, which loads when the reader chooses it. The owner's words:
  "In the gallery there might be videos as well that we would play with the
  embedded player."
- **Events.** "Shell plus a preview image per event" (D33): all events share
  one prebuilt page filled in the browser, and the platform draws a share
  picture per event. The platform's seam for that picture is not verified.

## Rationale

A page that waits for an API to have content gives link previews and search
engines nothing to read, and shows nothing when the API is down. Static
pages hold thousands of entries without strain. One origin keeps provider
tokens on the server. A site with no users needs no account routes in
public.

## Alternatives considered

- Every page from the API at run time: the design of a signed-in
  application; pages that previews and search engines cannot read without a
  second, server-made page.
- Third-party calls from the browser, as the v0.2 concept had for species
  data: they are platform jobs instead, and a provider token stays on the
  server (BA-04 §4.1).
- Accounts, or the platform's account routes in public: nothing on the site
  is restricted, so there is nothing to sign in for.

## Consequences

Positive:

- Content pages can be read and shared without the platform running.
- The public surface of the platform is the `ocean` routes.

Negative:

- A change to authored content needs a build and a deployment.
- Build time grows with the entries and the languages; nobody has measured
  it.

## Not decided here

- How platform search reaches the reader. It comes after V1, which searches
  a static index (D7, RFC-012).
- What the health and version routes do at the edge, and the line for an
  analytics collector (RFC-002, RFC-009).
- Edits made outside the repository, the species long tail (out of V1,
  ADR-011) and build time are the recorded reasons to revisit prerendering.

## Implementation notes

`web/` is the prerendered app. The routes it calls are listed once, in TA
§contracts. How the edge is configured is deployment and lives outside this
repository.

## Changelog

- 2026-12-25 · Corrected in place (D21): an event's page is one shell filled
  in the browser, with a share picture per event (D33).
- 2026-12-24 · Corrected in place (D21): the root and Globe addresses (D2),
  the Globe's layers from routes (D8, D15), the API's limits (D13) and the
  embedded video player are added; search after V1 (D7); O31 named.
