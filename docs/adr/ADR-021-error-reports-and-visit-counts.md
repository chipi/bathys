# ADR-021 — Fault reports and visit counts go through our own address; the opt-out flag is the one storage exception

> **Status** · Superseded by [ADR-023](ADR-023-one-choice-stops-visit-counts-and-fault-reports.md)  
> **Date** · 2026-12-27  
> **Decider** · the owner (2026-12-26)  
> **TA anchor** · TA §constraints/no-browser-storage · TA §constraints/own-origin-only · TA §components/stack-folder  
> **Related RFC** · [RFC-009](../rfc/RFC-009-usage-analytics.md) (usage analytics), which stays open  
> **Records** · D189, D190 and D192 of the owner's decisions

## Context

A fault in a visitor's browser was invisible, and nothing said which pages are read. The pages may call only
their own origin, and keep nothing in the browser. The sister products report browser errors and run a
self-hosted page counter whose tracker reads one opt-out flag from local storage.

## Decision

1. A browser reports its faults with `@sentry/browser`, errors only, to `/e/` on the site's own address
   (D189, D192). The library is fetched at the first fault.
2. Page views are counted by the self-hosted counter's own tracker, served as `/s/script.js` and sending to
   `/s/api/send` (D190).
3. The constraint against browser storage has one exception: the key `umami.disabled` in local storage. The
   visitor alone writes it, with "Do not count my visits" on `/privacy`, and removes it the same way. The
   tracker and that button read it. Nothing else reads or writes storage.
4. Each is off unless a setting is set: off, the pages hold no code that runs and the web server forwards
   nothing.

## Rationale

The owner wants both done as in the sister products (D189, D190). One flag that exists only on the visitor's
own request is the smallest store that lets them opt out without an account or a cookie. Own-address paths keep
the constraint on where the pages connect, and keep the collector's address and key out of the pages.

## Alternatives considered

- **Page-view posts of our own, with no tracker script.** No storage read at all. Set aside: the owner chose the
  tracker the sister product runs, with the exception stated (D190).
- **Counting from the web server's access logs.** Set aside: it counts less once a delivery network stands in
  front, and it would keep addresses in logs.
- **No analytics.** Set aside: the owner wants to know which pages are read.

## Consequences

- `/e/` and `/s/api/send` accept writes from anyone. The web server caps their size; a limit per address
  belongs to the deployment. A determined sender can forge reports and counts.
- The visitor's address reaches the counter, which takes a place from it and does not keep it. It does not
  reach the error collector.
- Visits of a browser that asks not to be tracked are not counted. Fault reports are not affected by that or
  by the button.
- A content blocker may block either path, so the numbers are a floor.
- Faults inside web workers, and faults the Globe's engine catches itself, are not reported.
- A change to what is collected changes `/privacy` in the same commit.

## Implementation notes

- Web settings, read at build time (`web/.env.example`): `PUBLIC_BATHYS_ERRORS`, `PUBLIC_BATHYS_ENVIRONMENT`,
  `PUBLIC_BATHYS_STATS_SITE`, `PUBLIC_BATHYS_STATS_DOMAINS`.
- Web server settings (`stack/.env.example`): `BATHYS_ERRORS_UPSTREAM`, `BATHYS_ERRORS_PATH`,
  `BATHYS_STATS_UPSTREAM`.
- A report holds the fault's kind, message and stack, the page's address, the browser's own description, the
  time, the environment and the release (`bathys@` and the two commits of `release.json`). Addresses lose what
  follows `?` or `#`.
- The tracker drops the query and the part after `#`, and the page cuts both again before a send.
- Proved against a local stand-in for both collectors. Not yet proved against a real collector.
