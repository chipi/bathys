# Bathys — Design System

## BA-05 · Design System

> v0.5 · Draft · December 2026
> Updated in v0.5: the owner's photographs are all rights reserved (D202).
>
> Updated in v0.4: the machine-generated label and its
> `--color-machine` token are removed (no model-extracted text);
> the evidence drawer shows data and curated evidence only; the
> verification badge is on every event (confirmed, detected or
> retracted); MCP
> documentation leaves the Data surface until MCP ships (later).
> Owner decision, 2026-12-23: Bathys is not an API hub. The Data
> surface becomes Sources and credits (§6.8) and the reuse kit offers
> citations, chart images and links, not data (§8).
> Earlier in v0.3: surfaces restructured to Globe, Pulse, Stories,
> Atlas, Science, Lab and Data (§6); component patterns for platform
> data added — evidence drawer, verification badge, freshness stamp,
> time scrubber, Atlas page, story player (§8); framework-neutral
> wording (the web app is SvelteKit, BA-04).
> Visual fidelity: Drafted from textual descriptions. Prototype 01
> (the 3D explorer) has run but is not a visual contract: its look is
> untuned. Verification against the clickable mock-up is required before
> this document is treated as a visual contract. The tokens wait on the
> moodboard (§3). Token names and hex values are
> 🔶 PROPOSED; the names carry into the UXS documents unchanged unless
> the moodboard changes them.
> Updated: mobile-first responsive (§9), accessibility section (§10).

---

## 1. Design Philosophy

### 1.1 The guiding principle

Bathys is the ocean rendered as a place you can think in.

Not a data dashboard. Not a news feed. Not a tourism brochure.
Not a scientific portal — even though a data platform now sits
underneath it. A place — with depth, atmosphere, and the feeling that
what you are looking at was made by someone who has been there.

Every design decision is tested against one question: does this
feel like the ocean, or does it feel like a website about the ocean?

### 1.2 What this means in practice

**Depth is literal and visual.** The interface shifts register as
content goes deeper. Surface-zone content is warm and turquoise,
reefs included (Register 1). The mesopelagic is indigo. The
abyss is near-black with bioluminescent accents.

**Light behaves like water.** Caustic light patterns, soft glows,
the way colour bleeds in water. Backgrounds breathe.

**Science is primary, beauty is the delivery mechanism.** No
chart exists purely as decoration. Every illustration has
informational content. All charts and illustrations are custom
to the Bathys visual language.

**Editorial voice in the typography.** Clean, precise, slightly
literary. *National Geographic* meets *Nature* meets a beautifully
designed monograph.

**Photography is real.** The underwater images in Bathys come from
real dives. This is visible in them.

**Evidence is part of the design.** Every claim can be opened to
its source. Live numbers say how old they are. This is not small
print added at the end; it is designed
in, with the same care as the illustrations (§8).

---

## 2. Colour System

### 2.1 The depth-gradient token system

Six depth registers, each a complete palette, applied at the
section level. All components inherit from the active register
via CSS custom properties. Token names and hex values are 🔶
PROPOSED until the moodboard and the mock-up settle them.

---

**Register 0 — Surface** | Used in: page chrome, navigation, credits page.

| Token | Proposed value | Purpose |
|-------|---------------|---------|
| `--color-bg-primary` | `#CAF0F8` | Main background |
| `--color-bg-secondary` | `#90E0EF` | Card and panel backgrounds |
| `--color-text-primary` | `#03045E` | Body text |
| `--color-text-secondary` | `#0077B6` | Secondary text |
| `--color-accent` | `#00B4D8` | Interactive elements |
| `--color-surface` | `rgba(255,255,255,0.15)` | Cards, panels (frosted) |
| `--glow-color` | `rgba(0,180,216,0.3)` | Glow effects |
| `--biolum-color` | `none` | Not active |

---

**Register 1 — Epipelagic (0–200m)** | Used in: Globe default, Pulse, Atlas (vessels, expeditions, people), Lab shallow.

