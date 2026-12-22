# Ocean Data Bank: what Bathys takes from it

> Research note · 2026-12-22 · Outside inspiration
> Read: the home page of oceandatabank.com and one full entry, "El Niño
> and the corals burnt before" (15.12.2026), through a fetch tool that
> summarises pages. Quotes come from that summary.

---

## What it is

A library of data-driven charts and maps made by Oceanographic magazine
(CXD Media Ltd) with Kanaloa. The site says: "Open-source visualised
data. Free to download."

- Each entry has a topic category, a date, a headline and a static chart,
  infographic or map.
- Categories: Polar & Ice Ecosystems, Climate Change, Coral & Reef Life,
  Fisheries Impact, Ocean Law & Governance, Coastal & Estuaries, Plankton
  & Microbes, Whales & Cetaceans, Fish Species, Scientific Research,
  Coastal Communities, Ocean Restoration, Deep Sea & Abyssal, Marine life.
- Browsing: "Spotlight" and "Watch" tags, a Shuffle button, keyword
  search.
- Cards on the index show only category, date and title: no source line,
  no download, no embed.
- No API, no live data, no 3D, no interactive maps.

## Anatomy of one entry ("El Niño and the corals burnt before")

- **Graphic:** a static Pacific-centred map. An orange band shows NOAA's
  forecast of severe reef heat stress; purple dots mark reef areas, darker
  for reefs that reached severe heat more often in 2023–25. A short list
  of the most vulnerable reefs sits under the map. Credited to a named
  graphic designer.
- **Text:** about 1,300–1,500 words in fixed sections: What it shows · Why
  it matters · How it was made · a data-robustness table · Caveats · What
  it's not · media usage · Sources (five items).
- **Method, stated as numbers:**
  - Heat in Degree Heating Weeks; 8 or more signals expected severe
    bleaching and likely coral death.
  - Reef pixels grouped into half-degree squares; a square counts as
    exposed if at least half its reef pixels reached the threshold.
  - "Most exposed": exposed in two or more of 2023–25 and forecast at the
    threshold. "Highly exposed": exposed in one year.
  - Forecast uses a 60% model-run threshold; a stricter 90% version is
    also reported.
  - Dots are not scaled to reef size. The groupings and region names are
    stated to be the authors' own, not NOAA's.
- **Robustness table:** six criteria, each rated Strong or Moderate.
- **Sources:** full citations with product, version and dates, e.g. "NOAA
  Coral Reef Watch (2026). Version 3.1 Daily Global 5km Satellite Coral
  Bleaching Degree Heating Week … Annual Maximum Composite, 2023–2025" and
  the Four-Month Outlook Version 5 (CFSv2) "issued 1st December 2026".
- **Reuse:** PNG and SVG downloads, CC BY 4.0, a suggested caption, alt
  text and a copy-ready credit line. Downloads require agreeing to a data
  use policy; the SVG also requires name, email and intended use. Users
  are asked to keep credit, sources and context, and to use the graphic
  whole.
- **Feedback:** a "Spot an error?" contact form.
- **Sharing:** email and LinkedIn; no embed code.

## Taken into Bathys

| Idea | Where it landed |
|---|---|
| Fixed seven-part method block, including "What it's not" | BA-02 §5, BA-05 §8, BA-06 §3.10 |
| Robustness table, rated by a person | BA-05 §8, BA-06 §3.10 |
| Thresholds as numbers; own choices marked apart from the provider's | BA-02 §5, BA-06 §3.10 |
| Versioned, dated source citations | BA-06 §3.10 and checklist |
| Reuse kit (PNG, SVG, CSV, caption, alt text, credit line), no form | BA-05 §6.8 and §8 |
| "Spot an error?" feeding correction history | BA-05 §8 |
| Past-and-forecast story format | BA-02 §5 |
| NOAA Coral Reef Watch as the second Globe layer candidate | BA-03 §1.11 |
| Source line on story cards | BA-05 §6.4 |

## Not taken

- Static images: Bathys charts are live, regenerated from the platform,
  with a freshness stamp.
- Downloads behind a name-and-email form: Bathys's open-data audience
  gets them without a form.
- Index cards with no source line.

## Not checked

- Whether other entries follow the same template.
- Whether "open-source" covers the underlying data or only the graphics.
- Which toolchain draws their maps.
- Ocean Data Bank's own data use policy text.
