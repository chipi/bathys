# BA_IA — UX reference

> **Status** · v0.6 · 2026-12-24  
> **Mode** · Reference. Read by linking into a section, never end to end.  
> **Sources** · BA-02 Project Concept, BA-05 Design System  
> **Visual fidelity** · Drafted from textual descriptions. The clickable mock-up does not exist yet; nothing here is a verified visual contract. Shared tokens are proposals pending the moodboard.

IA holds what is true about the shape of Bathys across every UXS: which
surfaces exist, how they connect, where persistent chrome lives, and the
tokens all surfaces share. A UXS anchors to it by section (for example
`IA §surfaces/globe`) and inherits tokens by name. When a UXS needs a
surface, a region or a shared token that is not here, amend this
document first.

## overview

Bathys has seven surfaces under one shell: Globe, Pulse, Stories, Atlas,
Science, Lab and Sources and credits (route `/data`; the surface was called Data before 2026-12-23). They replace the six fixed tabs of the first
concept. Each surface is built on the platform's objects (places,
species, vessels, expeditions, people, events and stories). The Atlas is
where an object's facts live once; the Globe, Pulse, Stories and search
all open Atlas pages.

Three things run through every surface: the depth register (the colour
palette shifts as content goes deeper), the Science Lens (a toggleable
overlay of scientific annotations) and the evidence drawer (every claim
opens to its source). The design is mobile first: base styles target
mobile and `min-width` breakpoints add enhancements.

## surfaces

One entry per surface. The anchor is `IA §surfaces/<name>`. The depth
register is the default; BA-05 §2.1 defines the registers.

| Surface | Route | Default register | PRD | UXS |
|---|---|---|---|---|
| globe | `/` | Register 1 (epipelagic), shifting with camera depth | PRD-001 | none yet |
| pulse | `/pulse` | Register 1 | PRD-002 | none yet |
| stories | `/stories` | Register 2 (mesopelagic); a collection may set its own | PRD-003 | none yet |
| atlas | `/atlas/{kind}/{id}` | Follows the object's depth zone | PRD-004 | UXS-001 (the feature article) |
| science | `/science` | Register 2, deeper for deep content | PRD-005 | none yet |
| lab | `/lab` | Register 1 shallow to Register 3 deep, following the dive profile | PRD-006 | none yet |
| data | `/data` | Register 3 | PRD-007 | none yet |

### globe

The front door. A full-viewport 3D globe, slowly rotating, with no
chrome on first load. Zooming past the coast takes the camera below the
sea surface into the seafloor and water explorer. A compact layer panel
sits bottom-left, the time scrubber along the bottom edge (hidden until a
time-varying layer is on), and clicking a feature opens a side panel
380px from the right edge that ends in a link to the feature's Atlas
page. The single list of globe layers is BA-04 §3.1.

### pulse

The ocean now. A top strip of headline numbers, each with its freshness
stamp; below, an anomaly map and an event list side by side on desktop,
stacked on mobile. Every event row carries type, place, date, severity
and a verification badge, and opens the event's Atlas page. A "this
month in the ocean" strip holds recent changes from the structured
sources. The tone is a calm instrument panel.

### stories

An index of story collections as feature cards (Cousteau, habitats, deep
dives, data stories), each with its date and a one-line source credit. A
story page is long-form editorial with chapters, inline charts and maps
and citation lines. A story can play as a tour in the story player.

### atlas

Index pages per kind with filter chips and a scrubbable timeline for
kinds that have dates, and one page per object. Every Atlas page has the
same bones: card, timeline, data panels, evidence, related objects and
stories. Every kind uses one pattern (owner, 2026-12-24): kind tiles, a
grid of cards, and a side panel with its own address that covers the
whole screen on a phone, so one entry is one screen (UXS-002). An object with a story to tell, such as a migration, a wreck or a
reef, also carries a feature article: a magazine piece on paper with a
photo, a map, a drawing and its sources (UXS-001).

### science

An ocean cross-section hero with interactive zone navigation, six
pillars as secondary navigation, and a 101 card opening each pillar.
Charts carry a title, an explanation, a citation line and, where live, a
freshness stamp.

### lab

Interactive instruments. The decompression simulator is three panels on
desktop (plan builder, sixteen tissue compartment bars, deco schedule)
and the same three panels stacked on mobile, with a preset-profile card
picker as the primary mobile interaction.

### data

Sources and credits (owner, 2026-12-23: Bathys is not an API hub): a
source index with licence and credit-line columns and a link to each
provider's own download, a reuse kit for every chart (citation, chart
image and link, no data), then Credits and Library. There is no API
documentation and there are no downloads. Tables are real tables.

