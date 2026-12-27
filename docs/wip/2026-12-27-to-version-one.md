# To version 1: two streams, one meeting point

> The plan as of 27 December 2026, after the content moved out of this repository (ADR-020). It replaces
> [After the pilot](2026-12-25-after-the-pilot.md), which is kept as it was written. Each choice it rests on is in
> the [register](2026-12-24-owner-decisions.md).

## Where we are

The site runs on one machine from `make serve`, with data refreshed by hand once a day. Every surface of the
mock-up is built: Home, the Atlas, Science, Stories, Pulse, the Sources pages, Search, the Science Lens and the
Globe with its layers, time bar and place panel. Heatwaves are detected and shown in three layers: the share of the
ocean, the strong areas, and each place's own state. The content lives in private repositories, a release build
names the pair it is built from, and a silent job checks the real content after every push.

| Content | Have | Version 1 |
|---|---|---|
| Stories | 12, reviewed | 12 |
| Science articles | 30 written and reviewed, 36 planned | 30 to 50 |
| Feature articles | 13 | not fixed |
| Places, species | 52, 14 | every kind |
| Glossary terms | 122 | as the pieces need |

`make todo` lists what is unfinished: 144 items on 27 December, 82 of them pictures and 56 text.

## The two streams

Work runs in two streams that do not wait for each other. Agents do the work; an independent review closes each
piece of content and each change to a surface is looked at on the built page.

### The build stream

| # | Work | Done when |
|---|---|---|
| B1 | Pulse: the switch between the two baselines, a day chart for an event, names for the strong areas | each is on the built page with its source and date, at phone and desktop width |
| B2 | A place's timeline says how strong and how long each heatwave was | a line reads as a sentence with the event's category and days, from the route |
| B3 | Home's opening holds a still picture of our Globe that leads to it, with its map credits | the picture is our own render and its credits are on the page |
| B4 | The week-by-week diagram of heat stress on a reef | the diagram is drawn from the method's own numbers, with a test |
| B5 | Errors in a visitor's browser are reported, and page views counted, through our own address | an error made on purpose arrives; nothing is stored in the browser beyond the stated exception |
| B6 | The server's signals are sent to the development side of observability | a labelled test signal arrives on each path and is deleted |
| B7 | The daily refresh is shorter | a day's refresh that finds one new day takes minutes, with the same results |

### The content stream

| # | Work | Done when |
|---|---|---|
| C1 | The planned science articles, section by section | each is written from its source pack, reviewed independently, and the review applied |
| C2 | The first lesson of the four Science sections that have none | as C1 |
| C3 | Pictures: the owner's photographs first, then others' with open licences, then our drawings | a page opens on a picture that shows its subject, with its credit and its master or the reason for none |
| C4 | Place entries still to write, and the facts the new articles propose for places | the entry passes the content check and its review |
| C5 | The rows that say "not measured" | each is measured and shown, or its TODO names the data it waits for |

Drawings spend the owner's credits: a batch is costed and named before it is made.

## Where the streams meet

When the build stream's table is done and `make todo` holds only what the owner accepts for version 1, the two
meet in one pass on this machine:

1. A release build from a named pair, with the release check green.
2. Every page looked at, at phone and desktop width, and the findings fixed.
3. Performance measured without a CDN, against the visual contracts' targets.
4. Accessibility: keyboard, contrast, a screen reader on the main paths.
5. A real phone, Safari and Firefox.
6. Every licence and credit audited against its record.

## After the meeting point

- A stage deployment on one of the owner's internal machines, done by another agent from this repository's
  release build. It is the preparation for production and lives outside this repository.
- The owner then decides. Version 2 most probably begins before production is reached.

## Not in version 1

- The fourteen languages.
- The mobile application.
- The long record before 2020, and a timer of our own for the daily refresh.

## Open, for the owner

- What the site states for its text and drawings: CC BY 4.0 as now, or all rights reserved.
- Which unfinished items `make todo` may still hold at version 1.

## Changelog

- 2026-12-27 · Written after ADR-020. Languages are after version 1; the stage deployment and the likely move to
  version 2 before production are the owner's (D229).
