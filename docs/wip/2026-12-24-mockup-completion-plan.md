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
  before the fix (edge step +21.8) and passes after (+4.9, limit 6).
- The spots off the Vis coast: EMODnet's 115 m land cells reach past the
  OSM coast and were shaded as flat 0 m squares. Fix D (owner's choice)
  fills them with the nearest sea depth for the sea shading only; it
  cuts the coast speckle by 14 % on the same renderer. A second cause
  remains on the west coast; it is investigated before the hours-long
  re-render of the four EMODnet regions.
- Gate: both checks pass, zero page errors, the 14 place views retaken
  at the pinned high quality tier.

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

### P4. Polish and critique round 3

- The Impeccable polish pass over every page, limited to fixes that keep
  the chosen direction.
- Critique round 3, scored against rounds 1 (26/40) and 2 (27/40). Its
  findings that change direction or content are listed for the owner,
  not applied.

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

Filled in during the run.

| # | Choice | Options | State |
|---|---|---|---|
| C1 | Vis coast: smooth lone near-shore shoals as well as fix D | D only (applied); D plus smoothing single-cell shoals shallower than 40 m, which cuts the coast speckle further (6.87 against 7.56) but also smooths real rocks | Open; D only is applied |
| C2 | Red Sea in detail | The northern box (Sinai, Hurghada, the Gulf of Aqaba), rendered; the whole sea, about ten times the Sentinel-2 tiles | Open; the northern box is rendered |
