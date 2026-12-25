# After the pilot

> A plan for the owner to correct, 25 December 2026. It says what follows the spike (RFC-017), in what order, and
> where the two streams of work, the pilot and the content, become one. It decides nothing by itself: each choice
> it rests on is in the [register](2026-12-24-owner-decisions.md) or is listed at the end as open.

## Where the pilot leaves us

Every step of the spike that can run has run. Twelve pass. One failed on a point only the owner could settle (the
operator "International partners"; settled since, D82). One fails outright: the platform cannot draw a picture for an event, and
Bathys draws its own (D79). One waits: scheduled jobs, until the platform's change lands on the branch Bathys is
pinned to (D77); until then jobs are run by hand (D80).

What exists and is kept (D23): the extension in `ocean/` with seven migrations; the web app in `web/` with the
site's shell and Atlas entry pages prerendered from data files; the data files in `content/`, checked by a script; a
local stack in `stack/`. The toolchain exists: make targets and CI. What does not exist: the site's surfaces as the
mock-up draws them.

## The order

### 0. Close the pilot in the documents: done

The spike's findings are in the technical reference and the RFCs, RFC-017 is closed into ADR-015 with its results
table, two independent reads of the set have been made, a consolidation answered them
([findings](findings/r11-consolidation.md)), and the later decisions are written in
([findings](findings/r13-decisions-into-documents.md)). The [scope note](2026-12-25-v1-scope.md) is signed (D97).
The RFCs other than RFC-017 stay open until the part that produces their evidence.

### 1. The toolchain: done

Done, in commit `73d79aa`, completed in `2aa760c`, and moved to the current major versions in `cb2ba98` (D89): make
targets for the extension's tests, the web app's lint, type check, tests and build, the content check and the stack;
format and lint of the Python code and a secret scan (D88); CI that calls them, the content workflow among them. The
web build validates each data file against its schema. What is not in it: a Lighthouse target and a type check of the
Python code ([findings](findings/toolchain-2.md)).

### 2. Part 1, the static site: started

Where the two streams become one.

| Step | Status |
|---|---|
| The shell: header, phone bar, footer and the mock-up's styles | Done |
| The checks split into catalogue entries and written pieces, nine kinds added (D101) | Done |
| First content move: organizations, picture records, graphics records, glossary ([findings](findings/m1-migration.md)) | Done |
| Second content move: places and species ([findings](findings/m2-migration.md)) | Done |
| Science articles, stories and feature articles move from the mock-up's scripts, in one step (D84) | Not started |
| Home, the Atlas catalogues, feature articles, Science with the Lens, Stories, search, Sources, Credits, Colophon, Library | Not started |
| Every fact sourced, with review (D99); positions before release (D98); start and end years (D91) | Not started |
| The release build | Does not exist; the release check does (TA §contracts/curated-files) |

While building, pages show unsourced entries and nothing is at a public address; a release build fails on any
unsourced fact (D99). **Done when:** as [RFC-016](../rfc/RFC-016-development-and-operations.md) §7 defines a done
part, the release build passing among its lines.

The content stream does not wait for this. It keeps producing written pieces in the mock-up's shape until they
move.

### 3. Part 2, the data side

- **Rights first.** The terms of each dataset are read and written down before its data is shown (D19): the sea
  surface temperature record first, since every map and every heatwave rests on it.
- **The days from 2020** (D93; the long record is V2): 2,551 days to 25 December 2026, about 1.7 hours to fetch and
  store one at a time and about 3.9 GB of source files at the pilot's rates ([RFC-011](../rfc/RFC-011-tiles.md) §4).
- **The baseline years, once** (D94, read by the coordinating session and confirmed by the owner): 1982 to 2020,
  about 9.5 hours and 22 GB of temporary files, reduced to the thresholds and not kept
  ([RFC-003](../rfc/RFC-003-observation-uncertainty.md) §4).
- **Day files, not tiles** (D95, D96; [ADR-016](../adr/ADR-016-day-file-and-static-ground-tiles.md)): one data file
  per day, coloured in the browser. The file and its route are built and the tile code is removed. The days held and
  a day's evidence are not designed.
- **Heatwaves and events** from 2020, on both baselines (D37, D59); Pulse and its strip; the place timeline with its
  years (D91); floats (a Globe layer off by default, D105), currents, chlorophyll and protected areas, each when its
  terms are read.
- **The event's picture and preview tags**, drawn by the extension (D79).
- **Runs are by hand** (D80, D92), with no timer of ours; the platform's worker takes the jobs when it exists (D77).

### 4. Part 3, the Globe

The real engine with its layers, its places and its card, on the ground tiles and the day files. Last because it
depends on both parts and is the largest unknown on a phone.

### Alongside all of it: the content

