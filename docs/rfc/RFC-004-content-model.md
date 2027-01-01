# RFC-004 — The content model: kinds, relations, file schemas, the import, and how a kind is added

> **Status** · Draft v0.15  
> **TA anchor** · TA §components/ocean-extension · TA §components/web-app · TA §contracts/curated-files · TA §contracts/curated-import · TA §contracts/data-dictionary · TA §contracts/atlas-id · TA §constraints/every-fact-has-a-source  
> **Related** · [ADR-013](../adr/ADR-013-prerendered-pages-own-origin-and-event-share-picture.md), [ADR-004](../adr/ADR-004-curated-content-as-files.md), [ADR-033](../adr/ADR-033-each-source-is-a-feed-with-its-own-tables-and-shared-content-types.md), [ADR-006](../adr/ADR-006-one-card-and-panel-pattern.md), [ADR-011](../adr/ADR-011-v1-scope.md), [RFC-007](RFC-007-provenance-manifests-and-credits.md), [RFC-010](RFC-010-map-places-of-interest.md), RFC-014 (sources), RFC-017 (the spike), [the catalogue runbook](../recipes/catalogue-entry.md)  
> **Closes into** · ADR (pending): kinds, relations and file schemas; ADR (pending): the import of keys. [ADR-019](../adr/ADR-019-content-is-files-in-two-families.md) settles the layout, the two families and the release  
> **Closing slice** · The spike (RFC-017), then Part 1, the static site  
> **Why this is an RFC** · The owner has decided that curated content is files and that its keys go into the extension's tables; how a file is checked, how entries relate, which mechanism imports the keys and how a kind is added have real alternatives.

## The question

The mock-up holds its records in script files that grew one page at a time.
It shows what the content is and also how it breaks: the same object is
written twice, a link is a name or a page address, and a figure is found by
its label. The build needs one model of an entry that a person can write by
hand, that a machine can check before a page is published, and whose keys a
table can hold without becoming a second copy.

The question is that model: the kinds and the relations between them, the
schema of each file, the way keys reach the extension's tables, the
authority over ids, the place of verification status and correction history,
and the steps that add an entry, a kind or a relation.

The shapes of the files and tables are written once, in
[TA §contracts](../adr/BA_TA.md), the editorial files included
(§contracts/curated-files). This RFC cites them and argues what is not
settled.

The spike ([RFC-017](RFC-017-the-spike.md), steps 2, 5 and 6) has run part of
this model on the mock-up's missions and assets: the files in `content/`, the
schemas and the relation vocabulary in `schema/`, the check
`scripts/content_check.py` and the import. Where the build differs from the
proposal below, the section says so. Its findings are in
[step 2](../research/findings/spike-step-2.md),
[step 5](../research/findings/spike-step-5.md) and
[step 6](../research/findings/spike-step-6.md).

## What ADR-019 settles, and what stays open

[ADR-019](../adr/ADR-019-content-is-files-in-two-families.md) decides that content is files in two families, named by
`kinds.json`, and that a release is a stricter build of the same files. This RFC stays open for the rest of its
question: the relation vocabulary and the relation from a place to a region (§4), the import and its verification
(§5), the id authority (§6), correction history (§7), the descriptor and the way a kind is added (§2, §8), and the
open questions below.

## Use cases

- A writer adds a research asset and links it to its organization and a
  mission. The build refuses the entry until every fact has a source and
  every link resolves.
- A writer renames a label. No other entry changes and nothing disappears.
- A place's page shows its missions and events, joined by rows that hold
  only keys.
- A later release adds a kind with its own catalogue.
- A heatwave record is corrected, and the reader sees what changed.

## Goals

1. One file per entry, one schema per kind, checked at build time.
2. The known faults of the mock-up's data cannot be written.
3. Keys reach the tables under the six rules of TA §contracts/curated-import.
4. A new entry needs no code. A new kind and a new relation need no change
   to the import, the catalogue template or the tables.
5. Every fact traces to a source (ADR-011).

## Constraints

