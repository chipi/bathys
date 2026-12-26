"""ocean/bathys_ocean/roots.py for the scripts, loaded by path: they run without the extension."""

from __future__ import annotations

import importlib.util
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
