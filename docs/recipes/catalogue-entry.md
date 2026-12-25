# Catalogue entry

## Why this exists

Every kind of thing in the Atlas except a feature article uses one pattern (owner, 2026-12-24): a page of cards with
kind tiles on top, and a side panel that opens on a card and has its own address. On a phone the panel is the whole
screen, so one entry is one screen. One pattern is cheaper to keep and easier to learn. This recipe adds an entry to
any catalogue built on it: research assets, missions, organizations, places, species.

## Quick reference

| Catalogue | Page | Data | Kinds |
|---|---|---|---|
| Research assets | `web/mockup/vessels.html` | `assets-data.js` (`ASSETS`) | ship, hov, rov, auv, habitat, tow |
| Missions | `web/mockup/missions.html` | `missions-data.js` (`MISSIONS`) | exp, cruise, prog |
| Organizations | `web/mockup/organizations.html` | `orgs-data.js` (`ORG_ITEMS`) | igo, gov, inst, found, net, co |
| Places | `web/mockup/places.html` | `atlas-places-data.js` (`PLACE_ITEMS`), built from `places-data.js` | the kinds of `PLACE_KINDS`, plus ridge and sea |
| Species | `web/mockup/species.html` | `species-data.js` (`SPECIES_ITEMS`) | fish, shark, whale, reptile |

All five are drawn by `web/mockup/catalog.js`. A page chooses its catalogue by setting `window.CATALOG`
(`items`, `kinds`, `noun`, `depth`, `self`, `icons`, and where needed `credits`, `noStand`, `sourceNote`,
`unverifiedNote`) before that script; a new catalogue is a new data file and a page copied from `missions.html`, with
no change to the template.

Places and Species are derived, not written twice. A place's card is built at load time from its record in
`places-data.js`, so a new place is a new record there (the [feature article](feature-article.md) recipe describes
it) and the card follows. A species entry is one `species(…)` call in `species-data.js`: it names the place record it
reads its curio, sources and photograph from, takes figures from that record by their label with `fact(place,
"Label")`, and shows our plate (`img/graphics/plate-<name>.png`) as its picture. A label that is renamed in the place
record drops its row from the species card without an error, so after editing a record's `facts`, open the species
entry.

## Steps

### 1. Check it belongs

Take entries from the lists already chosen; the catalogue grows when the real build needs it, not before. An entry
is the most prominent of its kind first (the curated-not-bulk rule in the build backlog).

