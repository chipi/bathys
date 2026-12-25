# ADR-013 — Pages are prerendered from authored files, the browser calls its own origin only, there are no accounts, and an event's share picture is the extension's

> **Status** · Accepted  
> **Date** · 2026-12-25  
> **Decider** · the owner  
> **TA anchor** · TA §components/web-app · TA §constraints/own-origin-only · TA §contracts/event-share-picture  
> **Related RFC** · RFC-002 (the pages' API), RFC-015 (the web application)  
> **Supersedes** · [ADR-003](ADR-003-prerendered-pages-own-origin-no-accounts.md)

## Context

Bathys is an open site that has to be found and shared (BA-04 §4.1, §7.1).
ADR-003 recorded its design, and with it that the platform draws a share
picture per event. Step 14 of the spike
([RFC-017](../rfc/RFC-017-the-spike.md)) showed that the platform's share-card
seam cannot, and the owner decided who does (D79). All else that ADR-003
decided stands and is restated here.

## Decision

Content pages are prerendered at build time from authored files and a snapshot
exported from the platform; they need no API call to have content. Only what
depends on changing data is fetched at run time, from routes on Bathys's own
origin. The browser calls no third-party API. There are no accounts:
everything is open, and the edge forwards only the routes that the `ocean`
extension adds.

- **Addresses.** "Home at /, Globe at /globe" (D2). Each Atlas entry has a
  page of its own, which [ADR-006](ADR-006-one-card-and-panel-pattern.md)
  decides (D3).
- **The Globe's data layers** come from those routes, "Everything from routes"
  (D8). Protected-area outlines are the exception (D15,
  [ADR-010](ADR-010-static-tiles-on-own-origin.md)).
- **The API is limited by design** and cannot be made private: what a page can
  fetch, a script can fetch. There is no cross-origin access, every route is
  capped by window and count, no route returns everything, data whose licence
  forbids passing it on is never returned raw, answers are cached, and there
  is a limit per address at the edge. There is no token and no bot challenge
  in V1 (D13).
- **One exception to the one-origin rule.** A video in a gallery plays in an
  embedded player, which loads when the reader chooses it (the owner).
- **Events.** "Shell plus a preview image per event" (D33): all events share
  one prebuilt page filled in the browser, and each event has a share picture.
  **Bathys's own extension makes the picture and the preview tags**, not the
  platform's share-card seam: a route of the extension draws the picture, and
  a route of the extension or the web server adds the tags to the event shell.
  Asking the platform to accept card kinds from an extension is a later
  convenience and not a V1 dependency (D79).

## Rationale

A page that waits for an API to have content gives link previews and search
engines nothing to read, and shows nothing when the API is down. Static pages
hold thousands of entries without strain. One origin keeps provider tokens on
the server. A site with no users needs no account routes in public. The
platform's card kinds are a fixed set, and it tags only page paths of its own
(run, step 14).

## Alternatives considered

- Every page from the API at run time: pages that previews and search engines
  cannot read without a second, server-made page.
- Third-party calls from the browser, as the v0.2 concept had for species
  data: they are platform jobs instead, and a provider token stays on the
  server (BA-04 §4.1).
- Accounts, or the platform's account routes in public: nothing on the site is
  restricted, so there is nothing to sign in for.
- A platform change before V1, so that the platform draws an event's picture:
  it makes V1 wait on work in another repository (D79).

## Consequences

Positive:

- Content pages can be read and shared without the platform running.
- The public surface of the platform is the `ocean` routes.

Negative:

- A change to authored content needs a build and a deployment.
- Build time grows with the entries and the languages; the full site has not
  been measured.
- Bathys keeps the code that draws the picture and adds the tags. Neither is
  built or run.

## Not decided here

- Which of the two ways adds the preview tags (TA
  §contracts/event-share-picture; RFC-015). One of them forwards the event's
  address to the server, and the page then needs the server up.
- How platform search reaches the reader. It comes after V1, which searches a
  static index (D7, RFC-012).
- What the health and version routes do at the edge, and the line for an
  analytics collector (RFC-002, RFC-009).
- Edits made outside the repository, the species long tail (out of V1,
  ADR-011) and build time are the recorded reasons to revisit prerendering.

## Implementation notes

`web/` is the prerendered app. The routes it calls are listed once, in TA
§contracts; the event's picture is route 24 there, proposed. How the edge is
configured is deployment and lives outside this repository.
