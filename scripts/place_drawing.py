"""Place one generated drawing: the served file, its master and its two records.

    make drawing-place RAW=<file> ID=<id> TO=img/science/<name>.jpg FIELDS=<file.json> [DRY_RUN=1]

The recipe is docs/recipes/house-graphics.md. FIELDS is one JSON object with the making record's
`prompt`, `model`, `job_id`, `check`, `checked_by` and `modifications`, the served record's
`style`, `date`, `reference` ({file, url, licence}) and, where the drawing has them, `aspect`,
`name`, `sci`, `look`, `note`, `labels` and `length_m`.

A served `.jpg` is the raw picture as JPEG at quality 88, not resized.
A served `.png` is the raw PNG as it is. The raw file is the master.
Records are added by inserting lines: no line of either file changes.
It edits no article, commits nothing and pushes nothing.
On a refusal or a failure nothing stays written.
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import content_check  # noqa: E402
import content_store  # noqa: E402
import picture_ladder  # noqa: E402
import roots  # noqa: E402

try:
    from PIL import Image
except ImportError:  # pragma: no cover
    Image = None

QUALITY = 88
SERVED = (
    "file",
    "sha256",
    "bytes",
    "master",
    "aspect",
    "focal",
    "no_free_area",
    "style",
    "name",
    "sci",
    "look",
    "tool",
)
SERVED += ("licence", "date", "labels", "note", "length_m", "reference", "modifications")
MAKING = ("model", "job_id", "prompt", "check", "checked_by", "modifications", "reference")
FIELDS = ("prompt", "model", "job_id", "date", "reference", "check", "checked_by", "style")
OPTIONAL = ("modifications", "aspect", "focal", "no_free_area", "name", "sci", "look", "note")
OPTIONAL += ("labels", "length_m")
# Inside the content repository.
RECORDS = Path("docs") / "recipes" / "house-graphics-records.json"
SUFFIXES = {"PNG": ".png", "JPEG": ".jpg", "WEBP": ".webp"}
SAVED = "saved as JPEG"


class Refused(Exception):
    pass


def folders() -> tuple[Path, Path, Path]:
    """The content folder, the pictures clone and the masters clone."""
    content, pictures = roots.content_dir().resolve(), roots.pictures_dir().resolve()
    for name, folder in (("content", content), ("pictures", pictures)):
        if folder.is_relative_to(roots.REPO):
            raise Refused(
                f"the {name} are the sample or a folder of this repository (make content-pull)"
            )
        if not folder.is_dir():
            raise Refused(f"the {name} repository is not here (make content-pull)")
    found = content_store.settings()
    if not (found.get("BATHYS_STORE_MASTERS_DIR") or found.get("BATHYS_STORE_MASTERS_URL")):
        raise Refused("no masters repository is named (.content-store.env)")
    masters = content_store.Store("masters", found).folder
    if not (masters / ".git").is_dir():
        raise Refused("the masters repository is not here: clone it beside this one")
    return content, pictures, masters


def read_object(path: Path) -> dict:
    try:
        document = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        raise Refused(f"{path.name} cannot be read: {error}") from None
    if not isinstance(document, dict):
        raise Refused(f"{path.name} holds no object")
    return document


def checked_fields(path: Path) -> dict:
    fields = read_object(path)
    unknown = sorted(set(fields) - set(FIELDS) - set(OPTIONAL))
    if unknown:
        raise Refused(f"unknown fields: {', '.join(unknown)}")
    reference = fields.get("reference")
    if not isinstance(reference, dict) or not str(reference.get("file", "")).strip():
        raise Refused("the reference is empty: an unchecked drawing is a placeholder by the recipe")
    empty = [name for name in ("check", "checked_by") if not str(fields.get(name, "")).strip()]
    if empty:
        raise Refused(
            f"{' and '.join(empty)} empty: an unchecked drawing is a placeholder by the recipe"
        )
    missing = [name for name in FIELDS if not str(fields.get(name, "")).strip()]
    if missing:
        raise Refused(f"fields missing or empty: {', '.join(missing)}")
    return fields


def served_path(to: str) -> Path:
    path = Path(to)
    plain = not path.is_absolute() and ".." not in path.parts and path.as_posix() == to
    if not plain or path.parts[:1] != ("img",) or path.suffix not in (".jpg", ".png"):
        raise Refused(f"the served path is img/<folder>/<name>.jpg or .png, not '{to}'")
    return path


def served_bytes(raw: Path, suffix: str) -> tuple[bytes, str, float]:
    """The served file's bytes, the master's suffix and the drawing's aspect."""
    data = raw.read_bytes()
    try:
        with Image.open(io.BytesIO(data)) as image:
            kind, width, height = image.format, image.width, image.height
            alpha = "A" in image.getbands() or "transparency" in image.info
            if kind not in SUFFIXES:
                raise Refused(f"the raw file is {kind}; a PNG, JPEG or WebP is taken")
            if suffix == ".png":
                if kind != "PNG":
                    raise Refused("a served .png is the raw PNG as it is; this raw file is not one")
                return data, SUFFIXES[kind], round(width / height, 3)
            if alpha:
                raise Refused("the raw file has transparency, which a .jpg loses; serve a .png")
            out = io.BytesIO()
            image.convert("RGB").save(out, "JPEG", quality=QUALITY)
    except OSError as error:
        raise Refused(f"the raw file is no picture: {error}") from None
    return out.getvalue(), SUFFIXES[kind], round(width / height, 3)


