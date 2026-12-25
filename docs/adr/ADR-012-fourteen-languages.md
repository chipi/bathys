# ADR-012 — Fourteen languages, translated at build time by the owner's own service

> **Status** · Accepted  
> **Date** · 2026-12-24  
> **Decider** · the owner  
> **TA anchor** · TA §constraints/rtl-from-day-one · TA §stack  
> **Related RFC** · RFC-013 (translation at build time)

## Context

The owner locked the set of languages on 2026-12-22: those of the sister
project Orrery (BA-04 §12.1). ADR-002 allows machine translation through the
owner's own service and requires that it is disclosed. The mock-up's language
picker lists the fourteen.

## Decision

Bathys is offered in fourteen languages: `en-US`, `es`, `fr`, `de`, `pt-BR`,
`it`, `nl`, `sr-Cyrl`, `zh-CN`, `ja`, `ko`, `hi`, `ar` and `ru`. English is
the source. The other thirteen are translated by the owner's own translation
service, with the glossary as fixed terms and with no new spending, before
the build, by a command, its output committed. That timing is
[RFC-013](../rfc/RFC-013-translation-at-build-time.md)'s proposal and is not
yet the owner's word. Serbian is written in Cyrillic.

V1 goes public in English. The other thirteen follow once it is stable
(owner, 2026-12-24: "English first"). Stable is one month public with no
change beyond corrections, and each other language has addresses under
`/{locale}/...`, English unprefixed ("Language in the address; stable = one
quiet month", D52). Names are translated where an established one exists, with
the scientific name always beside an animal and ship and expedition names
never translated; a language may go public unreviewed with a notice on each
page ("Names translated where an official one exists; public with a notice",
D53). V1 has no language button; it appears when the first translated language
goes live (D26).

## Rationale

The set is the one Orrery already carries. The owner runs a translation
service, so translation costs nothing more. Translating ahead of the build
gives prerendered pages their text.

## Alternatives considered

- A plan of 26 languages in tiers, from concept v0.2: withdrawn.
- English only for good: the owner wants the set.
- Human translation: a cost the owner does not want (ADR-002).
- A paid translation service: new spending, which is ruled out.

## Consequences

Positive:

- One set of languages and one toolchain pattern with the sister project.

Negative:

- Arabic needs a mirrored layout, with numbers and units kept left to right,
  and four script families need fonts.
- Prerendered pages multiply by fourteen, and the build time is not measured.
- Translation quality rests on the service and the glossary.

## Not decided here

- What is translated and how a page falls back (RFC-013).

## Implementation notes

BA-04 §12.2 and §12.3 propose Paraglide-js with one message file per
language. Layout uses CSS logical properties from the first line.

## Changelog

- 2026-12-25 · Corrected in place (D21): no language button in V1 (D26);
  addresses by language and the meaning of stable (D52); names and the
  unreviewed notice (D53). The title is unchanged.
- 2026-12-24 · Corrected in place (D21): "at build time" in the decision
  becomes RFC-013's proposed timing, marked as a proposal; O80 to O82 named.
  English first (D1) stands. The title is unchanged.
