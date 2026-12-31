# RFC-013 — Translation at build time: what is translated, when, and how a page falls back

> **Status** · Draft v0.6  
> **TA anchor** · TA §components/translation-step · TA §components/web-app · TA §components/search-index · TA §constraints/rtl-from-day-one · TA §constraints/no-browser-storage  
> **Related** · [ADR-002](../adr/ADR-002-machine-translation-and-drafted-text.md), [ADR-012](../adr/ADR-012-fourteen-languages.md), [ADR-009](../adr/ADR-009-feature-article-length-and-review.md), [RFC-004](RFC-004-content-model.md), [RFC-007](RFC-007-provenance-manifests-and-credits.md), [RFC-012](RFC-012-search.md), [RFC-017](RFC-017-the-spike.md), RFC-015 (the web application), PA §promises/in-your-language  
> **Closes into** · ADR (pending)  
> **Closing slice** · After V1  
> **Why this is an RFC** · The languages, the service, the address, the names and unreviewed publication are decided; what is translated, how a stale translation is caught, what a reader sees without one and how text is checked are not.

## The question

Fourteen languages are translated from English by the owner's own
translation service, with the glossary as fixed terms and no new spending
([ADR-012](../adr/ADR-012-fourteen-languages.md), ADR-002). V1 goes public in
English; the other thirteen follow once it is stable (D1). "Stable" means one
month public with no change beyond corrections (D52). This RFC is
therefore after V1. D-numbers label the owner's decisions,
O-numbers the open questions.

The text is not one thing. Interface labels, catalogue entries, long articles,
glossary definitions, captions, labels drawn over pictures and words composed
from data each live somewhere else and break differently. A translation that
silently keeps an old number is worse than English.

The mock-up's picker lists the fourteen, sets the page's language and, for
Arabic, its direction. It translates nothing, and it keeps the choice in
`localStorage` (`web/mockup/mockup.js`), which the build may not.

## Use cases

- A reader opens an article in Japanese.
- An English figure in an article is corrected a month after translation.
- A new entry is published before its translations exist.
- A reader shares the address of a page in Serbian.
- Someone reads an Arabic page that names a species, a depth and a date.

## Goals

1. No translated text states something its current English does not.
2. A missing translation never leaves a hole or a broken page.
3. Adding the thirteen languages after V1 needs content work and no rework
   of pages.
4. A reader can tell that a text was translated by a machine.

## Constraints

- No translation at page view; no translated prose in the database (TA
  §components/translation-step).
- Nothing stored in the browser (TA §constraints/no-browser-storage).
- Logical CSS properties from the first line
  (TA §constraints/rtl-from-day-one).
- This repository is public: it holds no address or key of the service.

## Proposed approach

### 1. What is translated

| Text | Unit |
|---|---|
| Interface strings, including labels for data values (event kind, status, sub-kinds, figure names) | One message |
| Curated entries: lede, overview, fact labels and fact text, captions, alt text | One field |
| Feature articles, science articles and science sections, stories; tour captions once guided tours exist (D18) | One block |
| Glossary | One term with its definition |
| Words drawn over pictures and in diagrams (map labels, annotations) | One label, held as data and not baked into the image |

Never translated:

- names of ships and expeditions (D53); names of people, vehicles,
  organizations and programmes; scientific names; algorithm names; institution
  abbreviations; *Bathys*;
- quotations, which stay in their own words;
- titles of sources, books, papers and films;
- credit lines and licence names, whose wording a licence can require;
- numbers, units, coordinates, addresses and ids.

Which fields of an entry are text is stated once, in the kind's description
(RFC-004), so a new field cannot be forgotten by the translation step.

Names of seas and common names of animals are translated where an official
name exists in the language, and the scientific name always stands beside an
animal's (D53). Where none exists, the English name stays.