## topbar-patterns

Drafted from text and unverified: the mock-up confirms or replaces
each pattern. Whether Bathys has a persistent global bar at all is
decided there; surface navigation may turn out to be contextual chrome.

### global-bar

A persistent horizontal bar, dark and minimal, in the surface register.
Seven all-caps labels, GLOBE, PULSE, STORIES, ATLAS, SCIENCE, LAB, DATA,
label only with no icons, an accent-colour underline on the active
surface, and the Bathys wordmark at left. It does not shift register
with the content below. Search opens from the bar as a command palette.

### mobile-bottom-bar

On mobile the labels collapse into a bottom bar of five: Globe, Pulse,
Stories, Atlas, More.

### globe-no-chrome

On the Globe's first load there is no chrome: the planet fills the
screen (BA-02 §3, BA-05 §6.2). The mock-up settles when chrome appears.

## navigation

How surfaces connect.

- The Globe is the entry point. Every other surface is reachable from
  it.
- Every feature on the Globe, every Pulse item, every search result and
  every object named in a story opens its Atlas page. Atlas pages link
  to related objects both ways.
- A dive site's Atlas page has a "Plan This Dive" button that loads the
  site's profile into the Lab simulator.
- Search is one command palette across Atlas objects, stories and
  Science chapters, grouped by kind. It is a catalogue search; there is
  no text corpus behind it.
- The Science Lens toggle is on every surface and links to `/science`
  for the full explanation.
- A story can fly the Globe to a place and move the time scrubber; the
  Globe and the story always agree on what time it is.

## url-structure

The routes of BA-04 §7.1.

| Route | Surface | Rendering |
|---|---|---|
| `/` | Globe | Shell prerendered; panels fill from the platform API (BA-04 §7.3) |
| `/pulse` | Pulse | Runtime fetch from the platform |
| `/stories` | Stories | Prerendered |
| `/atlas/{kind}/{id}` | Atlas | Prerendered for curated objects; runtime for events and other changing data |
| `/science` | Science | Prerendered; live charts fill from the platform |
| `/lab` | Lab | Prerendered; the decompression engine runs client-side with no platform dependency |
| `/data` | Sources and credits | Prerendered; dataset records exported at build time |

