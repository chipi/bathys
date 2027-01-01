# PRD-009 — Data products

> **Status** · Draft v0.4 · 2027-01-01  
> **Sources** · The owner's request of 2026-12-30; PRD-002, PRD-007; [RFC-023](../rfc/RFC-023-data-products.md)  
> **Audiences** · curious-non-specialist, diver, student-researcher, developer-data-user (PA §audiences/curious-non-specialist, PA §audiences/diver, PA §audiences/student-researcher, PA §audiences/developer-data-user)  
> **Promises** · the-ocean-today, evidence-on-every-claim, science-you-can-check, open-data-with-terms (PA §promises/the-ocean-today, PA §promises/evidence-on-every-claim, PA §promises/science-you-can-check, PA §promises/open-data-with-terms)  
> **Principles** · evidence-is-part-of-the-design, honest-about-limits, rights-are-never-assumed (PA §principles/evidence-is-part-of-the-design, PA §principles/honest-about-limits, PA §principles/rights-are-never-assumed)  
> **Why this is a PRD** · A person who wants to follow one question about the sea finds the number Bathys keeps for it, sees how it is made and how far to trust it, and can quote it correctly.

Ana teaches geography, and her class wants to know whether the sea off Peru is still warm. Under Data she finds what
Bathys keeps watch on, each as a question. She opens El Niño watch. The answer stands at the top with the day it is of,
and beside it a small chart of this year and 1997, the earlier year drawn from a fixed record. Under them, in plain words, is how the number is made, what it
cannot tell her, and whose measurements it rests on. She copies the citation, saves the chart with its credit line and
puts the page's address on the class sheet.

## The problem

A site full of numbers gives a reader no place to meet any one of them. The same quantity turns up on a dashboard, in
an article and under a figure, and nothing says whether it is the same one, which area it covers or what would make it
wrong. A list of sources says whose data came in. It does not say what was done with it.

## The experience

**What we watch.** One page lists the data products: ocean temperature, marine heatwaves, El Niño watch, the seas,
our places today, reef heat and ocean floats. Each is a question, with today's answer or a small picture and the day
it is of. A product that is not built, or whose source is not cleared, is not listed and not linked. The list is
UXS-021 and the page UXS-022.

**One product, one page.** It has its own address. It is a page of a catalogue, calm and exact: it leads into
Pulse, the Globe, the Atlas and Science and does not repeat their large pictures. In this order it gives:

- the question it answers, the newest value in a sentence, and how fresh it is: the "as of" day. Where a map is the product itself, a small one stands beside it;
- its history over time, as a chart to read by finger, with a few figures of it. Temperature and heatwaves, and
  what follows from them, have a history from 2020; an earlier year shown for comparison is named as that;
- where on Bathys it appears, with a link to each place;
- how it is made, in plain words: what is measured, over which area, against which years;
- its limits: what it cannot say, and what would make it wrong;
- how to use it;
- its method, each change of method with its date, and its sources with the way to the provider's own download.

**How to use it.** Read it on this page. Cite it: a citation to copy, naming Bathys's method and its version, the
data behind it, the day of the value and the page's address. Reuse its chart: the image to save, with the credit line
to put beneath it, under the terms the page states. Link to it: the address stays. There is no file of numbers here
and no address for programs; a reader who wants the numbers gets them from the people who made the measurements.

**Where it lives.** The pages stand under Data, at `/data/watch`, under the name "What we watch". Data in the bar opens Sources and credits, and a
block at its top leads to the products. A number on Pulse, on a figure or in an article leads to its product.

## Why now

Pulse is being drawn over a long temperature record, and more surfaces show the same quantities. Naming each quantity
once, before the next surface is built, costs less than reconciling them after.

## Success looks like

- A reader follows a number from Pulse to its product and reads which area and which years it speaks of.
- The same quantity reads the same, with the same day, everywhere it appears.
- A teacher's slide carries the chart, the credit line and the page's address, all copied from the page.
- A reader who finds an old value sees its day beside the number.

## Out of scope

- Downloads, a public data API, dataset releases and any address for programs. Bathys offers none
  ([RFC-023](../rfc/RFC-023-data-products.md)).
- Forecasts, alerts, subscriptions and anything to sign in to.
- The table of datasets and the credits, which stay on Sources and credits (PRD-007).
- A product without a settled method or a cleared source.
- How products are built and scheduled (RFC-023).

## The sharpest threat

The frame assumes that a reader can understand a method well enough, from a few plain sentences, to know what a number
does not say. If "off Peru" or "in a heatwave" is read as more than the stated area and threshold, a page of its own
gives the number more authority than it has, and quoting it correctly spreads the mistake with Bathys's name on it.

## Open threads

- Reef heat shows Coral Reef Watch's own measure for our reefs; its method and the choice of reef pixels are checked
  against the literature before the page is built.

## Links

- [PA](BA_PA.md), [IA §surfaces/data](../uxs/BA_IA.md)
- [PRD-002](PRD-002-pulse.md), [PRD-007](PRD-007-sources-and-credits.md),
  [PRD-008](PRD-008-figures-a-reader-can-move.md)
- [RFC-023](../rfc/RFC-023-data-products.md)

## Changelog

- v0.4 · 2027-01-01 · A value stands with its day; no page says that it is late (owner).
- v0.3 · 2026-12-30 · The section is "What we watch", at `/data/watch`; the order of a product's page; no large
  picture (the owner).
- v0.2 · 2026-12-30 · No downloads or public address; histories from 2020; Coral Reef Watch's measure for reef heat;
  Data in the bar still opens Sources and credits.
- v0.1 · 2026-12-30 · Created.