| Token | Proposed value | Purpose |
|-------|---------------|---------|
| `--color-bg-primary` | `#023E8A` | Main background |
| `--color-bg-secondary` | `#0077B6` | Card and panel backgrounds |
| `--color-text-primary` | `#CAF0F8` | Body text |
| `--color-accent` | `#00B4D8` | Interactive elements |
| `--glow-color` | `rgba(0,180,216,0.4)` | Glow effects |
| `--biolum-color` | `none` | Not active |

---

**Register 2 — Mesopelagic (200–1000m)** | Used in: Science, Stories (default), Cousteau deep content.

| Token | Proposed value | Purpose |
|-------|---------------|---------|
| `--color-bg-primary` | `#03045E` | Main background |
| `--color-bg-secondary` | `#023E8A` | Cards and panels |
| `--color-text-primary` | `#CAF0F8` | Body text |
| `--color-text-secondary` | `#48CAE4` | Secondary text |
| `--color-accent` | `#48CAE4` | Interactive elements |
| `--glow-color` | `rgba(72,202,228,0.25)` | Glow effects |
| `--biolum-color` | `rgba(0,255,200,0.1)` | Subtle biolum begins |

---

**Register 3 — Bathypelagic (1000–4000m)** | Used in: deep Science, deep Lab, the Data surface.

| Token | Proposed value | Purpose |
|-------|---------------|---------|
| `--color-bg-primary` | `#010018` | Main background |
| `--color-bg-secondary` | `#03045E` | Cards and panels |
| `--color-text-primary` | `#90E0EF` | Body text |
| `--color-accent` | `#0096C7` | Interactive elements |
| `--glow-color` | `rgba(0,150,199,0.2)` | Glow effects |
| `--biolum-color` | `rgba(0,255,200,0.4)` | Bioluminescence active |

---

**Register 4 — Abyssal / Hadal (4000m+)** | Used in: deepest Science, abyssal species and places in the Atlas.

| Token | Proposed value | Purpose |
|-------|---------------|---------|
| `--color-bg-primary` | `#000000` | True black |
| `--color-bg-secondary` | `#010018` | Near-black panels |
| `--color-text-primary` | `#90E0EF` | Body text |
| `--color-accent` | `#0096C7` | Interactive elements |
| `--biolum-color` | `rgba(0,255,200,0.6)` | Full bioluminescence |
| `--biolum-secondary` | `rgba(100,200,255,0.4)` | Secondary biolum colour |

---

**Register 5 — Cousteau (special)** | Warmer, more analog, cinematic. Used in: the Cousteau story collection and the Atlas pages of Cousteau-era objects (Calypso, SP-350, Conshelf).

| Token | Proposed value | Purpose |
|-------|---------------|---------|
| `--color-bg-primary` | `#001F3F` | Deep navy |
| `--color-bg-secondary` | `#003366` | Warmer dark blue |
| `--color-text-primary` | `#E8F4F8` | Warm off-white |
| `--color-accent` | `#FF6B35` | Cousteau red — his iconic red beanie |
| `--cousteau-red` | `#FF6B35` | Dedicated Cousteau accent |
| `--calypso-gold` | `#D4A843` | Calypso vessel colour accent |

### 2.2 Semantic tokens — cross-cutting

| Token | Purpose |
|-------|---------|
| `--color-danger` | Error states, O₂ toxicity warning in the Lab |
| `--color-warning` | Caution states, approaching limits |
| `--color-success` | Safe states, within limits |
| `--color-iucn-lc` | IUCN Least Concern — green |
| `--color-iucn-nt` | Near Threatened — yellow-green |
| `--color-iucn-vu` | Vulnerable — yellow |
| `--color-iucn-en` | Endangered — orange |
| `--color-iucn-cr` | Critically Endangered — red |
| `--color-iucn-ex` | Extinct — grey |
| `--color-verify-confirmed` | Event verification: confirmed by an authoritative source |
| `--color-verify-detected` | Event verification: detected by Bathys's own method in provider data |
| `--color-verify-retracted` | Event verification: retracted or corrected |
| `--color-anomaly-warm` / `--color-anomaly-cool` | Diverging scale ends for temperature anomaly maps and charts; midpoint is the climatology baseline |