Atlas kinds: place, species, asset, mission, organization, person,
event (BA-00 §7; the owner's C5, 2026-12-24). An id that exists in the
platform is the platform's stable id, so a link survives a re-ingest.
Deep links carry over as Atlas paths, for example
`/atlas/asset/calypso`.

## shell-regions

The persistent regions of the shell, and where each sits.

| Region | Placement | Notes |
|---|---|---|
| Global bar | Top (desktop), bottom (mobile) | See topbar-patterns |
| Layer panel | Bottom-left, Globe only | Compact, floating |
| Time scrubber | Bottom edge | Shared by the Globe and data stories |
| Side panel | 380px from the right edge, Globe | Feature card ending in an Atlas link |
| Evidence drawer | Slides from the right (desktop), from the bottom (mobile) | Caption-size, data in monospace |
| Depth indicator | Right edge, depth-sensitive surfaces | Vertical scale, monospaced, informational |
| Command palette | Opened from the global bar | Search |
| Science Lens panel | Floating, bathypelagic register | Each surface renders its own annotations |
| Story player | Over a story page | Chapter markers and a progress bar |

## state-persistence

What state is shared across surfaces and what survives a visit.

- The time cursor is one state, shared by the Globe and data stories.
- The active depth register follows the route and the content; it is not
  user state.
- The Science Lens is global display state, held as an attribute on
  the root element so CSS reacts to it.
- The Globe state holds the active layers, the viewport depth, the
  selected feature and the time cursor (BA-04 §7.2).
- The Lab is stateless by design: it saves no dive plan.
- The story player resumes from where the listener left within the
  visit.
- Nothing persists between visits: no cookies, no localStorage, no
  sessionStorage (owner, 2026-12-23; BA-04 §4.1). The quality tier is
  detected again on each visit.

## entry-points

How a visitor arrives, taken from the four journeys of BA-02 §10.

| Entry | Lands on | Typical next step |
|---|---|---|
| The site root | Globe | A layer, a time scrub, a feature, its Atlas page |
| A shared Atlas link | An Atlas page | Related objects, the story that features it, the Globe |
| A search result | An Atlas page, story or Science chapter | The same |
| A Pulse event or a "this month" item | The event's or object's Atlas page | The evidence drawer |
| A "Plan This Dive" button | Lab with the site's profile | Compare models, change gas |
| The Sources and credits page | `/data` | A source, its licence, its credit and a link to the provider's download |

## surface-map

Which surface links to which, as the concept documents describe them,
and which document defines each. Update this table when a PRD or UXS is
added.

| Surface | Links out to | Linked from | PRD | UXS |
|---|---|---|---|---|
| globe | every other surface; atlas (feature card) | entry point; stories (a story flies the Globe) | PRD-001 | none |
| pulse | atlas (events and "this month" items) | globe (Events layer) | PRD-002 | none |
| stories | atlas (objects), science (chapters), globe (site stories) | globe, atlas ("stories that feature this object"), search | PRD-003 | none |
| atlas | atlas (related objects), stories, lab ("Plan This Dive") | globe, pulse, stories, search | PRD-004 | UXS-001, UXS-002 |
| science | atlas (objects a chart concerns) | every surface (Science Lens), stories (essays) | PRD-005 | none |
| lab | science (Science Lens) | atlas ("Plan This Dive") | PRD-006 | none |
| data | none inside the app | the global bar | PRD-007 | none |

## shared-tokens

The token vocabulary all surfaces inherit. **Every token here is a
proposal pending the moodboard.** The names are carried from BA-05 and
become the vocabulary of the UXS documents unless the moodboard changes
them; the values stay in BA-05 §2 and §3 until they are fixed, then move
here. A token belongs here only if no second surface would want a
different value; a surface-specific token is defined in its own UXS.

### depth-register-tokens

Each depth register (BA-05 §2.1, Register 0 to 5) defines the same set
by name; the value differs by register.

| Token | Purpose |
|---|---|
| `--color-bg-primary` | Main background |
| `--color-bg-secondary` | Card and panel background |
| `--color-text-primary` | Body text |
| `--color-text-secondary` | Secondary text |
| `--color-accent` | Interactive elements |
| `--color-surface` | Frosted card and panel fill (Register 0) |
| `--glow-color` | Glow effects |
| `--biolum-color` | Bioluminescence, none in the shallow registers |
| `--biolum-secondary` | Second bioluminescence colour (Register 4) |

### semantic-tokens

| Token | Purpose |
|---|---|
| `--color-danger` | Error states, oxygen toxicity warning |
| `--color-warning` | Approaching limits |
| `--color-success` | Within limits |
| `--color-iucn-lc`, `--color-iucn-nt`, `--color-iucn-vu`, `--color-iucn-en`, `--color-iucn-cr`, `--color-iucn-ex` | IUCN status, always with a text label |
| `--color-verify-confirmed`, `--color-verify-detected`, `--color-verify-retracted` | Event verification status, always with a text label |
| `--color-anomaly-warm`, `--color-anomaly-cool` | Ends of the diverging anomaly scale; the midpoint is the climatology baseline |

### type-tokens

Roles, not values (BA-05 §3): display, headline, title, body large,
body, label, data, data large, caption. Display, body and label use one
sans family; data uses a monospace family. Fonts are chosen after the
moodboard.

### motion-tokens

Easing names: ocean ease in, ocean ease out, float, drift. Duration
names: instant, fast, medium, slow, drift, current (BA-05 §4.2, §4.3).
Motion values are tokens; the behaviour they animate belongs in RFCs.

### layout-tokens

Breakpoints: below 768px mobile, 768 to 1199px tablet, 1200px and
above desktop, written mobile first with `min-width` only. Minimum tap
target 44px. Line length capped at 72 characters. Contrast: WCAG 2.1 AA
(BA-05 §10.1).

### surface-specific

Not shared. `--cousteau-red` and `--calypso-gold` belong to the Cousteau
collection UXS, which uses Register 5.

## Changelog

- v0.6 · 2026-12-24 · UXS-002 (the Atlas catalogue card and panel) added to `surfaces` and `surface-map`.
- v0.5 · 2026-12-24 · Owner decision: every Atlas kind uses the one card-and-panel pattern; only feature articles differ.
- v0.4 · 2026-12-24 · UXS-001 (the Atlas feature article) added to `surfaces` and `surface-map`.
- v0.3 · 2026-12-24 · Owner decision (mockup plan C5 to C10): the Atlas kinds are place, species, asset, mission, organization, person, event; asset, mission and organization replace vessel, habitat, fleet, expedition and institution.
- v0.2 · 2026-12-23 · Owner decision: Bathys is not an API hub. The Data surface becomes Sources and credits: no API documentation and no downloads.
- v0.1 · 2026-12-23 · Created from BA-02 and BA-05. Drafted from text;
  to be verified against the mock-up. Tokens are proposals pending the
  moodboard.
