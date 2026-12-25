# After the pilot

> A plan for the owner to correct, 25 December 2026. It says what follows the spike (RFC-017), in what order, and
> where the two streams of work, the pilot and the content, become one. It decides nothing by itself: each choice
> it rests on is in the [register](2026-12-24-owner-decisions.md) or is listed at the end as open.

## Where the pilot leaves us

Every step of the spike that can run has run. Twelve pass. One failed on a point only the owner could settle (the
operator "International partners"; settled since, D82). One fails outright: the platform cannot draw a picture for an event, and
Bathys draws its own (D79). One waits: scheduled jobs, until the platform's change lands on the branch Bathys is
pinned to (D77); until then jobs are run by hand (D80).

What exists and is kept (D23): the extension in `ocean/` with six migrations, nine routes and 50 extension tests;
the web app in `web/` that prerenders an Atlas entry from a data file, with 10 web tests; 43 entries as data files in
`content/`, checked by a script; a local stack in `stack/`. The toolchain exists: make targets and CI, six workflows
green on commit `2aa760c` ([findings](findings/toolchain-2.md)). What does not exist: any page of the app that looks
like the mock-up.

## The order

### 0. Close the pilot in the documents

The writing is done: the spike's findings are in the technical reference and the RFCs, RFC-017 is closed into
ADR-015 with its results table, and one independent read of the whole set has been made. It judged the set not ready
to build from. Two things are left: the pass that answers that read, and the owner's sign-off of the
[scope note](2026-12-25-v1-scope.md), the last step before building. The RFCs other than RFC-017 stay open until the
part that produces their evidence.

### 1. The toolchain

Done, in commit `73d79aa` and completed in `2aa760c`: make targets for the extension's tests, the web app's lint,
type check, tests and build, the content check and the stack; format and lint of the Python code and a secret scan
(D88); CI that calls them, the content workflow among them. The web build validates each data file against its
schema. What is not in it: a Lighthouse target and a type check of the Python code
([findings](findings/toolchain-2.md)).

### 2. Part 1, the static site

Where the two streams become one. Today the content lives in the mock-up's script files and the app renders one
plain page. Part 1 moves both:

- **Content becomes files.** The 43 mission and asset entries already are, and the files are their only home (D84).
  Science articles, stories and feature articles move from the mock-up's scripts into `content/` at the start of Part
  1, in one scripted step (D84), each kind with its schema. From that day a writer's agent and the app work on the
  same file. When organizations, places and species move is open (O102).
- **The app becomes the site.** The shell, Home, the Atlas with its catalogues and entry pages, feature articles,
  Science on its three levels with the Lens, Stories, search, Sources, Credits, Colophon and Library, each built
  against its visual contract and checked against the mock-up page it replaces.
- **Done when:** as [RFC-016](../rfc/RFC-016-development-and-operations.md) §7 defines a done part.

The content stream does not wait for this. It keeps producing written pieces in the mock-up's shape until they
move.

### 3. Part 2, the data side

- **Rights first.** The terms of each dataset are read and written down before its data is shown (D19): the sea
  surface temperature record first, since every map and every heatwave rests on it.
- **The record since 1981** (D31): about 16,000 days. At the pilot's rates that is about 11 hours to fetch and
  store one at a time and about 26 GB of source files. For temperature alone the tiles are about 9 GB and the value
  and error grids, uncompressed, about 66 GB, so the grids need the compression RFC-011 asks for. The anomaly's
  tiles and grid come on top and their size is not measured ([RFC-011](../rfc/RFC-011-tiles.md) §4).
- **Heatwaves and events**, on both baselines (D37, D59); Pulse and its strip; the place timeline with real dates;
  floats, currents, chlorophyll and protected areas, each when its terms are read.
- **The event's picture and preview tags**, drawn by the extension (D79).
- **Scheduled jobs** move to the platform's worker when it exists; until then an initial load and runs by hand
  (D80).

### 4. Part 3, the Globe

The real engine with its layers, its places and its card, on the tiles Part 2 serves. Last because it depends on
both parts and is the largest unknown on a phone.

### Alongside all of it: the content

| Kind | Have | V1 | The gap | Written today in | Day the file becomes the only source |
|---|---|---|---|---|---|
| Science articles | 8, all reviewed | 30 to 50 | 22 to 42 to write, up to three generated pictures each (D66); 3 sections lack their 101 | the mock-up's scripts | start of Part 1 (D84) |
| Stories | 6 reviewed | 18 (D38) | 12 more, or a smaller number the owner sets; Cousteau has none | the mock-up's scripts | start of Part 1 (D84) |
| Feature articles | 8 | not fixed | wrecks and places need the recipe revised | the mock-up's scripts | start of Part 1 (D84) |
| Catalogue entries | 43 as files (missions and assets) | every kind | a source on every fact; dates on every entry; organizations, places, species as files | missions and assets in their files; the other kinds in the mock-up | 2026-12-25 for the 43 (D84); the rest open (O102) |
| Other | | | the Library's links sorted; group introductions; a Lens note on every page | the mock-up | not set |

