# Mockup completion plan: real globe, catalogue, critique

> Working note · 2026-12-24 · Written at the owner's request before an
> overnight run. The owner decides every visual and scope choice; this
> plan does the work around those choices and lists them in §5 instead
> of making them.

## 1. What the mockup is for

The clickable mockup in `web/mockup/` becomes complete enough to review
and critique as one platform, and to show what the technology really
draws. Two gaps stop that today. The globe in the pages is a generated
stand-in, not our data. And the Atlas has no shape for research assets,
missions and organizations: the Vessels page mixes ships with
submersibles and calls all of them vessels.

## 2. How each phase runs

1. The work, in small commits, each with its checks.
2. A screenshot round of all mockup pages (`make mockup-shots`), added
   to the progress page so rounds can be compared side by side.
3. An independent review by the advisor agent, written into the phase's
   section below with its verdict.
4. The review's material fixes, then the next phase.

Nothing visual is decided on the owner's behalf. A phase that reaches a
choice prepares the options as pictures, records them in §5 and moves
on with the parts that do not depend on it.

## 3. Phases

### P1. Real data in the 3D prototype

- Detail boxes for the owner's places: Raja Ampat, Galápagos, Cocos
  Island, the northern Red Sea, and Fiji as two boxes, because a box
  cannot cross 180 degrees. Seabed from GEBCO, land from Sentinel-2 near
  the coast.
- The light line through Taveuni: the OSM land lookup did not wrap at
  180 degrees. Fixed in `prepare_osm.geoms()`; `check_seam.py` fails
  before the fix (edge step +21.8) and passes after, with a thin margin
  (worst row 3.8 to 5.8, limit 6).
- The colour step at the 180 degree join: EOX fills gaps in its 2016
  mosaic with pure white, and one side of the line had Sentinel-2 while
  the other had none. Gap areas are masked and Sentinel-2 fades to Blue
  Marble before them (join 23.1 before, 0.9 after). The first mask also
  removed real desert in the Red Sea box; the review caught it, and the
  rule now keeps all of the desert. Taveuni at 180 degrees and most of
  Cocos Island are Blue Marble, because EOX has no Sentinel-2 there.
