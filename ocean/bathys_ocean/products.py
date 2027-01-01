"""What every data product shares (RFC-023): a bundle of ``data.json``, layers and maps, named by
the digest of a manifest of its inputs and method, recorded with its evidence, the pointer moved
last, run under its own lock, and read only where it is of the reader's files and method.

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

USER_AGENT = "ocean-data-client/1.0"
#: Seconds between two requests to a provider.
PAUSE = 0.5


class CheckFailed(ValueError):
    """An input or a result that must not be published."""


#: The days a year must hold before its mean so far is drawn.
ENOUGH_DAYS = 30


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


@dataclass(frozen=True)
class Published:
    rev: str
    folder: Path
    manifest: bytes
    data: dict

    def said(self) -> dict:
        return json.loads(self.manifest)


def current(out: Path, product: str) -> Published | None:
    """The bundle that ``current.json`` names, or nothing."""
    rev = current_rev(out, product)
    if rev is None:
        return None
    folder = out / product / rev
    return Published(
        rev,
        folder,
        (folder / "manifest.json").read_bytes(),
        json.loads((folder / "data.json").read_bytes()),
    )


def method_of(method: dict) -> dict:
    """A method record as a manifest holds it."""
    return json.loads(json.dumps(method))


def files_key(held: dict[date, built.Input], days: Sequence[date]) -> str:
    """The digest of the daily files of ``days``."""
    lines = "".join(f"{day.isoformat()} {held[day].sha256}\n" for day in days)
    return hashlib.sha256(lines.encode("utf-8")).hexdigest()


def of_files(out: Path, product: str, method: dict, held: Sequence[built.Input]) -> Published:
    """The current bundle, for a reader of ``held``: of this method and, from its own first day on,
    of these files."""
    found = current(out, product)
    again = f"run {product}"
    if found is None:
        raise LookupError(f"no {product} bundle; {again}")
    said = found.said()
    if said["method"] != method_of(method):
        raise LookupError(f"the {product} bundle is of another method; {again}")
    of = {line["day"]: line["sha256"] for line in said["inputs"]}
    first = min(of)
    other = [
        i.day for i in held if i.day.isoformat() >= first and of.get(i.day.isoformat()) != i.sha256
    ]
    if other:
        raise LookupError(f"the {product} bundle is not of the file of {other[0]}; {again}")
    return found


def manifest_bytes(record_of: dict) -> tuple[bytes, str]:
    """A manifest and the revision it names."""
    manifest = (json.dumps(record_of, indent=1) + "\n").encode("utf-8")
    return manifest, hashlib.sha256(manifest).hexdigest()[:16]


def publish_files(
    out: Path,
    product: str,
    manifest: bytes,
    data: bytes,
    files: dict[str, bytes] | None = None,
    held: Sequence[built.Input] = (),
) -> built.Bundle:
    """A bundle's files under the revision of its manifest; nothing is named as current here."""
    rev = hashlib.sha256(manifest).hexdigest()[:16]
    folder = out / product / rev
    folder.mkdir(parents=True, exist_ok=True)
    for name, body in (files or {}).items():
        dayfile._publish(folder, name, body)
    dayfile._publish(folder, "data.json", data)
    dayfile._publish(folder, "manifest.json", manifest)
    return built.Bundle(product, rev, folder, manifest, list(held))


def write_days(
    out: Path,
    product: str,
    method: dict,
    held: Sequence[built.Input],
    data: dict,
    files: dict[str, bytes] | None = None,
    extra: dict | None = None,
) -> built.Bundle:
    """The bundle of a product made from the daily files ``held``. ``extra`` is what the manifest
    names besides them."""
    record_of = {
        "product": product,
        "method": method,
        "inputs": [
            {"day": i.day.isoformat(), "file": i.path.name, "sha256": i.sha256, "state": i.state}
            for i in held
        ],
    } | (extra or {})
    manifest, _ = manifest_bytes(record_of)
    said = {"id": product} | data
    body = json.dumps(said, separators=(",", ":"), allow_nan=False).encode("utf-8")
    return publish_files(out, product, manifest, body, files, held)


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
    manifest, _ = manifest_of(product, method, inputs)
    files, shapes = {}, {}
    for name, arrays in (layers or {}).items():
        shapes[name] = [{"name": key, "shape": list(a.shape)} for key, a in arrays.items()]
        files[f"layer-{name}.bin.gz"] = pack_layer(list(arrays.values()))
    if detail is not None:
        text = json.dumps(detail, separators=(",", ":"), allow_nan=False).encode("utf-8")
        files["layer-detail.bin.gz"] = gzip.compress(text, compresslevel=9, mtime=0)
    said = {"id": product, **said, **({"layers": shapes} if shapes else {})}
    body = json.dumps(said, separators=(",", ":"), allow_nan=False).encode("utf-8")
    return publish_files(out, product, manifest, body, files)


