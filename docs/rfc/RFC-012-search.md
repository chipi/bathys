# RFC-012 — Search: a static index in V1, and what platform search needs after it

> **Status** · Draft v0.2  
> **TA anchor** · TA §components/search-index · TA §components/web-app · TA §components/translation-step · TA §constraints/own-origin-only · TA §constraints/no-browser-storage  
> **Related** · [ADR-003](../adr/ADR-003-prerendered-pages-own-origin-no-accounts.md), [ADR-012](../adr/ADR-012-fourteen-languages.md), RFC-004 (the content model), RFC-013 (translation), RFC-015 (the web application), BA-04 §7.1  
> **Closes into** · ADR (pending): the static search index  
> **Closing slice** · Part 1, the static site  
> **Why this is an RFC** · The owner has decided that V1 searches a static index; what the index holds, how it is loaded and ranked, how it carries languages and what platform search needs afterwards have alternatives.

## The question

Search is one dialog over everything, opened from the bar (IA §navigation).
The owner decided how V1 finds things: "Static index in V1, platform search
after" (D7). The index is built with the site and needs no route.
Platform search over places and events that come from data is after V1, when
the platform can index an extension's content.

The mock-up's dialog, in `mockup.js`, searches a list written into the
script. It matches the typed text as one substring of name, line and kind
name, without accents, and shows every match grouped by kind in the order of
the list. It has no ranking. The build needs a list generated from the
content, a size that a phone can carry, an order that puts the thing asked
for first, and a shape that holds fourteen languages later.

## Use cases

- A visitor types `alvin` and opens the submersible.
- A visitor types `WHOI`, `hammerhead` or `Sphyrna` and finds the entry
  under a name that is not its title.
- A reader of a Science chapter looks up `anomaly` and lands on the glossary
  term.
- A visitor on a phone on a slow connection opens search and types at once.

## Goals

1. Every article, Atlas entry, story, Science chapter, glossary term, data
   source and page is findable by name.
2. The list is generated from the same files as the pages, so it cannot
   drift.
3. The entry asked for by name is the first result.
4. A page that is not searching pays nothing for search.
5. Other languages need no new design.

## Constraints

- No route and no third party (TA §constraints/own-origin-only).
- No cookies and no browser storage (TA §constraints/no-browser-storage).
- No text corpus; the dialog is a search over what Bathys publishes (IA
  §navigation).
- An entry that is not shown is not indexed (TA
  §constraints/every-fact-has-a-source).

## Proposed approach

### 1. What the index holds

One record per searchable thing: name, one line, address, kind, as TA
§components/search-index has it, plus **aliases**: other names it is asked
for by (a scientific name, an acronym, a former name).

| Indexed | Line shown | Address |
|---|---|---|
| Atlas entry, every kind | its curio | `/atlas/{kind}/{id}` |
| Feature article | its standfirst | `/atlas/{kind}/{id}/story` |
| Story | its standfirst | `/stories/{id}` |
| Science chapter | its first sentence | `/science#{id}` |
| Glossary term | the first sentence of its definition | `/science#{id}` |
| Data source | its provider and subject | `/data` |
| Page | none | its own |

Body text is not indexed. Events and places that exist only as data are not
in the index: V1 search does not find a heatwave.

### 2. Size and loading

On the mock-up's content, 138 records (catalogue entries, the 40 glossary
terms of the script and the article titles) make 21 KB of JSON, 7 KB
compressed. Aliases, Science chapters, data sources, stories and pages add to
it. This is a measurement of the mock-up's data by a script, not of a build.

The build writes one JSON file with a content hash in its name. The browser
fetches it when the search control is first focused or opened, keeps it in
memory for the visit and relies on ordinary HTTP caching between visits. No
page embeds it.

### 3. Matching and ranking

Text and query are compared in lower case with accents removed, with an
explicit table for letters that do not decompose (`đ`, `ø`, `ł`). Every word
of the query has to be found in the record; the mock-up requires the whole
query as one substring.

A record ranks by its best match, in this order:

1. the whole query is the name or an alias;
2. the name starts with it;
3. every query word starts a word of the name;
4. every query word starts a word of an alias;
5. every query word appears in the name or an alias;
6. every query word appears in the line.

Ties go by name. Results stay grouped by kind, as the mock-up has them, and
the groups are ordered by their best result. The kind's name is a heading,
not text to match. A group shows a few results and offers the rest.

The matching is a small module of the web app and adds no dependency.

### 4. On a phone

The dialog takes the whole screen, with the field at the top so the keyboard
does not cover the results. Each result is a full-width target. While the
index is loading, the dialog says so and runs the query when it arrives; if
it cannot be fetched, the dialog says search is unavailable. The keyboard
shortcuts and arrow keys of IA §navigation are for desktop.

### 5. Several languages

V1 is public in English. The index is built per locale from the start, one
file each, named by the locale, after the translation step has produced the
text (RFC-013). A visitor downloads one language. A translated record keeps
its English name and scientific name as aliases, so a reader finds `Alvin`
in any language. An entry with no translation appears in that locale's index
with its English text.

