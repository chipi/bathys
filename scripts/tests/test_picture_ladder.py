"""The width ladder of web/scripts/pictures.mjs, on two synthetic images."""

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
    folder = tmp_path / "media"
    (folder / "img").mkdir(parents=True)
    Image.new("RGB", (2000, 1000), "navy").save(folder / "img" / "wide.jpg")
    Image.new("RGBA", (300, 200), (0, 0, 0, 0)).save(folder / "img" / "small.png")
    return folder


def run(media):
    manifest = media.parent / "pictures.gen.json"
    picture_ladder.main([str(media), str(manifest)])
    return json.loads(manifest.read_text())


def width_of(path):
    with Image.open(path) as image:
        return image.width


def test_sizes_and_no_upscaling(media):
    sizes = run(media)

    assert sizes["/media/img/wide.jpg"] == [2000, 1000, [320, 480, 960, 1200, 1600]]
    assert sizes["/media/img/small.png"] == [300, 200, [300]]
    assert width_of(media / "img" / "wide.jpg.480.webp") == 480
    assert width_of(media / "img" / "small.png.300.webp") == 300
    assert not (media / "img" / "small.png.480.webp").exists()
    with Image.open(media / "img" / "small.png.300.webp") as image:
        assert image.mode == "RGBA"


def test_second_run_skips_what_is_newer(media):
    run(media)
    made = media / "img" / "wide.jpg.480.webp"
    os.utime(made, ns=(made.stat().st_atime_ns, made.stat().st_mtime_ns + 10**9))
    before = made.stat().st_mtime_ns

    sizes = run(media)

    assert made.stat().st_mtime_ns == before
    assert "/media/img/wide.jpg.480.webp" not in sizes

    source = media / "img" / "wide.jpg"
    os.utime(source, ns=(before + 10**9, before + 10**9))
    run(media)

    assert made.stat().st_mtime_ns != before


def test_a_file_that_is_no_picture_is_left_out(media):
    (media / "img" / "broken.jpg").write_bytes(b"")

    assert "/media/img/broken.jpg" not in run(media)


def test_without_pillow_there_is_no_manifest(media, monkeypatch, capsys):
    run(media)
    monkeypatch.setattr(picture_ladder, "Image", None)

    picture_ladder.main([str(media), str(media.parent / "pictures.gen.json")])

    assert not (media.parent / "pictures.gen.json").exists()
    assert "originals" in capsys.readouterr().out
