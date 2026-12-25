# ADR-006 — One card-and-panel pattern for every Atlas kind; the feature article is the only exception

> **Status** · Accepted  
> **Date** · 2026-12-24  
> **Decider** · the owner  
> **TA anchor** · TA §components/web-app  
> **Related RFC** · RFC-004 (how a new kind is added)

## Context

The mock-up showed research assets on cards with a side panel, while
missions and organizations were tables and places and species had layouts of
their own. On 2026-12-24 the owner decided that every kind in the Atlas
except a feature article uses one pattern.

## Decision

Every Atlas kind is shown with one pattern: a page of cards under a row of
kind tiles, and a side panel that opens on a card. On a phone the open panel
is the whole screen, so one entry is one screen. The feature article is the
only exception.

- **Every entry has a page of its own,** `/atlas/{kind}/{id}`, shown on its
  catalogue as the panel ("Own page per entry, shown as the panel", D3). The
  separate full page for a place folds into the panel and the feature
  article, which is at `/atlas/{kind}/{id}/story`.
- **The Globe uses the same panel.** A press opens a small card on the globe
  (name, one line, one picture), whose button opens the panel over the Globe.
  There is no separate side panel ("Small card, then the Atlas panel", D17).
  The card has that one button; a "Show all" link shows only on a card whose
  layer is live in V1 ("Keep it where the layer exists", D57).
- **Five kinds have a catalogue in V1:** place, species, asset, mission and
  organization. Person and event are reserved kinds with none ("Neither in
  V1", D6): events live on Pulse and their own page, and people are named
  inside entries and articles.

The visual contracts are
[UXS-002](../uxs/UXS-002-atlas-catalogue.md) for the pattern and
[UXS-001](../uxs/UXS-001-atlas-feature-article.md) for the article.

## Rationale

One pattern is cheaper to keep and easier to learn. A ship, a mission, an
institute, a reef and a whale stay recognisably the same kind of object.

## Alternatives considered

- A table for missions and organizations: the earlier mock-up pages, replaced
  by the card pattern.
- A layout for each kind, as places and species had: more templates to keep
  and more to learn.
- A full page for a place beside its panel: folded into the panel and the
  article (D3).
- A side panel of the Globe's own: replaced by the Atlas panel (D17).

## Consequences

Positive:

- A new catalogue is a new data file and a page, with no new template.
- One accessibility and phone contract covers every catalogue.

Negative:

- A kind that needs a view of its own has to fit the panel's tabs or become
  a feature article.

## Not decided here

- The address while the panel is open over the Globe (RFC-010).
- Whether a heatwave, a float and an institute are places (open: O50).
- How the preview tags reach an event's page (RFC-015). The page is one shell
  filled in the browser (D33); its share picture and tags are the extension's
  (D79, [ADR-013](ADR-013-prerendered-pages-own-origin-and-event-share-picture.md)).
- The tabs that carry the live blocks of the mock-up's place page ("Here
  today", the timeline) once that page folds into the panel and the article.
  TA §contracts/route-table, routes 7 to 9, proposes the panel.

## Implementation notes

In the mock-up one script, `web/mockup/catalog.js`, draws the five
catalogues, at `?id=` addresses that the build replaces with one page per
entry; `web/mockup/heroes.js` draws the Globe's card. The [catalogue entry recipe](../recipes/catalogue-entry.md)
describes the record.

## Changelog

- 2026-12-25 · Corrected in place before sign-off (D21): who makes an event's
  share picture is decided (D79) and no longer listed as open.
- 2026-12-25 · Corrected in place (D21): the card's "Show all" link (D57); the
  event's page (D33).
- 2026-12-24 · Corrected in place (D21): every entry its own page shown as
  the panel (D3), the Globe's card and the Atlas panel in place of a side
  panel (D17), no person or event catalogue (D6).
