# ADR-032 — No page says how or when a text was drafted, reviewed or checked

> **Status** · Accepted  
> **Date** · 2026-12-31  
> **Decider** · the owner  
> **TA anchor** · TA §constraints/no-machine-made-text  
> **Related RFC** · RFC-007 (provenance), RFC-008 (guided tours), RFC-013 (translation)  
> **Supersedes** · [ADR-031](ADR-031-ai-made-is-disclosed-once-on-the-colophon.md); and, as ADR-031 did,
> [ADR-002](ADR-002-machine-translation-and-drafted-text.md) in one part: where disclosure stands

## Context

[ADR-031](ADR-031-ai-made-is-disclosed-once-on-the-colophon.md) says that Bathys is made with AI once, on the
Colophon, and keeps reviews internal. It leaves pages ending with their sources and the day they were checked. A day
of checking is a line about the text, and a reader of a figure needs another day: the one its data reach.

## Decision

- No page states how or when a text was drafted, reviewed or checked.
- That Bathys is made with AI is said once, on the Colophon, and on no other page. It covers text, pictures and code.
- A figure built from data says to which day its data reach: "Data to <day>.".
- A source's own access date stays in the list of sources.

The provenance records keep how a text was made and the day a source was checked, and the independent scientific
review stays the release gate ([ADR-018](ADR-018-independent-review-is-the-release-gate.md)). A drawing's rights
record on Credits is a credit, not a disclosure label, and stays.

## Rationale

One plain sentence in the place made for how Bathys is made serves a reader, and a line under every page repeats it.
The day a figure's data reach says something about the ocean the reader sees; the day of a check says something about
the work.

## Alternatives considered

- The day of checking under each page (ADR-031): a line about the text.
- A line under every drafted page: the pages repeat one fact.
- No disclosure at all: ADR-002 rules it out, and nothing here reopens that.

## Consequences

Positive:

- Pages end with their sources.
- A figure built from data says how far it goes, with or without its values loaded.

Negative:

- A reader cannot tell from a page how recently its facts were checked.
- A reader who does not open the Colophon does not learn that a page's text was drafted by a model.
- A page in a translated language carries no line saying that nobody has reviewed it (RFC-013), and a tour player
  carries no line about its script (RFC-008).

## Implementation notes

The paragraph is `colophon.ai` in `web/src/lib/strings/data.ts`. PA §promises/drafting-is-disclosed, UXS-009 and the
writing recipes describe it; UXS-012 describes the data line. `web/src/routes/no-labels.test.ts` holds the rule on
the pages.
