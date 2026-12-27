# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS (with a little JavaScript) for the site skeleton and its
visual proposals (the mock-up, kept with the content, not in this repository). The real app is SvelteKit with CesiumJS
lazy-loaded on the Globe page (`docs/concept/BA-04-technical-architecture.md`,
ADR-001); it comes with slice 1's web part.

## Users

Four audiences, equal: no one is primary for the site as a whole, and each
surface serves the ones it is for (`docs/prd/BA_PA.md` §audiences).

- **Curious non-specialist:** watched a nature documentary, dives for pleasure,
  or met coral bleaching or deep-sea mining and wants the full picture. A
  twelve-year-old doing a school project is in this audience.
- **Diver:** recreational, technical or freediver, who wants the science behind
  the dive made beautiful. Bathys is not a dive-planning tool.
- **Student or researcher:** wants a rigorous, navigable reference where every
  claim is cited and every dataset sourced.
- **Someone who wants to know where the numbers come from:** gets each source,
  its licence, its credit and a link to the provider's own download.

## Product Purpose

Bathys is an orrery for the ocean: a platform, not a website (owner,
2026-12-23). It is an ocean data platform plus more: built in three
dimensions, where you begin with the whole planet, go below the surface into
the seafloor and water, work with the ocean's live and historic data, and
follow stories, places, species and expeditions, with real data behind every
number. Most surfaces are working screens (Globe, Pulse, Atlas, Data); Stories
and Science are read; Home is the platform's front screen. Success is a
visitor who goes deeper than they meant to and leaves knowing where each fact
comes from.

## Positioning

Evidence on every claim, a way down from the globe to the seabed, and the ocean
today set in a record that starts in 1981, all on open data that is shown and
credited, never redistributed. It is a data platform you work in, not an
API hub or a download portal, a news site or a dive planner.

## Operating Context

Seven surfaces: Globe, Pulse (the ocean today), Stories, Atlas (species,
places, vessels, expeditions, habitats), Science, Lab, and Sources and credits
(`docs/concept/BA-02-project-concept.md`, `docs/uxs/BA_IA.md`). Visitors arrive
on any device, often a phone. English first; the orrery's 14 locales after the
site is stable.

## Capabilities and Constraints

- Every device and every current browser, phone first.
- No browser storage at all: no cookies, localStorage or sessionStorage.
- No third-party calls from the browser; data, tiles and images are
  self-hosted, with the credit each provider requires.
- No provider data is redistributed: no public data API, no downloads.
- Structured ocean sources only; no news, no papers corpus, no text enrichment.
- Bathys's own text, stories and illustrations are CC BY 4.0; the code is MIT. The owner's own photographs
  are all rights reserved: Bathys shows them with the photographer's permission, which is for Bathys only (D202).

## Brand Commitments

The name is Bathys. Rejected by the owner: the masculine, military look of
pro data dashboards ("not standard panels"). References studied in
`docs/research/2026-12-23-design-language-study.md`. The visual direction is
the Bioluminescent Atlas, chosen by the owner on 2026-12-23 ("option 1 is the
way to go"); its contract is `.impeccable/surfaces/web-mockup-index-html.md`.

## Evidence on Hand

- The concept package: `docs/concept/BA-00` to `BA-06`.
- Prototype 01, the CesiumJS seafloor and water explorer
  (`prototypes/01-explorer/`), with our own renders of open data.
- Prototype 02, one OISST day on the platform (`prototypes/02-platform-data/`).
- No testimonials, users, press or partners exist; none may be invented.

## Product Principles

1. Every number traces to its source, and says how old it is.
2. Science is primary; beauty is how it is delivered.
3. Show and link; never redistribute.
4. One connected ocean: every surface is reachable from the globe.
5. For everyone, on every device.

## Accessibility & Inclusion

WCAG AA contrast, visible focus, keyboard access, reduced motion honoured,
44 px touch targets, colour never the only signal
(`docs/concept/BA-05-design-system.md` §10).
