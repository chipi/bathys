# Catalogue entry

## Why this exists

**Where things live.** In the paths here `{content}` is the content folder (`content/` of the content repository, or
`BATHYS_CONTENT_DIR`), `{research}` is the source packs and reviews (`docs/research/` of the content repository, or
`BATHYS_RESEARCH_DIR`) and `{mockup}` is the mock-up (`web/mockup/` of the content repository, or
`BATHYS_MOCKUP_DIR`). A picture or drawing added or changed gets its stored sizes with `make pictures-sizes`, and its
record the file's `sha256` and `bytes` and a `master` or a `no_master` reason; `make content-check` names what is
missing. The content and pictures repositories are private sibling clones beside this one (`make content-pull`);
without them these folders are the made-up sample's (in `sample/`), which holds no real piece, so writing
needs the clones. Commit there with git, then run `make content-push` here.

Every kind of thing in the Atlas except a feature article uses one pattern (owner, 2026-12-24): a page of cards with
kind tiles on top, and a side panel that opens on a card and has its own address. On a phone the panel is the whole
screen, so one entry is one screen. One pattern is cheaper to keep and easier to learn. This recipe adds an entry to
any catalogue built on it: research assets, missions, organizations, places, species.

## Quick reference

An entry is a file in `{content}/`, one folder per kind, named by its id. The files are the only home of the entries
(D84, D101): a fact is changed there, and nothing is converted from the mock-up.

| Catalogue | Folder | Sub-kinds (`kind`) | Schema, in `schema/` |
|---|---|---|---|
| Research assets | `{content}/asset/` | ship, hov, rov, auv, habitat, tow | `asset.schema.json` |
| Missions | `{content}/mission/` | exp, cruise, prog | `mission.schema.json` |
| Organizations | `{content}/organization/` | igo, gov, inst, found, net, co, community | `organization.schema.json` |
| Places | `{content}/place/` | wreck, reef, seamount, migration, range, vent, deep, water, now, instrument, ashore, ridge, sea | `place.schema.json` |
| Species | `{content}/species/` | fish, shark, ray, whale, seal, sea-cow, bird, reptile, invertebrate, plant, alga | `species.schema.json` |

A `plant` is a seagrass or another plant, an `alga` a kelp or another seaweed, a `sea-cow` a dugong or a manatee. A
body that represents a people or a community is a `community`.

Every one also follows `entry.schema.json`. The shapes are written once, in TA §contracts/curated-files. The mock-up
in `{mockup}/` draws the screens from its own script files and does not read `{content}/`: an edit to a file does
not show there.

## Steps

### 1. Check it belongs

Take entries from the lists already chosen; the catalogue grows when the real build needs it, not before. An entry
is the most prominent of its kind first (the curated-not-bulk rule in the build backlog).

