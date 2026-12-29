# RFC-012 — Search: a static index in V1, and what platform search needs after it

> **Status** · Draft v0.11  
> **TA anchor** · TA §components/search-index · TA §components/web-app · TA §components/translation-step · TA §constraints/own-origin-only · TA §constraints/no-browser-storage  
> **Related** · [ADR-013](../adr/ADR-013-prerendered-pages-own-origin-and-event-share-picture.md), [ADR-012](../adr/ADR-012-fourteen-languages.md), RFC-004 (the content model), RFC-013 (translation), RFC-015 (the web application), BA-04 §7.1  
> **Closes into** · ADR (pending): the static search index  
> **Closing slice** · Part 1, the static site  
> **Why this is an RFC** · The owner has decided that V1 searches the full text with a static index; how that index is built, split, loaded and ranked, how it carries languages and what platform search needs afterwards have alternatives.

## The question

Search is one dialog over everything, opened from the bar (IA §navigation).
The owner decided how V1 finds things: "Static index in V1, platform search
after" (D7). The index is built with the site and needs no route. It is full
text: every word of every article and entry is searchable, not only names and
one line (D27). D-numbers label the
owner's decisions.
Platform search over places and events that come from data is after V1, when
the platform can index an extension's content.

The mock-up's dialog, in `mockup.js`, searches a list written into the
script. It matches the typed text as one substring of name, line and kind
name, without accents, and shows every match grouped by kind in the order of
the list. It has no ranking and holds no body text. The build needs an index
generated from the content, loading that a phone can carry although the index
grows with every word written, an order that puts the thing asked for first,
and a shape that holds fourteen languages later.

## Use cases

- A visitor types `alvin` and opens the submersible.
- A visitor types `WHOI`, `hammerhead` or `Sphyrna` and finds the entry
  under a name that is not its title.
- A visitor types a word that stands only inside an article and finds the
  article, with the passage that holds it.
- A reader of a science article looks up `anomaly` and lands on the glossary
  term.
- A visitor on a phone on a slow connection opens search and types at once.

## Goals

1. Every word of every article and entry is searchable (D27). This RFC
   proposes more: the full text of stories, science articles, glossary terms,
   data sources and pages as well.
2. The index is generated from the same files as the pages, so it cannot
   drift.
3. The entry asked for by name is the first result.
4. A page that is not searching pays nothing for search.
5. A search loads only the parts of the index that its words need.
6. Other languages need no new design.

## Constraints

- No route and no third party (TA §constraints/own-origin-only).
- No search word leaves the browser (D50). No query is sent to a route or to
  analytics (RFC-009).
- No cookies and no browser storage (TA §constraints/no-browser-storage).
- The dialog searches only what Bathys publishes (IA §navigation).
- An entry that is not shown is not indexed (TA
  §constraints/every-fact-has-a-source).

## Proposed approach

### 1. What the index holds

One record per searchable thing: name, one line, address and kind, as TA
§components/search-index has it, plus **aliases**: other names it is asked
for by (a scientific name, an acronym, a former name). Each record also has
its **text**: every word a reader can read on its page from the authored
files.

D27 reads "every word of every article and entry". The text of the other rows
below, from stories to pages, is this RFC's proposal and reaches further than
those words.

| Indexed | Line shown | Text | Address |
|---|---|---|---|
| Atlas entry, every kind | its curio | lede, the other prose, fact labels and values | `/atlas/{kind}/{id}` |
| Feature article | its standfirst | every block | `/atlas/{kind}/{id}/story` |
| Story | its standfirst | every chapter | `/stories/{id}` |
| Science section | its line | its 101 | `/science/{section}` (proposed, RFC-015) |
| Science article | its line | every part | `/science/{section}/{article}` (proposed, RFC-015) |
| Glossary term | the first sentence of its definition | the definition | `/science/glossary#{id}` |
| Data source | its provider and subject | what `/data` says of it | `/data` |
| Page | none | its authored prose | its own |

