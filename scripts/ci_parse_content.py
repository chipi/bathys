"""Read the content as the curated import reads it, and say how much it read.

The import is what loads the catalogue into the database. A record it cannot
read should fail here, in the job that checks the real content, and not at a
deploy. It writes nothing and needs no database.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "ocean"))

from bathys_ocean.curated import ContentError, read_content  # noqa: E402
from bathys_ocean.roots import content_dir  # noqa: E402


def main() -> int:
    try:
        content = read_content(content_dir())
    except ContentError as fault:
        print(f"curated import: {fault}")
        return 1
    print(
        f"curated import: read {len(content.records)} records, {len(content.relations)} relations"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
