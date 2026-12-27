# After the pilot

Replaced on 27 December 2026 by [To version 1](2026-12-27-to-version-one.md). Kept as it was written.

> A plan for the owner to correct, 25 December 2026. It says what follows the spike (RFC-017), in what order, and
> where the two streams of work, the pilot and the content, become one. It decides nothing by itself: each choice
> it rests on is in the [register](2026-12-24-owner-decisions.md) or is listed at the end as open.

## Where the pilot leaves us

Every step of the spike that can run has run. Twelve pass. One failed on a point only the owner could settle (the
operator "International partners"; settled since, D82). One fails outright: the platform cannot draw a picture for an
event, and Bathys draws its own (D79). One waits: scheduled jobs, until the platform's change lands on the branch
Bathys is pinned to (D77); until then jobs are run by hand (D80).

What exists and is kept (D23): the extension in `ocean/`; the web app in `web/` with Part 1's pages; the content in
`content/`, checked by a script; a local stack in `stack/`; make targets and CI. The Globe and Pulse are placeholder
pages.

## The order

### 0. Close the pilot in the documents: done

The spike's findings are in the technical reference and the RFCs, RFC-017 is closed into ADR-015, two independent reads
of the set have been made, a consolidation answered them ([findings](findings/r11-consolidation.md)), and the later
decisions are written in ([findings](findings/r13-decisions-into-documents.md),
[findings](findings/r14-part-1-into-documents.md)). The [scope note](2026-12-25-v1-scope.md) is signed (D97).

### 1. The toolchain: done

Done, in commit `73d79aa`, completed in `2aa760c`, and moved to the current major versions in `cb2ba98` (D89). What is
not in it: a Lighthouse target and a type check of the Python code ([findings](findings/toolchain-2.md)).

### 2. Part 1, the static site: its surfaces are built, and it is not done

| Slice | State on 2026-12-26 | Open in it |
|---|---|---|
| The shell, the split of the checks, the content moves (D84, D101) | Done | |
| The Atlas: index, five catalogues, a page per entry (`650d826`) | Done | Full-screen gallery, videos, "Here today", record counts, ocean and depth filters |
| Science, Stories, the feature articles (`1e0202a`) | Done | Picture zoom, the locator globe, one chart with no source |
| Home, the Sources pages, the release flag (`e6fa94f`) | Done | Home's globe picture; the list of datasets; 572 of 841 cited sources with no kind |
| Search (`5db4bf7`) | Done | Not tried on a phone (RFC-012) |
| Every fact sourced and reviewed (D83, D99, D106); years and positions (D91, D98, D107, D108) | Done | None the release check sees |
| The Science Lens (D5, `102ef95`) | Done | A note on every page (D43): 32 pages have none, 21 only behind the panel; RFC-015 question 6 |
| The release build (`make release-build`) | Exists, fails | 7 feature articles record no review |
| Pictures in a build from a clean checkout | Not started | No fetch command; the site's media folder holds no tracked file |

**Done when:** as [RFC-016](../rfc/RFC-016-development-and-operations.md) §7 defines a done part; that section holds
Part 1's state line by line.

### The release list

`make release-check` on 2026-12-26, its counts line:

```text
173 files, 317 facts, 441 links by id; faults: 7 (schema 0, reference 0, facts with no source 0, entries with no source 0, sample marks 0, values with no source 0, places with no 'where' 0, missing positions 0, missing years 0, missing scientific names 0, pieces not reviewed 7, pieces with no source 0, missing picture licence fields 0); source check on
```

The seven are the feature articles other than Grand Congloué. Their review findings are confirmed in their text (D109);
each review also asks for a change in a place record, a graphics record, a picture or an interface string
(Feature articles: the reviews on file, confirmed (kept with the content)). Five drawings are since corrected
(D117, commit `6393039`). The five corrected drawings: an independent check (kept with the content) passes three
with a note and fails two on one feature each: the gray whale plate's flukes and the marine iguana diagram's swimmer.
The sardine and hammerhead plates' edges and the hammerhead map's line style remain too.

### 3. Part 2, the data side