The build takes the text from the same files as the pages. Which fields of a
kind are text is stated in the kind's descriptor, as for translation (TA
§contracts/curated-files). Whether captions and credit lines count is open.
What a page fills from routes is not indexed: events and places that exist
only as data are absent, so V1 search does not find a heatwave that is only a
row.

### 2. Size, splitting and loading

A full-text index is as large as the site has words, times the languages. Its
size for V1 is **not measured** and is not estimated here: the mock-up holds
no full V1 text. Two measurements of the mock-up's data by a script, not of a
build, show the order of what there is so far: 138 records of names and lines
make 21 KB of JSON, 7 KB compressed; the seven feature articles then written
(there are eight now; not measured again) alone were
76 KB of JSON, 29 KB compressed.

So no page and no search loads the whole index. The build writes three parts,
each file with a content hash in its name:

| Part | Holds | Fetched |
|---|---|---|
| Names | name, aliases, line, address and kind of every record | when the search control is first focused or opened |
| Words | for each word, the records that hold it; split into a fixed number of files by a hash of the word, not by its letters | all of them, in the background, once the search control is opened |
| Passages | the text of one record, one file each | for the results shown |

Names answer first, from one file; text matches join when their files arrive.
Files stay in memory for the visit and ordinary HTTP caching keeps them
between visits. No page embeds any of them. The words are matched in the
browser and are not sent (D50). For that to hold of the request log too, no
fetch may depend on what is typed: the word files are split by a hash and all
of them are fetched once the control is opened, whatever the reader types.
A split by first letters, fetched as the reader types, would show a server
those letters and is set aside for that reason. A passage file is fetched for
a result shown, which shows which record was looked at, as opening the
record's page does. Whether the whole set of word files is small enough to
fetch on a phone is the measurement this RFC closes on; if it is not, the
fallback is names and one line only, which D27 would then have to be asked
about again. The index and its matching are a module of the web app
and add no dependency.

### 3. Matching, ranking and snippets

Text and query are compared in lower case with accents removed, with an
explicit table for letters that do not decompose (`đ`, `ø`, `ł`). Every word
of the query has to be found in the record. In a record's text a query word
matches the start of a word, so a result shows while the last word is still
being typed. The mock-up requires the whole query as one substring.

A record ranks by its best match, in this order:

1. the whole query is the name or an alias;
2. the name starts with it;
3. every query word starts a word of the name;
4. every query word starts a word of an alias;
5. every query word appears in the name or an alias;
6. every query word appears in the line;
7. every query word is in one passage of the text;
8. every query word is somewhere in the record.

Ties in ranks 1 to 6 go by name; in ranks 7 and 8, by how often the words
occur, then by name.

One case is set apart (owner, 2026-12-29): a page that holds the word asked for comes before a page whose name
merely begins with it, so `capelin` leads to the story that tells of the fish before the place `Capelinhos`. A
record holds a word when its name, an alias, its line or its text has it whole, as typed or with `s` or `es`
added. Words of fewer than five letters are not asked for: they are too often the start of a word still being
typed (`cap`, `man`, `sea`). A record found by its name, an alias or its line that lacks one of the words asked for
follows the records that do and are found in their text, and precedes those found in the text by a
longer word only. Where no record is in that case, the order of the ranks stands. The rule needs the word files:
until they arrive the names stand in the order of their ranks, and the first result can then change. The price is
at both ends. A word of four letters or fewer is not honoured: `cape` still leads to `Capelinhos`. And a finished
five-letter word on the way to a longer one moves that one down until the next letter: `angel`, before
`angelshark`.

Results stay grouped by kind, as the mock-up has them,
and the groups are ordered by their best result. The kind's name is a
heading, not text to match. A group shows a few results and offers the rest.

A result found in the text (ranks 7 and 8) carries a snippet: a short piece
of the passage around the first match, taken from the record's passage file.
The mock-up's `searchDialog` draws a result as a name over a description and
no snippet, so how a snippet looks is not drawn (UXS-003).

### 4. On a phone