A sentence composed from data ("Marine heatwave" and a region's name) is
composed from a translated pattern with the name inserted. Free text written
into rows, such as the reason of a correction, stays English and is marked as
English (question 2).

### 2. The glossary as fixed terms

Each language has one file of term pairs: every glossary term of BA-00 §7 that
the site shows, and the list of words that must not change. The file is made
and reviewed once per language before the bulk run, and it is versioned.
Whether the service accepts fixed terms in the form needed is not verified.

### 3. When it runs, and how a change invalidates

Translation is a command run on the author's machine before the build, and
its output is committed. The build reads files and calls no service, so CI
needs no access to it.

This is one case of TA §constraints/hermetic-build, stated too in
[RFC-015](RFC-015-web-application.md) §8 and
[RFC-007](RFC-007-provenance-manifests-and-credits.md) §5: **the build of a
commit makes no network call and gives the same output each time.** What it
needs from elsewhere is brought by a command run before it: translations by
this one, pictures by a fetch command, and `datasets.json` by the
extension's export command (TA §components/ocean-extension). That command
reads the platform's `ocean` tables and is run before the build by whoever
updates the credits, not by the build. Its output is committed (proposed,
RFC-016), and the build reads the committed file. D24 is about pictures (ours
committed, others fetched and kept beside the repository) and decides neither
where this file nor where the translations live.

ADR-012 first said the thirteen are translated "at build time". Its wording
is corrected in place to "before the build, by a command, its output
committed" (D21), and it marks that timing as this RFC's proposal and not
yet the owner's word.

Each translated unit records the hash of its English source, the version of
the term file, how it was made and with what, and whether it was reviewed
(ADR-002). At build time a unit whose hash differs from its English is
**stale**. A stale unit is not shown. A check reports missing and stale units
per language.

Every translated unit is checked mechanically against its source: the same
numbers and units, the same links and markup, every protected name present,
every glossary term in its fixed form. A unit that fails is treated as
missing.

### 4. Fallback

| Kind of text | Missing or stale |
|---|---|
| Interface strings, entry fields, captions, glossary terms | That unit shows in English, marked `lang="en"` and left to right |
| Feature articles, science articles, stories | The whole text shows in English, with one line saying it is not translated yet |

A page is never dropped from a language. A long text half in English is worse
than one in English with a notice.

### 5. Where the language lives

The address carries it: English stays unprefixed, at today's addresses, and
each other language has a prefix, `/{locale}/...` (D52). Each is a prerendered page with `lang`,
`dir` and links to its alternates. Choosing a language in the picker goes to
the same page under the other prefix, and internal links keep the prefix. The
site does not redirect on the browser's language; it may offer a link.

While V1 is English only there is no prefix to show, and no address already
published changes when the others arrive. V1 has no language button; it appears
when the first translated language goes live (D26).

### 6. Right to left

The whole layout mirrors for Arabic by logical properties. Numbers, units,
coordinates, scientific names and Latin names are isolated and read left to
right. Maps and pictures are not mirrored. Whether a time axis or a depth
scale mirrors is a design question for the visual contracts. Fonts for Arabic,
Devanagari and Chinese, Japanese and Korean are not chosen (IA
§shared-tokens).

The mock-up's styles still use left and right in places. Its code is not
carried into the build, so it does not show that the layout mirrors.

### 7. Review of scientific text

A language may go public before someone who reads it has checked its text;
each of its pages then says that it is unreviewed (D53). Proposed beside that:
the mechanical checks of section 3 for every unit; the term file reviewed per
language; a reading of a sample of articles per language by someone who reads
it, where the owner can find one; and, in the notice, that the text is a
machine translation, with a link to the English. The English article's independent
review (ADR-009) does not cover its translations.

### 8. Build time

Prerendered pages multiply by fourteen, and the search index has one file per
language (RFC-012). The spike does not build a page per locale (D1;
RFC-017, step 4), so build time and output size are measured when the
languages are added. The translation run itself is also measured: units,
time, and the time of a run after a small English change.

## Alternatives considered

- **Translate inside the CI build.** Set aside because a public repository's
  runners cannot reach the owner's service without its address and key, two
  builds of one commit could differ, and nobody could read a translation
  before it is public.
- **Translate in the browser or at request time.** Set aside: locked out by TA
  §components/translation-step, and the browser calls only its own origin.
- **The language in a query (`?lang=`).** Set aside because a prerendered
  static page cannot differ by query.
- **A host name per language.** Set aside because it changes the origin and
  multiplies the edge configuration.
- **Choosing by the browser's language header at the edge.** Set aside because
  one address then holds fourteen pages, sharing a link does not share what
  was read, and the logic lives outside this repository.
- **Showing a stale translation with a warning.** Set aside because the reader
  cannot tell which sentence is out of date.

## Trade-offs

- Committed translations make large diffs and a larger repository.
- A small edit to an article makes its thirteen translations show English
  until the next run.
- Mixed-language catalogue pages will occur.
- The text is ready before the build, not made by it, so a change to the
  English needs a translation run and a commit before its languages catch
  up.

## Open questions

1. Is a quotation shown with a marked translation beside the original?
2. Is the text of a correction translated, and if so where does it live, given
   that no translated prose enters the database?
3. Who reads each language, where anyone does. A language does not wait for
   it (D53).
4. Whether an organization or a programme that has an official name in a
   language is written with it: D53's question named seas and animals.

## Closing evidence

After V1, from the work that adds the languages: one article, ten entries and
the glossary translated into Serbian, Arabic and Japanese with the term
files; a list of the check failures; a changed English number that turns its
unit back to English; Arabic pages reviewed on a phone; the build time, memory
and output size for the pages copied per language; and the translation times.

## How this closes

- ADR: what is translated, the unit, the hashes and checks, and fallback.
- ADR: the language in the address (D52).
- ADR: review and disclosure of translated text, and names (D53).

## Links

- [TA §components/translation-step](../adr/BA_TA.md)
- [BA-04 §12](../concept/BA-04-technical-architecture.md)
- [IA §url-structure, §state-persistence](../uxs/BA_IA.md)

## Changelog

- v0.6 · 2026-12-31 · [ADR-031](../adr/ADR-031-ai-made-is-disclosed-once-on-the-colophon.md) removes from this plan
  the line on a page saying that its language is unreviewed: disclosure stands on the Colophon alone.
- v0.5 · 2026-12-25 · Consolidation (D60): "science article" and "science
  section" replace "chapter".
- v0.4 · 2026-12-25 · The language in the address with English unprefixed,
  and "stable" as one month with no change beyond corrections (D52, closes
  O81); names translated where an official one exists, and a language may go
  public unreviewed with a notice on each page (D53, closes O82).
- v0.3 · 2026-12-25 · No language button in V1 (D26, closes O80); D24 told
  apart from the dataset snapshot.
- v0.2 · 2026-12-24 · After V1 (D1, D20). Translation runs before the build
  and ADR-012's wording is corrected to say so (D21); the hermetic
  build and the one account of `datasets.json` are cited; open questions
  carry O80 to O82; tour captions wait for tours (D18).
- v0.1 · 2026-12-24 · First draft, in the definition pass.
