# Design language study for an ocean learning site

Scope: one product, an ocean learning site built around a 3D globe you dive into, with story, atlas and science areas. Palantir and TradingView are used for visual and interaction patterns only. Reference board: `index.html` in this folder.

What was reached and what was not: Screenshots of about 30 pages were captured; the ones used on the board were reviewed by eye; 3 of the 4 sci-fi articles (SitePoint and two Medium pieces) returned HTTP 403 and were not read. Only the In The Mood article was read in full, so every film or studio named below that is not in that article is from general knowledge and is marked "(general knowledge)". Only three of the four requested studios were reachable (Territory Studio, GMUNK, Cantina Creative home pages; Perception failed), and those home pages show little interface work, so the studio notes are thin. Palantir product pages for Gotham and AIP rendered empty and were not reviewed.

## 1. Direction A: pro tools and sci-fi interfaces

### Palantir (seen: home, Foundry, Apollo, docs hub)

1. Dark, grainy, warm-gradient hero with almost no content: atmosphere first.
2. A floating translucent nav bar with rounded corners over the hero, and square outlined buttons: soft container, hard controls.
3. A grotesk with tight tracking at light-to-regular weight; wide generous line spacing in marketing, small caps and mono-flavoured labels in diagrams.
4. Products explained as isometric line drawings (Foundry "human + agent teams" layers) rather than screenshots.
5. One sculptural object per page (Apollo's iridescent glass ribbon) instead of a collage.
6. Docs hub as colour-blocked tiles, Ctrl+K search as the main control, light/dark toggle, spotlight thumbnails of dark map views.
7. Heavy legal and consent furniture; banners and disclaimers form part of the look.
8. Restrained palette: black, off-white, one slate, pastel tiles.

### TradingView (seen: symbol page, screener, heatmap, widgets page, phone symbol page)

1. Entity page template: breadcrumb trail, logo, ticker chip, big key figure with signed delta, a tab row, then an area chart.
2. Range switcher under the chart where each range displays its own change figure: a time scrubber that also summarises.
3. A dashed reference line ("prev close") that labels where you were.
4. Screener table: logo-plus-chip as row anchor, right-aligned tabular numerals, quick-filter pills, switchable column sets.
5. Heatmap treemap: size and colour encode two variables; logos inside cells; click a group label to drill down.
6. The entity chip is the unit of the whole product: it recurs in tables, headers, search and text.
7. Plain white UI with one accent and a black marketing page with neon-gradient glass cards.
8. Same layout collapses to one column on a phone without losing the header and key figure.

### Sci-fi interfaces (In The Mood article read; studios skimmed)

1. Ambiguity as storytelling: a screen you do not fully understand but want to touch (Severance numbers task).
2. Alien technology grounded in a familiar data picture (ship maps based on weather maps, in pink, orange and neon beige: Jupiter Ascending).
3. Layered, semi-transparent text blocks that overlap like ads or notices (The Expanse).
4. The interface comes to the person: a projected dossier spilling over a table (D.E.B.S.).
5. Interface as atmosphere: coloured light, glitch and a swipe gesture carry the tension (Underwater).
6. Warm, lived-in colour and soft waves and lines (Blade Runner 2049 vehicle controls), against round shapes, negative space and clarity for the powerful.
7. Studios (home pages only): Territory Studio (screen graphics, quiet serif list), GMUNK (hairlines, one huge grotesk line, black), Cantina Creative (lead with showreel video of the interface in motion).
8. From general knowledge, not from the articles: Oblivion and Prometheus (light-on-glass, sparse maps), Blade Runner 2049 holographic UIs, Annihilation and Arrival (organic, non-grid symbols).

## 2. Direction B1: nature and ocean conservation (seen: National Geographic Oceans, Ocean Census, Nekton, Our Planet, BBC Earth, Oceana, The Ocean Cleanup)

1. A photograph or footage of a real thing carries the whole screen; type is laid on top.
2. A single accent as brand device (NatGeo's yellow vertical rule, Nekton's acid yellow).
3. Serif headlines for mission statements (Nekton, Our Planet), caps tracked-out labels for category.
4. Condensed caps and near-black navy for discovery and census (Ocean Census).
5. Narrative scaffolding: a series tag ("Blue Planet III"), a progress rail (Watch / New / Act / Discover).
6. Cards with circular thumbnails or large lead stories over a headline; pages scroll as a magazine.
7. Stakes are explicit: a counted tally of species, kilograms or kilometres.
8. Weak points: ad and consent walls, donate-first navigation, loud campaign colours.

## 3. Direction B2: research vessels and expeditions (seen: Schmidt Ocean Institute, Nautilus Live and OET, MBARI, NOAA Ocean Exploration, OceanX, REV Ocean, British Antarctic Survey, JOIDES Resolution, Ifremer, GEOMAR)

1. The ship is a character: a hero image of the vessel, named on every page, with its vehicles (ROV SuBastian, the Nautilus ROVs) as sub-objects.
2. Cruises, expeditions and data are first-level navigation (Schmidt: Cruises, Data, Publications, Galleries; MBARI: Data, Directory).
3. Live-dive pages make the video the page (Nautilus Live).
4. Cruise tracker as a small orthographic globe with a "live position" label (British Antarctic Survey).
5. A fixed rail of big icon entry points for learners (JOIDES Resolution: Expeditions, For Educators, For The Public).
6. Contour-line texture and bathymetry as decoration (Ifremer).
7. Colour comes from the water and the hull: navy, signal red, white, helideck orange, one cyan.
8. Facts tables (occupied, staff, tabs for science, facilities, projects) as a plain strong structure.
9. Rounded friendly type and wave-shaped section edges for the newer organisations (REV Ocean).
10. Cinematic submersible-in-the-dark frames with a hairline rule and a mono kicker (OceanX).

## 4. Why the pro tools feel masculine and military

- Colour: near-black or steel grey backgrounds; red/green for good/bad; a single hazard-orange or electric-blue accent; no mid-tones; saturated neon on black.
- Density: every pixel is a number; stacked panels with no breathing room; tabular numerals and small caps labels everywhere; many fixed widgets.
- Borders: hard 1 px outlines, square corners, panel-in-panel boxing; buttons are rectangles with white outline or solid fill (Palantir's square outlined buttons).
- Typography: neutral grotesk, uppercase tracked labels, monospaced numbers and coordinates; no serif, no italics, no human voice; terse noun phrases.
- Iconography: thin geometric line icons, crosshairs, reticles, targets, radar sweeps; chevrons and arrows; abstract nodes and links; very few living things.
- Motion: snap, blink and tick; counters that flick; scanning lines; instant state change; no easing that suggests water or breath.
- Language and imagery: "command", "intelligence", "operations", "deploy"; defence disclaimers; stock isometric diagrams of data layers.
- The cure is not to remove density but to change its material: soft edges instead of borders, a living colour set, slow easing, and living subject matter.

## 5. Three fresh directions

All three keep what the pro tools do best (an entity chip that recurs everywhere, a key figure with its range switcher, tables and treemaps that compare things at a glance) and what the vessels do best (the ship, live position, cruise as spine), and replace the masculine material. Each says what it takes from A (pro tools and sci-fi) and what from B (conservation and vessels).

### Direction 1: Bioluminescent Atlas

A dark, deep-water interface where information glows rather than sits in boxes. Panels do not exist; data appears as points of cold light that gather when you dive and dissolve as you ascend. The sense is of looking through a viewport at a living thing, not operating a console.

- From A: Atlas-page template from the TradingView symbol page (breadcrumb, chip, key figure, tabs, range switcher with per-range change); Jupiter Ascending's "familiar map, odd colour" rule applied to bathymetry; layered translucent text (The Expanse) for notes over the globe; Blade Runner 2049's soft coloured waves and lines.
- From B: OceanX and Nautilus Live submersible-lit frames; Ifremer contour lines as the only decoration; Schmidt's ROV as a character.
- Palette: abyss ink (#050b14), midnight teal (#0b2a3a), photic cyan (#3fd0e0), biolume green-blue (#5ef2c0), jelly magenta (#d86bff) for rare items, warm amber (#ffb86b) for human and vessel marks, foam white text (#e6f4f7).
- Type: a humanist grotesk for body (a rounded, warm sans), a high-contrast serif italic for species and place names, tabular figures in a light mono for coordinates and depth.
- Motion: slow ease-out, 600 to 1200 ms; elements fade with a little blur and drift; particles gather along currents; depth changes the light colour and low-pass the interface; no snap, no blink.
- Linked object inside a sentence: the name set in serif italic with a faint cyan glow underline that breathes slowly; a tiny luminous dot at the start whose colour tells the kind (cyan place, green species, amber vessel, magenta expedition); on hover a soft glass card eases in with a thumbnail, one figure and a "dive in" arrow.
- Globe: the sphere is a dark sea with a halo; marks are glowing points; zooming in turns the land to matte shade; lines show currents and cruise tracks in amber.
- Story: full-bleed footage with text on a thin glass strip that follows the scroll; linked objects light the corresponding point on a small globe beside the text.
- Atlas page: a species or place page with a large breathing portrait, key figure in light mono (depth range, status), a range switcher by month or decade that scrubs the glow; related places and species shown as drifting chips.

### Direction 2: Field Notebook, Salt and Paper

The calm, warm opposite of a console: an expedition notebook and chart table set on a screen. Light mode by day, dusk mode by night. Information sits on paper-like layers with soft shadows, hand-drawn-feeling marks, and a ship's log voice. The wonder is in the drawings and the real photographs; the density is that of a good field guide.

- From A: TradingView's screener and heatmap density, but with paper-warm colour and soft chips; Palantir's isometric diagrams, redrawn as ink illustrations; Territory-style quiet serif type; the ambiguity idea from Severance in small ink glyphs that unfold into explanations.
- From B: NatGeo's single yellow rule as a marker device; Our Planet's progress rail for stories; JOIDES Resolution's icon rail for learners; British Antarctic Survey's facts table and live-position globe; Schmidt's compass rose.
- Palette: chart paper (#f3ede0), sea-glass (#9fc9c0), deep ink-navy (#13273a), signal vermilion (#e0553a) for the ship and current position, kelp (#4c6b4a), buoy-yellow (#f2c230) for the single marker rule.
- Type: a text serif with real italics for stories; a clean humanist sans for the interface; small caps for chart labels; a fine mono for coordinates.
- Motion: paper-like: slide and settle with a small overshoot; ink lines draw on; the compass rose turns slowly as the globe turns; nothing flashes.
- Linked object inside a sentence: the name in a darker ink with a dotted underline (like a map reference); a small pictogram (leaf, fish, anchor, flag) the size of a lowercase letter before it; hover or tap lifts a paper card with a small ink drawing, a fact line and a "see in the atlas" link.
- Globe: a printed-chart look: soft shaded relief, thin graticule, contour lines for depth, vessel track in vermilion; the sea is pale sea-glass, not black.
- Story: a magazine layout; wide margins; marginal notes next to the text where each linked object is noted like a footnote with its own thumbnail; chapter rail on the side.
- Atlas page: breadcrumb by taxonomy or geography, a drawn portrait, a facts table (like the vessel table at the British Antarctic Survey), a depth-range scale as a ruler, and a time slider drawn like a log line.

### Direction 3: Open Water Light

A bright, airy, refractive direction: the interface is made of light through water: caustics, soft gradients, aqua glass. It is the "breeze" version, optimistic and approachable, closest to the "unthinkable fresh" brief because it feels like nothing a defence-tech site would produce. Pale scenes with gentle colour, large rounded shapes, wave-shaped section edges and a floating glass control strip.

- From A: Palantir Apollo's single iridescent glass object as the hero device; TradingView widgets page's luminous glass cards, kept light and aqua instead of neon on black; Underwater's coloured light as atmosphere, here warm daylight; Jupiter Ascending's weather-map palette as the data colour set.
- From B: REV Ocean's rounded geometric sans, wave-shaped edge and mint button; Ocean Cleanup's aerial calm; Nekton's reef photograph; NOAA's clear section structure; Oceana's friendly campaign cheer, toned down.
- Palette: shallow lagoon (#d9f3f1), clear aqua (#52c7c9), sunlit sand (#f6e9cf), coral (#ff7a66), deep blue as text only (#12384f), soft white (#fbfdfd); gradients from turquoise to deep blue as depth increases, never black.
- Type: a rounded geometric sans in large sizes for headings (like REV Ocean), a clean grotesk for text, tabular figures in the same family; no serif except pull quotes.
- Motion: swell: elements rise and fall in a slow sine; caustic light ripples over cards at low opacity; the globe tilts with inertia; 400 to 900 ms ease-in-out; parallax on photographs.
- Linked object inside a sentence: a soft rounded pill, tinted by kind (aqua place, coral species, sand vessel, blue expedition), with a small round thumbnail in place of a bullet, the same size as the text; on hover it grows a little and shows a floating glass card with the photograph.
- Globe: a bright pearly sphere with turquoise shallows fading to deep blue; marks are small rounded pins and soft ripples; dive transitions go from daylight to deep blue as you descend.
- Story: large photographs, a floating glass control strip (play, chapter, depth) at the bottom, text on a pale panel with wave-shaped top edge; linked pills sit inline and a small mini-globe ripples when you point at a place.
- Atlas page: a hero photograph with a circular key-figure badge, tabs as soft pills, the range switcher as a rounded scrubber that shows the change per period like TradingView's row, and a treemap or bubble field for related species in sea colours.

### Choosing between them

| | Bioluminescent Atlas | Field Notebook | Open Water Light |
|---|---|---|---|
| Mood | awe, dark, cinematic | calm, scholarly, warm | bright, friendly, breezy |
| Best for | the globe dive | long stories and sources | first-time learners, mobile |
| Biggest risk | low contrast, GPU cost | looks traditional | looks like a lifestyle site |
| Distance from the military look | far | far | farthest |

A reasonable blend is Direction 3 for the shell and daylight scenes, Direction 1 for the deep-dive state below the photic zone, and Direction 2's notebook margin for the Story and Sources pages. This is a suggestion, not a verified design.

## 6. What was not checked

- No interaction (hover, drill-down, live pages) was tested; all notes come from static first-screen captures, many with consent dialogs in view.
- Palantir Gotham and AIP, WHOI, WWF, Mission Blue, Perception, the NatGeo Pristine Seas pages and three sci-fi articles were not reviewed.
- No contrast, performance or accessibility measurements were done for the proposed palettes. The hex values are starting points.
- Rights: third-party screenshots are for private study; nothing here has been cleared for reuse.
