"""The share cards: one picture and its credit on 1200 by 630 (RFC-020)."""

import io
import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
pytest.importorskip("PIL")
import share_cards  # noqa: E402
from PIL import Image  # noqa: E402

RED = (255, 0, 0)


def made(tmp_path, size=(800, 1200), credit="A. Diver · CC BY-SA 4.0"):
    source = tmp_path / "reef.png"
    Image.new("RGB", size, RED).save(source)
    to = tmp_path / "share" / "p" / "reef.jpg"
    share_cards.card(source, credit, to)
    return Image.open(to)


def is_red(pixel):
    return pixel[0] > 200 and pixel[1] < 60 and pixel[2] < 60


def red_box(image):
    return image.point(lambda v: 255 if v > 128 else 0).getchannel("R").getbbox()


def test_a_card_is_a_jpeg_of_the_size_the_head_says(tmp_path):
    image = made(tmp_path)
    assert image.format == "JPEG"
    assert image.size == (1200, 630)


@pytest.mark.parametrize("size", [(800, 1200), (2400, 600)])
def test_the_picture_stands_whole_above_the_credit(tmp_path, size):
    image = made(tmp_path, size=size)
    reds = [
        (x, y)
        for x in range(0, 1200, 2)
        for y in range(0, 630, 2)
        if is_red(image.getpixel((x, y)))
    ]
    across = max(x for x, _ in reds) - min(x for x, _ in reds)
    down = max(y for _, y in reds) - min(y for _, y in reds)
    assert across / down == pytest.approx(size[0] / size[1], rel=0.02)
    assert max(y for _, y in reds) < share_cards.picture_height("A. Diver · CC BY-SA 4.0")


def test_the_credit_and_the_name_are_drawn_below_the_picture(tmp_path):
    credit = "A. Diver · CC BY-SA 4.0"
    band = (0, share_cards.picture_height(credit) + 4, 1200, 630)
    with_credit = made(tmp_path, credit=credit).crop(band)
    other = made(tmp_path, credit="B. Sailor · CC0").crop(band)
    assert with_credit.getextrema()[0][1] > 180
    assert with_credit.tobytes() != other.tobytes()


def test_a_long_credit_is_wrapped_and_never_cut(tmp_path):
    credit = "An Expedition of Many Names and Institutions, " * 6 + "CC BY 4.0"
    _, lines = share_cards.fit(credit)
    assert " ".join(lines).split() == credit.split()
    assert len(lines) > 1
    assert share_cards.picture_height(credit) < share_cards.picture_height("A · B")


def test_a_letter_no_face_holds_fails_the_card(tmp_path, monkeypatch):
    monkeypatch.delenv("BATHYS_CARD_FALLBACK_FONT", raising=False)
    monkeypatch.setattr(share_cards, "FALLBACKS", ())
    with pytest.raises(ValueError, match="no letter"):
        made(tmp_path, credit="水中写真 · CC BY 4.0")


CJK = next((path for path in share_cards.FALLBACKS if Path(path).is_file()), None)


@pytest.mark.skipif(CJK is None, reason="no Noto Sans CJK on this machine")
def test_a_name_in_japanese_or_chinese_is_drawn_in_the_fallback_face(tmp_path, monkeypatch):
    # Two credits of the content, as their authors write their names (v1.2.0's prod build).
    monkeypatch.delenv("BATHYS_CARD_FALLBACK_FONT", raising=False)
    for credit in (
        "ブルーノ・プラス · CC BY-SA 4.0",
        "陳德範（Chen, De-Fan） / iNaturalist · CC BY 4.0",
    ):
        assert share_cards.credit_face(credit) is share_cards.fallback_face
        card = made(tmp_path, credit=credit)
        assert card.size == (share_cards.WIDTH, share_cards.HEIGHT)


def test_a_credit_the_site_face_holds_stays_in_it(monkeypatch):
    monkeypatch.setattr(share_cards, "FALLBACKS", ())
    assert share_cards.credit_face("Bruno Plasse · CC BY-SA 4.0") is share_cards.face


def test_the_jobs_are_read_from_standard_input(tmp_path, monkeypatch, capsys):
    source = tmp_path / "reef.png"
    Image.new("RGB", (40, 20), RED).save(source)
    jobs = [{"source": str(source), "to": str(tmp_path / "a.jpg"), "credit": "A · PD"}]
    monkeypatch.setattr(sys, "stdin", io.StringIO(json.dumps(jobs)))
    assert share_cards.main() == 0
    assert (tmp_path / "a.jpg").is_file()
    assert "1 cards" in capsys.readouterr().out


PAPER = (244, 239, 228)


def near(pixel, colour):
    return all(abs(a - b) <= 6 for a, b in zip(pixel[:3], colour))


def clear_card(tmp_path, folder, name="reef.png", mode="RGBA"):
    """A red square in the middle of a ground that is transparent and black underneath."""
    picture = Image.new("RGBA", (400, 200), (0, 0, 0, 0))
    picture.paste((*RED, 255), (150, 50, 250, 150))
    source = tmp_path / folder / name
    source.parent.mkdir(parents=True)
    if mode == "P":
        picture.convert("P").save(source, transparency=picture.convert("P").getpixel((0, 0)))
    else:
        picture.save(source, lossless=True)
    to = tmp_path / "card.jpg"
    share_cards.card(source, "A. Diver · CC BY 4.0", to)
    return Image.open(to).convert("RGB")


@pytest.mark.parametrize(
    "name,mode", [("reef.png", "RGBA"), ("reef.webp", "RGBA"), ("reef.png", "P")]
)
def test_a_transparent_drawing_is_laid_on_the_paper_of_its_pages(tmp_path, name, mode):
    image = clear_card(tmp_path, "graphics", name, mode)
    top = share_cards.picture_height("A. Diver · CC BY 4.0")
    for at in [(2, 2), (300, top // 2), (600, 20), (1197, top - 3)]:
        assert near(image.getpixel(at), PAPER), at
    assert is_red(image.getpixel((600, top // 2)))
    assert near(image.getpixel((2, 627)), share_cards.GROUND)


def test_another_transparent_picture_is_laid_on_the_cards_own_ground(tmp_path):
    image = clear_card(tmp_path, "globe", "still.webp")
    top = share_cards.picture_height("A. Diver · CC BY 4.0")
    for at in [(2, 2), (300, top // 2), (600, 20)]:
        assert near(image.getpixel(at), share_cards.GROUND), at
    assert is_red(image.getpixel((600, top // 2)))


def test_the_paper_is_the_one_the_pages_use():
    styles = Path(__file__).resolve().parents[2] / "web" / "src" / "lib" / "styles"
    assert "--paper: #%02x%02x%02x;" % share_cards.PAPER in (styles / "70-feature.css").read_text()
