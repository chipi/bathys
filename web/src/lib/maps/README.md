# The base data of the site's maps

The maps Bathys draws by code stand on one coastline: Natural Earth's 1:110m land. How a map is made from it
is in [the maps recipe](../../../../docs/recipes/maps.md).

## Source

| Field    | Value                                                                                                |
| -------- | ---------------------------------------------------------------------------------------------------- |
| Provider | Natural Earth, <https://www.naturalearthdata.com>                                                    |
| File     | `geojson/ne_110m_land.geojson` (1:110m physical vectors, land)                                       |
| Version  | tag `v5.1.2` of the official repository, <https://github.com/nvkelso/natural-earth-vector>           |
| Address  | <https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_land.geojson> |
| Fetched  | 2026-12-28                                                                                           |
| Size     | 138,160 bytes                                                                                        |
| SHA-256  | `9e0729ee253ca7d7a5c4ae9395fb1902264c5377c52e224d13dd85010e2835d9`                                   |

## Terms

Read on 2026-12-28 at <https://www.naturalearthdata.com/about/terms-of-use/>:

> All versions of Natural Earth raster + vector map data found on this website are in the public domain. You may
> use the maps in any manner, including modifying the content and design, electronic dissemination, and offset
> printing.

> No permission is needed to use Natural Earth. Crediting the authors is unnecessary.

The data may therefore be kept in this repository and changed. Bathys names the source all the same, under each
map ("Base map: Natural Earth") and on the Credits page.

## The files here

| File                          | What it is                                                                                                                                                                                     |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `land-110m.json`              | The provider's 127 polygons as flat rings of longitude and latitude, rounded to 0.01 degree; each ring's closing point, a copy of its first, is dropped. No polygon is added, removed or moved |
| `world-equal-earth-155e.json` | That land projected for the world map: Equal Earth centred on 155° E, cut at 25° W, thinned to 0.25 units of a map 356 wide, coordinates to 0.1 unit; with the outline of the world            |
| `project.ts`                  | The projection, the cut and the thinning                                                                                                                                                       |
| `worlds.ts`                   | The world maps the site draws                                                                                                                                                                  |

## Making them again

```bash
curl -sSLO https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_land.geojson
node scripts/maps_base.mjs ne_110m_land.geojson
cd web && npx prettier --write src/lib/maps
```

Run the first line outside the repository and give the second the file's path. The script refuses a file whose
SHA-256 is not the one above. Without an argument it re-projects `land-110m.json` alone, which is what a change
to `project.ts` or `worlds.ts` needs; `project.test.ts` fails while the projected file is out of date.