Every fact in an entry has a source. One source of any kind is enough, a primary source preferred (D11, "One of any
kind. Primary preferred. Don't drop anything we added to mockup"). An entry with a fact that has no source is not
finished: the product's build fails on it (TA §constraints/every-fact-has-a-source). D-numbers and O-numbers are rows
of the [owner's decisions](../wip/2026-12-24-owner-decisions.md).

### 2. Write the record

**A mission or a research asset is its file in `content/`** (`mission/{id}.json`, `asset/{id}.json`). Since 2026-12-25
the file is the entry's only home (D84): a fact is changed there, and the converter from the mock-up is not run for
these two kinds, since it rewrites the files. Each fact of the file names its source (D83), and a mission names its
operator or says in `no_operator` why it has none, never both and never neither (D82, D85). Each mission and asset
also carries a start year and an end year, each from a source of the entry, and the timeline shows them at year
precision (D91). The two fields are proposed (`start_year`, `end_year`) and the schemas do not allow them yet, so do
not add them until they do; what a running entry carries as its end year is open (O106). The shape is TA
§contracts/curated-files. The record below is the mock-up's, which draws the screens and holds the other kinds.

```js
{ id: "kebab-case-id", name: "…", kind: "<a kind of this catalogue>", type: "what a reader would call it",
  org: "<a key of ORGS>", status: "active",      // active, retired, historic, running, complete, commissioning, unverified
  years: "1964–", v: true,                        // v: every fact was read on a named source; false shows "to verify", unfinished
  curio: "one curious sentence.", lede: "two sentences on what it is.",
  specs: [["Label", "value"], …],                 // three to six; the first two show on the card
  links: [["Label", "https://…", "operator"]],    // the operator's own pages; they feed the Library
  // research assets only
  depth: 6500, depthNote: "rated",              // shown as a spec tile unless a spec already gives it
  aboard: "<id of the ship it rides on>",       // the ship's panel lists it under "Carries" by itself
  missions: ["a mission with no entry yet"],
  // missions only
  story: { beats: [["when", "Four-word title", "One or two sentences."], …], art: ["img/…", "what it shows", "credit"] },
  assets: ["<asset id>", …], runBy: "wording when ORGS' name is not enough", orgs: ["<second org>"],
  service: "June 2026", serviceLabel: "Installed", // when "In service" would be untrue
  gallery: ["<credit key>", …],                  // the entry's own further pictures, after the hero
  // a mission may show the picture of its main machine
  pic: "<asset id>", sample: true }
```

- `org`, when given, must be a key of `ORGS` in `assets-data.js`; add the organization there with a colour if it is
  new, and add its entry as the next bullet says. An organization's own entry uses its `ORGS` key as both `id` and
  `org`. Places and species have no operator
  and leave `org`, `status` and `years` out.
- **Every operator has an entry** (D40), a person and a partnership included, so that an operator chip never leads
  nowhere. When a record names an operator, open `window.ORG_ITEMS` in `orgs-data.js`; if the key has no record there,
  write one in the same change, sourced like any entry. Of the seven keys of `ORGS` that had none, five have one;
  `uaf` is to write (open: O98), and `intl` is gone (D82). A
  partnership is kind `net` (proposed, RFC-004). The kind of a person is not settled (RFC-004, open question 5): ask
  before writing one.
- **Say when you checked it** (D42). Add `checked: { on: "YYYY-MM-DD", by: "…" }` beside `v`: the day you read the
  sources. The build's entry shows that date to the reader and no list of corrections; the history is the
  repository's. The mock-up does not draw the field.
- `articles: [["<article id>", "Its title"]]` adds a "Read" block that links to a feature article.
- The panel shows one row of three tiles. For an asset they are always depth, built and in service (with the
  operator); every other figure goes to the table in the Data tab. There is no owner.
- `about: ["paragraph", …]` is the overview: three or four paragraphs, sourced. Without it the short `lede` shows.
- The kinds are: for assets, ship, crewed submersible, robot on a cable, free robot or float, habitat, towed sled; for
  missions, expedition or dive, research cruise, programme; for organizations, intergovernmental, government,
  institute or university, foundation, network, company. A filter tile shows only when the list has an entry of that
  kind, and "All" shows four pictures.
- A status says what is true today. "commissioning" reads "Installed, not yet lived in"; "unverified" reads "Status
  to verify". Announced plans are worded as announced, and a thing that is not built has no entry.
- An entry with no picture at the bar shows a blueprint drawing of its kind (`img/graphics/kind-<kind>.jpg`), with a
  caption saying it is a typical one and not the entry itself.
- A gallery holds five items at most, a video included. The focal point recorded with a picture sets its crop.
- Every reference line (a photo credit, a note on sources) uses the small mono credit style, wherever it sits.
- Pictures and Data are two tabs. Pictures shows thumbnails only: the entry's own photo, then the photos of what it
  links to, then any videos (`videos: [{ title, embed, poster, credit, licence, source }]`, marked with a play sign).
  A thumbnail puts its picture, or its player, in the hero's place at the top with its credit; a click on the hero
  opens the picture large. A video's player is loaded only when the reader chooses it. Data is the table of every figure.
- There is no copy-link button: the page's address carries `?id=` and is the link to share.
- The panel has no "Run by" section: the operator is the first chip in its head and links to the organization.
  Missions have their own tab, one row per mission, when an entry has any.
- An expedition or a dive carries a story (owner, 2026-12-24): six to eight dated beats, 300 to 400 words in all,
  each beat a time or date, a title of about four words and two or three sentences, with one or two drawings in a
  story style (house graphics recipe). It is researched and sourced like an article and gets the same scientific
  review. A programme does not carry a story.
- Missions are chosen, not loaded (owner, 2026-12-24): there are thousands, and the catalogue takes a few that are
  good stories and differ from each other in era, ocean, machine and purpose. More are added when the first ones work.
- Links between entries are by id: a mission lists its assets, and an organization's panel finds every asset and
  mission that names it. Nothing is listed twice.
- A new fact with no source read is not written. A fact already in the mock-up is not dropped: it is given a source,
  and until then the record carries `v: false`. An invented stand-in carries `sample: true`. An entry that carries
  either mark is not finished (D11).
- The panel has no "Spot an error?" link; V1 has no error report (D9).

#### Blocks filled from data

The panel has three blocks whose content a route answers at run time in the product (TA §contracts/route-table,
routes 7 to 9). The mock-up sets them by hand, on one place only, at the end of `web/mockup/atlas-places-data.js`,
and `web/mockup/catalog.js` draws them:

| Field | Shape | Where the panel shows it |
|---|---|---|
| `today` | rows of `[label, value, stamp, mark]`; `mark` is optional, and `"sample"` prints a sample mark | "Here today" in Overview |
| `records` | one `[label, value, stamp]` | the last row of "Here today", so it needs `today` |
| `timeline` | rows of `[year, text, mark]`; `mark` is optional | the Timeline tab |

A new entry writes none of them. A row whose source is not read is absent, and nothing with sample data ships (D19).
Add `?state=loading` or `?state=down` to the entry's address to see the block waiting and unavailable.

#### An entry that opens over the Globe

A press on a highlight opens a card, and its one button opens the entry's own panel over the Globe; there is no
separate side panel (D17). The card also carries a "Show all" link only where its layer is live in V1 (D57): add the
highlight's id to `LIVE` in `heroes.js` only then. The panel is the entry's catalogue page shown in a frame, so the entry needs nothing of its own for
it. The highlight needs, in `web/mockup/heroes.js` and its data:

- a catalogue entry to point at (a place, a research asset or an organization);
- a record in `HEROES`: `name`, `kind`, `color`, `facts` (the first is the card's one line), `more`, `deeper`;
- a line in `ENTRY`: the entry's address (`places.html?id=<id>`, `vessels.html?id=<id>` or
  `organizations.html?id=<id>`) and the card's picture;
- a pin position in `web/mockup/data/heroes-views.json`.

An event has a page and no panel (D6), so its `ENTRY` line is `[null, null]` and the card's button opens the page.

### 3. The pictures

Follow [Picking pictures](picking-pictures.md): ask the owner first, collect several candidates, score each with
the local vision model, pick the hero from those at 4 or 5, on its scale of 1 to 5, that show the thing itself, and fill a gallery of
two to five items, one of which may be a video. A picture licensed for non-commercial use is shown, marked on its
credit line and recorded (D16). Each picture in use has a record in
`web/mockup/img/assets/credits.json` keyed by the entry's id (`file`, `title`, `author_or_credit`, `licence`,
`source_page_url`, and the score fields that recipe names). With nothing at the bar, a photograph at 3 of the real
thing stays; at 2 or below, the entry shows our own drawing of the thing or the drawing of its kind (that recipe's
rule, confirmed by D28). An organization does not borrow the hero of something it runs.

### 4. Look at it

Open the page, then the entry at `?id=<id>`, at 1440px and at 390px. On the phone the open panel covers the whole
screen. Check the card's two figures read well, the chips fit, and the panel's links lead to real entries.

## Verification

```bash
python3 scripts/mockup_provenance.py --check-links
make mockup-shots
```

A clean run of the second says 0 problems; it does not open an entry's panel, so step 4 is done by hand.

## Troubleshooting

- **The page is empty.** An `org` is given that is not a key of `ORGS`, and the template stops at the first card it
  cannot colour.
- **A species card lost a figure.** The label it asks for was renamed in the place record; see Quick reference.
- **A value wraps badly on the card.** Put a shorter spec first; the card shows the first two.
- **An organization's panel shows nothing under "Runs".** No asset has it as `org`. That is correct for a network or
  a coordinating body.
