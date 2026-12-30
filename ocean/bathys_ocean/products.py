"""What the data products of Pulse's Slow changes view share (RFC-023): a bundle of ``data.json``
and layers, named by the digest of its inputs and method, recorded with its evidence, the pointer
moved last.

A layer is ``layer-{name}.bin.gz``: arrays of bytes one after the other, each row of an array
written as the steps from the byte before, which packs small. ``data.json`` says the shape of each.
"""

from __future__ import annotations

import gzip
import hashlib
import json
import logging
import time
from dataclasses import dataclass
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Callable, Sequence

import httpx
import numpy as np
from sqlalchemy import select

from . import dayfile, interactive_build as built, oisst, runs
from .tables import ocean_dataset, ocean_evidence

USER_AGENT = "bathys-data/1.0"
#: Seconds between two requests to a provider.
PAUSE = 0.5


class CheckFailed(ValueError):
    """An input or a result that must not be published."""


@dataclass(frozen=True)
class Dataset:
    """The row of a dataset. What it says of showing is changed only by ``dataset-show``."""

    provider: str
    dataset_id: str
    version: str
    title: str
    short_name: str
    landing_url: str
    licence: str
    licence_url: str
    credit_text: str
    cadence: str
    doi: str | None = None


def fetch_bytes(http: httpx.Client, url: str, pause: float = PAUSE, attempts: int = 4) -> bytes:
    time.sleep(pause)
    for attempt in range(1, attempts + 1):
        try:
            answer = http.get(url, follow_redirects=True)
            answer.raise_for_status()
            return answer.content
        except (httpx.TransportError, httpx.HTTPStatusError):
            if attempt == attempts:
                raise
            time.sleep(5 * attempt)
    raise AssertionError("unreachable")


def held(folder: Path, name: str, get: Callable[[], bytes]) -> tuple[bytes, dict]:
    """The file ``name`` as it was first retrieved, fetched only where it is not held: for files
    a provider does not change within an edition."""
    path = folder / name
    if path.is_file():
        body = path.read_bytes()
    else:
        body = get()
        folder.mkdir(parents=True, exist_ok=True)
        dayfile._publish(folder, name, body)
    return body, {"file": name, "sha256": hashlib.sha256(body).hexdigest()}


def kept(folder: Path, url: str, name: str, body: bytes) -> dict:
    """A file a provider does change: kept unchanged under its name and digest, with a line of
    the folder's manifest."""
    digest = hashlib.sha256(body).hexdigest()
    stem, suffix = name.rsplit(".", 1)
    stored = f"{stem}.{digest[:12]}.{suffix}"
    folder.mkdir(parents=True, exist_ok=True)
    if not (folder / stored).exists():
        dayfile._publish(folder, stored, body)
        line = {
            "file": stored,
            "url": url,
            "sha256": digest,
            "bytes": len(body),
            "retrieved_at": datetime.now(timezone.utc).isoformat(),
        }
        with (folder / "manifest.jsonl").open("a", encoding="utf-8") as out:
            out.write(json.dumps(line) + "\n")
    return {"file": name, "sha256": digest}


def manifest_of(product: str, method: str, inputs: Sequence[dict]) -> tuple[bytes, str]:
    record = {"product": product, "method": {"version": method}, "inputs": list(inputs)}
    manifest = (json.dumps(record, indent=1) + "\n").encode("utf-8")
    return manifest, hashlib.sha256(manifest).hexdigest()[:16]


def current_rev(out: Path, product: str) -> str | None:
    try:
        return json.loads((out / product / "current.json").read_bytes())["rev"]
    except FileNotFoundError:
        return None


def pack_layer(arrays: Sequence[np.ndarray]) -> bytes:
    steps = [np.diff(a.astype("u1"), axis=-1, prepend=np.uint8(0)) for a in arrays]
    return gzip.compress(b"".join(s.tobytes() for s in steps), compresslevel=9, mtime=0)


