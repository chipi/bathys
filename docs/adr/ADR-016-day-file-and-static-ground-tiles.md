# ADR-016 — A day's map is one data file coloured in the browser; the ground stays static tiles on our origin

> **Status** · Accepted  
> **Date** · 2026-12-25  
> **Decider** · the owner  
> **TA anchor** · TA §components/tile-set · TA §components/rendered-assets · TA §contracts/daily-map-files  
> **Related RFC** · RFC-011 (tiles)  
> **Supersedes** · [ADR-010](ADR-010-static-tiles-on-own-origin.md)

## Context

[ADR-010](ADR-010-static-tiles-on-own-origin.md) decided static tiles for the ground and the protected areas, and
picture tiles from a route for the daily maps, with a second call for the value under the cursor (D14). That rested on
a day being about 90 MB of data. On 2026-12-25 the owner decided "One small data file per day, coloured in the
browser" (D95) and, shown the measured size, "remove it, we said no daily tile maps, right?" (D96). D-numbers are rows
of the [owner's decisions](../wip/2026-12-24-owner-decisions.md).

## Decision

**Daily maps.** A day's map is one data file per day: a job or a command writes the day's values, with no drawing and
no tiles, a route serves the file, the page colours it, and the same file gives the value under the cursor (D95). This
holds for data whose terms allow passing values on; a dataset whose terms forbid it is not served this way. One file
stands per day at its measured size: 0.93 MB, the median of 30 days, for temperature, difference from normal, error
estimate and mask together (D96; [measured](../wip/findings/day-file.md)).

**The picture-tile path is removed** (D96): the code that renders tiles, its command, its table, and its routes, the
tile route and the value route, together with the "one day's map" and "days held" routes, which read only that table.

**Ground and protected areas**, carried from ADR-010 unchanged. The Globe's ground (imagery, heights, land relief) is
static files beside the site, on the same origin, served by the same web server under a versioned path with long-lived
cache headers, with a content delivery network in front of the origin. Protected-area outlines are drawn into static
tiles, so that the browser never receives the shapes, and a route gives the name and category of the area under a
click (D15). The layer is absent until the provider's current terms are read in full (D51). One of the two sea imagery
sets ships, picked after the same six views are rendered with each (D55; open: O95).

## Rationale

For the dataset in hand a day is small enough to send whole, so the page needs one download, a change of variable
needs no request and reading a value asks nothing of the server. For the ground, static files add no new part, keep
the one-origin rule and let the delivery network sit in front without a path changing.

## Alternatives considered

- Picture tiles rendered by the daily job, with a value call (D14): a reader downloads only the sea in view. Set aside
  by the owner (D95, D96).
- One file per variable, about 0.4 MB each: a smaller first view, and a switch of variable costs a request. Set aside
  by D96.
- For the ground, an extension route: application workers serve hundreds of thousands of small files, and tiles and
  API share one process and one failure.
- For the ground, object storage with its own delivery network: a new service and cost, and on another address it
  breaks the one-origin rule.
- For the ground, one archive per layer read by byte range: a new reader in the globe code and a new tool in the
  pipeline.

## Consequences

Positive:

- A day is one file and one evidence record, and the value under the cursor is the number the layer is coloured from.
- The extension no longer depends on an image library.

Negative:

- A reader looking at one sea downloads the whole world.
- The file hands every value of a day to anyone who asks.
- A finer grid than the temperature one does not fit this format as it stands; currents are not measured.
- The host's disk and bandwidth carry the ground tiles, and a rebuild copies many small files.

## Not decided here

- **Which days are held**, as a route a page can ask: not designed.
- **How a day's evidence reaches the page**: not designed. The route answers the file alone, so no page can yet show
  a value from it with its evidence (TA §constraints/every-number-has-evidence).
- Where it is recorded that a dataset's values may be passed on: the route checks `show` only.
- The colour ramps; a phone's time and memory, which no phone has measured (RFC-011).
- How Pulse's globe picture is made when the job draws nothing (open: O108).
- The ground tile formats and the form of the version in their path (RFC-011, OQ-33); the land imagery licence
  (OQ-61).

## Implementation notes

`ocean/bathys_ocean/dayfile.py` writes the file (command `day-file`), `maps.py` serves it at
`GET /api/app/ocean/day-files/{day}`, and migration `ocean_0007_drop_map_day` drops the tile table. No job writes day
files yet. The ground pipeline of prototype 01 becomes the batch job that writes the ground tiles. Hosting and the
delivery network are deployment configuration and live outside this repository.
