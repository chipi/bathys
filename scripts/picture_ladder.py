"""The stored sizes of the served pictures: smaller WebP copies beside each, and their index.

    python scripts/picture_ladder.py [--pictures DIR] [--content DIR]

For every picture that pictures.json or graphics.json names, each copy stands beside it as
`<file>.<width>.webp`, and `img/ladder.json` records the picture's checksum, its size and the widths
made. They are made once, when a picture is added or changed, and are kept with the pictures: a
build copies them and encodes nothing (web/scripts/pictures.mjs). The folders are those of
scripts/roots.py. The picture itself is never touched.
"""

import argparse
import hashlib
import json
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import roots  # noqa: E402

try:
    from PIL import features, Image, ImageOps
except ImportError:  # pragma: no cover - checking what is stored needs no Pillow
    Image = None

# 320 serves a thumbnail at three pixels to the point, 1200 a picture as wide as such a phone.
LADDER = (320, 480, 960, 1200, 1600)
QUALITY = 80
SOURCES = {".jpg", ".jpeg", ".png", ".webp"}
MADE = re.compile(r"\.\d+\.webp$")
INDEX = "img/ladder.json"
# The EXIF tag of the orientation, and its values that turn a picture on its side.
ORIENTATION = 0x0112
SIDEWAYS = {5, 6, 7, 8}


def rungs(width):
    """The widths made for a picture: never wider than it is, its own width where no larger."""
    below = [rung for rung in LADDER if rung < width]
    return below + [width] if width <= LADDER[-1] else below


def sized(file):
    """Whether a picture of this name has stored sizes."""
    return Path(file).suffix.lower() in SOURCES and not MADE.search(file)


def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def read_index(pictures):
    path = Path(pictures) / INDEX
    return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}


def current(pictures, file, entry):
    """Whether the stored sizes of a picture that is there are those of its bytes."""
    return (
        entry is not None
        and entry["sha256"] == digest(Path(pictures) / file)
        and entry["widths"] == rungs(entry["size"][0])
        and all((Path(pictures) / f"{file}.{width}.webp").is_file() for width in entry["widths"])
    )


def stale(pictures, files):
    """Those of the files, of the ones that are there, whose sizes are missing or out of date."""
    index = read_index(pictures)
    return sorted(
        file
        for file in set(files)
        if sized(file)
        and (Path(pictures) / file).is_file()
        and not current(pictures, file, index.get(file))
    )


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


def named(content):
    files = set()
    for name in ("pictures", "graphics"):
        path = Path(content) / f"{name}.json"
        if path.is_file():
            for record in json.loads(path.read_text("utf-8")).values():
                files |= {record["file"]}
                if "narrow" in record:
                    files.add(record["narrow"]["file"])
    return sorted(file for file in files if sized(file))


def write_index(pictures, index):
    lines = (
        f"  {json.dumps(file)}: {json.dumps(index[file], separators=(',', ':'))}"
        for file in sorted(index)
    )
    path = Path(pictures) / INDEX
    path.parent.mkdir(parents=True, exist_ok=True)
    partial = path.with_name(path.name + ".part")
    partial.write_text("{\n" + ",\n".join(lines) + "\n}\n", encoding="utf-8")
    os.replace(partial, path)


def main(argv):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--pictures", type=Path, default=roots.pictures_dir())
    parser.add_argument("--content", type=Path, default=roots.content_dir())
    args = parser.parse_args(argv)
    pictures = args.pictures
    if Image is None or not features.check("webp"):
        print("ladder: no Pillow with WebP here; nothing was made and the stored sizes stay")
        return 1
    roots.report(pictures=pictures, content=args.content)
    before, index, made, kept = read_index(pictures), {}, 0, 0
    for file in named(args.content):
        source = pictures / file
        entry = before.get(file)
        if not source.is_file():
            if entry:
                index[file] = entry
            continue
        try:
            checksum = digest(source)
            width, height = size_of(source)
            widths = rungs(width)
            outputs = [(rung, pictures / f"{file}.{rung}.webp") for rung in widths]
            same = entry is not None and entry["sha256"] == checksum
            wanted = [(rung, out) for rung, out in outputs if not (same and out.is_file())]
            if wanted:
                make(source, width, height, wanted)
        except (OSError, ValueError, Image.DecompressionBombError) as error:
            print(f"ladder: left out {file}: {error}")
            continue
        made += len(wanted)
        kept += len(outputs) - len(wanted)
        index[file] = {"sha256": checksum, "size": [width, height], "widths": widths}
    # Only what an earlier run recorded as its own is removed.
    for file, entry in before.items():
        for width in set(entry["widths"]) - set(index.get(file, {}).get("widths", [])):
            (pictures / f"{file}.{width}.webp").unlink(missing_ok=True)
    write_index(pictures, index)
    print(f"ladder: {len(index)} pictures, {made} copies made, {kept} up to date")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