- Curated content is files in the web repository, reviewed by commit
  (ADR-004); TA §contracts/curated-json locks JSON.
- An entry is shown only when every fact in it has a source. One source of
  any kind is enough, a primary source preferred, and nothing added to the
  mock-up is dropped, so a missing source fails the release build (D11, D99; TA
  §constraints/every-fact-has-a-source).
- The six import rules of TA §contracts/curated-import.
- Rows hold keys and no prose; no translated text enters the database (TA
  §components/translation-step).
- A new dependency needs the owner's approval.

## Proposed approach

### 1. Kinds

| Atlas kind | Catalogue in V1 | State |
|---|---|---|
| place, species, asset, mission, organization | Yes | Files in `content/` |
| person, event | No (D6) | Reserved names. People are named inside entries and articles. Events are data, shown on Pulse and their own page |

Species in V1 are curated cards only, which closes OQ-46 for V1 (ADR-011).
A journey is a place. This RFC proposes that an event is never a curated
place, so the mock-up's heatwave place record, a sample of an event, gets no
file. That conflicts with [RFC-010](RFC-010-map-places-of-interest.md) §7,
which makes a marine heatwave a highlight keyed by an Atlas entry, and with
D11, under which nothing added to the mock-up is dropped. Whether a heatwave,
a float and an institute are places is open: O50.

Each kind has sub-kinds (ship, habitat, wreck and so on); TA
§contracts/curated-files lists them. An id is unique within its kind, not
across kinds: the mock-up uses `whoi` for an organization and a place, and
`argo` for a mission and a place. A record is therefore always named by
`(kind, id)`.