Verification and anomaly colours always appear with a text label
or a legend (§10.5). Hex values are set in the prototype phase.

---

## 3. Typography

> 🔶 PROPOSED until the tokens exist. Final font selection is made after the moodboard, then confirmed in the mock-up.

| Role | Font | Weight | Size (desktop) | Usage |
|------|------|--------|----------------|-------|
| Display | Inter | 200 ExtraLight | 72–96px | Hero titles |
| Headline | Inter | 300 Light | 40–56px | Surface headings |
| Title | Inter | 400 Regular | 28–36px | Card titles |
| Body Large | Inter | 400 Regular | 18–20px | Lead paragraphs |
| Body | Inter | 400 Regular | 15–16px | Standard body |
| Label | Inter | 600 SemiBold | 11–12px | ALL CAPS, wide tracking |
| Data | JetBrains Mono | 400 Regular | 14–15px | Algorithm outputs, depths, coordinates |
| Data Large | JetBrains Mono | 400 Regular | 24–32px | Feature numbers |
| Caption | Inter | 400 Regular | 12px | Image credits, footnotes |

Typographic voice rules:

- Display text is light (200–300 weight). The ocean is vast, not aggressive.
- Data is monospaced, always. Every depth reading, pressure value, tissue percentage, temperature anomaly, date stamp and product version.
- Labels are ALL CAPS with wide letter-spacing.
- Body text is ragged right, never justified.
- Line length capped at 72 characters.

---

## 4. Motion & Animation

### 4.1 Principles

- Motion is oceanographic. Things emerge from depth, not slide from edges.
- The current flows continuously. The ocean is always in motion.
- Bioluminescence is triggered on interaction in deep registers, not ambient.

### 4.2 Easing vocabulary

| Easing | Curve | Use |
|--------|-------|-----|
| Ocean ease in | `cubic-bezier(0.0, 0.0, 0.2, 1.0)` | Elements entering |
| Ocean ease out | `cubic-bezier(0.4, 0.0, 1.0, 1.0)` | Elements leaving |
| Float | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | Subtle positional shifts |
| Drift | `cubic-bezier(0.0, 0.0, 0.6, 1.0)` | Long, slow transitions |

### 4.3 Duration vocabulary

| Duration | Value | Use |
|----------|-------|-----|
| Instant | 80ms | State changes |
| Fast | 150ms | Icon transitions |
| Medium | 300ms | Card transitions, panel opens |
| Slow | 600ms | Page transitions |
| Drift | 1200ms | Depth register transitions |
| Current | continuous | Globe particle system |

### 4.4 Depth register transition

When the active depth register changes, the transition is 1200ms.
Background colour shifts slowly. Text colour crossfades. The effect
is a descent, not a page change. Accomplished via CSS custom property
transitions.

---

## 5. Illustration Style

### 5.1 Principles

All illustrations are custom to Bathys. Scientific accuracy with
editorial warmth. Dark backgrounds with internal light sources
(bioluminescence, sunlight, hydrothermal vents). Three-dimensional
depth in every composition.

### 5.2 Illustration inventory

**Stories — Cousteau collection:** Full-bleed Calypso opening;
Conshelf II village at Sha'ab Rumi; SP-350 launch sequence;
Cousteau portrait; The Calypso Journeys map.

**Stories — habitat collections:** Sealab II cutaway; the Sealab
II–Gemini 5 phone call panel; Tektite cylinder cutaway; Aquarius
on the seafloor; Vanguard moon pool cross-section; all habitats
drawn to one scale.

**Atlas:** Calypso cutaway; SP-350 Denise 3D profile; Conshelf II
cross-section; ~20 featured species illustrations; coral polyp
diagram; vent community; timeline icons.