Every fact in an entry has a source. One source of any kind is enough, a primary source preferred (D11, "One of any
kind. Primary preferred. Don't drop anything we added to mockup"). An entry with a fact that has no source is not
finished: a release build fails on it (D99; TA §constraints/every-fact-has-a-source). D-numbers label
the owner's decisions, O-numbers the open questions.

### 2. Write the file

Units are metric first, imperial in brackets ([content pipeline](content-pipeline.md), "Rules that hold at every
step").

```json
{
  "id": "kebab-case-id",
  "name": "…",
  "kind": "<a sub-kind of this catalogue>",
  "type": "what a reader would call it",
  "status": "active",
  "years": "1964–",
  "curio": "One curious sentence.",
  "lede": "Two sentences on what it is.",
  "facts": [{ "key": "built", "label": "Built", "value": "1964", "sources": ["s1"] }],
  "card": ["built"],
  "sources": [{ "id": "s1", "label": "…", "url": "https://…", "kind": "operator" }],
  "relations": [{ "relation": "operated_by", "to_kind": "organization", "to_id": "…" }]
}
```

**The day a source was opened** is written on it, `"checked": "2026-12-26"`, by the writer or reviewer who opened and
read it that day. No page shows the date. A source nobody opened that day gets none, and `make todo` counts the
sources without one.

That is an asset without its `depth` (a number or `null`), which an asset also needs. A schema rejects a field it
does not list. The example of each kind's required and optional fields is TA §contracts/curated-files, "The entry as
a file".

- **Every fact names its own source** (D11, D83): an id of the file's `sources`. One source of any kind is enough, a
  primary source preferred. While the site is built, pages show unsourced entries; a release build fails on any
  unsourced fact (D99). Nothing from the mock-up is dropped to get there, so a fact with no source is given one.
- **A mission names its operator or says why it has none** (D82, D85): one of a `run_by` relation,
  `person_operators` or `no_operator`. An asset has one of an `operated_by` relation or `person_operators`.
- **A person may be the operator** (D263), only where a source names that person as the one who ran the vehicle or
  the expedition. Being aboard, designing or building it is not running it. Where an organization ran it, name the
  organization. Write `"person_operators": [{ "person": "<name>", "sources": ["s1"] }]`, one object for each person,
  each with a source id of the entry. A person has no organization file.
- **Every organization that operates has a file** (D40), a partnership included. A relation to a missing file fails
  the check. `uaf` has none yet (open: O98). A partnership is kind `net` (proposed, RFC-004).
- **Years** (D91). A mission or an asset carries `start_year` and `end_year`, each `{ "year": 1964, "sources":
  ["s1"] }`, and the timeline shows them at year precision. An entry still running has `"end_year": null`, allowed
  only with the status `running` (mission) or `active` or `commissioning` (asset) (D101). `years`, free text, is
  still required (open: O106).
- **An end year no source gives** (D107): leave `end_year` out and write `end_year_unknown`, `{ "reason": "…",
  "sources": ["s1"] }`, which the page shows. Quote the source where it gives only a decade; where no page read says,
  write that and leave `sources` empty. An entry with neither field is refused by a release.
- **A place** has no `type`, `status` or `years`. It says `where` it is, and has a `position` `{lon, lat, precision,
  sources}` or a `geometry`: optional while the site is built, asked for by a release (D98). `precision` says what
  the point is and is not.
- **A place with no position** (D108): write `no_position`, one sentence saying why (withheld to protect a wreck; a
  moving object), and no `position` or `geometry`. The page shows the sentence and the place has no pin.
- **A place's gallery** (optional): `gallery`, one to four ids of pictures in `{content}/pictures.json`, shown in the
  Pictures tab after `pic`, which stays the main picture and is not named again. A place with a `gallery` has a `pic`.
  A map is not one of them.
- **Maps** (a place or a mission, optional): `maps`, one or two ids of map pictures, shown whole under the overview.
  A map is not the `pic`. It is made and recorded by the [map plates recipe](map-plates.md#put-it-on-an-entry). A
  place with `no_position`, and a mission related to one, takes only a map recorded as `region_only`, and no map
  marks such a place.
- **A species** has a `type` and no operator. `scientific_name` is `{value, sources}`. It keeps its own copy of the
  facts it shares with a place, with their sources (D101), and states `lives_at` to the place.
- **Say when you checked it** (D42): `checked: { "on": "YYYY-MM-DD", "by": "…" }`, the day you read the sources. The
  build's entry shows that date to the reader and no list of corrections.
- **Links are by id**, stored on one side: a mission lists the assets it `used`; an asset states `dived_at` and a
  mission `visited` for a place. The vocabulary is `schema/relations.json`. Nothing is listed twice.
- A feature article states what it is about, so an entry lists no article.
- `about` (assets, organizations, species) is the overview: paragraphs, sourced. Without it the short `lede` shows.
- A status says what is true today. Announced plans are worded as announced, and a thing that is not built has no
  entry.
- An expedition or a dive carries a `story` (owner, 2026-12-24): six to eight dated beats, 300 to 400 words in all,
  each `{when, title, text}` with a title of about four words and two or three sentences, with one drawing in `art`
  in a story style (house graphics recipe). It is researched and sourced like an article and gets the same
  scientific review. A programme does not carry a story.
- Missions are chosen, not loaded (owner, 2026-12-24): the catalogue takes a few that are good stories and differ
  from each other in era, ocean, machine and purpose.
- An invented stand-in is not written. A video marked `sample` is refused by a release.
- The panel has no "Spot an error?" link; V1 has no error report (D9).

What the mock-up's catalogue draws, for comparison with the screen: a row of three tiles (for an asset depth, built
and in service), the overview, a Pictures tab and a Data tab, the operator as the first chip in the panel's head, a
gallery of at most five items with a video among them, and for an entry with no picture a drawing of its kind,
captioned as typical (UXS-002).

#### Blocks filled from data

The panel has three blocks whose content a route answers at run time in the product (TA §contracts/route-table,
routes 7 to 9). No file holds them. The mock-up sets them by hand, on one place only, at the end of
`{mockup}/atlas-places-data.js`,
and `{mockup}/catalog.js` draws them:

| Field | Shape | Where the panel shows it |
|---|---|---|
| `today` | rows of `[label, value, stamp, mark]`; `mark` is optional, and `"sample"` prints a sample mark | "The sea here" in Overview |
| `records` | one `[label, value, stamp]` | the last row of "The sea here", so it needs `today` |
| `timeline` | rows of `[year, text, mark]`; `mark` is optional | the Timeline tab |

A new entry writes none of them. A row whose source is not read is absent, and nothing with sample data ships (D19).
Add `?state=loading` or `?state=down` to the entry's address to see the block waiting and unavailable.

#### An entry that opens over the Globe

A press on a highlight opens a card, and its one button opens the entry's own panel over the Globe; there is no
separate side panel (D17). The card also carries a "Show all" link only where its layer is live in V1 (D57): add the
highlight's id to `LIVE` in `heroes.js` only then. The panel is the entry's catalogue page shown in a frame, so the entry needs nothing of its own for
it. The highlight needs, in `{mockup}/heroes.js` and its data:

- a catalogue entry to point at (a place, a research asset or an organization);
- a record in `HEROES`: `name`, `kind`, `color`, `facts` (the first is the card's one line), `more`, `deeper`;
- a line in `ENTRY`: the entry's address (`places.html?id=<id>`, `vessels.html?id=<id>` or
  `organizations.html?id=<id>`) and the card's picture;
- a pin position in `{mockup}/data/heroes-views.json`.

An event has a page and no panel (D6), so its `ENTRY` line is `[null, null]` and the card's button opens the page.

### 3. Source the facts

This is the method of the sourcing runs of 2026-12-25, with what their independent reviews corrected. The records and
reviews are the `…-facts-sources.md` and `…-facts-sources-review.md` files in `{research}/`.

**The record.** Beside the citations, write one source record in `{research}/`: for each fact, year and name, the
page, the sentence or cell that states the value, word for word, the date read and a verdict (stated, composite,
derived, differs, not found). Match each quote against the page's text by a script; type a quote from a scan from the
page image.

**Reading.**

- Open the page and **read all of it**, not the matched sentence. Compare every other date, depth and count on a cited
  page with the value: the sentence that contradicts it is often a few lines below.
- Read the file's whole source list, and use the strongest page already there before a new search. An operator's page
  often links the specification sheet that settles a figure. An expedition journal is searched for the dive itself,
  not only for the first entry that names the vehicle.

**What a citation has to say.**

- **A year** needs a sentence that says this entry begins or ends then. A ship's acceptance, a discovery date, a launch
  of a hull or a span of publications is not that sentence.
- **A link** between two things (a film and a mission, a ship and an expedition) needs a page that states the link.
- **A derived value says how**: range, count, maximum, rounded or converted. Every number that goes into it is printed
  on a cited page.
- **A figure carries its scope.** A figure for one hemisphere, stock, catch or tagged animal is not the species'
  figure; the value or label names the scope, or the citation waits.
- A range across pages is not a disagreement when a cited page prints each end and no page contradicts the range.
- A live count or a data file carries the date read in the source's label.
- The address is the one that answers, with the full timestamp for an archive copy, and the label carries the page's
  own title and publisher.

**Which pages.**

- A **weak page** (personal, hobby, commercial, records, enthusiast, anonymous) is cited only when nothing better
  states the value, and never alone where an institution or a participant covers the same fact.
- The runs cite no wiki: a wiki or a copy of one stays in the list as a `pointer`. D11 admits a source of any kind, so
  a fact whose only page is a wiki is put to the owner.

**Where good sources disagree**, the citation comes off (`"sources": []`), the disagreement is written down with what
each page says, and the owner decides (D106). The agent does not change the value, and does not cite one side. A
changed value is then followed to the code that reads it (a depth fact is parsed by a pattern) and to the running text
that repeats it (D111).

**The review.** Every set gets an independent reviewer, who did not gather it, opens every cited page again and marks
each citation: confirmed, derived, partial, wrong, weak source or unreadable. The changes are applied and the record
follows the files.

### 4. The pictures

Follow [Picking pictures](picking-pictures.md): ask the owner first, collect several candidates, score each with
the local vision model, pick the opening picture in the order of
[What a page opens with](picking-pictures.md#what-a-page-opens-with), and fill a gallery of two to five items, one of
which may be a video. A picture licensed for non-commercial use is shown, marked on its
credit line and recorded (D16). Each picture in use has a record in `{content}/pictures.json`, keyed by its id (`file`,
`title`, `author_or_credit`, `licence`, `licence_id`, `source_page_url`, `licence_url` where the licence asks
attribution, `sha256` for a picture by others, `own: true` for ours, and the score fields that recipe names). An
entry names it in `pic` (missions, organizations, places) or `gallery` (assets, species), where the first id opens the
page. A place's further pictures go in its own `gallery`, after `pic`. The id of a `pic`, or of a species' `gallery`,
may also be a drawing's in `{content}/graphics.json`, where the order above puts our drawing first; its `note` is then
the caption in the panel ([house graphics](house-graphics.md)). An organization does not borrow the hero of something
it runs.

### 5. Check it

```bash
make content-check
make web-check
```

The first checks every file against its schema and every link against its record; the second builds the entry's page
at `/atlas/{kind}/{id}`. Read the page at 1440px and at 390px.

## Verification

`make content-check` runs with the source check off. To see what a release would refuse, run `make release-check`,
in a Python with `jsonschema`; it reports the faults of the whole folder, so read the lines that name your file. The
checks see that a fact names a source, not that the page says it: that is step 3.

## Troubleshooting

- **`folder has no schema`.** The folder is not a kind of `schema/kinds.json`.
- **A field is reported as unexpected.** The kind's schema does not list it; the shared schema and the kind's schema
  are read together.
- **A relation is refused.** The vocabulary does not list it, or does not join those two kinds, or its target has no
  file.
- **An organization's panel shows nothing under "Runs".** No asset states `operated_by` it. That is correct for a
  network or a coordinating body.
