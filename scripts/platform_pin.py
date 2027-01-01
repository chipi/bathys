"""The platform `ocean/.venv` runs and the database it migrated both match `PLATFORM_REF`.

python scripts/platform_pin.py venv       the installed platform is PLATFORM_REF, file by file
python scripts/platform_pin.py database   no history on the plane is ahead of that code

Run with `ocean/.venv/bin/python`. A database migrated by a newer platform still serves, with a
warning, but its dump carries a revision the release's image does not know, and `db upgrade` on a
stage then fails (v1.0.0, 2026-12-30: `0004_plans` from an unreleased branch). Both checks refuse
that before anything is built from it.
"""

from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
from importlib import metadata
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
DIST = "podcast-scraper"


def pinned() -> str:
    return (REPO / "PLATFORM_REF").read_text().strip()


def installed_commit(direct_url: dict | None) -> tuple[str | None, str]:
    """The commit the platform was installed from, and where that was read."""
    if not direct_url:
        return None, "no direct_url.json: installed from an index, not from the pinned commit"
    vcs = direct_url.get("vcs_info") or {}
    if vcs.get("commit_id"):
        return vcs["commit_id"], f"installed from {direct_url.get('url', '?')}"
    url = direct_url.get("url", "")
    if url.startswith("file://"):
        path = url[len("file://") :]
        try:
            head = subprocess.run(
                ["git", "-C", path, "rev-parse", "HEAD"], capture_output=True, text=True
            )
        except FileNotFoundError:
            return None, f"installed from {path}, and git is not here to read its commit"
        if head.returncode != 0:
            return None, f"installed from {path}, which is not a git checkout"
        return head.stdout.strip(), f"installed from the checkout {path} (its HEAD now)"
    return None, f"installed from {url or '?'}, with no commit recorded"


def _git_blob(path: Path) -> str:
    data = path.read_bytes()
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()


def strays(installed, checkout: Path, commit: str) -> list[str]:
    """Installed files of the platform's packages that the commit does not hold as they are.

    A checkout at the right commit can still install other files: setuptools packs a stale
    build/ folder in (v1.0.0, 2026-12-30: 0004_plans.py from an unreleased branch).
    """
    listing = subprocess.run(
        ["git", "-C", str(checkout), "ls-tree", "-r", commit, "--", "src/"],
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    tree = {}
    for line in listing.splitlines():
        meta, path = line.split("\t", 1)
        tree[path.removeprefix("src/")] = meta.split()[2]
    packages = {path.split("/")[0] for path in tree}
    found = []
    for rel, path in installed:
        parts = rel.split("/")
        if parts[0] not in packages or "__pycache__" in parts or rel.endswith(".pyc"):
            continue
        blob = tree.get(rel)
        if blob is None:
            found.append(f"{rel} is not in the pinned commit")
        elif _git_blob(Path(path)) != blob:
            found.append(f"{rel} differs from the pinned commit")
    return found


def check_venv() -> int:
    try:
        dist = metadata.distribution(DIST)
    except metadata.PackageNotFoundError:
        print(f"platform-pin: {DIST} is not installed in {sys.executable}", file=sys.stderr)
        return 1
    raw = dist.read_text("direct_url.json")
    commit, where = installed_commit(json.loads(raw) if raw else None)
    want = pinned()
    if commit != want:
        print(
            f"platform-pin: ocean/.venv runs platform {commit or 'unknown'} ({where}), "
            f"not {want[:12]} from PLATFORM_REF; reinstall it as ocean/README.md says",
            file=sys.stderr,
        )
        return 1
    url = (json.loads(raw).get("url") or "") if raw else ""
    if url.startswith("file://"):
        installed = [(str(f), dist.locate_file(f)) for f in dist.files or []]
        found = strays(installed, Path(url[len("file://") :]), want)
        if found:
            print(
                "platform-pin: ocean/.venv holds platform files the pinned commit does not:\n  "
                + "\n  ".join(found)
                + "\nRemove build/ from the checkout and reinstall, as ocean/README.md says",
                file=sys.stderr,
            )
            return 1
    print(f"platform-pin: ocean/.venv runs the platform at {want[:12]}")
    return 0


def check_database() -> int:
    from podcast_scraper.db import migrate
    from podcast_scraper.db.schema import SHARED_SCHEMA
    from sqlalchemy import create_engine

    plane = os.environ.get("PODCAST_DB_PLANE", "player")
    checks = [("schema", SHARED_SCHEMA, migrate.SHARED), ("plane", plane, migrate.KERNEL)]
    checks += [(f"module {h.name} on plane", plane, h) for h in migrate.modules(plane)]
    engine = create_engine(os.environ["PODCAST_DATABASE_URL"])
    bad = []
    with engine.connect() as conn:
        for label, schema, hist in checks:
            state, current, head = migrate.readiness(conn, schema, hist)
            if state in ("ahead", "unknown"):
                bad.append(f"{label} {schema!r} at {current}, this code's head {head} ({state})")
    engine.dispose()
    if bad:
        print(
            "platform-pin: the database was migrated past the platform in PLATFORM_REF:\n  "
            + "\n  ".join(bad)
            + "\nA dump of it does not restore cleanly under the release's image. Bring the"
            " database back to that code's head (docs/recipes/working-here.md,"
            " 'The platform pin').",
            file=sys.stderr,
        )
        return 1
    print("platform-pin: no history on the database is ahead of the pinned platform")
    return 0


def main(argv: list[str]) -> int:
    if argv[1:] == ["venv"]:
        return check_venv()
    if argv[1:] == ["database"]:
        return check_database()
    print(__doc__, file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