**Science:** Ocean cross-section hero (the most complex
illustration in the project; also the depth-zone selector in the
Atlas); hydrothermal vent cross-section; thermocline; biological
pump; plate tectonics map; decompression physics figure;
bioluminescence mechanism.

**Lab:** Diver in light beam opener; 16-compartment tissue diagram;
freediving physiology figure.

**Pulse and data stories:** No illustrations. Maps and charts carry
these surfaces; they follow the chart rules in §8 (citation line,
freshness stamp, anomaly scale).

---

### 5.3 3D models and textures

> Owner decision, 2026-12-22: the base 3D is the seafloor and water
> explorer; detailed models come later for chosen locations.

Rules for the explorer:

- **Exaggeration is shown.** Relief needs vertical exaggeration to be
  readable; the factor in use (for example "Relief ×5") is always in
  the HUD, and 1× is one tap away.
- **Estimated seafloor looks estimated.** Cells GEBCO marks as
  interpolated or satellite-derived are drawn visibly different from
  measured ones, with a legend. This holds at explorer zoom levels
  (the three prototype areas); it does not hold in the global view,
  where cells are smaller than a pixel. Open: how the difference reads
  on a phone (to verify on device).
- **Depth is always readable.** A depth scale and the camera's depth
  stay on screen below the surface.
- **Water data keeps its colour scale.** Temperature at depth uses the
  same scales as the 2D maps, with the depth and date named.

Rules for models (later):

Models follow the illustration principles: scientific accuracy with
editorial warmth, internal light sources, depth in every
composition. In addition:

- **Real, not toy.** Proportions, materials and markings from
  drawings and photographs. Wear and rust where the real object had
  them. No low-poly stylisation for the hero objects.
- **Water is the lighting.** Scenes are lit by depth: sunlit caustics
  near the surface, blue-shifted and fading light below, darkness and
  bioluminescence in the deep. Colour absorption by depth (red first)
  is modelled, not ignored. The active depth register sets scene fog
  and light.
- **Cutaways are part of the language.** Vessels and habitats open
  into labelled cutaways, matching the 2D illustration style.
- **Scale is always shown.** A diver silhouette, a depth ruler or a
  known object accompanies every model.
- **Data textures are honest.** Draped data uses the same colour
  scales as the 2D maps, carries its freshness stamp, and is never
  smoothed beyond its real resolution.

---

## 6. Surface Descriptions

> All surfaces drafted from textual descriptions. Screenshots
> are added after the clickable mock-up exists, not after the prototype
> phase.

### 6.1 Global chrome

**Navigation:** Persistent horizontal bar, surface register, dark
and minimal. Seven ALL CAPS labels — GLOBE · PULSE · STORIES ·
ATLAS · SCIENCE · LAB · DATA — accent-colour underline on the
active surface. Bathys wordmark left. Label-only, no icons. Does
not shift register with content below. Search opens from the bar
as a command palette (Orrery has one: `CommandPalette.svelte`).
On mobile the labels collapse into a bottom bar of five (Globe,
Pulse, Stories, Atlas, More).

**Depth indicator:** Subtle vertical scale on right edge in
depth-sensitive surfaces. Monospaced, small, informational only.

### 6.2 Globe

Full-viewport globe, no chrome on initial load (CesiumJS, ADR-001).
Zooming in past the coast takes the camera below the sea surface into
the seafloor and water explorer (BA-04 §19A). Pinching through to under water by hand is **to
verify on device**: the bake-off gate for it has not run on a phone
(`docs/wip/2026-12-23-engine-bake-off.md`). Under water the water
layers gain a depth slider. Compact
layer toggle panel bottom-left listing the globe layers of BA-04
§3.1 (the single list): Temperature, Anomaly, Heatwaves,
Bleaching Alerts, Events, Argo, MPAs, Biodiversity, Currents, Chlorophyll,
Depth Zones, Places, Dive Sites, Research Vessels. Time scrubber along the bottom edge (§8), hidden until a
time-varying layer is on. Side panel 380px from right edge on
click, ending in a link to the feature's Atlas page. One HUD list
(🔶 PROPOSED, to settle in the mock-up): zoom buttons, reset, compass
rose; and, under water, the §5.3 items: the relief factor in use
(for example "Relief ×5", with 1× one tap away), the depth scale and
the camera's depth, the legend for the layer on screen and for measured
versus estimated seafloor, and real metres (the depth and the scale
shown in metres, not in exaggerated units).

