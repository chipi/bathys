# After the pilot

> A plan for the owner to correct, 25 December 2026. It says what follows the spike (RFC-017), in what order, and
> where the two streams of work, the pilot and the content, become one. It decides nothing by itself: each choice
> it rests on is in the [register](2026-12-24-owner-decisions.md) or is listed at the end as open.

## Where the pilot leaves us

Every step of the spike that can run has run. Twelve pass. One fails on a point only the owner can settle (the
operator "International partners", O98). One fails outright: the platform cannot draw a picture for an event, and
Bathys draws its own (D79). One waits: scheduled jobs, until the platform's change lands on the branch Bathys is
pinned to (D77); until then jobs are run by hand (D80).

What exists and is kept (D23): the extension in `ocean/` with six migrations, nine routes and 49 tests; the web app in `web/` that prerenders an Atlas entry from a data file; 43 entries as data files with a
checker in `content/`; a local stack in `stack/`. What does not exist: a make target or a CI job for any of it, a
lint or type check for the app, any page of the app that looks like the mock-up.

## The order

### 0. Close the pilot in the documents

Before any building. Three passes, each smaller than the last.

1. **Fold the findings in.** About forty points from the eight findings notes go into the technical reference and
   the RFCs that own them (running now: the reference and the content model first, then RFC-001, 002, 011, 015
   and 016).
2. **Close what the pilot settled.** An RFC closes at the gate that produces its evidence. RFC-017 closes into an
   ADR with its results table. RFC-016 closes on the pin and the layout. RFC-004, RFC-015, RFC-002 and RFC-011
   gain their first evidence and stay open until Part 1 or Part 2 produces the rest.
3. **One independent read of the whole set** by the advisor, as after the first writing, now that the documents
   describe things that ran.

Then the scope note is signed off: the last step before building.

### 1. The toolchain

One week of work nobody sees, and the thing that makes every later step checkable. `make` targets for the
extension's tests, the app's build, the content check and the stack; CI that calls those targets and nothing else;
a lint and a type check for the app; the content check run by the app's build, so a bad file fails it. It needs
the owner's word on a handful of installs (below).

### 2. Part 1, the static site

Where the two streams become one. Today the content lives in the mock-up's script files and the app renders one
plain page. Part 1 moves both:

- **Content becomes files.** Science articles, stories, feature articles and every catalogue entry move from the
  mock-up's scripts into `content/`, each kind with its schema. The recipes change one line: where the writer's
  file goes. From that day a writer's agent and the app work on the same file.
- **The app becomes the site.** The shell, Home, the Atlas with its catalogues and entry pages, feature articles,
  Science on its three levels with the Lens, Stories, search, Sources, Credits, Colophon and Library, each built
  against its visual contract and checked against the mock-up page it replaces.
- **Done when** every mock-up page that needs no live data has its twin in the app, the build fails on a bad
  file, and the site is served from a preview address.

The content stream does not wait for this. It keeps producing in the mock-up's shape until the files move, and
the move is a script, as the 43 entries were.

### 3. Part 2, the data side

- **Rights first.** The terms of each dataset are read and written down before its data is shown (D19): the sea
  surface temperature record first, since every map and every heatwave rests on it.
- **The record since 1981** (D31): about 16,000 days. At the pilot's rates that is about 11 hours to fetch and
  store one at a time, about 26 GB of source files, and 9 GB of tiles; the value grids need the compression
  RFC-011 asks for, or they are 66 GB.
- **Heatwaves and events**, on both baselines (D37, D59); Pulse and its strip; the place timeline with real dates;
  floats, currents, chlorophyll and protected areas, each when its terms are read.
- **The event's picture and preview tags**, drawn by the extension (D79).
- **Scheduled jobs** move to the platform's worker when it exists; until then an initial load and runs by hand
  (D80).

### 4. Part 3, the Globe

The real engine with its layers, its places and its card, on the tiles Part 2 serves. Last because it depends on
both parts and is the largest unknown on a phone.

### Alongside all of it: the content

| Kind | Have | V1 | The gap |
|---|---|---|---|
| Science articles | 8, of which 5 reviewed | 30 to 50 | 22 to 42 to write; about 120 pictures; 3 sections lack their 101 |
| Stories | 6 reviewed | 18 | 12 more, or a smaller number the owner sets; Cousteau has none |
| Feature articles | 8 | not fixed | wrecks and places need the recipe revised |
| Catalogue entries | 43 as files | every kind | dates on every entry; organizations, places, species as files |
| Other | | | the Library's links sorted; group introductions; a Lens note on every page |

One loop makes each piece: a writer's agent from the recipe, an independent review, the review applied word for
word, a second pass on what changed. Two things were learned that the plan must carry: no draft has passed its
first review, and a picture's brief is reviewed before the picture is made.

### Before release

Accessibility and performance against the visual contracts' targets; every licence and credit audited; the
deployment, which lives outside this repository; the final design critique.

## Open, for the owner

1. **The order.** This plan puts the toolchain before Part 1 and keeps Parts 1, 2 and 3 in the order of D20. The
   alternative is to start Part 2's long load of the record in the background as soon as its terms are read.
2. **Installs the toolchain needs:** a linter and a formatter for the app, its type checker and Node's type
   definitions, a schema validator the build can call, a test runner for the app. Each needs the owner's word.
3. **The web toolchain's audit findings** (7, one critical): accept for a build-time tool, or move to the new
   major versions now, before Part 1 builds on the old ones.
4. **How many stories V1 needs.** Eighteen was set before the gate existed; four of the first ten subjects tried
   did not pass it.
5. **Dates on every entry:** written by hand per mission and asset, or left out of the timeline.
6. **Who reads the dataset terms,** and what is done if a provider's terms forbid redistribution of tiles.

## Not covered

Effort and dates: nothing here is estimated in weeks beyond the one sentence on the toolchain, which is a guess.
The deployment. What the Globe costs on a phone: unmeasured. Whether the platform's scheduled jobs arrive before
Part 2 needs them.