**Every operating organization has an entry** (D40: "Every operator gets an
entry"), a person and the partnerships included. Of the seven keys that had
none, five have one; `uaf` has none yet (O98), and the catch-all `intl` is
gone: its two missions name no operator and say why (D82, D85; TA
§contracts/curated-files). The kind `organization`
therefore means who operates something, not only a legal body. Its page keeps
the name Organizations. An organization's chip never leads nowhere: it is
drawn from a relation to a file, and the check of §3 fails on a relation to
none.

**A person may be the operator** of an asset or a mission, where the sources
name that person as the one who ran it (D263). The entry's `person_operators`
lists each as `{ "person": "<name>", "sources": [...] }`, in place of the
`operated_by` or `run_by` relation and of `no_operator`: an entry states one of
them. Each names at least one source id of the entry. A person has no file, no
page and no row in the Organizations register; the chip is the name with no
link. `person` as a kind stays reserved (D6).

For the schema, an operator's entry is an ordinary organization file, with the
same required fields and a source for every fact (D11); `position` stays
optional. The sub-kinds of TA §contracts/curated-files are those of bodies.
This RFC proposes that a partnership is a `net` and that the list gains one
value for a person, `individual`. Neither is decided (question 5).

Science sections and science articles are not Atlas kinds either; §9 has their
model. The animals themselves, and groups of animals, are Atlas entries; how
something works is a science article (D62).

Stories and feature articles are not Atlas kinds. V1 needs twelve stories
(D90, which replaces the eighteen of D38), and Cousteau's material is told as
feature articles in the Atlas. Six stories and six feature articles are written
first, in two forms, and reviewed side by side before the other six stories
(D38, D39, D90).
The model keeps them as the two file shapes of TA §contracts/curated-files.
Whether they stay two is decided at the reassessment (open: O42).

OQ-14, how species, research assets and missions map onto platform kinds,
gets this answer for V1: they are not mapped. Their keys live in extension
tables (ADR-033). The mapping is made when the platform builds its design for
non-text content.

### 2. Files and layout

One JSON file per entry, in a folder per kind, with the file name equal to
the id. The build compares the two. Each kind also has one **descriptor**, a
data file that states:

- the kind's name, its sub-kinds with their labels and icons;
- its schema file;
- which two facts the card shows and which tabs the panel has, each named
  by key;
- which file fields are the keys the import reads (position, dates, depth,
  external identifiers), and nothing else.

The folders built are those of the five catalogue kinds (D101).
`schema/kinds.json` names them and the four written kinds, a folder it does not
list fails the build, and the import takes a catalogue folder's name as the
kind. **No descriptor is written.** No label is shared by all missions or all assets, so a
kind-wide list of card facts does not work for them: each entry carries a
`card` list of fact keys instead (TA §contracts/curated-files), and the import
holds the names of the fields it reads.

### 3. The check at build time

The proposal is one JSON Schema per kind, over a shared schema for what every
entry has, followed by a cross-file check that a schema cannot express.

As built (D101) there are two shared schemas, one for catalogue entries and one
for written pieces. The shared part of an entry, its sources, facts, `checked`
and relations, is TA §contracts/curated-files, "The entry as a file". `checked` replaces the
mock-up's `v` flag, which a script can set without any check:
`species-data.js` sets `v: true` on every species it builds, and
`atlas-places-data.js` derives it from the absence of a `sample` mark. A reader
sees the date (D42).

Sourced means per fact in the catalogue and per piece in writing (D83): each
fact of an entry names its source, and a written piece carries one source list
with its review record as the proof. The files are the only home of what has
moved: missions, assets, organizations, places, species, the picture and
graphics records and the glossary (D84, D101). The converter from the mock-up
and `_schema/external-ids.json` are removed. Every fact of a catalogue file names a source (release check,
2026-12-26).

The schemas as built reject a field they do not list. The shared entry is
split, so that a place asks for no `type`, `status` or `years`; the place,
organization and species shapes are TA §contracts/curated-files.

**Dates.** Every mission and asset carries a start year and an end year, and the
timeline shows them at year precision (D91). The schemas hold `start_year` and
`end_year` as `{year, sources}`, the end `null` for an entry still running
(D101), or an `end_year_unknown` with its reason where no source gives it
(D107). Every mission and asset file carries a start year, and a release asks
for both. A place with no position says why (`no_position`, D108). What is left open (O106, O107) is TA
§contracts/curated-files, "Dates".

Prose (the lede, the overview, a story's beats) is sourced by the entry's
source list and reviewed by a person. A schema cannot tell whether a
sentence is supported.

The cross-file check fails the build when:

- a file name and its `id` differ, or an id repeats within a kind;
- a relation names a record that does not exist, or a pair of kinds the
  relation does not allow;
- a fact has no source, or a source id that the file does not list (D11);
- a reference to a fact key does not resolve;
- a picture id has no credit record (RFC-007);
- an entry is marked unverified or sample.

What a release refuses beyond the build (D98, D99, D83) is TA
§contracts/curated-files, "What the checks ask": while the site is built, pages
show unsourced entries. As built (run, step 2; D101) the check is a separate
script, `scripts/content_check.py`, with the Python `jsonschema` library of the
platform's environment. The web build does not run the script. It validates
each file against the same schemas with Ajv (D81; RFC-015 §1) and checks that
the id is the file's name, that a relation is in the vocabulary and that a
target of a kind that has files exists; it does not check sources. The script
has a `--no-source-check` switch, and without it refuses what a release refuses;
it resolves `pic` and `gallery` against `pictures.json` and, for a species,
`graphics.json`.

**What the check does not catch.** A renamed fact key fails only where
something refers to it, and today only `card` does: 22 of the 32 assets have an
empty one, and on every entry the facts outside `card` can be renamed with no
fault. It does not require `checked`, does not fetch a source or read one
against its fact, and does not check story art or video addresses. It does not
reject a relation stated twice in one file; the import does.

The import does not validate a second time: it runs from the same commit
(rule 5) and fails when a key it reads is missing.

The mock-up's faults, and what rules each out:

| Fault in the mock-up | What rules it out |
|---|---|
| Two lists of organizations: `ORGS` in `assets-data.js` holds keys and colours, `ORG_ITEMS` in `orgs-data.js` the entries, and a key can lack an entry (`uaf`, O98) | One organization file holds its colour, short name and facts, and every operator gets one (D40). An organization that operates is a relation to that file; a relation to a missing file fails. A person who operated is named on the entry, with sources (D263) |
| Two record sets for places: `places-data.js` and the list `atlas-places-data.js` builds from it, plus five places named there with no record | One file per place. The catalogue is read from the files. A place with no file does not exist |
| A species card reads a place's figure by its label and drops the row without an error when the label is renamed | Facts have keys. A species owns its figures or references `(place, key)`, and a missing key fails |
| An operator given as a key into a second list | As the first row |
| An asset lists missions by name: 19 names, 6 of which match a mission | A mission lists its assets; the asset's side is derived. A name with no entry is a fact of the asset, shown as text |
| A link written as a mock-up page address (`?place=cocos`, `vessels.html?id=argo-float`) | Relations name `(kind, id)`; addresses are made by the build |

### 4. Relations

Each entry has one list of relations. A relation is stored on one side, in
one direction, and the build derives the other side. Nothing is written
twice.

| Relation | From, to | Extra | Seen in the mock-up as | Imported |
|---|---|---|---|---|
| `operated_by` | asset to organization | | `asset.org` | Yes |
| `run_by` | mission to organization | wording shown instead of the name | `mission.org`, `mission.orgs`, `runBy` | Yes |
| `used` | mission to asset | | `mission.assets` | Yes |
| `carried_by` | asset to asset | note | `aboard`, `aboardNote` | Yes |
| `dived_at` | asset to place | date | `place.dives` | Yes |
| `visited` | mission to place | date | not in the data; route 8 of TA needs it | Yes |
| `lives_at` | species to place | | the place a species card reads | Yes |
| `about` | feature article to place or species | | the article keyed by its place id; `species.articles` | No |
| `explains` | science article to any entry | | `place.science`; a science article's `atlas` | No |
| `see_also` | any entry to any entry or page | link text | `place.related` | No |

A mission's places are this relation, `visited`, and not a `places[]` field
on the mission. A relation is stored once, on one side, with the other
derived; a field would be a second form of link beside the one list, and
`visited` carries a date that a list of ids cannot. The pass's findings on
RFC-002 and RFC-017 propose the field, and TA §contracts/open-points lists
the choice as open.

`partnered` organizations, where `mission.orgs` means something other than
running the mission, are not distinguished by the data and are not given a
relation of their own.

The vocabulary is one data file, `schema/relations.json` (built, with
the ten relations above): for each relation its name, the kinds it joins, its
two display phrases (one per direction) and whether it is imported. A relation
is imported when a query reads it. This is the answer this RFC proposes to
OQ-43. Adding one relation to the file validates with no change to code (run,
step 2).

A `mission.pic` or `organization.pic` is a choice of picture, not a relation:
it names a picture credit record, not an asset.

Three things the run leaves open:

- the vocabulary has **no relation from a place to a region**, which route 8
  and an event's `place_id` need (TA §contracts/curated-import);
- **a date is not part of a relation's key**, so the same relation cannot be
  stated twice between two records, such as two dives of one asset at one
  place;
- the build shows only an entry's own relations: the inverse phrases are read
  by nothing yet.

### 5. The import of keys

The mechanism is a command of the extension, `curated-import`, registered
through `cli_commands` (`extensions.py:220`; the platform's command line
dispatches it, `cli.py:3295-3299`). It is built and run (step 5). Its rules,
what it writes and how it verifies are TA §contracts/curated-import.

Platform references are read at commit `d518d9317`, with paths relative to
the platform's package.

It reads no kind by name: a folder is a kind, and a new relation reaches it
through the vocabulary.

### 6. The id authority

**Our address stays forever** (D41). The file's slug is the key and the
address (TA §contracts/curated-import, rule 6), and stays so when the platform
gains a kind for a curated record. The platform's id is then a second key
stored beside the entry: an optional field of the file, `platform_id` (the name
is proposed here). No relation and no address changes, which is what ADR-033
states of the later move. A column in `ocean_curated_record` is added when a
query reads the id, and not before. TA §contracts/atlas-id, which gives a
platform object the platform's id, then holds for objects Bathys does not
author.

### 7. Verification status and correction history (OQ-50)

- **Events** keep them in extension tables: `ocean_event_status` and
  `ocean_correction`, which TA §contracts/data-dictionary holds. No platform
  change is needed.
- **Curated entries** keep the `checked` field in the file. No page shows
  it, and none lists corrections; the history is
  the public repository's (D42). TA §contracts/curated-files keeps an optional
  `corrections` list in the file; no page shows it, and nothing of it reaches
  the rows.

An entry that loses a source fails the release build (D99), and the writer finds
it another source: nothing added to the mock-up is dropped (D11), the facts of
D104 apart.

### 8. Modularity

**A new entry.** Write one file in the kind's folder, with its sources and
relations; where it names an operator that has no file, write that
organization's file too (D40); add its pictures and their credit records; run
the build's check;
commit. The next deployment builds the page, adds it to the catalogue and
the search index and imports its keys. No code changes.

**A new kind.** Add its folder, its schema and its descriptor, and add to
the vocabulary the relations that join it. Record the kind in BA-00, IA and
TA. The catalogue page, the entry page at `/atlas/{kind}/{id}`, the check,
the search index and the import read the descriptor, so none of them
changes, and `ocean_curated_record` needs no migration.

**A new relation.** Add one item to the vocabulary and use it in files. No
code and no migration, unless a page or a route is to read it in a new way.

What does need code: a panel behaviour that no tab or tile expresses (ADR-006
names this cost); a new query and its route (RFC-002); a key that
`ocean_curated_record` has no column for.

### 9. Science sections and science articles

Science is an encyclopedia of science sections, each opened by its 101, holding
science articles (D60, D61). Each is an authored JSON file in the web
repository with its own schema, checked at build time like an entry and never
imported: no query reads them. Both are written kinds of `schema/kinds.json`
(D101), with 10 section files and 48 article files. The file name equals the id. The two shapes,
with what is built and what is proposed, are TA §contracts/curated-files,
"Science section" and "Science article".

Why the files differ from the mock-up's:

- sources take the entry's shape and sit in the file, so that one check reads
  every kind and a source is not edited in a list shared by all articles;
- `checked` is the entry's `{on, by}`, so that a date on a page means one thing;
- links name a `(kind, id)` or a data view's id, so that an address can change
  without a file changing;
- a figure is data: an explainer is a picture with its marks and keys, a
  diagram or instrument names a component. The mock-up holds some as code.

**Relations (D62, D63).** A science article states the entries it explains
(`explains`, §4), and each entry's page derives the way back, so neither side
is written twice. It states the glossary terms and science articles it leads
to, which the check resolves. It states the data views where its subject is
seen; each data view derives from those statements the science article that
explains it, for the plain link beside its figure and the Lens note.

The cross-file check also fails when a section lists a science article with no
file or a science article names a section that does not list it, and when a
term, science article, entry or view it names does not exist. A science
article with a source missing fails as an entry does (D11).

## Alternatives considered

**The schema language**

- **TypeScript types with a runtime validator.** Set aside because the
  descriptor and the import are read by Python too, and a schema written as
  code is readable by one side only.
- **Python models that generate the schema.** Set aside because authored
  files and their check belong to the web build, which then depends on the
  Python package to build a page (TA §components/web-app: the web app imports
  neither the platform nor the extension).
- **No schema, a hand-written check.** Set aside because each kind then
  needs code, which defeats adding a kind as data.

**The id when the platform gains a kind**

- **The platform id replaces the slug.** Set aside by D41: keys, relations and
  addresses would change, and the writer would not choose the ids.
- **The platform takes the slug as the record's natural key.** One id in both
  places. Not relied on: the platform's design is not built (not verified), and
  D41 holds without it.

**The layout**

- **One file per kind, as the mock-up has.** Set aside because every entry's
  change then touches one long file, and a file name cannot be the id.

**Relations**

- **A field per relation on each kind, as the mock-up has.** Set aside
  because each new relation changes a schema, a template and the import.

**The import mechanism**

- **The platform's importer seam** (`DbModule.importers`,
  `extensions.py:175`, run by `db import --from-files`). Set aside on a
  reading: it moves a file store into rows at a cut-over. Its contract is an
  idempotent insert with a verification (`db/importers/__init__.py:37-50`),
  not a reconcile with deletions; the command runs the platform's own
  importers first unless one is named (`db/importers/__init__.py:53-72`), and
  it exits with a failure on any file under the folder that no importer
  claims (`db/cli_handlers.py:253-300`). A content tree fits it only by
  claiming every file.
- **The platform's content types.** An extension can register one
  (`extensions.py:253`). Set aside because the corpus writer refuses a
  document of a type it has no version policy for, and names two
  (`db/corpus_writer.py:806`, `:818-821`), and because these items are text
  documents that run through a pipeline, while rows of keys are not.
- **An import when the server starts** (`server_started`). Set aside because
  a failed import then surfaces in a running site, and several processes
  would import at once.
- **No import; the routes read the files.** Set aside because the owner
  decided on tables, and a join with data needs rows.

## Trade-offs

- One source list per entry and source ids per fact are more work to write
  than the mock-up's link list, and every entry has to be converted.
- The import replaces all curated rows each time. At a few hundred records
  this is cheap; at many thousands it may not be.
- A generic catalogue template limits what one kind can do differently.
- The check proves that a fact names a source, not that the source says it.
- A key derived from a mission's title can look like a secret to a scanner:
  the spike's scan reported seven such keys in the asset files, all false
  (step 2).

## Open questions

1. Whether a heatwave, a float and an institute are places. Open: O50.
2. Where a place's position, footprint or track comes from: the mock-up's
   place records hold no coordinates, only a pin key for the mock globe.
   RFC-010 owns the Globe's record; this model has to hold it.
3. Whether an organization ashore is a place entry as well, or the
   organization's own file with a position (RFC-010 §3 puts organizations on
   the Globe).
