"""The share cards of pictures: each picture whole, its credit and the site's name under it.

    node web/scripts/postbuild.mjs runs it, the jobs as JSON on standard input:
    [{"source": <picture>, "to": <card>, "credit": <line>}, ...]

A link preview shows the card and not the caption of our page, so the credit is drawn into it. The
picture is scaled to fit and never cut or drawn over: some licences allow no changed picture
(RFC-020).
"""

import io
import json
import os
import sys
from pathlib import Path

try:
    from PIL import Image, ImageCms, ImageDraw, ImageFont, ImageOps
except ImportError:  # pragma: no cover - a build with no site address needs no Pillow
    Image = None

WIDTH, HEIGHT = 1200, 630
GROUND = (11, 20, 32)
# The cream of the pages (--paper, web/src/lib/styles): a drawing's ink is made for it.
PAPER = (244, 239, 228)
INK = (230, 244, 247)
NAME = "bathys"
FONT = Path(__file__).resolve().parent.parent / "web" / "static" / "fonts" / "figtree-var.woff2"
# For a credit with a letter the site's face lacks (a name in Japanese or Chinese, as its author
# writes it): a face with them all, named by BATHYS_CARD_FALLBACK_FONT, else where the system's
# Noto CJK package puts it. The credit is drawn whole in it; the site's name keeps the site's face.
FALLBACKS = (
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/noto-cjk/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/google-noto-cjk/NotoSansCJK-Regular.ttc",
)
# A preview is shown at about 500 pixels: 30 here is read at 12 there, 24 is the least.
SIZES = (30, 28, 26, 24)
EDGE, GAP = 32, 40


def face(size, weight="Medium"):
    font = ImageFont.truetype(str(FONT), size)
    font.set_variation_by_name(weight)
    return font


def fallback_face(size, weight=None):
    named = os.environ.get("BATHYS_CARD_FALLBACK_FONT", "")
    for path in [named] if named else FALLBACKS:
        if path and Path(path).is_file():
            return ImageFont.truetype(path, size)
    return None


def holds(font, letter):
    """Whether the font has a shape for a letter, and not the box it draws for a missing one."""

    def shape(text):
        mask = font.getmask(text)
        return mask.size, bytes(mask)

    return letter.isspace() or shape(letter) != shape("\uffff")


def wrap(text, font, width):
    lines = []
    for word in text.split():
        joined = f"{lines[-1]} {word}" if lines else word
        if lines and font.getlength(joined) <= width:
            lines[-1] = joined
            continue
        # A word longer than a line, such as an address, is broken where it must be.
        while font.getlength(word) > width:
            cut = len(word) - 1
            while font.getlength(word[:cut]) > width:
                cut -= 1
            lines.append(word[:cut])
            word = word[cut:]
        lines.append(word)
    return lines


def credit_face(credit):
    """The face a credit is drawn in: the site's, or the fallback where the site's lacks a letter
    and the fallback has them all. ``None`` when neither holds every letter."""
    if all(holds(face(SIZES[0]), letter) for letter in credit):
        return face
    other = fallback_face(SIZES[0])
    if other is not None and all(holds(other, letter) for letter in credit):
        return fallback_face
    return None


def fit(credit):
    """The font and the lines of a credit: smaller before a third line, and never cut short."""
    across = WIDTH - 2 * EDGE - GAP - face(40).getlength(NAME)
    make = credit_face(credit) or face
    for size in SIZES:
        font = make(size)
        lines = wrap(credit, font, across)
        if len(lines) <= 2:
            break
    return font, lines


def leading(font):
    return round(font.size * 1.3)


def picture_height(credit):
    font, lines = fit(credit)
    return HEIGHT - max(len(lines) * leading(font) + 44, 88)


def in_srgb(picture):
    """A wide-gamut picture keeps its colours on a card that carries no profile."""
    profile = picture.info.get("icc_profile")
    if not profile or picture.mode not in ("RGB", "CMYK"):
        return picture.convert("RGB")
    try:
        return ImageCms.profileToProfile(
            picture,
            ImageCms.ImageCmsProfile(io.BytesIO(profile)),
            ImageCms.createProfile("sRGB"),
            outputMode="RGB",
        )
    except ImageCms.PyCMSError:
        return picture.convert("RGB")


def opened(source):
    """The picture upright and in sRGB, with its transparency where it has any."""
    with Image.open(source) as original:
        upright = ImageOps.exif_transpose(original)
        if "A" not in upright.getbands() and "transparency" not in upright.info:
            return in_srgb(upright)
        clear = upright.convert("RGBA")
    colour = in_srgb(clear.convert("RGB"))
    colour.putalpha(clear.getchannel("A"))
    return colour


def card(source, credit, to):
    font, lines = fit(credit)
    missing = sorted({letter for letter in credit if not holds(font, letter)})
    if missing:
        raise ValueError(f"the card's font holds no letter for {''.join(missing)}")
    top = picture_height(credit)
    drawn = Image.new("RGB", (WIDTH, HEIGHT), GROUND)
    picture = ImageOps.contain(opened(source), (WIDTH, top), Image.Resampling.LANCZOS)
    at = ((WIDTH - picture.width) // 2, (top - picture.height) // 2)
    mask = picture if picture.mode == "RGBA" else None
    # The pages show a drawing on paper and everything else on their dark ground.
    if mask and Path(source).parent.name == "graphics":
        drawn.paste(PAPER, (0, 0, WIDTH, top))
    drawn.paste(picture, at, mask)
    draw = ImageDraw.Draw(drawn)
    middle = (top + HEIGHT) / 2
    line = leading(font)
    for k, text in enumerate(lines):
        at = middle + (k - (len(lines) - 1) / 2) * line
        draw.text((EDGE, at), text, font=font, fill=INK, anchor="lm")
    draw.text((WIDTH - EDGE, middle), NAME, font=face(40, "Light"), fill=INK, anchor="rm")
    Path(to).parent.mkdir(parents=True, exist_ok=True)
    drawn.save(to, "JPEG", quality=85, optimize=True, progressive=True)


def main():
    if Image is None:
        print("share: no Pillow here, and the share cards need it", file=sys.stderr)
        return 1
    jobs = json.load(sys.stdin)
    for job in jobs:
        card(job["source"], job["credit"], job["to"])
    print(f"share: {len(jobs)} cards of pictures, each with its credit")
    return 0


if __name__ == "__main__":
    sys.exit(main())