| Kind | Have | V1 | The gap | Written today in | Only source since |
|---|---|---|---|---|---|
| Science articles | 8, all reviewed | 30 to 50 | 22 to 42 to write, up to three generated pictures each (D66); 3 sections lack their 101 | the mock-up's scripts | at the start of Part 1's pages (D84) |
| Stories | 6 reviewed | 12 (D90) | 6 more, from subjects that pass the gate | the mock-up's scripts | the same |
| Feature articles | 8 | not fixed; Cousteau's material among them (D90) | Cousteau's articles; wrecks and places need the recipe revised | the mock-up's scripts | the same |
| Catalogue entries | 96 files: 11 missions, 32 assets, 24 organizations, 22 places, 7 species | every kind | a source on every fact; years on each mission and asset (D91); `uaf`'s file (O98) | `content/` | 2026-12-25 (D84, D101) |
| Pictures, graphics, glossary | 60, 53 and 40 records | | 2 graphics records and 5 render pictures not moved; licence addresses | `content/` | 2026-12-25 |
| Other | | | the Library's links sorted; group introductions; a Lens note on every page | the mock-up | not set |

One loop makes each piece: a writer's agent from the recipe, an independent review, the review applied word for
word, a second pass on what changed. Two things were learned that the plan must carry: no draft has passed its
first review, and a picture's brief is reviewed before the picture is made.

### The source rule

A missing source does not fail the build while Part 1 is built; it fails the release build (D99). The release check
refuses it today and no make target or workflow runs that check: with it on, 321 of 321 facts carry no source
([findings](findings/m2-migration.md)). The facts are sourced in the files, in parallel with review (D84, D99).

### Before release

Accessibility and performance against the visual contracts' targets; every licence and credit audited; the
deployment, which lives outside this repository; the final design critique.

## Open, for the owner

Only what is open after D82 to D105.

1. **Who reads the dataset terms,** and what is done if a provider's terms forbid passing its values on (O99 for
   the temperature record; D95 applies only where they allow it).
2. **Licences:** the five renders of ours with no stated licence, and the three vent positions taken from a source
   whose licence bars commercial use ([findings](findings/m2-migration.md)).

Decisions the next weeks need:

| # | Question | Needed by |
|---|---|---|
| 3 | The entry for `uaf`, and whether `cameron` is the person or the partnership (O98) | The organization pages of Part 1 |
| 4 | Whether `years` stays beside the start and end years, and what a place's timeline lists (O106, O107) | The place timeline |
| 5 | Three new dependencies, each needing approval: a chart library, a library for the picture variants, the translation library (TA proposes Paraglide-js) | Part 1 |
| 6 | A type check tool for the Python code (format and lint are decided, D88) | The next extension work |
| 7 | Where the fetched third-party pictures (D24) live for CI | The first build of Part 1 in CI that shows them |
| 8 | What Part 1's dataset file is: `datasets.json` comes from an export command of the extension, and Part 1 needs no platform | Sources and Credits |
| 9 | Whether the Science Lens matches its terms in the browser or at build (RFC-015) | The Lens |
| 10 | Whether the Stories index keeps a Cousteau row (O105) | The Stories pages |
| 11 | Who reviews the drafted prose of catalogue entries, which records no review (ADR-018) | The release |
| 12 | How a day's evidence reaches the page, which days are held, and the colour ramps (RFC-011) | The Globe and Pulse |
| 13 | What the baseline's thresholds keep and name as evidence (O104) | Before the baseline fetch |
| 14 | Pulse's globe picture (O108), the range controls (O110), observation records before 2020 (O109) | Part 2 |
| 15 | The web server at deployment: everything ran on Caddy, and TA proposes nginx | Before release |
| 16 | A tag for the pinned platform commit, which sits on a branch others rewrite | Now; the pin can be lost |

## Not covered

Effort and dates: nothing here is estimated. The deployment. What the Globe costs on a phone: unmeasured. Whether
the platform's scheduled jobs arrive before Part 2 needs them.

## Changelog

- 2026-12-25 · D94 to D105: the scope signed (D97); Part 1 started, with the shell, the split of the checks and both
  content moves done; the source rule decided (D99); day files built and tiles removed (D96); the open list trimmed.
- 2026-12-25 · D89 to D95: steps 0 and 1 shown done, the sign-off apart; Part 2 loads from 2020 with the baseline
  years once (D93, D94) and makes day files (D95); runs by hand (D92); twelve stories (D90); years on entries (D91);
  the open list holds only what is still open.
- 2026-12-25 · Consolidation (D81 to D88): the toolchain is done (commits `73d79aa` and `2aa760c`); the installs
  once open are approved (D81, D88); O98's two missions are closed (D82); when each kind of content moves to files
  (D84); what is sourced (D83).
- 2026-12-25 · Brought to the day's state after an independent read: the toolchain exists; step 0; the tile figures
  are temperature's; "done" is RFC-016's (D20); the content counts; the unenforced source rule (D11) as a gap; the
  decisions of the first weeks. The installs once listed as open were approved (D81).