4. Whether geometry needs a spatial database extension (RFC-010).
5. Which sub-kind a partnership and a person carry as organizations (§1; no
   register number).
6. What sources a science section's 101 and a glossary definition need, which
   D83 does not name (TA §contracts/open-points). A source list per file is
   enough for a written piece (D83).
7. Whether the free-text `years` stays beside `start_year` and `end_year`
   (O106), and what a place's timeline lists from the two years (O107).
8. The relation from a place to a region, and a date in a relation's key (§4).
9. Whether a kind's descriptor is still wanted now that the card's facts are
   named per entry (§2).

## Closing evidence

From the spike this RFC needs one thing above the rest: the missions and
assets carried with `sources` per fact (TA §contracts/curated-files), so that
a missing source fails the release check. RFC-017 step 2 tests this.

At the spike (RFC-017), with missions and assets carried end to end:

- the 11 missions and 32 assets of the mock-up as files that pass the
  schemas and the cross-file check, with the number of facts that had no
  source;
- a build that fails on each of: a missing source, a relation to no file, a
  renamed fact key;
- the import run twice with the same rows; a deleted file gone from the rows;
  an altered row detected by the verification;
- the commit of the build and of the rows reported as the same by route 17;
- every operator named by an asset or a mission resolved to an organization
  file, or the ones still missing listed (D40);