### 6.3 Pulse

The ocean now. A top strip of headline numbers (global mean
anomaly today, area in heatwave, active bleaching alerts), each
with its freshness stamp. Below, an anomaly map and an event list
side by side on desktop, stacked on mobile. Every event row
carries type, place, date, severity and a verification badge; it
opens the event's Atlas page. Register 1. No red banners, no
alarm styling: the tone is a calm instrument panel, consistent
with BA-01's "not through alarm".

### 6.4 Stories

An index of story collections (Cousteau, the habitats, the deep
dives, data stories) as feature cards. Every card shows its date and a
one-line source credit, not only a topic and a title. A story page is long-form
editorial: full-bleed openers, chapters, inline charts and maps,
citation lines throughout. A story can play as a tour with the
story player (§8). Register 2 by default; collections may set
their own (Cousteau uses Register 5). The Cousteau collection
keeps its six layers: The Man, The Calypso Journeys map, Calypso
vessel cutaway, SP-350 Diving Saucer profile, Conshelf chapters
(I, II, III), Legacy thread.

### 6.5 Atlas

Index pages per kind (places, species, research assets, missions,
organizations, people, events) with filter chips
(Era, Ocean/Region, Type, Depth Range, IUCN status) and a
scrubable timeline for kinds that have dates. Cards: front (image,
name and type), back (key facts + links), as in v0.2.

Atlas pages follow one pattern (§8). Species pages keep the v0.2
expanded card content: hero image, common and scientific name,
IUCN badge, depth range bar, all facts, taxonomy tree, OBIS
occurrence map, literature citation, related species, dive sites,
researcher cards. Gold endemic badge on endemic species. The
depth-zone entry path uses the Science cross-section as an
interactive selector; entering the abyssal zone shifts to
Register 4.

### 6.6 Science

Ocean cross-section hero at top, interactive zone navigation.
Six pillars via secondary nav. Every pillar opens with a 101 card.
Custom charts below with title, explanation, citation line and,
where the chart is live, a freshness stamp. Science Lens toggle
top-right.

### 6.7 Lab

**Desktop simulator — three panels:**

- Left: Dive Plan Builder (depth/time canvas, free-draw, gas cards)
- Centre: 16 Tissue Compartment bars (Bühlmann compartments,
  real-time fill, ceiling depth shown large)
- Right: Deco Schedule (stop depths/durations, model selector:
  ZHL-16C / VPM-B / RGBM / Haldane 1908)

**Mobile simulator:** Preset depth profiles via swipeable card
picker. All three panels fully functional stacked vertically.

Dive site pages live in the Atlas; their "Plan This Dive" button
loads the site's profile into the simulator.

### 6.8 Sources and credits (`/data`)

Register 3. Source index (name, provider, licence, credit line,
cadence, freshness, and a link to the provider's own download), then
Credits and Library as before (owner, 2026-12-23: Bathys is not an
API hub, so there is no API documentation and no downloads here; MCP
documentation joins the page when MCP ships). Each chart on the page
has its reuse kit (§8). Tables are real tables; data, not decoration.

---

## 7. Photography Treatment

**Owner photography:** Full quality, subtle depth-register colour
harmony, a visible credit line linking to the photography website, in
the caption and the image metadata. No watermark (owner, 2026-12-23).
Colour grading permitted. All rights are reserved by the photographer,
and Bathys shows the photographs with the photographer's permission
(D202, `CONTENT-LICENSE.md`).

**Institutional / CC photography:** Caption always present
(photographer / institution / license). No meaning-changing
crops. CC-BY-SA images are shown unmodified, never colour-graded: a
tint would make a derivative that must also be CC-BY-SA. The depth
tint applies only to Bathys's own and public-domain images (owner,
2026-12-23).