One loop makes each piece: a writer's agent from the recipe, an independent review, the review applied word for
word, a second pass on what changed. Two things were learned that the plan must carry: no draft has passed its
first review, and a picture's brief is reviewed before the picture is made.

### A gap: nothing enforces the source rule yet

The independent read called this the largest unstated risk. The owner's rule is that a missing source fails the
build (D11), and sourced means per fact in the catalogue and per piece in writing (D83). Nothing enforces it today:

- `make content-check` and the Content workflow run the check with its source check off.
- With it on, 164 of 164 facts and three assets carry no source ([findings](findings/spike-step-2.md)).
- The converter from the mock-up is retired for the 43 entries (D84), but its script is still in the tree and
  rewrites the mission and asset files if run.

**Proposed, not decided:** the sourcing of every fact as a named piece of work with an owner, after which the source
check is turned on, and not left to the build of Part 1.

### Before release

Accessibility and performance against the visual contracts' targets; every licence and credit audited; the
deployment, which lives outside this repository; the final design critique.

## Open, for the owner

1. **The order.** This plan keeps Parts 1, 2 and 3 in the order of D20. The alternative is to start Part 2's long
   load of the record in the background as soon as its terms are read.
2. **The web toolchain's audit findings** (O101: the register names 7; after the toolchain's installs there are 10,
   3 critical): accept for a build-time tool, or move to the new major versions now, before Part 1 builds on the old
   ones.
3. **How many stories V1 needs.** Eighteen was set (D38) before the gate existed, and not every subject tried has
   passed it.
4. **Who reads the dataset terms,** and what is done if a provider's terms forbid redistribution of tiles (O99 for
   the temperature record).
5. **The source rule:** who sources the facts, and when the source check is turned on (the gap above). The cut-over
   for the 43 entries and for the written pieces is decided (D84); for the other kinds it is open (O102).

Decisions the first weeks need:

| # | Question | Needed by |
|---|---|---|
| 6 | Decided (D82): the two missions name no operator. Left of O98: the entry for `uaf`, and whether `cameron` is the person or the partnership | The organization files of Part 1 |
| 7 | Whether days are added to mission and asset files by hand or derived (O100) | The place timeline; the files of Part 1 |
| 8 | Whether a preview address is public while entries are unsourced | The first preview of Part 1 |
| 9 | Three new dependencies, each needing approval: a chart library, a library for the picture variants, the translation library (TA proposes Paraglide-js) | Part 1 |
| 10 | A type check tool for the Python code (format and lint are decided, D88) | The next extension work |
| 11 | Who makes the daily runs by hand, and whether release waits for platform issue 2836: without a run, by hand or scheduled, a daily value reads "late" within days (RFC-001 §6) | Part 2; the release |
| 12 | Where the fetched third-party pictures (D24) live for CI | The first build of Part 1 in CI that shows them |
| 13 | What Part 1's dataset file is: `datasets.json` comes from an export command of the extension, and Part 1 needs no platform | Sources and Credits |
| 14 | Whether the Science Lens matches its terms in the browser or at build (RFC-015) | The Lens |
| 15 | The grid format, the colour ramp and how the anomaly is rendered (RFC-011) | Before the load of the record |
| 16 | The web server at deployment: everything ran on Caddy, and TA proposes nginx | Before release |
| 17 | A tag for the pinned platform commit, which sits on a branch others rewrite | Now; the pin can be lost |

## Not covered

Effort and dates: nothing here is estimated. The deployment. What the Globe costs on a phone: unmeasured. Whether
the platform's scheduled jobs arrive before Part 2 needs them.

## Changelog

- 2026-12-25 · Consolidation (D81 to D88): the toolchain is done (commits `73d79aa` and `2aa760c`); the installs
  once open are approved (D81, D88); O98's two missions are closed (D82); when each kind of content moves to files
  (D84); what is sourced (D83).
- 2026-12-25 · Brought to the day's state after an independent read: the toolchain exists; step 0; the tile figures
  are temperature's; "done" is RFC-016's (D20); the content counts; the unenforced source rule (D11) as a gap; the
  decisions of the first weeks. The installs once listed as open were approved (D81).
