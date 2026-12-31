# ADR-002 — Machine translation and AI-drafted text are allowed and disclosed; claims about the ocean still come from data

> **Status** · Accepted; the owner's review superseded by [ADR-018](ADR-018-independent-review-is-the-release-gate.md); where disclosure stands superseded by [ADR-032](ADR-032-no-page-says-how-or-when-a-text-was-drafted-or-checked.md)
> **Date** · 2026-12-24
> **Decider** · the owner
> **TA anchor** · TA §constraints/no-machine-made-text
> **Related RFC** · RFC-008 (guided tours), open questions 1 and 2

## Context

Scope v0.4 (owner, 2026-12-22) removed the text corpus from Bathys: no
news, no extraction of claims or entities from text, no machine-made
claims. BA-04 §17 recorded that as "no LLM feature in scope … no machine
summaries or translations". On 2026-12-23 the Phase 1 consolidation
turned it into the constraint TA §constraints/no-machine-made-text, whose
wording ("no machine summaries or translations, no machine-generated
label") reached further than the decision behind it. Read that way it
forbade translating the site and drafting tour scripts, which the owner
wants: the fourteen locales through the owner's own translation service,
and narrated tours whose scripts are drafted with a language model, as in
Orrery. Most of Bathys's documents and the mockup's text are themselves
drafted with a language model and reviewed by the owner.

## Decision

Machine translation and AI-drafted text are allowed. The site is
translated into its locales with the owner's own translation service and
the glossary as fixed terms, with no paid translation; Serbian is written
in Cyrillic. Tour scripts, Science articles and other prose may be
drafted with a language model and are reviewed by the owner before they
ship. Both are disclosed: every translated or drafted text records how it
was made (written, drafted, translated, reviewed) and with what, in its
provenance record (RFC-007), and the Colophon says so. What stays out is
what scope v0.4 removed: no claims, entities, events or numbers extracted
from text by a model. Numbers come from data by code (BA-04 §15), and
every claim about the ocean is backed by a record or a cited source.

## Rationale

The constraint's purpose was evidence, not authorship: a number or claim
about the ocean must come from data or a source, never from a model's
reading of text. Translation and drafting with review do not make claims;
disclosure keeps them honest. The owner already runs a translation
service, so translation costs nothing more.

## Alternatives considered

- Keep the constraint as worded: rules out the fourteen locales and
  drafted tours, which the owner wants.
- Human translation only: a cost the owner does not want.
- Allow drafting without disclosure: set aside; Orrery discloses drafted
  scripts and voices, and so does Bathys.

## Consequences

Positive:

- The fourteen locales and narrated tours can be produced.
- The constraint keeps its real purpose: no model-made claims or numbers.

Negative:

- Every drafted or translated text needs an authorship field and a review.
- Translation quality depends on the owner's service and the glossary.

## Implementation notes

- TA §constraints/no-machine-made-text is rewritten in place (its anchor
  kept, so links hold) to say what it now holds: no claims, entities or
  numbers extracted by a model; drafted and translated text allowed with
  disclosure (this ADR).
- RFC-008 open questions 1 and 2 are answered by this ADR.
- BA-04 §17 points here.
- RFC-007's text and audio records carry `authorship` (written, drafted,
  translated, reviewed) and the tool used.