- one read route joining a mission to stored data, and its page calling it;
- one relation added to the vocabulary with no change to code.

What the run gave (RFC-017, results): the 43 files with no schema error, two
unresolved references, both to `intl` (since removed, D82), so that line failed; 164 of 164
facts with no source of their own; the three planted faults each exiting
non-zero, the renamed key with the limit of §3; the import twice with no
change, a deleted file gone and an altered row detected; the two commits equal;
and route 8 with its page on test data. The operators' files were not written at that run; 24 organization files
exist since, and `uaf` has none (O98).

On 2026-12-26 the release check finds no missing source, position or year in any catalogue file, and reports 7
faults, each a feature article with no recorded review.

The spike does not exercise real places, so position and geometry stay unproven
until the gate of part 1, the static site, which builds the Atlas with its
five catalogues: every entry of the mock-up passes the check there, with a
source for every fact.

## How this closes

- ADR: the kinds, the relation vocabulary, the file layout, the schemas and
  the cross-file check (OQ-14, OQ-43).
- ADR: the import command and its verification.
- ADR, with OQ-49: verification status and correction history (OQ-50).
- The ADR of the import records the id authority (D41).

## Links

- [TA §contracts](../adr/BA_TA.md)
- [BA-04 §13.4 and §21](../concept/BA-04-technical-architecture.md)

