"""The product ``sea-slices`` (RFC-023) and its job: the sea cut open anywhere, from the World
Ocean Atlas 2023 (NOAA NCEI) and the sea floor of NOAA ETOPO1.

The atlas holds averages of many years, so the bundle changes only with a new edition. A run
fetches what is not held, then builds and publishes only where the bundle of these inputs does not
already stand. Values are a degree apart. The sea floor is the deepest value of each tenth of a
degree, taken from every second arc-minute of the relief and, where that is deeper than 6,000 m,
from every arc-minute, so that a trench keeps its depth.
"""

from __future__ import annotations

import json
import logging
from datetime import date
from pathlib import Path
from typing import Callable

import httpx
import numpy as np
from scipy import ndimage

from . import dayfile, interactive_build as built, products

ID = "sea-slices"
METHOD_VERSION = "sea-slices-v2"
WOA = "https://www.ncei.noaa.gov/thredds-ocean/dodsC/woa23/DATA"
ETOPO = "https://cwcgom.aoml.noaa.gov/erddap/griddap/etopo180.nc"
DOI = "10.25923/a78k-gq49"
DATASET = products.Dataset(
    provider="NOAA NCEI",
    dataset_id="noaa-woa23",
    version="2023",
    doi=DOI,
    title="World Ocean Atlas 2023",
    short_name="World Ocean Atlas 2023",
    landing_url="https://www.ncei.noaa.gov/products/world-ocean-atlas",
    licence="Openly available to the public; acknowledgement asked",
    licence_url="https://www.ncei.noaa.gov/products/world-ocean-atlas",
    credit_text=(
        "Garcia, H. E. et al. (2024), Locarnini, R. A. et al. (2024) and Reagan, J. R. et al. "
        "(2024). World Ocean Atlas 2023, volumes 1 to 3: temperature, salinity and dissolved "
        "oxygen. NOAA National Centers for Environmental Information. Sea floor: NOAA National "
        "Geophysical Data Center (2009), ETOPO1 1 Arc-Minute Global Relief Model."
    ),
    cadence="with a new edition",
)

#: The depths of the slices, metres.
LEVELS = (0, 10, 20, 30, 50, 75, 100, 125, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000)
LEVELS += (1200, 1400, 1600, 1800, 2000, 2500, 3000, 3500, 4000, 4500, 5000, 5500)

#: Each a variable of one file of the atlas: folder, period, the file's letter.
FIELDS = {
    "oxygen": ("oxygen", "all", "o", "o_an"),
    "temperature": ("temperature", "decav", "t", "t_an"),
    "salt": ("salinity", "decav", "s", "s_an"),
    "before": ("temperature", "5564", "t", "t_an"),
    "before-count": ("temperature", "5564", "t", "t_dd"),
    "after": ("temperature", "B5C2", "t", "t_an"),
    "after-count": ("temperature", "B5C2", "t", "t_dd"),
}
#: A byte of a layer is ``(value - off) / step``.
ENCODE = {
    "oxygen": {"off": 0.0, "step": 1.6},
    "temperature": {"off": -2.0, "step": 0.13},
    "salt": {"off": 26.0, "step": 0.06},
    "change": {"off": -2.5, "step": 0.02},
}
#: A floor byte is ``255 * sqrt(depth / FLOOR_MAX)``; 0 is land.
FLOOR_MAX = 11000.0
#: From this share of measured neighbours the change is drawn.
MEASURED = 0.14
CHANGE_BOTTOM = 2000
DEEP = 6000
MAP_NORTH, MAP_ROWS = 72, 146

#: The first and last year each average of the atlas is made from.
YEARS = {"oxygen": [1965, 2022], "temperature": [1955, 2022], "salt": [1955, 2022]}

