"""The width ladder of scripts/picture_ladder.py, on two synthetic images."""

import hashlib
import json
import os
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).parents[1]))

import picture_ladder  # noqa: E402

pytest.importorskip("PIL")
from PIL import Image  # noqa: E402


@pytest.fixture
def media(tmp_path):
    folder = tmp_path / "pictures"
    (folder / "img").mkdir(parents=True)
    Image.new("RGB", (2000, 1000), "navy").save(folder / "img" / "wide.jpg")
    Image.new("RGBA", (300, 200), (0, 0, 0, 0)).save(folder / "img" / "small.png")
    records(folder, "img/wide.jpg", "img/small.png")
    return folder


def records(media, *files):
    content = media.parent / "content"
    content.mkdir(exist_ok=True)
    document = {f"p{number}": {"file": file} for number, file in enumerate(files)}
    (content / "pictures.json").write_text(json.dumps(document))
    (content / "graphics.json").write_text("{}")


def arguments(media):
    return ["--pictures", str(media), "--content", str(media.parent / "content")]


def run(media):
    assert picture_ladder.main(arguments(media)) == 0
    return json.loads((media / "img" / "ladder.json").read_text())


def width_of(path):
    with Image.open(path) as image:
        return image.width


def test_sizes_and_no_upscaling(media):
    index = run(media)

    wide, small = index["img/wide.jpg"], index["img/small.png"]
    assert [*wide["size"], wide["widths"]] == [2000, 1000, [320, 480, 960, 1200, 1600]]
    assert [*small["size"], small["widths"]] == [300, 200, [300]]
    assert wide["sha256"] == hashlib.sha256((media / "img" / "wide.jpg").read_bytes()).hexdigest()
    assert width_of(media / "img" / "wide.jpg.480.webp") == 480
    assert width_of(media / "img" / "small.png.300.webp") == 300
    assert not (media / "img" / "small.png.480.webp").exists()
    with Image.open(media / "img" / "small.png.300.webp") as image:
        assert image.mode == "RGBA"


def test_the_narrow_file_of_a_map_has_its_sizes_too(media):
    Image.new("RGB", (1080, 1200), "navy").save(media / "img" / "wide-narrow.jpg")
    document = {"p0": {"file": "img/wide.jpg", "narrow": {"file": "img/wide-narrow.jpg"}}}
    (media.parent / "content" / "pictures.json").write_text(json.dumps(document))

    index = run(media)

    assert index["img/wide-narrow.jpg"]["widths"] == [320, 480, 960, 1080]


def test_second_run_makes_nothing_and_a_changed_picture_is_made_again(media):
    run(media)
    made = media / "img" / "wide.jpg.480.webp"
    before = made.stat().st_mtime_ns
    source = media / "img" / "wide.jpg"
    os.utime(source, ns=(before + 10**9, before + 10**9))

    run(media)

    # The checksum says what changed: a clone gives every file a time of its own.
    assert made.stat().st_mtime_ns == before

    Image.new("RGB", (500, 250), "teal").save(source)
    assert picture_ladder.stale(media, ["img/wide.jpg"]) == ["img/wide.jpg"]
    index = run(media)

    assert index["img/wide.jpg"]["widths"] == [320, 480, 500]
    assert width_of(made) == 480
    assert not (media / "img" / "wide.jpg.960.webp").exists()
    assert picture_ladder.stale(media, ["img/wide.jpg"]) == []


def test_a_missing_rung_is_made_again(media):
    run(media)
    made = media / "img" / "wide.jpg.480.webp"
    before = made.read_bytes()
    made.unlink()
    assert picture_ladder.stale(media, ["img/wide.jpg"]) == ["img/wide.jpg"]

    run(media)

    assert made.read_bytes() == before


def test_a_picture_no_record_names_loses_its_sizes_and_stays(media):
    run(media)
    records(media, "img/small.png")

    index = run(media)

    assert "img/wide.jpg" not in index
    assert (media / "img" / "wide.jpg").is_file()
    assert not list((media / "img").glob("wide.jpg.*"))


def test_a_file_that_is_no_picture_is_left_out(media):
    (media / "img" / "broken.jpg").write_bytes(b"")
    records(media, "img/wide.jpg", "img/broken.jpg")

    assert "img/broken.jpg" not in run(media)
    assert picture_ladder.stale(media, ["img/broken.jpg"]) == ["img/broken.jpg"]


def test_without_pillow_nothing_is_made_and_the_index_stays(media, monkeypatch, capsys):
    run(media)
    index = (media / "img" / "ladder.json").read_bytes()
    monkeypatch.setattr(picture_ladder, "Image", None)

    assert picture_ladder.main(arguments(media)) == 1

    assert (media / "img" / "ladder.json").read_bytes() == index
    assert "Pillow" in capsys.readouterr().out