def lfs_tracked(masters: Path, file: str) -> None:
    said = content_store.git(masters, "check-attr", "filter", "--", file)
    if not said.endswith(": filter: lfs"):
        raise Refused(f"the masters repository does not track {file} with Git LFS")


def inserted(path: Path, ident: str, record: dict) -> str:
    """The text of a JSON file with one more entry at its end, by inserting lines only."""
    old = path.read_bytes().decode("utf-8")
    head = old.rstrip()
    if not head.endswith("}"):
        raise Refused(f"{path.name} does not end as an object")
    head = head[:-1].rstrip()
    entry = f"{json.dumps(ident)}: {json.dumps(record, indent=2, ensure_ascii=False)}"
    entry = "\n".join("  " + line for line in entry.split("\n"))
    new = f"{head}{'' if head.endswith('{') else ','}\n{entry}\n}}{old[len(old.rstrip()):]}"
    lines = iter(new.splitlines())
    if not all(line in lines for line in old.splitlines()):
        raise Refused(f"{path.name} cannot take a record without a changed line")
    if json.loads(new) != {**json.loads(old), ident: record}:
        raise Refused(f"{path.name} would not read back with the record")
    return new


def plan(raw: Path, ident: str, to: str, fields_file: Path) -> dict:
    """Everything that is written, worked out and checked before anything is."""
    if Image is None:
        raise Refused("no Pillow here: run it through make drawing-place")
    content, pictures, masters = folders()
    if not raw.is_file():
        raise Refused(f"the raw file is missing: {raw}")
    fields = checked_fields(fields_file)
    path = served_path(to)
    graphics = content / "graphics.json"
    making_file = content.parent / RECORDS
    held = {
        "graphics.json": read_object(graphics),
        "pictures.json": read_object(content / "pictures.json"),
        RECORDS.name: read_object(making_file),
    }
    for name, document in held.items():
        if ident in document:
            raise Refused(f"the id '{ident}' is already in {name}")
    for name in ("graphics.json", "pictures.json"):
        if any(record.get("file") == to for record in held[name].values()):
            raise Refused(f"the served path {to} is already named in {name}")
    data, suffix, aspect = served_bytes(raw, path.suffix)
    master_file = f"masters/{path.with_suffix(suffix).as_posix()}"
    served, master = pictures / path, masters / master_file
    for target in (served, master):
        if target.exists():
            raise Refused(f"the served path or its master already exists: {target}")
    lfs_tracked(masters, master_file)
    if "aspect" in fields and abs(fields["aspect"] - aspect) > 0.01:
        raise Refused(f"the aspect given, {fields['aspect']}, is not the picture's, {aspect}")
    modifications = list(fields.get("modifications", []))
    if path.suffix == ".jpg" and SAVED not in modifications:
        modifications.insert(0, SAVED)
    original = raw.read_bytes()
    values = {
        **fields,
        "file": to,
        "sha256": hashlib.sha256(data).hexdigest(),
        "bytes": len(data),
        "master": {
            "sha256": hashlib.sha256(original).hexdigest(),
            "bytes": len(original),
            "kind": "generated",
        },
        "aspect": fields.get("aspect", aspect),
        "tool": "image model",
        "licence": "CC BY 4.0",
    }
    if modifications:
        values["modifications"] = modifications
    record = {name: values[name] for name in SERVED if name in values}
    validator = content_check.validators(roots.schema_dir())["graphics"]
    faults = list(content_check.schema_faults(validator, {ident: record}))
    if faults:
        raise Refused(f"the served record is not valid: {'; '.join(faults)}")
    making = {name: values[name] for name in MAKING if name in values}
    return {
        "content": content,
        "pictures": pictures,
        "files": [(served, data), (master, original)],
        "texts": [
            (graphics, inserted(graphics, ident, record)),
            (making_file, inserted(making_file, ident, making)),
        ],
        "record": record,
    }


