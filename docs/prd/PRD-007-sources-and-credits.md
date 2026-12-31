# PRD-007 — Sources and credits

> **Status** · Draft v0.10 · 2026-12-31  
> **Sources** · BA-02 §2, §9; BA-06; the mock-up (`web/mockup/sources.html`, `credits.html`, `colophon.html`,
> `library.html`); the owner's decisions D9, D11, D12, D13, D16, D19, D42, D47 to D51, D202; RFC-007; ADR-002, ADR-008, ADR-032  
> **Audiences** · developer-data-user, student-researcher, curious-non-specialist, diver (PA §audiences)  
> **Promises** · evidence-on-every-claim, open-data-with-terms, science-you-can-check, drafting-is-disclosed
> (PA §promises)  
> **Principles** · rights-are-never-assumed, evidence-is-part-of-the-design, honest-about-limits (PA §principles)  
> **Why this is a PRD** · A person who doubts, or wants to reuse, anything on Bathys finds out where it came
> from, who to credit and where to go for the original.

A teacher is putting a chart of the ocean's temperature since 2020 on a slide. She needs to say whose it is. On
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
licence. An Atlas entry has a tab of sources with "Go to the original", the operator's own page first. A fact needs
one source, of any kind, and a primary one is preferred where it exists.

**Sources.** The label "Data" in the top bar leads to the page. Its promise is one line: Bathys shows, credits
and sends the reader to the provider for the data. The table answers, for each dataset, who provides it, under what licence, how
often it changes, how fresh it is and where to get it. A source stands in the table only when its terms are read;
what it would feed is absent until then. There are no downloads and no API documentation. A provider's values reach
the site's own pages only where that dataset's terms allow it, and what those pages read is limited and not offered to
others.

**Credits.** Pictures and datasets, each with its licence and its credit. A picture stands with the thing itself in
small, its title, its author, a link to the original, what was changed and every page it appears on. A rights holder
finds their work and each use of it. One line states that using an agency's or institution's imagery does not
imply its endorsement. A picture, video, model or set of records licensed for non-commercial use is shown with that
licence on its credit line, and each is listed, so that they can all leave together if Bathys ever takes money. A
picture whose licence forbids derivatives is shown like any other; trimming it to fit a card counts as showing it.
The photographer's own photographs carry no open licence: all rights are reserved by the photographer, and Bathys
shows them with the photographer's permission, which is for Bathys only. They stand apart from what is openly
licensed, and every credit line says so.
The small covers, posters, stills and marks on the reading list and the watch list stand apart too: other work, shown only
so that a reader can recognise it, under no free licence, with all rights left to their holders, who can reach the
maker from the Colophon.

**Colophon.** What Bathys makes itself, section by section: the renders of globe and seafloor with the data
under each, profiles and charts, diagrams, illustrations, writing, fonts and code. This is where a reader learns
that the illustrations are generated from written briefs and checked against references, said once for that section
and without naming a product (ADR-008). No brief is printed, and the record the site serves for a drawing does not
name the image model either. It is
also the one page that says that Bathys is made with AI (ADR-032).

**About this project and Privacy.** Two pages beside these in the footer. About says what Bathys is, who makes it
and under which licences. Privacy says what a visit leaves behind, as the site is built: it is where the site says
what it measures about its visitors, and any counting comes with no cookies and no personal data. The words a
visitor types into search are never sent anywhere.

**Library.** Every source Bathys sends a reader to, grouped by kind, so that a reader can look for reports, or
databases, or operators' own pages. Each comes with its language, the pages it stands on and the date it was last
checked. The sources are sorted before the page goes public, and none carries a working code from the check of
links.

**When something was wrong.** A corrected or retracted event says so where it stands, with what changed. No
page says when it was checked, none lists its corrections, and the history is in Bathys's public repository.
V1 takes no report from a page: there is no form and no link for one.

## Why now

Every other surface leans on this one. A picture ships only with its record, a number only with its source, and
a source only when its terms have been read. Credits added after the pages exist are typed from memory. Built
first, they are how a thing gets onto the site at all.

## Success looks like

- A reader goes from a number on any surface to the provider's own page for that dataset.
- A photographer finds their picture on Credits, with their name, the licence they chose and every place it is
  shown.
