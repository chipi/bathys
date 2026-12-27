"""ocean/bathys_ocean/roots.py for the scripts, loaded by path: they run without the extension.

python scripts/roots.py          the line that says which body of content is used
python scripts/roots.py content  the folder itself, for a shell script
"""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

_SOURCE = Path(__file__).resolve().parents[1] / "ocean" / "bathys_ocean" / "roots.py"
_spec = importlib.util.spec_from_file_location("bathys_roots", _SOURCE)
_module = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_module)

REPO = _module.REPO
content_dir = _module.content_dir
schema_dir = _module.schema_dir
research_dir = _module.research_dir
pictures_dir = _module.pictures_dir
mockup_dir = _module.mockup_dir
line = _module.line
report = _module.report

if __name__ == "__main__":
    if sys.argv[1:]:
        print(_module.folder(sys.argv[1]))
    else:
        print(line(), flush=True)
