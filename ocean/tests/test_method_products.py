"""The method guard of ``test_method_version`` for the products that fetch from their providers:
each is built from the made-up provider of its own tests, and its bytes are held to what was
recorded for its method version."""

from __future__ import annotations

import gzip
import hashlib
import json
from datetime import date
from pathlib import Path

import numpy as np
import test_reef_heat
import test_sea_ice
import test_sea_slices
import test_sea_this_month
import test_sea_under
import test_slow_records

from bathys_ocean import (
    interactive_build as built,
    reef_heat,
    sea_ice,
    sea_month,
    sea_slices,
    sea_this_month,
    sea_under,
    slow_records,
    watch,
)

RECORDED = {
    "reef-heat-v1": "8b0abc78648d175d8e6d2deff486a06d7bc52c5bf9ce0d906a0782d3af828109",
    "sea-ice-v1": "ef8ce4a0b76dc577da7eec01e71132555959490be67ddf4df05617051f4e1992",
    "sea-slices-v1": "0ba1da23e1b4aa4d97634a082c13cf9323ad921aa745102a15f528425fc7747c",
    "sea-month-v1": "96962c0ea9222c392d91e32283ffd75f6cf605ceaa481429e071ece6a4672eee",
    "sea-under-v2": "2ba06a37a232a486b40a73cc5014cd5c250ad6462517f4439b936e40273426a7",
    "slow-records-v2": "cc1180c8d8f1184fcb3efaf87c91223a845a655aec9399f267b0b39a5e8db380",
}


def digest(folder: Path) -> str:
    out = hashlib.sha256((folder / "data.json").read_bytes())
    # The answer for "What we watch" beside a view's own files is another page's, held below.
    for path in sorted(p for p in folder.glob("*.bin.gz") if p.name != watch.MAP_FILE):
        out.update(path.name.encode() + gzip.decompress(path.read_bytes()))
    return out.hexdigest()


def reefs(folder: Path) -> str:
    provider = test_reef_heat.Provider()
    return digest(test_reef_heat.build(folder, provider)[0].folder)


def ice(folder: Path) -> str:
    bundle, _ = sea_ice.build(folder, built.bundles_dir(folder), test_sea_ice.Provider())
    return digest(bundle.folder)


def slices(folder: Path) -> str:
    floor = np.full((1800, 3600), 4000, "i2")
    floor[1013, 3222] = 10898
    height = np.full((540, 1080), -4000, "f4")
    atlas = test_sea_slices.atlas()
    bundle = sea_slices.build(folder, folder, atlas, floor, height, [{"file": "a"}])
    for path in sorted(bundle.folder.iterdir()):
        if path.name == "manifest.json":
            continue
        body = path.read_bytes()
        body = gzip.decompress(body) if path.name.endswith(".gz") else body
        print("sea-slices file", path.name, hashlib.sha256(body).hexdigest()[:12])
    return digest(bundle.folder)


def this_month(folder: Path) -> str:
    month = test_sea_this_month.made_month()
    month.temperature[4] = 15.0
    return digest(sea_this_month.build(folder, month).folder)


def under(folder: Path, monkeypatch) -> str:
    monkeypatch.setattr(sea_month, "read_usual", lambda root, download: None)
    monkeypatch.setattr(sea_month, "newest_month", lambda today, root, download: (2026, 11))
    monkeypatch.setattr(
        sea_month,
        "read_month",
        lambda root, year, number, usual, download: test_sea_under.month(year, number),
    )
    return digest(sea_under.build(folder, folder, date(2026, 12, 30), None).folder)


def records() -> str:
    heat = {name: test_slow_records.HEAT for name in ("700", "2000", "2000-pentad")}
    said = [
        slow_records.heat_said(heat),
        slow_records.sea_level_said(test_slow_records.series(1992.96, 2027.08), "2027_rel1"),
        slow_records.acidity_said(test_slow_records.ALOHA),
    ]
    return hashlib.sha256(json.dumps(said, sort_keys=True).encode()).hexdigest()


def test_the_same_revision_names_the_same_bytes(tmp_path: Path, monkeypatch) -> None:
    found = {
        reef_heat.METHOD_VERSION: reefs(tmp_path / "reefs"),
        sea_ice.METHOD_VERSION: ice(tmp_path / "ice"),
        sea_slices.METHOD_VERSION: slices(tmp_path / "slices"),
        sea_month.METHOD_VERSION: this_month(tmp_path / "month"),
        sea_under.METHOD_VERSION: under(tmp_path / "under", monkeypatch),
        slow_records.METHOD_VERSION: records(),
    }

    assert found == RECORDED
    assert sea_this_month.ID