- [Review of the platform's RFC-141](../research/2026-12-23-rfc-141-review.md)

## Changelog

- v0.15 · 2027-01-01 · References repointed: ADR-033 supersedes ADR-014. No decision changes.
- v0.14 · 2026-12-31 · No page shows the day an entry was checked (owner).
- v0.13 · 2026-12-28 · A person may be the operator of an asset or a mission: `person_operators`, with sources, no
  file and no page (D263).
- v0.12 · 2026-12-26 · The schemas and the vocabulary move from `content/_schema/` to `schema/` (RFC-019,
  slice 2).
- v0.11 · 2026-12-26 · ADR-019 records the layout, the two families and the release; the rest stays open. Every
  catalogue fact names a source; `end_year_unknown` and `no_position` (D107, D108).
- v0.10 · 2026-12-25 · The model as built (D101): two families, `kinds.json`, nine new kinds, years as `{year,
  sources}`,
  the converter and `external-ids.json` gone; a release refuses what a build shows (D98, D99). Open: the descriptor,
  the region relation, O106, O107.
- v0.9 · 2026-12-25 · Missions and assets carry a start and an end year (D91); twelve stories, Cousteau as feature
  articles (D90). Open: O106, O107.
- v0.8 · 2026-12-25 · Consolidation (D82 to D85): a mission names an operator or
  says why it has none; sourced is per fact in the catalogue and per piece in
  writing, which closes the question on source lists; the files are the only
  home of the 43 entries. The copies of the entry's fields and of the import's
  behaviour are replaced by citations of TA.
- v0.7 · 2026-12-25 · The shapes of the science section and the science article
  are TA §contracts/curated-files (TA v0.14, D60 to D63), as are the place,
  organization and species shapes and the split of the shared entry; this RFC
  cites them. `content/place/` is not in the tree. Open question 6, the cases
  table's columns, is settled by the science-article recipe and replaced by the
  source question (D11).
- v0.6 · 2026-12-25 · The web build validates each file against its schema (D81). References repointed: ADR-013 and
  ADR-014 supersede ADR-003 and ADR-005 (D77, D79, D80).
- v0.5 · 2026-12-25 · The spike's findings (steps 2, 5 and 6): a `card` list
  per entry in place of descriptors, none written; the check as a separate
  script and what it does not catch; the vocabulary as built, with no relation
  from a place to a region and no date in the key; `pic` names a picture; the
  place schema and the split it needs; dates (O100); the import as built. D80
  and D79 do not touch this model.
- v0.4 · 2026-12-25 · The science section and the science article as kinds of
  authored file, their fields, and their relations to Atlas entries, glossary
  terms and data views (D60 to D63); `explains` replaces `explained_by`.
- v0.3 · 2026-12-25 · Every operator is an organization entry, with what that
  does to the kind and its schema (D40); our address stays forever and the
  platform's id is a second key (D41); the file carries `checked`, the page
  shows its date and no list of corrections (D42); the first six stories and
  six feature articles (D38, D39); questions on O51, O52 and O53 closed.
- v0.2 · 2026-12-24 · A missing source fails the build and nothing is dropped (D11); person and event cited (D6); a mission's places are the relation `visited`; events as places marked open (O50); open questions cite O50 to O53; what the spike must test; closing slices named (D20).
- v0.1 · 2026-12-24 · First draft, in the definition pass.
