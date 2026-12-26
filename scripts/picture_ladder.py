"""Smaller WebP copies of the served pictures, and the manifest of their sizes.

    python scripts/picture_ladder.py web/static/media web/src/lib/pictures.gen.json

Each copy stands beside its picture as `<file>.<width>.webp`; the picture itself is not touched.
Without Pillow there is no manifest, and the site shows the pictures as they are.
web/scripts/pictures.mjs runs this.
"""

import json
import os
import re
import sys
from pathlib import Path

try:
    from PIL import features, Image, ImageOps
except ImportError:  # pragma: no cover - the site builds without it
    Image = None

# 320 serves a thumbnail at three pixels to the point, 1200 a picture as wide as such a phone.
LADDER = (320, 480, 960, 1200, 1600)
QUALITY = 80
SOURCES = {".jpg", ".jpeg", ".png", ".webp"}
MADE = re.compile(r"\.\d+\.webp$")
# The EXIF tag of the orientation, and its values that turn a picture on its side.
ORIENTATION = 0x0112
SIDEWAYS = {5, 6, 7, 8}


def rungs(width):
    """The widths made for a picture: never wider than it is, its own width where no larger."""
    below = [rung for rung in LADDER if rung < width]
    return below + [width] if width <= LADDER[-1] else below


def size_of(path):
    """Width and height as a browser shows them."""
    with Image.open(path) as image:
        width, height = image.size
        if image.getexif().get(ORIENTATION) in SIDEWAYS:
            return height, width
        return width, height


def make(source, width, height, outputs):
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original)
        profile = original.info.get("icc_profile")
        if image.mode == "CMYK":
            profile = None
        alpha = "A" in image.getbands() or "transparency" in image.info
        image = image.convert("RGBA" if alpha else "RGB")
    for rung, output in outputs:
        size = (rung, max(1, round(height * rung / width)))
        partial = output.with_name(output.name + ".part")
        image.resize(size, Image.Resampling.LANCZOS).save(
            partial, "WEBP", quality=QUALITY, method=6, icc_profile=profile
        )
        os.replace(partial, output)


def main(argv):
    media, manifest = Path(argv[0]), Path(argv[1])
    if Image is None or not features.check("webp"):
        manifest.unlink(missing_ok=True)
        print("ladder: no Pillow with WebP here; the pages show the originals")
        return
    sizes, made, kept = {}, 0, 0
    for source in sorted(media.rglob("*")):
        if source.suffix.lower() not in SOURCES or MADE.search(source.name):
            continue
        try:
            width, height = size_of(source)
            widths = rungs(width)
            outputs = [(rung, source.with_name(f"{source.name}.{rung}.webp")) for rung in widths]
            changed = source.stat().st_mtime_ns
            stale = [
                (rung, output)
                for rung, output in outputs
                if not output.exists() or output.stat().st_mtime_ns < changed
            ]
            if stale:
                make(source, width, height, stale)
        except (OSError, ValueError, Image.DecompressionBombError) as error:
            print(f"ladder: left out {source.relative_to(media)}: {error}")
            continue
        made += len(stale)
        kept += len(outputs) - len(stale)
        sizes[f"/media/{source.relative_to(media).as_posix()}"] = [width, height, widths]
    manifest.parent.mkdir(parents=True, exist_ok=True)
    manifest.write_text(json.dumps(sizes, separators=(",", ":")) + "\n")
    print(f"ladder: {len(sizes)} pictures, {made} copies made, {kept} up to date")


if __name__ == "__main__":
    main(sys.argv[1:])
