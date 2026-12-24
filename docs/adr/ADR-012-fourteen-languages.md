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
the source. The other thirteen are translated at build time by the owner's
own translation service, with the glossary as fixed terms and with no new
spending. Serbian is written in Cyrillic.

V1 goes public in English. The other thirteen follow once it is stable
(owner, 2026-12-24: "English first").

## Rationale

The set is the one Orrery already carries. The owner runs a translation
service, so translation costs nothing more. Translating at build time gives
prerendered pages their text.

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

- What "stable" means, and whether the language is part of the address
  when the other thirteen arrive.
- What is translated, when it runs, how a page falls back (RFC-013), and who
  reviews a translation.

## Implementation notes

BA-04 §12.2 and §12.3 propose Paraglide-js with one message file per
language. Layout uses CSS logical properties from the first line.