def write(
    out: Path,
    product: str,
    method: str,
    inputs: Sequence[dict],
    said: dict,
    layers: dict[str, dict[str, np.ndarray]] | None = None,
    detail: dict | None = None,
) -> built.Bundle:
    """The bundle under its revision. Nothing is named as current here. ``detail`` is what a page
    fetches only when a reader asks to see more: a layer of its own, holding JSON."""
    manifest, rev = manifest_of(product, method, inputs)
    folder = out / product / rev
    folder.mkdir(parents=True, exist_ok=True)
    shapes = {}
    for name, arrays in (layers or {}).items():
        shapes[name] = [{"name": key, "shape": list(a.shape)} for key, a in arrays.items()]
        dayfile._publish(folder, f"layer-{name}.bin.gz", pack_layer(list(arrays.values())))
    if detail is not None:
        text = json.dumps(detail, separators=(",", ":"), allow_nan=False).encode("utf-8")
        packed = gzip.compress(text, compresslevel=9, mtime=0)
        dayfile._publish(folder, "layer-detail.bin.gz", packed)
    said = {"id": product, **said, **({"layers": shapes} if shapes else {})}
    body = json.dumps(said, separators=(",", ":"), allow_nan=False).encode("utf-8")
    dayfile._publish(folder, "data.json", body)
    dayfile._publish(folder, "manifest.json", manifest)
    return built.Bundle(product, rev, folder, manifest, [])


def record(conn, bundle: built.Bundle, dataset: Dataset, start: date, end: date) -> int:
    """The dataset's row and the bundle's evidence record, its manifest."""
    from sqlalchemy.dialects.postgresql import insert

    described = {
        k: getattr(dataset, k)
        for k in (
            "title",
            "short_name",
            "doi",
            "landing_url",
            "licence",
            "licence_url",
            "credit_text",
            "cadence",
        )
    }
    conn.execute(
        insert(ocean_dataset)
        .values(provider=dataset.provider, dataset_id=dataset.dataset_id, **described)
        .on_conflict_do_update(index_elements=["provider", "dataset_id"], set_=described)
    )
    digest = hashlib.sha256(bundle.manifest).hexdigest()
    name = f"{bundle.id}.{bundle.rev[:12]}.json"
    conn.execute(
        insert(ocean_evidence)
        .values(
            kind="observation",
            dataset_id=dataset.dataset_id,
            dataset_version=dataset.version,
            dataset_doi=dataset.doi,
            variables=bundle.id,
            file_name=name,
            source_url=dataset.landing_url,
            product_state="final",
            retrieved_at=datetime.now(timezone.utc),
            size_bytes=len(bundle.manifest),
            sha256=digest,
            period_start=start,
            period_end=end,
            method_version=json.loads(bundle.manifest)["method"]["version"],
        )
        .on_conflict_do_nothing(constraint="ocean_evidence_file_sha")
    )
    return conn.execute(
        select(ocean_evidence.c.id).where(
            ocean_evidence.c.file_name == name, ocean_evidence.c.sha256 == digest
        )
    ).scalar_one()


def stand(out: Path, bundle: built.Bundle, dataset: Dataset, start: date, end: date) -> None:
    """Records the bundle and names it as current, the pointer last."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as conn:
        evidence_id = record(conn, bundle, dataset, start, end)
    built.point(out, bundle, evidence_id)
    built.prune(out / bundle.id, bundle.rev)


def parser(command: str) -> Callable:
    import argparse

    def parse(argv) -> argparse.Namespace:
        ns = argparse.ArgumentParser(prog=f"podcast_scraper {command}").parse_args(list(argv))
        ns.command = command
        return ns

    return parse


def run(
    command: str,
    dataset_id: str,
    log: logging.Logger,
    publish: Callable[[Path, httpx.Client], int],
) -> int:
    """One run of a product's job under its lock, with its row and its retries."""
    root = oisst.data_dir()
    changed: list[int] = []

    def work(_: date) -> int:
        with httpx.Client(headers={"User-Agent": USER_AGENT}, timeout=300) as http:
            changed.append(publish(root, http))
        return changed[-1]

    job = runs.Job(name=command, dataset_id=dataset_id, work=work, max_attempts=2)
    try:
        ran = runs.run(job, [datetime.now(timezone.utc).date()])
    except (LookupError, ValueError, OSError, httpx.HTTPError) as exc:
        log.error("%s: %s", command, exc)
        return 1
    if ran is None:
        log.info("%s: another process is running it", command)
    else:
        log.info("%s: %s", command, "published" if changed[-1] else "nothing new")
    return 0