**Historical / archival photography:** Subtle film grain texture.
No sepia or desaturation. Caption includes date and source.

---

## 8. Component Patterns

**Data card:** Compact, monospaced values, label headings.
Species facts, vessel specs, decompression schedules.

**Editorial card:** Body typography, editorial image, generous
whitespace. Stories, people, habitat collections.

**Feature card:** Large Display typography, full-bleed illustration
or image, minimal text. 101 cards, zone cards, habitat openings.

**Depth indicator:** Vertical bar + marker + monospaced label.
Consistent across the Lab, species pages and the Atlas panel.

**Citation lines:** Caption-size, below every chart, illustration,
data point, and image. DOI links. Not optional, not hidden.

**Science Lens annotations:** Floating panel at bathypelagic
register, thin accent-colour border, Caption-size body text,
Lens icon, link to Science. Each surface renders its own
annotations from shared Lens state (Orrery: `ScienceLayersPanel`,
`LensLegend`).

**Atlas page:** One layout for every Atlas kind: hero (image or
illustration, name, kind, key numbers), timeline of the object's
events, evidence-backed facts, related objects, data panels (maps,
series) where the object has observations. Orrery's `EntityHero`,
`EntityCard`, `EntityList` and `entity-page.css` are the model.

**Evidence drawer:** Every claim with evidence shows a small
marker. Opening it shows the chain: claim → observation references
(dataset, product version, variable, date, area) or, for curated
content, the cited source (paper, report or reference, with its
name, date and DOI) → link to the source. Slides from the right on desktop, from
the bottom on mobile. Caption-size, data in monospace.

**Verification badge:** On every event: CONFIRMED · DETECTED ·
RETRACTED (BA-06 §3.11). Label text plus colour (§2.2), never colour
alone. A retracted event stays visible with its badge and the
correction.

**Machine-generated label:** Removed in v0.4. Bathys publishes no
model-written or model-extracted text.

**Freshness stamp:** Every live number and chart: "as of" date
and the product and version it came from, monospaced,
Caption-size. A number without a stamp is a bug.

**Time scrubber:** Horizontal track with year ticks, a draggable
handle and play/pause. Used on the Globe and data stories.
Orrery's `TimelineNavigator` and `EpochTimelineStrip` are the
starting point. Keyboard: arrows step one unit, Page Up/Down one
larger unit.

**3D viewer:** Full-bleed canvas with orbit, zoom and a reset; a
part list beside it on desktop, under it on mobile. Picking a part
highlights it and opens its card. Cutaway and scale toggles. A
"view as 2D" switch shows the illustration and the facts as text.
Orrery's `CraftViewer` is the starting point.

**Method block:** Closes every data story and Pulse chart, in a fixed
order: What it shows · Why it matters · How it was made · Data
robustness · Caveats · What it's not · Sources (BA-02 §5). Body
typography for the prose, monospace for thresholds and product
versions. Collapsed to its first two parts on mobile, with "How it
was made" one tap away.

**Robustness table:** Inside the method block. One row per criterion,
each rated STRONG · MODERATE · WEAK with a one-line reason. Starting
criteria: source authority, spatial coverage, time coverage, method
validation, uncertainty stated, independence from Bathys's own
choices. Label text plus colour, never colour alone. The ratings are
written by a person and recorded with the story (BA-06 §3.10).

**Reuse kit (owner, 2026-12-23):** Under every chart on Stories, Pulse and Sources and credits: the chart image as PNG and SVG, a suggested caption, alt text, a citation, a link to the chart's page and a copy-ready credit line naming Bathys and every source. It offers no data: no CSV and no data files. The source link takes the reader to the provider's own download. No form, no sign-in, no email. The image counts as display, not redistribution, only when it shows derived, aggregated values and the source's terms allow display with credit (BA-06 §4.1); otherwise the chart is not published.

