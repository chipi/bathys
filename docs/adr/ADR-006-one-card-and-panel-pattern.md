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
kind tiles, and a side panel that opens on a card and has its own address.
On a phone the open panel is the whole screen, so one entry is one screen.
The feature article is the only exception. The visual contracts are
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

## Consequences

Positive:

- A new catalogue is a new data file and a page, with no new template.
- One accessibility and phone contract covers every catalogue.

Negative:

- A kind that needs a view of its own has to fit the panel's tabs or become
  a feature article.

## Not decided here

- The address of an entry in the build. IA §url-structure has one page per
  object, `/atlas/{kind}/{id}`; the mock-up opens a panel on a catalogue
  page at `?id=`.
- The person and event kinds: the mock-up has no catalogue for either.
- The Globe's side panel for a place (RFC-010).

## Implementation notes

In the mock-up one script, `web/mockup/catalog.js`, draws the five
catalogues. The [catalogue entry recipe](../recipes/catalogue-entry.md)
describes the record.
