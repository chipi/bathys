# Prototype plan and mock-up approach

> Working note · 2026-12-22 · Decisions taken with the owner by survey.
> Supersedes the "next step" part of the slice-1 brief.

## 1. What 3D means in Bathys

3D in Bathys is the ocean itself: a seafloor and water explorer for the
whole planet, like a map of the world above the sea, but below it. You
zoom from the globe down into the sea and see ridges, valleys, trenches
and shelves, with the water's temperature and currents above them, at
every depth.

Detailed 3D models (wrecks, chosen sites, models the owner points to)
come later, as enrichment of chosen locations on top of the base
explorer, and are added to the mock-up at the end, after the basics are
locked. Animal models are parked.

## 2. Prototypes

Each lives in `prototypes/NN-name/` in this repo, with a README stating
the question, what was measured and the verdict. Packages install inside
the prototype folder only (npm per folder, a Python venv per folder),
never globally. Test device: the owner's phone over the network, plus
desktop Chrome with a mid-range phone CPU and network profile for
repeatable numbers.

| # | Prototype | Question it answers | Order |
|---|-----------|---------------------|-------|
| 01 | Seafloor and water explorer | CesiumJS or MapLibre (BA-04 OQ-11); can a phone show GEBCO terrain with temperature and currents at depth? | First |
| 02 | Data on the platform | Can a Bathys extension fetch one day of ocean data into the platform and serve it from one API route? | First |
| 03 | Dive transition | Does the surface-to-abyss colour shift (BA-05 §4.4) carry the feel? | After the moodboard |

Prototype 01 details:

- **Engines:** the same scene built in CesiumJS and in MapLibre, measured
  on the phone (frame rate, load time, memory, how far the camera can go
  under the surface).
- **Seafloor:** GEBCO 2026 grid, 15 arc-seconds. Public domain; credit
  required (citation with DOI 10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa);
  must not be used for navigation or safety at sea; must not imply GEBCO
  endorsement. Full grid 7 GB uncompressed; the prototype uses the three
  areas below, cut with the GEBCO download app.
- **Water column:** Copernicus Marine Global Analysis and Forecast
  (GLOBAL_ANALYSISFORECAST_PHY_001_024): 1/12°, 50 depth levels to
  5,500 m, temperature, salinity and currents, daily, 10-day forecast,
  two-year rolling window. Needs a free account, which the owner
  creates. **The licence is not yet read**: the licence page did not load
  on 2026-12-22. The help centre gives the credit "Generated using E.U.
  Copernicus Marine Service Information" plus product DOIs, and defers
  to the Licence Agreement §2.4. Read §2.4 before the first download;
  stop if it blocks public tiles or images.
- **Places:** Mid-Atlantic Ridge (Azores), Mariana Trench, Mediterranean
  (Adriatic, Hellenic Trench, Gibraltar).

## 3. Moodboard

I gather 15 to 20 references: ocean data sites, 3D science sites, scroll
stories and nature documentary titles. Each gets a screenshot and one
line on what to take from it. The owner marks keep or drop. The kept set
drives the look: tokens, type, motion and texture.

## 4. Mock-up of V1

A clickable HTML mock-up in `web/mockup/` of every surface (Globe, Pulse,
Stories, Atlas, Science, Lab, Data) with real sample data, built on the
tokens agreed after the moodboard. Before building it, we agree in this
order: references, visual feel, UX approach, tokens. It becomes the
reference for the real app.

## 5. Order

1. In parallel: moodboard (owner reacts while I build), prototype 01,
   prototype 02.
2. After the moodboard: prototype 03, then tokens and the mock-up.
3. At the end: detailed locations and 3D models in the mock-up.
