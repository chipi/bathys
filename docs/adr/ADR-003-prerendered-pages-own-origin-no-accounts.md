# ADR-003 — Pages are prerendered from authored files; the browser calls its own origin only; there are no accounts

> **Status** · Accepted  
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

- How platform search reaches the reader. It is wanted in V1, and it is not
  an `ocean` route (RFC-012).
- What the health and version routes do at the edge.
- Whether an embedded video player from another site is an exception to the
  one-origin rule.
- Edits made outside the repository, the species long tail (out of V1,
  ADR-011) and build time are the recorded reasons to revisit prerendering.

## Implementation notes

`web/` is the prerendered app. The routes it calls are listed once, in TA
§contracts. How the edge is configured is deployment and lives outside this
repository.