The dialog takes the whole screen, with the field at the top so the keyboard
does not cover the results. Each result is a full-width target. While the
names are loading, the dialog says so and runs the query when they arrive.
While word files are loading, the name results stand and the dialog says it is
still searching the text. If the names cannot be fetched, the dialog says
search is unavailable; if a word file cannot, it says only names were
searched. The keyboard shortcuts and arrow keys of IA §navigation are for
desktop.

### 5. Several languages

V1 is public in English. The index is built per locale from the start, the
three parts under the locale, after the translation step has produced the
text (RFC-013). A visitor downloads one language. A translated record keeps
its English name and scientific name as aliases, so a reader finds `Alvin`
in any language. An entry with no translation appears in that locale's index
with its English text.

Two things word matching does not cover: Chinese and Japanese have no spaces
between words, so how their text is split into words is open; and whether
Serbian readers typing in Latin letters find Cyrillic words needs a
transliteration step, which is open.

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

- **Names, one line and aliases only, with no body text, as v0.2 proposed.**
  One small file and the simplest ranking. Set aside by D27: every word is
  searchable.
- **One file holding the whole full-text index.** Simple to build. Set aside:
  every search then downloads all the text of the site, and that grows with
  every article.
- **A static search library that builds and splits its own index from the
  built pages.** It does the splitting and the snippets without code of our
  own. Not proposed: it is a new dependency that D23 does not approve and a
  second notion of what an entry is. None has been tried; if the module of §2
  misses the closing evidence, this is the alternative.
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

- The splitting, ranking and snippets are code of our own to write and test.
- Full text adds files to the build output and requests to a search.
- A server's request log holds which passage files were fetched, never a word
  or a letter of what was typed (§2). The price is fetching every word file.
- No spelling correction and no word forms: a mistyped name finds nothing,
  and `whales` does not find a text that says only `whale`.
- Events are absent until platform search arrives, though the Globe and Pulse
  show them.
- Every language adds a build output.

## Open questions

1. What size the index, and the bytes of one search, may reach on a phone. No
   budget is decided.
2. What the search field on the Home page does with a typed query: the
   mock-up's form opens the Globe.
3. Latin-to-Cyrillic matching for Serbian, and splitting Chinese and Japanese
   text into words.
4. Whether the glossary terms in the index come from BA-00 §7 or from the
   Science page's own file (TA §contracts/curated-files names BA-00 as
   canonical).
5. Whether the platform issue asks for the hook or waits for the platform's
   search cards.
6. Whether captions, credit lines and the labels drawn over pictures count as
   an article's or an entry's words.

## What the Part 1 build does

The index of §1 to §4 is built (commit `5db4bf7`;
`web/src/lib/server/search-index.ts`, `web/src/lib/search/`; TA
§components/search-index). Where it differs from the proposal:

- A record is made for every Atlas entry, feature article, story, science
  section, full science article, glossary term and page. None is made for a data
  source. `/data` has a page record whose text is the page's opening line alone: no name, provider or licence in
  its table is searchable. The line indexed (`data.sources.line`) is the one the page shows with a dataset
  snapshot; a build without one shows a shorter line.
- Aliases are a short name, a scientific name with and without its authority,
  and the halves of a glossary term such as "AUV (Autonomous Underwater
  Vehicle)". No kind descriptor states what is text; the code does.
- Exhibit captions and a story's evidence notes are text. Picture captions and
  credit lines are not.
- The word files and passage files carry a content hash; `names.json` does not.
  There is no locale in the address of any of them.
- Names and then the word files are fetched when the dialog opens. A group shows
  four results and offers the rest. With scripts off the search button does
  nothing.

A build of commit `42c6b58` gives:

| Part | Files | Bytes | Gzipped |
|---|---|---|---|
| Names | 1 | 33,377 | 11,769 |
| Words | 8, the largest 63,024 bytes | 346,402 | 116,249 |
| Passages | 181 | 327,700 | 154,804 |

The gzipped figures are the files compressed one by one by a script, not bytes
measured on a connection. A real phone on a slow connection was not tried.

## Closing evidence

At the gate of part 1, the static site:

- the index generated from the content files for the V1 content, with the
  compressed size of each of its three parts, the number of word files and the
  largest of them, and the time it adds to the build;
- a fixed list of queries with the expected first result (names, acronyms,
  scientific names, glossary terms, and words that stand only in body text)
  that the ranking passes, each body result with a snippet that holds the
  word;
- for each of those queries, the files and compressed bytes fetched, and no
  request that carries the query or a whole word of it beyond a word file's
  letters;
- on the gating phone over a slow connection, the time from opening search to
  the first name results and to the first text results;
- a build that fails when an entry shown on the site is missing from the
  index, or the reverse, and when a word planted in an article's last block is
  not found.

No pass mark is set for a size or a time.

State on 2026-12-26. The tests are
`web/src/lib/server/search-index.test.ts` and
`web/src/lib/search/search.test.ts`, which `make web-check` runs; both files
pass, 43 tests.

| Evidence | State |
|---|---|
| Sizes of the three parts, the number of word files, the largest | Measured, above |
| The time the index adds to the build | Not measured |
| A fixed list of queries with the expected first result, each body result with a snippet that holds the word | Exists: 19 queries for the first result, and five words found only in text, each with its snippet |
| The files and compressed bytes fetched for each query | Not recorded per query. A test shows that the names and word files asked for are the same whatever is searched, each once; which passage files follow depends on the results shown |
| No request carries the query or a whole word of it | Exists in part: the loader test above. No test reads the passage requests of a session |
| The time to first name results and first text results on the gating phone over a slow connection | Not done: no real phone was tried |
| A build that fails when a shown entry is missing from the index, or the reverse, and when a word planted in an article's last block is not found | Exists as tests, not as a step of the build: every reachable page and no other, also under the release flag; a planted word in the last block of a feature article, a science article and a story |

The RFC stays open on the phone measurement.

The platform requirement closes separately, after V1, when the platform can
index an extension's records and one place or event is found by a run.

## How this closes

- ADR: the static full-text index, its parts, loading, ranking, snippets and
  locales.
- Platform search over data gets its own RFC or ADR when the platform part
  exists.

## Links

- [TA §components/search-index](../adr/BA_TA.md)

- Owner decisions, D7, D27 and D50

## Changelog

- v0.11 · 2026-12-29 · §3: a page that holds the word asked for comes before one whose name only begins with it,
  for words of five letters or more (the owner's decision).
- v0.10 · 2026-12-27 · A glossary term's result leads to the glossary's own page, `/science/glossary`, which is
  also in the index as a page.
- v0.9 · 2026-12-26 · What the index holds of `/data`: its opening line alone, in the wording of a build with a
  dataset snapshot.
- v0.8 · 2026-12-26 · What the Part 1 build does and where it differs from the proposal, the sizes of one build,
  and which closing evidence exists. No phone was tried; not closed.
- v0.7 · 2026-12-25 · Consolidation (D60): science sections and science articles
  replace "Science chapter", with the addresses RFC-015 proposes; the measured
  count of feature articles is dated.
- v0.6 · 2026-12-25 · References repointed: ADR-013 supersedes ADR-003 (D79).
- v0.5 · 2026-12-25 · The word files are split by a hash and all fetched once search is opened, so no request depends on what is typed (D50); a split by first letters is set aside for showing them to the server's log. The closing measurement now includes the size of the whole word set on a phone.
- v0.4 · 2026-12-25 · No search word leaves the browser, with what the word
  files' names still show (D50); full text beyond articles and entries stated
  as this RFC's proposal (D27).
- v0.3 · 2026-12-25 · V1 search is full text (D27, closes O54): the proposal
  is reworked around a full-text static index in three parts, with snippets,
  ranking of text matches and new closing evidence; the index of names only
  becomes an alternative set aside.
- v0.2 · 2026-12-24 · Closing slice named: part 1, the static site (D20). The path to platform search stated as after V1 (D7); name-only search marked open (O54).
- v0.1 · 2026-12-24 · First draft, in the definition pass.