#: The cuts offered by name: latitude and longitude, joined by great circles.
LINES: dict[str, list[list[float]]] = {
    "world": [
        [66, -29],
        [55, -34],
        [20, -30],
        [-30, -28],
        [-55, -20],
        [-56, 20],
        [-58, 90],
        [-60, 150],
        [-60, -140],
        [-30, -140],
        [20, -142],
        [59, -144],
    ],
    "atlantic": [[65, -31], [-74, -30]],
    "pacific": [[59, -145], [-74, -140]],
    "indian": [[24.6, 62], [-66, 72]],
    "equator": [[0, 132], [0, 180], [0, -130], [0, -81]],
}


def walk(points: list[list[float]], step_km: float) -> np.ndarray:
    """``(latitude, longitude)`` every ``step_km`` or closer along great circles through
    ``points``; the page walks the same way."""
    out = []
    for a, b in zip(points, points[1:]):
        va, vb = (
            np.array([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)])
            for la, lo in np.radians([a, b])
        )
        angle = float(np.arccos(np.clip(va @ vb, -1, 1)))
        n = int(angle * 6371 / step_km) + 2
        t = np.linspace(0, 1, n)[:, None]
        q = (np.sin((1 - t) * angle) * va + np.sin(t * angle) * vb) / max(np.sin(angle), 1e-9)
        out.append(
            np.degrees(np.c_[np.arcsin(np.clip(q[:, 2], -1, 1)), np.arctan2(q[:, 1], q[:, 0])])
        )
    # The last bit of an arc sine differs between machines, and a point on a cell's edge would
    # fall on either side.
    return np.round(np.concatenate(out), 9)


def near(points: np.ndarray, rows: int, cols: int, reach: int) -> np.ndarray:
    """The cells of a global grid, rows from the south and columns from 180 W, within ``reach``
    cells of a point of ``points``."""
    out = np.zeros((rows, cols), bool)
    j = np.clip(((points[:, 0] + 90) * rows / 180).astype(int), 0, rows - 1)
    i = ((points[:, 1] + 180) * cols / 360).astype(int) % cols
    for dj in range(-reach, reach + 1):
        for di in range(-reach, reach + 1):
            out[np.clip(j + dj, 0, rows - 1), (i + di) % cols] = True
    return out


def parse_dods(body: bytes, shape: tuple[int, ...], kind: str) -> np.ndarray:
    """The one array of an OPeNDAP binary answer: its text description, then its length twice and
    its values, big end first."""
    at = body.index(b"\nData:\n") + 7
    size = int(np.prod(shape))
    if int.from_bytes(body[at : at + 4], "big") != size or len(body) < at + 8 + 4 * size:
        raise products.CheckFailed("the atlas's answer is not the field asked for")
    return np.frombuffer(body, kind, size, at + 8).reshape(shape)


#: The atlas's levels that hold ``LEVELS``, as few ranges with a step: (first, step, last).
RANGES = ((0, 2, 6), (10, 5, 20), (21, 1, 22), (24, 2, 32), (36, 2, 66), (71, 5, 101))


def level_index(depth: int) -> int:
    """The atlas's own levels: every 5 m to 100, 25 m to 500, 50 m to 2,000, 100 m below."""
    if depth <= 100:
        return depth // 5
    if depth <= 500:
        return 20 + (depth - 100) // 25
    if depth <= 2000:
        return 36 + (depth - 500) // 50
    return 66 + (depth - 2000) // 100


def atlas_field(root: Path, name: str, http: httpx.Client) -> tuple[np.ndarray, list[dict]]:
    """A field of the atlas on ``LEVELS``, [depth, latitude from the south, longitude from 180 W],
    with NaN where it holds none."""
    folder, period, letter, variable = FIELDS[name]
    url = f"{WOA}/{folder}/netcdf/{period}/1.00/woa23_{period}_{letter}00_01.nc.dods"
    kind = ">i4" if variable.endswith("_dd") else ">f4"
    found, inputs = {}, []
    for first, step, last in RANGES:
        indexes = range(first, last + 1, step)
        query = f"?{variable}.{variable}[0][{first}:{step}:{last}][0:179][0:359]"
        body, listed = products.held(
            root / "raw" / "woa23",
            f"{name}-{first}-{last}.dods",
            lambda: products.fetch_bytes(http, url + query),
        )
        values = parse_dods(body, (len(indexes), 180, 360), kind)
        found.update(zip(indexes, values))
        inputs.append(listed)
    out = np.stack([found[level_index(depth)] for depth in LEVELS]).astype("f4")
    return np.where((out > 1e30) | (out < -900), np.nan, out), inputs


