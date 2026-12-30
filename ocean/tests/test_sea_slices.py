"""The sea cut open: the atlas's answers, the sea floor that keeps its trenches, the change that
is drawn only where it was measured, and the bundle, on a made-up atlas and relief."""

import gzip
import json

import netCDF4
import numpy as np
import pytest

from bathys_ocean import products, sea_slices

LEVELS = len(sea_slices.LEVELS)


def dods(values: np.ndarray, kind: str) -> bytes:
    head = b"Dataset {\n} x;\nData:\n"
    size = values.size.to_bytes(4, "big")
    return head + size + size + values.astype(kind).tobytes()


def test_an_answer_of_the_atlas_is_its_values_big_end_first():
    values = np.arange(6, dtype="f4").reshape(2, 3)

    assert sea_slices.parse_dods(dods(values, ">f4"), (2, 3), ">f4").tolist() == values.tolist()
    with pytest.raises(products.CheckFailed):
        sea_slices.parse_dods(dods(values, ">f4"), (3, 3), ">f4")


def test_the_ranges_asked_for_hold_every_depth():
    asked = {i for first, step, last in sea_slices.RANGES for i in range(first, last + 1, step)}

    assert {sea_slices.level_index(d) for d in sea_slices.LEVELS} <= asked
    assert [sea_slices.level_index(d) for d in (0, 100, 125, 550, 2100, 5500)] == [
        0,
        20,
        21,
        37,
        67,
        101,
    ]


def test_a_floor_byte_keeps_the_depth_of_a_trench():
    byte = sea_slices.encode_floor(np.array([0, 1, 4000, 10898]))

    assert byte[0] == 0 and byte[1] > 0
    assert sea_slices.FLOOR_MAX * (byte[3] / 255) ** 2 == pytest.approx(10898, abs=50)


def netcdf(values: np.ndarray) -> bytes:
    ds = netCDF4.Dataset("made.nc", "w", memory=1024)
    ds.createDimension("latitude", values.shape[0])
    ds.createDimension("longitude", values.shape[1])
    ds.createVariable("altitude", "i2", ("latitude", "longitude"))[:] = values
    return bytes(ds.close())


def test_the_floor_is_the_deepest_of_a_cell_and_reads_a_trench_minute_by_minute(tmp_path):
    """Every minute of the made-up sea is 4,000 m but one trench: 7,000 m on the minutes read
    first and 10,900 m on one that only the reading of every minute meets."""
    trench_row, trench_col = 6000, 19332

    def answer(url: str) -> bytes:
        rows, cols = url.split("?altitude")[1].strip("[]").split("][")
        j0, step, j1 = (int(v) for v in rows.split(":"))
        i0, _, i1 = (int(v) for v in cols.split(":"))
        js, is_ = np.arange(j0, j1 + 1, step), np.arange(i0, i1 + 1, step)
        out = np.full((len(js), len(is_)), -4000, "i2")
        for row, col, depth in (
            (trench_row, trench_col, 7000),
            (trench_row + 1, trench_col, 10900),
        ):
            out[np.ix_(js == row, is_ == col)] = -depth
        return netcdf(out)

    class Http:
        def get(self, url, follow_redirects):
            class Answer:
                content = answer(url)

                def raise_for_status(self):
                    pass

            return Answer()

    floor, height, inputs = sea_slices.relief(tmp_path, Http())

    assert floor[trench_row // 6, trench_col // 6] == 10900
    assert floor[trench_row // 6, trench_col // 6 + 1] == 4000
    assert height[0, 0] == -4000
    assert [i["file"] for i in inputs if i["file"].startswith("trench")] == ["trench-10-32.nc"]


def test_a_line_is_walked_closely_along_great_circles():
    points = sea_slices.walk([[0, 0], [0, 90]], 500)

    assert points[0].tolist() == pytest.approx([0, 0])
    assert points[-1].tolist() == pytest.approx([0, 90])
    assert np.all(np.diff(points[:, 1]) * 111.2 <= 500)


def atlas(before_counted: int = 1) -> dict[str, np.ndarray]:
    shape = (LEVELS, 180, 360)
    fields = {
        "oxygen": np.full(shape, 200.0, "f4"),
        "temperature": np.full(shape, 4.0, "f4"),
        "salt": np.full(shape, 35.0, "f4"),
        "before": np.full(shape, 4.0, "f4"),
        "before-count": np.full(shape, before_counted, "f4"),
        "after": np.full(shape, 5.0, "f4"),
        "after-count": np.ones(shape, "f4"),
    }
    # Little oxygen at 400 m in the east of the globe.
    fields["oxygen"][sea_slices.LEVELS.index(400), :, 180:] = 30
    return fields


def test_the_change_is_drawn_only_where_it_was_measured_in_both():
    fields = atlas()
    fields["before-count"][:, :, :180] = 0

    difference, measured = sea_slices.change(
        fields["before"], fields["before-count"], fields["after"], fields["after-count"]
    )

    at = sea_slices.LEVELS.index(500)
    assert difference[at, 90, 90] == pytest.approx(1)
    assert measured[at, 90, 90] < sea_slices.MEASURED < measured[at, 90, 270]
    # A soft edge: between the two there is every share.
    assert 0.2 < measured[at, 90, 180] < 0.8
    assert measured[sea_slices.LEVELS.index(3000)].max() == 0


def test_the_bundle_says_what_its_layers_hold(tmp_path):
    floor = np.full((1800, 3600), 4000, "i2")
    floor[1013, 3222] = 10898
    height = np.full((540, 1080), -4000, "f4")

    bundle = sea_slices.build(tmp_path, tmp_path, atlas(), floor, height, [{"file": "a"}])
    said = json.loads((bundle.folder / "data.json").read_bytes())

    assert said["id"] == "sea-slices"
    assert said["low-share-400"] == pytest.approx(0.5, abs=0.01)
    assert said["deep"] == {"greenland": 200, "alaska": 200}
    for name, shapes in said["layers"].items():
        body = gzip.decompress((bundle.folder / f"layer-{name}.bin.gz").read_bytes())
        assert len(body) == sum(np.prod(s["shape"]) for s in shapes), name
    steps = np.frombuffer(
        gzip.decompress((bundle.folder / "layer-floor.bin.gz").read_bytes()), "u1"
    ).reshape(1800, 3600)
    assert np.cumsum(steps, axis=1, dtype="u1")[1013, 3222] == 254


def test_a_floor_with_no_trench_is_not_published(tmp_path):
    floor = np.full((1800, 3600), 4000, "i2")

    with pytest.raises(products.CheckFailed, match="deepest"):
        sea_slices.build(tmp_path, tmp_path, atlas(), floor, np.zeros((540, 1080)), [])


def test_the_digest_names_the_inputs_and_the_method():
    one = products.manifest_of("p", "v1", [{"file": "a", "sha256": "1"}])[1]

    assert one == products.manifest_of("p", "v1", [{"file": "a", "sha256": "1"}])[1]
    assert one != products.manifest_of("p", "v2", [{"file": "a", "sha256": "1"}])[1]


def test_a_walked_point_on_a_cells_edge_is_on_it_on_every_machine() -> None:
    walked = sea_slices.walk([[-60.0, 150.0], [-60.0, -140.0]], 4.0)

    assert walked[0].tolist() == [-60.0, 150.0]
    assert walked[-1].tolist() == [-60.0, -140.0]