**Report an error (not in V1; owner, 2026-12-24, D9):** A quiet "Spot an error?" link at the end of every
method block, story and Atlas page. It opens a short form (what is
wrong, optional source, optional contact) that files a correction
candidate against the record's id through a small rate-limited POST
route in the `ocean` extension (operator, 2026-12-22). Reports wait for review;
accepted ones become `correction_history` entries on the record, which
every record type carries (stories, curated entries, events; BA-06
§3.10, §3.11), and show publicly.

**Story player:** Plays a story as a tour: audio narration with
captions, chapter markers on a progress bar, and the page moves
to each chapter's anchor. Pause, skip, resume from where you
left. Orrery's `AudioOverlay`, `TourAnchors` and `SiteStoryPanel`
are the model.

---

## 9. Responsive Behaviour — Mobile-First

Bathys is mobile-first, consistent with the orrery. Mobile is
the primary design target. Desktop is a progressive enhancement.

> See BA-04 OQ-02 (revised to mobile-first) and OQ-06 (mobile-
> first Lab simulator design).

**Mobile (< 768px) — the primary target**
Single-column layouts. Full-width cards. Touch-friendly tap
targets (minimum 44px). Globe fully functional via touch. The
Lab uses preset-profile card picker as primary interaction.
All seven surfaces fully functional at mobile width.

**Tablet (768–1199px) — enhancement layer**
Globe and content scale cleanly. Lab panels stack vertically.
Cards 2-column. Side-by-side layouts begin to appear.

**Desktop (1200px+) — full enhancement**
Three-panel Lab simulator with free-draw canvas (after V1, D4). On the
Globe a small card opens the Atlas panel (D17). Card grids at 3+ columns.

All CSS written mobile-first: base styles target mobile, `min-width`
breakpoints layer in enhancements. No `max-width` queries for layout.

---

## 10. Accessibility

> Requirements locked at concept level. Implementation is verified
> against the mock-up. The contrast audit of every register is pending.

Bathys is a scientific and educational resource. Accessibility
is part of the claim that anyone can use it.

### 10.1 Contrast ✅ LOCKED

All text meets WCAG 2.1 AA:

- Normal text (< 18px): minimum 4.5:1
- Large text (≥ 18px or ≥ 14px bold): minimum 3:1
- UI components and graphical objects: minimum 3:1

Every depth register's token values must be audited for contrast
before the tokens are set (the audit is pending). Mesopelagic and bathypelagic
registers are highest risk — dark backgrounds with blue text.
Cousteau red (#FF6B35) on dark navy must be verified for small text.

### 10.2 Keyboard navigation ✅ LOCKED

All interactive elements keyboard-accessible. Tab order follows
reading order. Focus indicators visible — accent colour ring,
minimum 2px solid. Globe navigable by keyboard (arrow keys
rotate, +/- zoom, Escape dismisses panels). Free-draw Lab
canvas is pointer-only; keyboard equivalent is the preset-profile
mode.

### 10.3 Screen reader support ✅ LOCKED

All images have meaningful `alt` text. Decorative images use
`alt=""`. The globe has `role="application"` with `aria-label`
and keyboard instructions. All charts have a visually-hidden
text alternative (for live charts, including the freshness
stamp). Tissue compartment bars have live `aria-valuenow`
attributes. The deco schedule is a proper `<table>` with `<th>`
headers.

### 10.4 Reduced motion ✅ LOCKED

All animations respect `prefers-reduced-motion`. 3D scenes stop
auto-rotation and camera flights, and the descent becomes a stepped
sequence. Globe particle
system switches to static directional arrows. Depth register
transition becomes instant. Card flips become crossfades.

### 10.5 Colour independence ✅ LOCKED

IUCN status, depth zones, MPA categories, verification status and
anomaly scales use colour AND a
text label — never colour alone. The depth register system must
be tested against deuteranopia and protanopia. Surface turquoise
and Cousteau red must be specifically tested.

---

*Bathys — BA-05 Design System · v0.5 · December 2026*
