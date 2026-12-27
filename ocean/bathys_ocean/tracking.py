"""Which of a day's areas continues which event (RFC-014), one day after the other. Pure arrays.

A track of the day before and an area of today are linked when they share area, at least
``min_overlap`` of the smaller of the two.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, timedelta

import numpy as np

from . import method_params, patches


@dataclass
class Track:
    no: int
    started: date
    last: date
    merged_into: int | None
    split_from: int | None
    peak_area_km2: float


class Tracker:
    def __init__(self, params: method_params.Params) -> None:
        if params.min_overlap is None:
            raise ValueError("min_overlap is not set")
        self._min_overlap = params.min_overlap
        self.tracks: dict[int, Track] = {}
        self._day: date | None = None
        self._grid = np.empty(0, dtype=np.int32)
        self._shape: tuple[int, int] | None = None
        self._area: dict[int, float] = {}

    def snapshot(self) -> dict:
        """The state after the newest step, without its grid, as JSON can hold it."""
        return {
            "day": self._day.isoformat(),
            "area": list(self._area.items()),
            "tracks": [
                [
                    t.no,
                    t.started.isoformat(),
                    t.last.isoformat(),
                    t.merged_into,
                    t.split_from,
                    t.peak_area_km2,
                ]
                for t in self.tracks.values()
            ],
        }

    def restore(self, snapshot: dict, grid: np.ndarray | None) -> None:
        """Go on from :meth:`snapshot`; ``grid`` is what that step returned."""
        self.tracks = {
            no: Track(
                no, date.fromisoformat(started), date.fromisoformat(last), merged, split, peak
            )
            for no, started, last, merged, split, peak in snapshot["tracks"]
        }
        self._area = dict(map(tuple, snapshot["area"]))
        self._day = date.fromisoformat(snapshot["day"])
        if grid is not None:
            self._grid, self._shape = grid.ravel(), grid.shape

    def step(self, day: date, areas: np.ndarray) -> np.ndarray:
        """The track number of each cell of ``areas``, a grid that numbers the day's areas from 1
        (``patches.label``); 0 where there is none. The days must follow each other."""
        if self._day is not None:
            if day != self._day + timedelta(days=1):
                raise ValueError(f"{day} does not follow {self._day}")
            if areas.shape != self._shape:
                raise ValueError("the grid's shape changed")
        flat = areas.ravel()
        cells = np.flatnonzero(flat)
        weight = patches.cell_area_km2(areas.shape)[cells // areas.shape[1]]
        labels, first, of_cell = np.unique(flat[cells], return_index=True, return_inverse=True)
        # From here an area is its position in the order of first cells: the tie-break of rule 3.
        order = np.argsort(first)
        position = np.empty_like(order)
        position[order] = np.arange(order.size)
        of_cell = position[of_cell]
        size = np.bincount(of_cell, weights=weight, minlength=labels.size)

        before = self._grid[cells] if self._day is not None else np.zeros(cells.size, np.int32)
        claims, sharing = self._links(before, of_cell, weight, size)

        number = np.zeros(labels.size, dtype=np.int32)
        for area in range(labels.size):
            if area in claims:
                winner = min(claims[area], key=self._precedence)
                for no in claims[area]:
                    if no != winner:
                        self.tracks[no].merged_into = winner
                number[area] = winner
                track = self.tracks[winner]
                track.last = day
                track.peak_area_km2 = max(track.peak_area_km2, float(size[area]))
                continue
            split_from = None
            if area in sharing:
                linked = sharing[area]
                split_from = min(linked, key=lambda no: (-linked[no], *self._precedence(no)))
            no = len(self.tracks) + 1
            self.tracks[no] = Track(no, day, day, None, split_from, float(size[area]))
            number[area] = no

        out = np.zeros(flat.size, dtype=np.int32)
        out[cells] = number[of_cell]
        self._area = {int(number[area]): float(size[area]) for area in range(labels.size)}
        self._day, self._grid, self._shape = day, out, areas.shape
        return out.reshape(areas.shape).copy()

    def _links(
        self, before: np.ndarray, of_cell: np.ndarray, weight: np.ndarray, size: np.ndarray
    ) -> tuple[dict[int, list[int]], dict[int, dict[int, float]]]:
        """The tracks whose successor each area is, and the km2 each area shares with each track it
        is linked to."""
        both = before > 0
        stride = size.size
        keys, inverse = np.unique(
            before[both].astype(np.int64) * stride + of_cell[both], return_inverse=True
        )
        shared = np.bincount(inverse, weights=weight[both], minlength=keys.size)
        successor: dict[int, int] = {}
        sharing: dict[int, dict[int, float]] = {}
        most: dict[int, float] = {}
        for key, km2 in zip(keys.tolist(), shared.tolist()):
            no, area = divmod(key, stride)
            if km2 < self._min_overlap * min(self._area[no], float(size[area])):
                continue
            sharing.setdefault(area, {})[no] = km2
            if km2 > most.get(no, 0.0):
                successor[no], most[no] = area, km2
        claims: dict[int, list[int]] = {}
        for no, area in successor.items():
            claims.setdefault(area, []).append(no)
        return claims, sharing

    def _precedence(self, no: int) -> tuple[date, float, int]:
        """Earliest start, then the larger area the day before, then the smaller number."""
        return self.tracks[no].started, -self._area[no], no