- The spots off the Vis coast: fix D (owner's choice) is on the tiles
  of the four EMODnet regions (re-rendered after fetching their 49,498
  Sentinel-2 tiles). On disk it cuts the Vis coast speckle by 12 %; the
  dimples are softer but still visible, so C1 stays open.
- Review (advisor, 2026-12-24): PASS WITH FIXES. Fixed: the desert mask,
  the overstated README and check, the stale plan text. Open: the pale
  line in the sea at Taveuni (most likely the app's layer clipping,
  untested), D's level-9 pop (C4).

### P2. The real globe in the mockup

- The stand-in globe images on Home, Globe, Pulse, Species, Vessels and
  Place are replaced by renders from prototype 01, credited on the page
  as the prototype credits them.
- The colour treatment follows the owner's clear-day choice (G) through
  the image layers' brightness, contrast, hue and saturation in the
  renderer, so the tiles are not re-rendered for a colour change.
- The Globe page shows the globe height and a zoomed place; each layer
  switch shows a real render where data exists and says "not yet" where
  it does not.
- Gate: a screenshot round, the Impeccable detector on the changed
  pages, the advisor's review.
- Review (advisor, 2026-12-24): PASS WITH FIXES; all applied. The
  relief readout follows the render, the credit is on all six pages in
  OpenStreetMap's required form, captions name EMODnet where it is the
  seafloor, GEBCO is the 2026 grid everywhere, every switch without a
  render says so, the zoomed view clears the side panel, and each round
  also captures the Globe page's states. The detector's low-contrast
  flags on the new pages are false: measured 7.7:1 to 18.7:1.

### P3. The catalogue: assets, missions, organizations

- Three Atlas kinds instead of one Vessels list: research assets (the
  machines), missions (what they did), and organizations (who runs
  them), linked both ways, the way the orrery links its fleet and
  missions.
- A proposed grouping of assets: research ships, crewed submersibles,
  remotely operated vehicles, autonomous vehicles, gliders, profiling
  floats, drifters, moorings and observatories, habitats, drill ships.
- Organizations by kind: intergovernmental bodies (the IOC of UNESCO and
  the UN Ocean Decade among them), government agencies, research
  institutes, universities, foundations, programmes and consortia.
- A table of the registries that could fill each kind, every licence
  "to verify" until read.
- Mockup pages for each kind's index and one entry, and the Vessels page
  reshaped into the assets index.
- Gate: the advisor's review, then a critique of the new pages.
- Built as a draft: `vessels.html` became Research assets, with new
  `missions.html` and `organizations.html`, each an index with a filter
  and one entry. Review (advisor, 2026-12-24): PASS WITH FIXES as a
  draft; the fact fixes are applied (Aquarius from 1987, run by its
  university since 2013; HMS Challenger's service years; operators kept
  apart from coordinating networks; unverified dates marked sample).
  The model itself is the owner's: C5 to C10.

### P4. Polish and critique round 3

- The Impeccable polish pass over every page, limited to fixes that keep
  the chosen direction.
- Critique round 3, scored against rounds 1 (26/40) and 2 (27/40). Its
  findings that change direction or content are listed for the owner,
  not applied.
- Done 2026-12-24: round 3 scored 26/40 (trend 26, 27, 26, with two new
  catalogue pages and the real globe in scope), 26 findings. Its two
  assessments ran isolated; the detector's 60 low-contrast flags are
  false (every visible text measures 6.5:1 or more). The polish pass
  fixed F1, F3, F4, F5, F7, F8, F9, F25 and F26; screenshot round 4 has
  15 pages and 8 Globe states with no problems. The rest is C11 to C13
  and the open findings in the snapshot.

### P5. Close

- The progress page holds every round.
- `DESIGN.md` and the provenance of every shipping raster, as the
  direction contract requires, once the owner has reviewed P1 to P4.

## 4. Not in this run

- The Atlas "By depth" view: waiting for the owner's verdict.
- The logo, parked by the owner.
- Removing the two unchosen flavours.
- The whole Red Sea in detail (about ten times the northern box).
- The IA conflict between the globe at `/` and a separate Home.

## 5. Choices for the owner

Filled in during the run. All thirteen were decided by the owner on 2026-12-24.

| # | Choice | Options | State |
|---|---|---|---|
| C1 | Vis coast: smooth lone near-shore shoals as well as fix D | D only (applied); D plus smoothing single-cell shoals shallower than 40 m, which cuts the coast speckle further (6.87 against 7.56) but also smooths real rocks | Decided (owner, 2026-12-24): D only, no smoothing; the island fixes of 24 December reduced the Vis dimples further |
| C2 | Red Sea in detail | The northern box (Sinai, Hurghada, the Gulf of Aqaba), rendered; the whole sea, about ten times the Sentinel-2 tiles | Decided (owner, 2026-12-24): the northern box |
| C3 | Colour of the real globe in the pages | Your G filter, kept on the real render (applied; its sea turns a vivid blue, because G was tuned on the greyer stand-in); the real render as drawn, which reads most like a clear day from space; G's colour without its dimming | Decided (owner, 2026-12-24): the real render as drawn, without G |
| C4 | Fix D at every level | D from level 10 only (applied; level 9 keeps the spots, so they pop away when zooming in); D at all levels and in the GEBCO regions too | Decided (owner, 2026-12-24): D at all levels |
| C5 | The Atlas kinds and their names | The draft's three (research assets, missions, organizations); BA-02's five (vessels, habitats, fleets, expeditions, institutions), whose names the glossary already fixes | Decided (owner, 2026-12-24): the three (research assets, missions, organizations); BA-00 and BA-02 follow |
| C6 | A fleet (Argo's floats, an institute's ships) | A row among assets (drafted); an organization; its own kind, as BA-02 has it | Decided (owner, 2026-12-24): not a kind; a list on its organization's page |
| C7 | A programme (Argo, GO-SHIP, ocean drilling) | A mission (drafted); an organization | Decided (owner, 2026-12-24): a mission, with child missions |
| C8 | The UN Ocean Decade | A programme among missions (drafted); a coordinating organization; a frame whose endorsed actions are missions | Decided (owner, 2026-12-24): a programme, so a mission, whose endorsed actions are child missions |
| C9 | Habitats, and what counts as an asset | Habitats among assets (drafted) or a place kind (BA-02); whether satellites, drifters, tagged animals and cabled observatories are assets | Decided (owner, 2026-12-24): an underwater habitat is an asset, a stationary one carrying instruments, like a ship that stays put. Assets carry instruments: ships, submersibles, robots, floats, satellites, observatories, habitats. Tagged animals are observations, not assets |
| C10 | A single crewed dive (Trieste, 1960) | A mission of its own (drafted); an event within an expedition | Decided (owner, 2026-12-24): a mission of its own when it is notable in itself; otherwise an event within its mission |
| C11 | Home on a phone (critique F2) | The ocean today first, as the owner chose on 2026-12-23 (kept); the headline and search first, as the critique asks | Decided (owner, 2026-12-24): the ocean today first; search is in the header on every page |
| C12 | Going below the surface (F6) | The flat seabed render with an honest caption (now); a depth-banded water column with the seabed at its base until the water is drawn | Decided (owner, 2026-12-24): the water column drawn from real model data (temperature by depth) |
| C13 | The working pages (critique question 1) | Tables, as now; views to look into (the depth-ordered Atlas, layers on the globe) | Decided (owner, 2026-12-24): both, one view per page to switch to. Revised the same day: the catalogue pages open on cards, as Orrery's fleet and missions do, with a list (the table) and a view beside them |
