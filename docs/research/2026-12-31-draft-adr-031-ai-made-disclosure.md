# Draft of ADR-031 — That Bathys is made with AI is said once, on the Colophon

A draft, waiting for the owner's yes. It is not an ADR yet and supersedes nothing: it stands here because `docs/adr/`
holds decided records only. On the yes it moves there.

> **Status** · Proposed: waiting for the owner's yes. Nothing is superseded until then  
> **Date** · 2026-12-31  
> **Decider** · the owner  
> **TA anchor** · TA §constraints/no-machine-made-text  
> **Related RFC** · none  
> **Would supersede** · [ADR-002](../adr/ADR-002-machine-translation-and-drafted-text.md), in one part: where disclosure stands

## Context

[ADR-002](../adr/ADR-002-machine-translation-and-drafted-text.md) allows drafted and translated text and says: "Both are
disclosed: every translated or drafted text records how it was made (written, drafted, translated, reviewed) and with
what, in its provenance record (RFC-007), and the Colophon says so." It does not say whether a page may also carry a
line about its own text. Pages carried such lines, about drafting and about review, and a review is a check of ours,
not a thing a reader needs on a page.

## Decision

AI-made text and pictures are disclosed once, on the Colophon, and on no other page. Reviews are internal: no page
says that a text or a page was reviewed, by whom or when, or that it was not.

This replaces one part of the sentence of ADR-002 quoted above: the disclosure covers pictures and code as well as
text, and the Colophon is the only page that carries it. The provenance records stay, and so does the independent
scientific review as the release gate
([ADR-018](../adr/ADR-018-independent-review-is-the-release-gate.md)). A drawing's rights record on Credits is a credit,
not a disclosure label, and stays.

## Rationale

One plain sentence in the place made for how Bathys is made tells a reader as much as a stamp under every page.

## Alternatives considered

- A line under every drafted page: the pages repeat one fact and read as apology.
- No disclosure at all: ADR-002 rules it out, and nothing here reopens that.

## Consequences

Positive:

- Pages end with their sources and the day they were checked.

Negative:

- A reader who does not open the Colophon does not learn that a page's text was drafted by a model.
- ADR-002's plan for translation expects a page in a language nobody has reviewed to say so (D53, RFC-013). That
  line is a word about review on a page, and is to be decided before the first translated language goes live.

## Implementation notes

The paragraph is `colophon.ai` in `web/src/lib/strings/data.ts`. PA §promises/drafting-is-disclosed, UXS-009 and the
recipes describe it. On the owner's yes: move this file to `docs/adr/`, mark ADR-002 with a forward link, set this ADR Accepted, and update TA `map`
and `docs/adr/index.md`.

## Changelog

- 2026-12-31 · Drafted as Proposed.