def record(
    conn,
    bundle: built.Bundle,
    dataset: Dataset,
    start: date,
    end: date,
    *,
    product_state: str = "final",
    retrieved_at: datetime | None = None,
    variables: str | None = None,
    source_url: str | None = None,
    climatology: str | None = None,
) -> int:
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
            variables=variables or bundle.id,
            file_name=name,
            source_url=source_url or dataset.landing_url,
            product_state=product_state,
            retrieved_at=retrieved_at or datetime.now(timezone.utc),
            size_bytes=len(bundle.manifest),
            sha256=digest,
            period_start=start,
            period_end=end,
            method_version=json.loads(bundle.manifest)["method"]["version"],
            climatology=climatology,
        )
        .on_conflict_do_nothing(constraint="ocean_evidence_file_sha")
    )
    return conn.execute(
        select(ocean_evidence.c.id).where(
            ocean_evidence.c.file_name == name, ocean_evidence.c.sha256 == digest
        )
    ).scalar_one()


def stand(
    out: Path, bundle: built.Bundle, dataset: Dataset, start: date, end: date, **recorded
) -> None:
    """Records the bundle and names it as current, the pointer last."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as conn:
        evidence_id = record(conn, bundle, dataset, start, end, **recorded)
    built.point(out, bundle, evidence_id)
    built.prune(out / bundle.id, bundle.rev)


def parser(command: str) -> Callable:
    import argparse

    def parse(argv) -> argparse.Namespace:
        ns = argparse.ArgumentParser(prog=f"podcast_scraper {command}").parse_args(list(argv))
        ns.command = command
        return ns

    return parse


def _locked(command: str, dataset_id: str, log: logging.Logger, work, attempts: int) -> bool:
    """``work`` under the product's lock, with its row and its retries; False where it failed or
    another process holds it, and the line says which."""
    job = runs.Job(name=command, dataset_id=dataset_id, work=work, max_attempts=attempts)
    try:
        ran = runs.run(job, [datetime.now(timezone.utc).date()])
    except (LookupError, ValueError, OSError, httpx.HTTPError) as exc:
        log.error("%s: %s", command, exc)
        return False
    if ran is None:
        log.error("%s: another process is running it", command)
        return False
    return True


def run(
    command: str,
    dataset_id: str,
    log: logging.Logger,
    publish: Callable[[Path, httpx.Client], int],
) -> int:
    """One run of a product that asks its provider."""
    root = oisst.data_dir()
    changed: list[int] = []

    def work(_: date) -> int:
        with httpx.Client(headers={"User-Agent": USER_AGENT}, timeout=300) as http:
            changed.append(publish(root, http))
        return changed[-1]

    if not _locked(command, dataset_id, log, work, 2):
        return 1
    if changed:
        log.info("%s: %s", command, "published" if changed[-1] else "nothing new")
    return 0


def run_held(
    command: str,
    log: logging.Logger,
    build: Callable[[Path, date], built.Bundle],
    *,
    baseline: str | None = None,
    record_of: Callable | None = None,
    dataset_id: str = oisst.DATASET_ID,
) -> int:
    """One run of a product made from what is already held: built from the data directory through
    the day of the run, recorded and named as current. One attempt: a second would fail the same
    way."""
    from podcast_scraper.db.engines import rw_engine

    root = oisst.data_dir()
    out = built.bundles_dir(root)

    def work(day: date) -> int:
        made = build(root, day)
        with rw_engine().begin() as conn:
            if record_of is None:
                evidence_id = built.record(conn, made, baseline)
            else:
                evidence_id = record_of(conn, made)
        built.point(out, made, evidence_id)
        built.prune(out / made.id, made.rev)
        log.info("%s: %s, %d days", command, made.rev, len(made.held))
        return len(made.held)

    return 0 if _locked(command, dataset_id, log, work, 1) else 1
