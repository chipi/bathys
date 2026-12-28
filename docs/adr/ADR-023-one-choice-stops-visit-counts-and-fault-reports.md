# ADR-023 — Fault reports and visit counts go through our own address, and one choice stops both

> **Status** · Accepted  
> **Date** · 2026-12-28  
> **Decider** · the owner (2026-12-27)  
> **TA anchor** · TA §constraints/no-browser-storage · TA §constraints/own-origin-only · TA §components/stack-folder  
> **Related RFC** · [RFC-009](../rfc/RFC-009-usage-analytics.md) (usage analytics), which stays open  
> **Records** · D189, D190, D192 and D238 of the owner's decisions  
> **Supersedes** · [ADR-021](ADR-021-error-reports-and-visit-counts.md)

## Context

Bathys reports faults in a visitor's browser and counts page views, both on its own address. Under ADR-021 the
one choice a visitor has, "Do not count my visits", stops the counting and leaves the fault reports running. A
visitor who makes that choice expects to be left alone.

## Decision

1. A browser reports its faults with `@sentry/browser`, errors only, to `/e/` on the site's own address
   (D189, D192). The library is fetched at the first fault.
2. Page views are counted by the self-hosted counter's own tracker, served as `/s/script.js` and sending to
   `/s/api/send` (D190).
3. The constraint against browser storage has one exception: the key `umami.disabled` in local storage. The
   visitor alone writes it, with "Do not count my visits or send fault reports" on `/privacy`, and removes it the same way. The
   tracker, that page and the fault report read it. Nothing else reads or writes storage.
4. While the key is there, the browser sends no visit and no fault report: the error library is not fetched and
   no client is made, and a client made before the choice drops every report (D238).
5. Each is off unless a setting is set: off, the pages hold no code that runs and the web server forwards
   nothing.

## Rationale

One switch turns off both (D238). The key already exists and lives in the visitor's own browser, so the second
reader of it adds no store, no account and no cookie. Own-address paths keep the constraint on where the pages
connect, and keep the collector's address and key out of the pages.

## Alternatives considered

- **A second switch for fault reports.** Set aside: the owner chose one switch for both.
- **Closing the client when the choice is made.** Set aside: a choice undone needs a new client, and a client
  that drops every report sends the same nothing.
- **Page-view posts of our own, with no tracker script.** No storage read for the count. Set aside: the owner
  chose the tracker the sister product runs, with the exception stated (D190).
- **Counting from the web server's access logs.** Set aside: it counts less once a delivery network stands in
  front, and it would keep addresses in logs.
- **No analytics.** Set aside: the owner wants to know which pages are read.

## Consequences

Positive:

- One press stops everything the pages send about a visit. The choice made in another tab holds at the next
  fault.

Negative:

- A fault that only an opted-out browser meets is not seen.
- A build that collects faults and counts no visits offers no button. A key left in a browser still holds.
- `/e/` and `/s/api/send` accept writes from anyone. The web server caps their size; a limit per address
  belongs to the deployment. A determined sender can forge reports and counts.
- The visitor's address reaches the counter, which takes a place from it and does not keep it. It does not
  reach the error collector.
- Visits of a browser that asks not to be tracked are not counted. That request does not stop fault reports.
- A content blocker may block either path, so the numbers are a floor.
- Faults inside web workers, and faults the Globe's engine catches itself, are not reported.
- A change to what is collected changes `/privacy` in the same commit.

## Implementation notes

- Web settings, read at build time (`web/.env.example`): `PUBLIC_BATHYS_ERRORS`, `PUBLIC_BATHYS_ENVIRONMENT`,
  `PUBLIC_BATHYS_STATS_SITE`, `PUBLIC_BATHYS_STATS_DOMAINS`.
- Web server settings (`stack/.env.example`): `BATHYS_ERRORS_UPSTREAM`, `BATHYS_ERRORS_PATH`,
  `BATHYS_STATS_UPSTREAM`.
- `web/src/lib/report/`: `early.ts` asks before it queues, fetches or sends; `send.ts` asks again before a
  report leaves; `visits.ts` holds the key.
- A report holds the fault's kind, message and stack, the page's address, the browser's own description, the
  time, the environment and the release (`bathys@` and the two commits of `release.json`). Addresses lose what
  follows `?` or `#`.
- The tracker drops the query and the part after `#`, and the page cuts both again before a send.
- Proved against a local stand-in for both collectors. Not yet proved against a real collector.