Running now: the raw files of the baseline years are being fetched (D94).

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

| Kind | Have | V1 | The gap | Written in |
|---|---|---|---|---|
| Science articles | 8 full and reviewed, 40 titles | 30 to 50 | 22 to 42 to write (D66); 3 sections lack their 101 | `content/` |
| Stories | 6 reviewed | 12 (D90) | 6 more, from subjects that pass the gate | `content/` |
| Feature articles | 8; 1 records its review | not fixed; Cousteau's material among them (D90) | Cousteau's articles; 7 reviews to record | `content/` |
| Catalogue entries | 95 files: 11 missions, 32 assets, 24 organizations, 21 places, 7 species | every kind | `uaf`'s file (O98) | `content/` |
| Pictures, graphics, glossary | 60, 55 and 40 records | | render pictures with no stated licence, not moved | `content/` |

One loop makes each piece: a writer's agent from the recipe, an independent review, the review applied word for word,
a second pass on what changed. No draft has passed its first review, and a picture's brief is reviewed before the
picture is made.

### Before release

Accessibility and performance against the visual contracts' targets; a real phone on a slow connection, which nothing
has been tried on; every licence and credit audited; the deployment, which lives outside this repository; the final
design critique.

## Open, for the owner

Only what is open after D118.

1. **Who reads the dataset terms,** and what is done if a provider's terms forbid passing its values on (O99 for the
   temperature record; D95 applies only where they allow it).
2. **Licences:** the five renders of ours with no stated licence, and the three vent positions taken from a source
   whose licence bars commercial use ([findings](findings/m2-migration.md)).
3. **Sources:** D11 admits a source of any kind, and the sourcing runs cite no wiki. Is a wiki enough where it is the
   only page?
4. **The glossary's review record** predates eight of its definitions (D116). Is it reviewed again?
5. **Pictures** are tracked nowhere the site reads them: are our own drawings committed (D24, D56), and where do the
   others live for CI?

6. **Drawings:** two corrected drawings fail their check (above). Are they corrected again (D117)?

7. **Lens notes:** D43 asks for a note on every page. The glossary has no term for what most of the 53 pages short
   of it are about: new terms, or a narrower rule?

Decisions the next weeks need:

| # | Question | Needed by |
|---|---|---|
| 8 | The entry for `uaf`, and whether `cameron` is the person or the partnership (O98) | The organization pages |
| 9 | Whether `years` stays beside the start and end years, and what a place's timeline lists (O106, O107) | The place timeline |
| 10 | Whether the Stories index keeps a Cousteau row (O105); the two forms of story and article (O42) | The Stories pages |
| 11 | Whether a heatwave, a float and an institute are places (O50, set aside) | The Atlas and the Globe |
| 12 | Two new dependencies, each needing approval: a library for the picture variants, the translation library | Part 1 and after V1 |
| 13 | A type check tool for the Python code | The next extension work |
| 14 | What Part 1's dataset file is: `datasets.json` comes from an export command of the extension | Sources and Credits |
| 15 | Who reviews the drafted prose of catalogue entries, which records no review (ADR-018) | The release |
| 16 | How a day's evidence reaches the page, which days are held, and the colour ramps (RFC-011) | The Globe and Pulse |
| 17 | What the baseline's thresholds keep and name as evidence (O104) | Before the baseline is computed |
| 18 | Pulse's globe picture (O108), the range controls (O110), observation records before 2020 (O109) | Part 2 |
| 19 | The second sea imagery set (O95); for V2, the depth of the past (O96, O97) | Part 3 and V2 |
| 20 | The web server at deployment: everything ran on Caddy, and TA proposes nginx | Before release |
| 21 | A tag for the pinned platform commit, which sits on a branch others rewrite | Now; the pin can be lost |

## Not covered

Effort and dates: nothing here is estimated. The deployment. What the Globe costs on a phone: unmeasured. Whether
the platform's scheduled jobs arrive before Part 2 needs them.

## Changelog

- 2026-12-26 · Part 1 slice by slice, the release check's counts, the baseline fetch running, and the open list trimmed
  to what D106 to D118 leave.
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
