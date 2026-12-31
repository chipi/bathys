# ADR-031 — That Bathys is made with AI is said once, on the Colophon

> **Status** · Superseded by [ADR-032](ADR-032-no-page-says-how-or-when-a-text-was-drafted-or-checked.md)  
> **Date** · 2026-12-31  
> **Decider** · the owner  
> **TA anchor** · TA §constraints/no-machine-made-text  
> **Related RFC** · RFC-008 (guided tours), RFC-013 (translation)  
> **Supersedes** · [ADR-002](ADR-002-machine-translation-and-drafted-text.md), in one part: where disclosure stands

## Context

[ADR-002](ADR-002-machine-translation-and-drafted-text.md) allows drafted and translated text and says: "Both are
disclosed: every translated or drafted text records how it was made (written, drafted, translated, reviewed) and with
what, in its provenance record (RFC-007), and the Colophon says so." It does not say whether a page may also carry a
line about its own text, and pages carried such lines, about drafting and about review.

## Decision

AI-made text and pictures are disclosed once, on the Colophon, and on no other page. Reviews are internal: no page
says that a text or a page was reviewed, by whom or when, or that it was not.

This replaces one part of the sentence of ADR-002 quoted above: the disclosure covers pictures and code as well as
text, and the Colophon is the only page that carries it. The provenance records stay, and so does the independent
scientific review as the release gate
([ADR-018](ADR-018-independent-review-is-the-release-gate.md)). A drawing's rights record on Credits is a credit,
not a disclosure label, and stays.

## Rationale

One plain sentence in the place made for how Bathys is made tells a reader what a stamp under every page repeats.

## Alternatives considered

- A line under every drafted page: the pages repeat one fact.
- No disclosure at all: ADR-002 rules it out, and nothing here reopens that.

## Consequences

Positive:

- Pages end with their sources and the day they were checked.

Negative:

- A reader who does not open the Colophon does not learn that a page's text was drafted by a model.
- A page in a translated language carries no line saying that nobody has reviewed it (RFC-013), and a tour player
  carries no line about its script (RFC-008).

## Implementation notes

The paragraph is `colophon.ai` in `web/src/lib/strings/data.ts`. PA §promises/drafting-is-disclosed, UXS-009 and the
writing recipes describe it.