- A student writes a citation from what the page gives, without composing it.
- A reader who returns to a corrected event reads what was changed, on the page where the error was.

## Out of scope

- A public API, dataset downloads and bulk exports. The provider is the source.
- Reporting an error from a page. It is not in V1.
- Permission to reuse what Bathys shows under another's terms. Such material is shown with its licence named
  and left out of anything offered for reuse.
- A reading list and a watch list on this surface. They are two pages of Science
  ([PRD-005](PRD-005-science.md), UXS-007). The Library stays the sources the site's pages link to, theirs among them.
- A list of corrections on any page.
- The mock-up's Map uses page (`uses.html`), a review page and not a surface of the site.
- An assistant that answers questions about the sources. It comes later.

## The sharpest threat

The frame rests on a link to the provider being enough to check what Bathys shows. Many figures are not the
provider's figures: they are a regional average, a detected heatwave, a profile cut through a model. If a
careful reader follows the link and cannot get from the provider's page to the number on the screen, then the
sources are a list of acknowledgements, and "check it yourself" is not true. Offering no download, Bathys has only
the stated method to close that gap, and with no report link a reader who cannot close it has no way on the page to say
so.

## Open threads

- The protected areas are absent until their provider's current terms are read in full and the reading is written
  down.
- The mock-up's Library groups links by source, not by kind, and its Credits has no list of datasets.
- Where a reused text, as distinct from a picture or a dataset, is credited beyond its own page is not said (not in
  the register).
- Sections for algorithms, papers and institutions on Credits (BA-06 §9) are not drawn in the mock-up, and the
  decision on Credits names pictures and datasets only.
- The Sea Ice Index and storm tracks stand in the mock-up's table with terms unread or unclear; in V1 they are absent
  until their terms are read.
- [RFC-007](../rfc/RFC-007-provenance-manifests-and-credits.md), the records behind these pages; UXS-009, their
  visual contract.

## Links

- [PA](BA_PA.md), [IA §surfaces/data](../uxs/BA_IA.md)
- [ADR-002](../adr/ADR-002-machine-translation-and-drafted-text.md),
  [ADR-008](../adr/ADR-008-house-illustration-styles.md),
  [ADR-011](../adr/ADR-011-v1-scope.md)
- [RFC-007](../rfc/RFC-007-provenance-manifests-and-credits.md)
- [PRD-005](PRD-005-science.md), [PRD-006](PRD-006-lab.md)
- [PRD-009](PRD-009-data-products.md), what Bathys works out from these datasets, under the same surface

## Changelog

- v0.10 · 2026-12-31 · The Colophon alone says that Bathys is made with AI. No page says when it was checked.
- v0.9 · 2026-12-30 · Small covers on the two lists, shown to identify a work and credited as such. The owner has decided for a reading list and a watch list, which v0.8 left out of scope: they
  are pages of Science from version 1.1. The Library is unchanged, the sources of our pages.
- v0.8 · 2026-12-30 · Links PRD-009, the data products under the same surface.
- v0.7 · 2026-12-26 · The photographer's own photographs are all rights reserved, shown with the photographer's
  permission (D202).
- v0.6 · 2026-12-26 · About this project and Privacy stand in the footer; what the site measures about visitors is
  said on Privacy, not on the Colophon.
- v0.5 · 2026-12-26 · "Never redistributes" corrected to what D95 and ADR-016 allow.
- v0.4 · 2026-12-25 · The chart of the opening scene starts in 2020, as V1's record does (D93).
- v0.3 · 2026-12-25 · The Library groups sources by kind and Credits lists pictures and datasets (D47); videos and
  no-derivative pictures shown (D48); one statement on generated drawings, no briefs (D49); no list of corrections
  (D42); search words never sent (D50); protected areas after their terms (D51).
- v0.2 · 2026-12-25 · No error report (D9); one source of any kind, primary preferred (D11); the served record of a
  drawing names no image model (D12); the pages' own routes limited and not offered (D13); non-commercial material
  shown, marked and recorded (D16); unread sources absent (D19).
- v0.1 · 2026-12-24 · Created.
