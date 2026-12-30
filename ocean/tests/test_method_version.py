"""The code is held to its method version (RFC-023): a revision is the digest of a bundle's inputs
and method, so the same ones must not come to name other bytes. Bundles are built from made-up
grids and their bytes compared with what was recorded for the version.

When this fails, the numbers a bundle holds have changed: raise the version and record the new
digests beside the old. A change that is meant to leave the numbers alone has then not done so."""

from __future__ import annotations

import gzip
import hashlib
from datetime import date, timedelta
from pathlib import Path
from types import SimpleNamespace

import numpy as np

from bathys_ocean import cells, interactive_build as built, pulse_build as pulse

RECORDED = {
    "interactive-v3": {
        "sea-surface-years": "87cb84d40cdb1d1d7cebb7f7f39ce15c08bb713cc8073426e4b14bbf30ead635",
        "el-nino-peru": "cf5cdc9636a473af1cad51aed873d7e30c167b997b8ae622f544a8b3859ad9d2",
        "pulse": "cf0fb09e3a0a9658c6ee77851f02b1f21feeb264fdc5aa8c5eb96df0289ad074",
    }
}

ROWS = np.arange(720)[:, None] // 16
COLUMNS = np.arange(1440)[None, :] // 24
LAND = np.zeros((720, 1440), bool)
LAND[:, :40] = True


def field(day: date, variable: str) -> np.ndarray:
    """Blocks that move with the day, so that another box or another day gives other means. No
    value stands on the edge of a class or half way between two tenths."""
    step = ((ROWS + COLUMNS + day.toordinal() // 9) % 11).astype("f4")
    out = 20.07 + 0.3 * step if variable == "sst" else 0.07 + 0.7 * (step - 5)
    return np.where(LAND, np.nan, out).astype("f4")


def days(first: date, last: date) -> list[built.Input]:
    held = (last - first).days + 1
    return [
        built.Input(d, Path(f"{d}.nc"), "0" * 64, "final" if d < last else "preliminary", "")
        for d in (first + timedelta(days=k) for k in range(held))
    ]


def digest(folder: Path) -> str:
    out = hashlib.sha256((folder / "data.json").read_bytes())
    for path in sorted(folder.glob("frames-*.bin.gz")):
        out.update(path.name.encode() + gzip.decompress(path.read_bytes()))
    return out.hexdigest()


def read_figure(path: Path, variable: str) -> np.ndarray:
    return field(date.fromisoformat(path.stem), variable)


def figure(figure_id: str, held: list[built.Input], out: Path) -> str:
    return digest(built.build(figure_id, held, out, read=read_figure).folder)


def page(monkeypatch, out: Path) -> str:
    held = days(date(1997, 1, 1), date(1997, 3, 1)) + days(date(2024, 10, 1), date(2025, 6, 1))
    flagged = np.zeros(int((~LAND).sum()), bool)
    flagged[::3] = True
    mean = np.where(LAND, np.nan, 20.0).astype("f4")
    monkeypatch.setattr(cells, "flags", lambda inp, thr: np.tile(flagged, (len(inp.days), 1)))
    monkeypatch.setattr(
        cells,
        "thresholds",
        lambda root, baseline: SimpleNamespace(
            evidence_name="made-up", day=lambda day: (mean, mean + 1)
        ),
    )
    monkeypatch.setattr(
        pulse,
        "year_shares",
        lambda root, by_day, year, thr: {
            d.isoformat(): 40.0 + d.month for d in by_day if d.year == year
        },
    )
    # The made-up record has years between its two stretches, which the kept years do not allow.
    monkeypatch.setattr(
        pulse,
        "shares",
        lambda by_day, cache, stamp, of_year, *reads: {
            day: value
            for year in sorted({d.year for d in by_day})
            for day, value in of_year(year).items()
        },
    )
    shown = date(2025, 5, 25)
    # What the page is checked against is not under test here.
    monkeypatch.setattr(pulse, "check_published", lambda data, published: None)
    agrees = pulse.Published(shown, shown, None)
    made = pulse.build(held, out, out, [], agrees, read=lambda item, name: field(item.day, name))
    return digest(made.folder)


def test_the_same_revision_names_the_same_bytes(monkeypatch, tmp_path: Path) -> None:
    years = days(date(2023, 12, 1), date(2024, 1, 31))
    weeks = (
        days(date(1997, 12, 1), date(1997, 12, 31))[::7]
        + days(date(2023, 12, 1), date(2023, 12, 31))[::7]
    )
    found = {
        "sea-surface-years": figure("sea-surface-years", years, tmp_path),
        "el-nino-peru": figure("el-nino-peru", weeks, tmp_path),
        "pulse": page(monkeypatch, tmp_path),
    }

    assert found == RECORDED[built.METHOD_VERSION]
