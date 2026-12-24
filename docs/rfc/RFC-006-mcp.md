# RFC-006 — MCP: explain, not export (deferred)

> **Status** · Draft v0.2  
> **TA anchor** · TA §contracts/read-api · TA §constraints/rights-never-inferred · TA §constraints/no-accounts · TA §map  
> **Related** · [RFC-002](RFC-002-pages-api-conventions.md), [ADR-011](../adr/ADR-011-v1-scope.md), PA §promises/open-data-with-terms  
> **Closes into** · ADR (pending)  
> **Closing slice** · After V1  
> **Why this is an RFC** · Which tools an assistant gets, what they may return and who may call them have real alternatives, none of which can be settled yet.

## The question

An MCP server lets a reader's assistant ask Bathys about its stories, places
and results. The owner has fixed its character: it explains and does not
export (2026-12-23, confirmed 2026-12-24). Answers carry citations and links
to the provider. Open are which tools exist (OQ-16) and who may call them,
including without sign-in (OQ-17).

## Why it waits

- V1 is what the mock-up shows, and the mock-up shows no MCP
  ([ADR-011](../adr/ADR-011-v1-scope.md); BA-04 §16.2). It is outside V1 and
  outside the three parts of the build (D20).
- MCP comes after the platform's server and tools move into the public
  platform (operator, 2026-12-22). The platform's proposal for that move, its
  RFC-140, has the status Draft at commit `d518d9317`: the server is not in
  the public platform there. It proposes two seams for an extension, one that
  checks a token and one that adds tools. It is listed with the external
  dependencies of TA §map.

## Use cases

A teacher's assistant asks what happens at a hydrothermal vent and gets the
answer Bathys gives, with its sources. A reader asks whether a sea is in a
heatwave today and gets the value, its date, its method and a link.

## Goals

1. Answers that a page of Bathys already gives, with the same sources.
2. No second description of the content to keep in step by hand.

## Constraints

What it must not become:

- **A bulk export.** Bathys is not an API hub and distributes no data (owner,
  2026-12-23; TA §constraints/rights-never-inferred).
- **A way round the routes' limits.** Decision D13 says no route returns
  everything, data whose licence forbids passing it on is never returned raw,
  and there is a limit per address. The same holds for a tool.
- **A source of new claims.** A tool returns what is written and sourced; it
  extracts nothing from text (TA §constraints/no-machine-made-text).
- **An account system.** Bathys has none, and the public edge forwards only
  the `ocean` routes (TA §constraints/no-accounts). An MCP endpoint is a new
  thing to forward and needs the owner's decision.

## Proposed approach

Decide nothing further now. Build no MCP code in V1. When it is taken up,
register a small set of `ocean` tools through the platform's seam, each
answering one question with its evidence, under the bounds of RFC-002.

One thing is kept for it at no cost: the curated files and the routes already
carry sources and evidence with each answer.

## Alternatives considered

- **Bathys writes its own MCP server now.** Set aside: it is outside V1, and
  a server of its own is a second copy of what the platform plans to hold.
- **Tools that hand out series or record sets.** Set aside: that is export.
- **Drop MCP altogether.** Set aside: the owner deferred it and did not remove
  it.

## Trade-offs

Assistants read Bathys's pages in the meantime, without tools and without the
care a tool could take over citations.

## Open questions

1. Which tools (OQ-16).
2. Who may call them, and whether without sign-in (OQ-17). With no open-data
   audience this is a question of load and abuse.
3. Whether the server is reached from the public site at all.

## Closing evidence

None can be produced yet. This RFC is reopened when the platform's server is
in the public platform with a seam for an extension's tools, V1 is public,
and the owner asks for it. It then closes on a set of tools run against the
built content, with a test that no tool returns more than its route does.

## How this closes

- ADR: the tools, their bounds and who may call them (OQ-16, OQ-17).

## Links

- [TA §map](../adr/BA_TA.md),
  [BA-04 §16.2](../concept/BA-04-technical-architecture.md)

## Changelog

- v0.2 · 2026-12-24 · Closing slice named: after V1, outside the three parts (D20).
- v0.1 · 2026-12-24 · First draft, deferred.