Two things the word-start ranks do not cover: Chinese and Japanese have no
spaces between words, so they match by substring; and whether Serbian
readers typing in Latin letters find Cyrillic names needs a transliteration
step, which is open.

### 6. After V1: platform search

A reading of the platform's code at commit `d518d9317`, with paths relative
to its package. Nothing has been run.

**What the index holds today.** The build reads Postgres rows and walks the
served items of the podcast type only (`search/two_tier_rows.py:254-262`,
`:86`). It then adds news items (`search/two_tier_rows.py:661-665`) and the
platform's storylines (`search/two_tier_rows.py:433`). An extension can add
rows for its own artifacts, but only attached to an item that is already
being walked (`stage_hooks.py:61-62`, `:448-473`). Its records that are not
items have no way in.

**Content types.** An extension can register one (`extensions.py:253`), but
the corpus writer refuses a document of a type it has no version policy for
and names only two (`db/corpus_writer.py:806`, `:818-821`), and the index
walk does not read a third type.

**Reach from the public side.** The platform's own search route is mounted
only on the operator plane, and behind a sign-in gate on the public operator
surface (`server/app.py:199-205`, `:236-240`, `:284-289`). An extension's
router on the app plane mounts with no gate (`server/app.py:315-316`) and can
call the same search function (`search/capability.py:34`). Reach is therefore
a route the `ocean` extension adds, not a platform change. Content is what
needs the change.

**The requirement a platform issue carries**, in the platform's own terms
and without naming Bathys:

1. An extension contributes search rows for records of its own that are not
   content items: an identifier, the text to index and metadata, with a
   document type of its own.
2. The index build reads them every time, embeds only what changed and drops
   the rows of a record that is gone.
3. The search function returns them and filters by that document type.
4. A record whose dataset may not be shown gets no row.
5. The build and the search work on a deployment that holds no podcast and
   no news item.

The platform's accepted design for non-text content plans search cards for
places and events in a later phase. Whether to ask for the hook above or to
wait for that phase is decided when the issue is written. The issue is opened
only on the owner's word.

A route that searches in the web process also needs the embedding model and
the index on the public server. Its cost there is not measured.

## Alternatives considered

- **A full-text index of article and chapter bodies.** Set aside for V1: the
  seven feature articles of the mock-up alone are 76 KB of JSON (29 KB
  compressed), the size grows with every article and language, and the
  dialog is a catalogue search.
- **A static search library that builds its own index from the pages.** Set
  aside because it is a new dependency and a second notion of what an entry
  is, for a list this small.
- **The list written into the application bundle, as the mock-up does.** Set
  aside because every page then pays for it and every language ships to
  every visitor.
- **A route that searches the extension's tables with SQL.** Set aside: the
  rows hold no names (TA §contracts/curated-import), and the owner decided on
  a static index for V1.
- **Platform search in V1.** Set aside by the owner's decision of
  2026-12-24, after the readings above.
- **A hosted search service.** Set aside because the browser calls its own
  origin only.

## Trade-offs

- A word that appears only in an article's body is not found.
- No spelling correction: a mistyped name finds nothing.
- Events are absent until platform search arrives, though the Globe and Pulse
  show them.
- Every language adds a build output.

## Open questions

1. Whether a visitor expects a word from inside an article to find it, or
   search by name is enough for V1. Open: O54.
2. What the search field on the Home page does with a typed query: the
   mock-up's form opens the Globe.
3. Latin-to-Cyrillic matching for Serbian.
4. Whether the glossary terms in the index come from BA-00 §7 or from the
   Science page's own file (TA §contracts/curated-files names BA-00 as
   canonical).
5. Whether the platform issue asks for the hook or waits for the platform's
   search cards.

## Closing evidence

At the gate of part 1, the static site:

- the index generated from the content files, with its size per locale,
  compressed, for the V1 content;
- a fixed list of queries with the expected first result (names, acronyms,
  scientific names, glossary terms) that the ranking passes;
- on the gating phone over a slow connection, the time from opening search to
  the first results;
- a build that fails when an entry shown on the site is missing from the
  index, or the reverse.

The platform requirement closes separately, after V1, when the platform can
index an extension's records and one place or event is found by a run.

## How this closes

- ADR: the static index, its fields, loading, ranking and locales.
- Platform search over data gets its own RFC or ADR when the platform part
  exists.

## Links

- [TA §components/search-index](../adr/BA_TA.md)
- [Path to the build §3.4 and §7.2](../wip/2026-12-24-path-to-build.md)
- [Owner decisions, D7](../wip/2026-12-24-owner-decisions.md)

## Changelog

- v0.2 · 2026-12-24 · Closing slice named: part 1, the static site (D20). The path to platform search stated as after V1 (D7); name-only search marked open (O54).
- v0.1 · 2026-12-24 · First draft, in the definition pass.