def sizes(pictures: Path, content: Path) -> None:
    """What `make pictures-sizes` runs, on these two folders."""
    command = [sys.executable, str(Path(__file__).with_name("picture_ladder.py"))]
    done = subprocess.run(
        [*command, "--pictures", str(pictures), "--content", str(content)],
        capture_output=True,
        text=True,
        env={**os.environ, "PYTHONUNBUFFERED": "1"},
    )
    print(done.stdout.rstrip())
    if done.returncode:
        raise Refused(f"pictures-sizes failed: {done.stderr.strip()}")


def write(planned: dict, file: str) -> None:
    pictures = planned["pictures"]
    before = {path: path.read_bytes() for path, _ in planned["texts"]}
    index = pictures / picture_ladder.INDEX
    before[index] = index.read_bytes() if index.is_file() else None
    try:
        for path, data in planned["files"]:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        for path, text in planned["texts"]:
            path.write_bytes(text.encode("utf-8"))
        sizes(pictures, planned["content"])
        if file not in picture_ladder.read_index(pictures):
            raise Refused("pictures-sizes made no sizes of the new file")
    except BaseException:
        for path, data in planned["files"]:
            path.unlink(missing_ok=True)
        for made in (pictures / file).parent.glob(f"{Path(file).name}.*.webp"):
            made.unlink()
        for path, data in before.items():
            if data is None:
                path.unlink(missing_ok=True)
            else:
                path.write_bytes(data)
        raise


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--raw", required=True, help="the generated image file")
    parser.add_argument("--id", required=True)
    parser.add_argument("--to", required=True, help="the served path, under img/")
    parser.add_argument("--fields", required=True, help="the JSON file of the two records")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args(argv)
    try:
        planned = plan(Path(args.raw).expanduser(), args.id, args.to, Path(args.fields))
        for path, data in planned["files"]:
            print(f"{'would write' if args.dry_run else 'writes'} {path} ({len(data)} bytes)")
        for path, _ in planned["texts"]:
            verb = "would add" if args.dry_run else "adds"
            print(f"{verb} '{args.id}' to {path}")
        if args.dry_run:
            print(json.dumps(planned["record"], indent=2, ensure_ascii=False))
            print("dry run: nothing was written")
            return 0
        write(planned, args.to)
    except (Refused, content_store.Refused) as error:
        print(f"place: {error}")
        return 1
    print("placed; the article's hero or fig is still to edit, and nothing is committed")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
