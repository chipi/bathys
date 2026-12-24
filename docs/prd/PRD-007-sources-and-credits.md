# PRD-007 — Sources and credits

> **Status** · Draft v0.1 · 2026-12-24  
> **Sources** · BA-02 §2, §9; BA-06; the mock-up (`web/mockup/sources.html`, `credits.html`, `colophon.html`,
> `library.html`); RFC-007; ADR-002, ADR-008  
> **Audiences** · developer-data-user, student-researcher, curious-non-specialist, diver (PA §audiences)  
> **Promises** · evidence-on-every-claim, open-data-with-terms, science-you-can-check, drafting-is-disclosed
> (PA §promises)  
> **Principles** · rights-are-never-assumed, evidence-is-part-of-the-design, honest-about-limits (PA §principles)  
> **Why this is a PRD** · A person who doubts, or wants to reuse, anything on Bathys finds out where it came
> from, who to credit and where to go for the original.

A teacher is putting a chart of the ocean's temperature since 1981 on a slide. She needs to say whose it is. On
Sources and credits, under "Reuse a chart", she finds the chart, a citation that names the data behind it, the
image to save and a credit line to put beneath it. Above, in a table, the same dataset stands with its provider,
its licence, how often it changes, how fresh it is, and a link to the provider. She cites it and moves on. A
colleague who wants the numbers themselves follows the link and gets them from the people who made them.

## The problem

The ocean on a screen usually arrives anonymous. A map with no date, a photograph with no name, a figure that
has been copied from page to page until nobody can say who measured it. A reader cannot judge it, a student
cannot cite it, and the photographer is not paid even in credit.

The usual remedy is a page of logos at the bottom of a site. It says who was involved and nothing about which
of them stands behind the sentence the reader is looking at.

## The experience

**At the point of doubt.** The reader does not have to go anywhere first. A figure opens to a panel headed
"Evidence" with three lines: the claim, the observation behind it, the source. A picture carries its author and
licence. An Atlas entry has a tab of sources with "Go to the original", the operator's own page first.

**Sources.** The label "Data" in the top bar leads to the page. Its promise is one line: Bathys shows and
credits, it never redistributes. The table answers, for each dataset, who provides it, under what licence, how
often it changes, how fresh it is and where to get it. There are no downloads and no API documentation.

**Credits.** Every reused image and text, grouped by where it comes from: the thing itself in small, its title,
its author, its licence, a link to the original, what was changed and every page it appears on. A rights holder
finds their work and each use of it. One line states that using an agency's or institution's imagery does not
imply its endorsement.

**Colophon.** What Bathys makes itself, section by section: the renders of globe and seafloor with the data
under each, profiles and charts, diagrams, illustrations, writing, fonts and code. This is where a reader learns
that the illustrations are generated, said once for that section and without naming a product (ADR-008). It is
also where drafted and translated text is disclosed (ADR-002), and where the site says what it measures about
its visitors: counts, with no cookies and no personal data.

**Library.** Every link Bathys sends a reader to, grouped by source, with its language, the pages it stands on
and the date it was last checked.

**Spot an error?** A link stands in the footer and beside what it concerns. The form asks what is wrong and, if
the reader has one, for a source. No account is needed. Reports are reviewed, and an accepted one shows as a
correction on the record.

## Why now

Every other surface leans on this one. A picture ships only with its record, a number only with its source, and
a source only when its terms have been read. Credits added after the pages exist are typed from memory. Built
first, they are how a thing gets onto the site at all.

## Success looks like

- A reader goes from a number on any surface to the provider's own page for that dataset.
- A photographer finds their picture on Credits, with their name, the licence they chose and every place it is
  shown.
- A student writes a citation from what the page gives, without composing it.
- A reader who reports an error later sees the correction, stated as one, on the page where the error was.

## Out of scope

- A public API, dataset downloads and bulk exports. The provider is the source.
- Permission to reuse what Bathys shows under another's terms. Such material is shown with its licence named
  and left out of anything offered for reuse.
- A reading list of books, documentaries and journals. The Library in V1 is the outbound links.
- The mock-up's Map uses page (`uses.html`), a review page and not a surface of the site.
- An assistant that answers questions about the sources. It comes later.

## The sharpest threat

The frame rests on a link to the provider being enough to check what Bathys shows. Many figures are not the
provider's figures: they are a regional average, a detected heatwave, a profile cut through a model. If a
careful reader follows the link and cannot get from the provider's page to the number on the screen, then the
sources are a list of acknowledgements, and "check it yourself" is not true. Serving no data, Bathys has only
the stated method to close that gap.

## Open threads

- Where "Spot an error?" sends its report is undecided.
- Whether pictures under non-commercial licences are shown is undecided.
- Whether the public record of an illustration names the image model is undecided.
- A list of corrections, newest first, and sections for datasets, algorithms, papers and institutions on
  Credits (BA-06 §9) are not drawn in the mock-up.
- A curated reading room organised by surface (BA-02 §9) is not drawn in the mock-up.
- The Sea Ice Index and storm tracks stand in the mock-up's table with terms unread or unclear; a source in that
  state is not shown.
- [RFC-007](../rfc/RFC-007-provenance-manifests-and-credits.md), the records behind these pages; UXS-009, their
  visual contract.

## Links

- [PA](BA_PA.md), [IA §surfaces/data](../uxs/BA_IA.md)
- [ADR-002](../adr/ADR-002-machine-translation-and-drafted-text.md),
  [ADR-008](../adr/ADR-008-house-illustration-styles.md),
  [ADR-011](../adr/ADR-011-v1-scope.md)
- [RFC-007](../rfc/RFC-007-provenance-manifests-and-credits.md)
- [PRD-005](PRD-005-science.md), [PRD-006](PRD-006-lab.md)