def read_relief(body: bytes) -> np.ndarray:
    import netCDF4

    with netCDF4.Dataset("relief.nc", memory=body) as ds:
        return np.array(ds["altitude"][:], dtype="i2")


def relief(root: Path, http: httpx.Client) -> tuple[np.ndarray, np.ndarray, list[dict]]:
    """``(floor, height, inputs)``: the deepest sea of each tenth of a degree in metres, 0 where
    most of the cell is land, and the mean height of each third of a degree. Both south first and
    from 180 W."""
    folder = root / "raw" / "etopo1"
    inputs: list[dict] = []

    def part(name: str, rows: str, cols: str) -> np.ndarray:
        query = f"?altitude[{rows}][{cols}]"
        body, listed = products.held(
            folder, name, lambda: products.fetch_bytes(http, ETOPO + query)
        )
        inputs.append(listed)
        return read_relief(body)

    deepest = np.zeros((1800, 3600), "i2")
    sea = np.zeros((1800, 3600), "u2")
    seen = np.zeros((1800, 3600), "u2")
    total = np.zeros((540, 1080), "f8")
    summed = np.zeros((540, 1080), "f8")

    def take(z: np.ndarray, j0: int, i0: int, step: int) -> None:
        rows = np.minimum((j0 + step * np.arange(z.shape[0])) // 6, 1799)
        cols = np.minimum((i0 + step * np.arange(z.shape[1])) // 6, 3599)
        at = (rows[:, None] * 3600 + cols[None, :]).ravel()
        np.maximum.at(deepest.ravel(), at, np.maximum(-z, 0).ravel())
        np.add.at(sea.ravel(), at, (z < 0).ravel())
        np.add.at(seen.ravel(), at, 1)

    for band in range(18):
        j0 = band * 600
        j1 = j0 + 599 + (band == 17)
        z = part(f"band-{band:02d}.nc", f"{j0}:2:{j1}", "0:2:21599")
        take(z, j0, 0, 2)
        rows = np.minimum((j0 + 2 * np.arange(z.shape[0])) // 20, 539)
        cols = np.minimum(2 * np.arange(z.shape[1]) // 20, 1079)
        at = (rows[:, None] * 1080 + cols[None, :]).ravel()
        np.add.at(total.ravel(), at, z.ravel())
        np.add.at(summed.ravel(), at, 1)
        # Every arc-minute of each ten degrees that reaches a trench.
        for tile in range(36):
            coarse = z[:, tile * 300 : (tile + 1) * 300]
            if coarse.min() > -DEEP:
                continue
            i0 = tile * 600
            fine = part(f"trench-{band:02d}-{tile:02d}.nc", f"{j0}:1:{j1}", f"{i0}:1:{i0 + 599}")
            np.maximum.at(
                deepest.ravel(),
                (
                    np.minimum((j0 + np.arange(fine.shape[0])) // 6, 1799)[:, None] * 3600
                    + ((i0 + np.arange(fine.shape[1])) // 6)[None, :]
                ).ravel(),
                np.maximum(-fine, 0).ravel(),
            )
    floor = np.where(sea * 2 >= seen, np.maximum(deepest, 1), 0).astype("i2")
    return floor, (total / np.maximum(summed, 1)).astype("f4"), inputs


def fill(field: np.ndarray, sigma: float) -> np.ndarray:
    """A level with no gaps: each empty cell takes its nearest value, round the globe, and the
    whole is smoothed."""
    if not np.isfinite(field).any():
        return np.zeros_like(field)
    wide = np.tile(field, (1, 3))
    ix = ndimage.distance_transform_edt(
        ~np.isfinite(wide), return_distances=False, return_indices=True
    )
    return ndimage.gaussian_filter(wide[ix[0], ix[1]], sigma)[
        :, field.shape[1] : 2 * field.shape[1]
    ]


def encode(values: np.ndarray, name: str) -> np.ndarray:
    scale = ENCODE[name]
    return np.clip(np.round((values - scale["off"]) / scale["step"]), 0, 255).astype("u1")


def encode_floor(depth: np.ndarray) -> np.ndarray:
    byte = np.clip(np.round(255 * np.sqrt(np.maximum(depth, 0) / FLOOR_MAX)), 1, 255)
    return np.where(depth > 0, byte, 0).astype("u1")


def encode_height(height: np.ndarray) -> np.ndarray:
    """A height or depth of the relief behind a map: 128 is the sea's surface."""
    return (128 + np.sign(height) * np.round(127 * np.sqrt(np.abs(height) / FLOOR_MAX))).astype(
        "u1"
    )


def change(before, before_count, after, after_count) -> tuple[np.ndarray, np.ndarray]:
    """``(difference, measured)`` of 2015 to 2022 against 1955 to 1964: the difference smoothed,
    and the share of each cell's neighbourhood that was measured in both."""
    values, shares = [], []
    for k, depth in enumerate(LEVELS):
        sea = np.isfinite(before[k])

        def share(count: np.ndarray) -> np.ndarray:
            there = ((np.nan_to_num(count[k]) > 0) & sea).astype("f4")
            all_of = ndimage.gaussian_filter(sea.astype("f4"), 2.2, mode=("nearest", "wrap"))
            found = ndimage.gaussian_filter(there, 2.2, mode=("nearest", "wrap"))
            return found / np.maximum(all_of, 0.05)

        both = np.where(sea, np.minimum(share(before_count), share(after_count)), np.nan)
        shares.append(fill(both, 1.2))
        values.append(fill(after[k] - before[k], 1.6))
    measured = ndimage.gaussian_filter1d(np.stack(shares), 1.1, axis=0, mode="nearest")
    measured[[k for k, depth in enumerate(LEVELS) if depth > CHANGE_BOTTOM]] = 0
    return np.stack(values), np.clip(measured, 0, 1)


def mean_in(field: np.ndarray, south: int, north: int, west: int, east: int) -> float:
    return float(np.nanmean(field[south + 90 : north + 90, west + 180 : east + 180]))


def said_of(oxygen: np.ndarray) -> dict:
    """What the page's words say of the oxygen, counted."""
    at = {depth: oxygen[LEVELS.index(depth)] for depth in (400, 2500)}
    weight = np.cos(np.radians(np.arange(-89.5, 90)))[:, None] * np.ones(360)
    there = np.isfinite(at[400])
    greenland = mean_in(at[2500], 52, 62, -40, -20)
    alaska = mean_in(at[2500], 50, 58, -160, -140)
    return {
        "low-share-400": round(
            float(weight[there & (at[400] < 60)].sum() / weight[there].sum()), 3
        ),
        "deep": {"greenland": round(greenland, 1), "alaska": round(alaska, 1)},
    }


def build(
    root: Path,
    out: Path,
    fields: dict[str, np.ndarray],
    floor: np.ndarray,
    height: np.ndarray,
    inputs: list[dict],
) -> built.Bundle:
    oxygen = fields["oxygen"]
    low, high = np.nanmin(oxygen), np.nanmax(oxygen)
    if not (0 <= low and high < 600):
        raise products.CheckFailed(f"oxygen from {low} to {high} micromoles a kilogram")
    if floor.max() < 10500:
        raise products.CheckFailed(f"the deepest sea floor held is {floor.max()} m")

    filled = {
        name: np.stack([fill(level, 0.5) for level in fields[name]])
        for name in ("oxygen", "temperature", "salt")
    }
    grids = {name: encode(values, name) for name, values in filled.items()}
    difference, measured = change(
        fields["before"], fields["before-count"], fields["after"], fields["after-count"]
    )
    floor_bytes = encode_floor(floor)
    lines = {name: walk(points, 4.0) for name, points in LINES.items()}
    world_cells = near(lines["world"], 180, 360, 3)
    floor_cells = np.zeros(floor.shape, bool)
    for points in lines.values():
        floor_cells |= near(points, 1800, 3600, 2)

    at400 = grids["oxygen"][LEVELS.index(400)]
    # The maps run from 72 N southwards to 74 S.
    rows = slice(90 + MAP_NORTH - 1, 90 + MAP_NORTH - MAP_ROWS - 1, -1)
    coarse = ndimage.zoom(height, (1 / 3, 1 / 3), order=1, grid_mode=True, mode="nearest")
    fine_rows = slice((90 + MAP_NORTH) * 3 - 1, (90 + MAP_NORTH - MAP_ROWS) * 3 - 1, -1)
    layers = {
        "o2-world": {"oxygen": np.where(world_cells, grids["oxygen"], 0).astype("u1")},
        "floor-lines": {"floor": np.where(floor_cells, floor_bytes, 0).astype("u1")},
        "inset": {"height": encode_height(coarse[rows]), "oxygen": at400[rows]},
        "relief": {"height": encode_height(height[fine_rows]), "oxygen": at400},
        "oxygen": {"oxygen": grids["oxygen"]},
        "temperature": {"temperature": grids["temperature"]},
        "salt": {"salt": grids["salt"]},
        "change": {
            "change": encode(difference, "change"),
            "after": encode(
                np.stack([fill(level, 1.6) for level in fields["after"]]), "temperature"
            ),
            "measured": np.round(measured * 255).astype("u1"),
        },
        "floor": {"floor": floor_bytes},
    }
    said = {
        "edition": 2023,
        "years": YEARS,
        "levels": list(LEVELS),
        "encode": ENCODE,
        "floor-max": FLOOR_MAX,
        "measured-from": MEASURED,
        "lines": LINES,
        **said_of(oxygen),
    }
    return products.write(out, ID, METHOD_VERSION, inputs, said, layers)


def publish(
    root: Path,
    http: httpx.Client,
    stand: Callable = products.stand,
) -> int:
    """One run. Returns 1 when a new revision stands and 0 when the one that does is of these
    inputs."""
    out = built.bundles_dir(root)
    fields, inputs = {}, []
    for name in FIELDS:
        fields[name], listed = atlas_field(root, name, http)
        inputs += listed
    cache = root / "raw" / "etopo1" / "floor.npz"
    if cache.is_file():
        with np.load(cache) as arrays:
            floor, height = arrays["floor"], arrays["height"]
            listed = json.loads(str(arrays["inputs"]))
    else:
        floor, height, listed = relief(root, http)
        import io

        buffer = io.BytesIO()
        np.savez_compressed(buffer, floor=floor, height=height, inputs=json.dumps(listed))
        dayfile._publish(cache.parent, cache.name, buffer.getvalue())
    inputs += listed
    if products.manifest_of(ID, METHOD_VERSION, inputs)[1] == products.current_rev(out, ID):
        return 0
    bundle = build(root, out, fields, floor, height, inputs)
    stand(out, bundle, DATASET, date(1955, 1, 1), date(2022, 12, 31))
    return 1


parse = products.parser("sea-slices")


def run_cli(args, log: logging.Logger) -> int:
    return products.run("sea-slices", DATASET.dataset_id, log, publish)
