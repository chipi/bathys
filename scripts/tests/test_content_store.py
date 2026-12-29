"""The content store (RFC-019): the record rules of the content check, the stored picture sizes and
the commands of scripts/content_store.py. Local bare repositories stand in for the remotes; no
network."""

from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import sys
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

import pytest

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))
import content_store  # noqa: E402
import roots  # noqa: E402

MASTER = {"sha256": "a" * 64, "bytes": 12, "kind": "camera-original"}
NO_MASTER = "the source file was not kept at download"


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write(path: Path, data: bytes | str | dict) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    if isinstance(data, dict):
        data = json.dumps(data, indent=2) + "\n"
    path.write_bytes(data.encode() if isinstance(data, str) else data)
    return path


def edit(path: Path, change) -> None:
    document = json.loads(path.read_text("utf-8"))
    change(document)
    write(path, document)


def picture_record(file: str, data: bytes, **extra) -> dict:
    return {
        "file": file,
        "title": "A reef",
        "author_or_credit": "A photographer",
        "licence": "CC BY 4.0",
        "licence_id": "CC-BY-4.0",
        "source_page_url": "https://example.org/reef",
        "licence_url": "https://example.org/licence",
        "sha256": hashlib.sha256(data).hexdigest(),
        "bytes": len(data),
        **extra,
    }


# ---------------------------------------------------------------- the content check


@pytest.fixture
def store(tmp_path: Path) -> tuple[Path, Path]:
    """Made-up content with one picture, its pictures folder, index and exemption list."""
    content, pictures = tmp_path / "content", tmp_path / "pictures"
    write(tmp_path / "docs" / "research" / "test-review.md", "A review.\n")
    write(pictures / "img" / "reef.jpg", b"a reef")
    write(pictures / "img" / "extra.json", b"{}")
    record = picture_record("img/reef.jpg", b"a reef", no_master=NO_MASTER)
    write(content / "pictures.json", {"reef-photo": record})
    write(content / "graphics.json", {})
    exempt = {"img/extra.json": {"class": "unused", "reason": "made up"}}
    write(content / "pictures.exempt.json", exempt)
    index = {"img/reef.jpg": {"sha256": sha(pictures / "img" / "reef.jpg"), "size": [6, 4]}}
    index["img/reef.jpg"]["widths"] = [6]
    write(pictures / "img" / "ladder.json", index)
    write(pictures / "img" / "reef.jpg.6.webp", b"rung")
    return content, pictures


def check(content: Path, pictures: Path) -> subprocess.CompletedProcess:
    return subprocess.run(
        [
            sys.executable,
            str(REPO / "scripts" / "content_check.py"),
            "--content",
            str(content),
            "--research",
            str(content.parent / "docs" / "research"),
            "--no-source-check",
        ],
        capture_output=True,
        text=True,
        env={**os.environ, "BATHYS_PICTURES_DIR": str(pictures)},
    )


def fails(content: Path, pictures: Path, message: str) -> None:
    done = check(content, pictures)
    assert done.returncode == 1, done.stdout + done.stderr
    assert message in done.stdout, done.stdout


def record(content: Path, change) -> None:
    edit(content / "pictures.json", lambda d: change(d["reef-photo"]))


def test_a_whole_store_passes(store) -> None:
    done = check(*store)
    assert done.returncode == 0, done.stdout + done.stderr
    assert "not checked" not in done.stderr


def test_a_record_with_another_checksum_fails(store) -> None:
    record(store[0], lambda r: r.update(sha256="0" * 64))
    fails(*store, "sha256 differs from img/reef.jpg")


@pytest.mark.parametrize("field", ["sha256", "bytes"])
def test_a_record_of_a_file_without_checksum_or_size_fails(store, field: str) -> None:
    record(store[0], lambda r: r.pop(field))
    fails(*store, f"img/reef.jpg is there and the record has no {field}")


def test_a_record_with_another_size_fails(store) -> None:
    record(store[0], lambda r: r.update(bytes=1))
    fails(*store, "bytes differs from img/reef.jpg")


def test_a_record_without_master_or_reason_fails(store) -> None:
    record(store[0], lambda r: r.pop("no_master"))
    fails(*store, "neither master nor no_master")


def test_a_record_with_master_and_reason_fails(store) -> None:
    record(store[0], lambda r: r.update(master=MASTER))
    fails(*store, "both master and no_master")


def test_a_master_in_place_of_the_reason_passes(store) -> None:
    record(store[0], lambda r: (r.pop("no_master"), r.update(master=MASTER)))
    assert check(*store).returncode == 0


def test_the_narrow_file_of_a_map_is_held_as_any_picture(store) -> None:
    content, pictures = store
    master = {"sha256": "1" * 64, "bytes": 3, "kind": "generated"}
    narrow = {"file": "img/reef-narrow.jpg", "sha256": "0" * 64, "bytes": 1, "master": master}
    record(content, lambda reef: reef.update(map=True, narrow=narrow))

    faults = content_store.store_faults(content, pictures)

    assert (
        "content/pictures.json",
        "reef-photo (narrow): img/reef-narrow.jpg is not among the pictures",
    ) in faults
    assert ("1" * 64, 3) in content_store.masters_of(content)


def test_only_a_map_has_a_narrow_file(store) -> None:
    master = {"sha256": "1" * 64, "bytes": 3, "kind": "generated"}
    narrow = {"file": "img/reef-narrow.jpg", "sha256": "0" * 64, "bytes": 1, "master": master}
    record(store[0], lambda reef: reef.update(narrow=narrow))
    fails(*store, "'map' is a dependency of 'narrow'")


def test_a_record_whose_file_is_gone_fails(store) -> None:
    (store[1] / "img" / "reef.jpg").unlink()
    fails(*store, "img/reef.jpg is not among the pictures")


def test_a_stored_file_with_no_record_and_no_exemption_fails(store) -> None:
    write(store[1] / "img" / "stray.jpg", b"stray")
    fails(*store, "img/stray.jpg: has no record and no exemption")


def test_a_rung_of_no_picture_is_a_stray_file(store) -> None:
    write(store[1] / "img" / "gone.jpg.320.webp", b"rung")
    fails(*store, "img/gone.jpg.320.webp: has no record and no exemption")


def test_an_exemption_of_no_file_fails(store) -> None:
    (store[1] / "img" / "extra.json").unlink()
    fails(*store, "img/extra.json: the exemption names no file")


def test_an_exemption_of_a_recorded_file_fails(store) -> None:
    exempt = {"class": "unused", "reason": "made up"}
    edit(store[0] / "pictures.exempt.json", lambda d: d.update({"img/reef.jpg": exempt}))
    fails(*store, "img/reef.jpg: has a record and an exemption")


@pytest.mark.parametrize("entry", [{"class": "other", "reason": "x"}, {"class": "unused"}])
def test_an_exemption_without_class_or_reason_fails(store, entry: dict) -> None:
    edit(store[0] / "pictures.exempt.json", lambda d: d.update({"img/extra.json": entry}))
    fails(*store, "img/extra.json: an exemption has a class")


def test_a_missing_rung_fails(store) -> None:
    (store[1] / "img" / "reef.jpg.6.webp").unlink()
    fails(*store, "img/reef.jpg: its stored sizes are missing or stale")


def test_a_changed_picture_has_stale_rungs(store) -> None:
    write(store[1] / "img" / "reef.jpg", b"another")
    record(store[0], lambda r: r.update(sha256=hashlib.sha256(b"another").hexdigest(), bytes=7))
    fails(*store, "img/reef.jpg: its stored sizes are missing or stale")


@pytest.mark.parametrize("line", ["", "not a tree\n", "a" * 40 + "\n" + "b" * 40 + "\n"])
def test_a_pictures_tree_that_is_no_tree_id_fails(store, line: str) -> None:
    write(store[0] / "pictures.tree", line)
    fails(*store, "content/pictures.tree: not one git tree id")


def test_without_a_pictures_store_the_check_says_so_once_and_passes(store, tmp_path) -> None:
    record(store[0], lambda r: r.pop("no_master"))

    done = check(store[0], tmp_path / "nowhere")
    assert done.returncode == 0, done.stdout + done.stderr
    assert done.stderr.count("not checked: no pictures") == 1


def declare(content: Path, **facts: bool) -> None:
    write(content / "checks.json", facts)


def test_a_declared_exemption_list_that_is_gone_fails(store) -> None:
    declare(store[0], pictures_exempt=True)
    assert check(*store).returncode == 0

    (store[0] / "pictures.exempt.json").unlink()

    fails(*store, "there is no pictures.exempt.json")


@pytest.mark.parametrize("field", ["sha256", "bytes", "no_master"])
def test_declared_complete_records_are_held_without_any_pictures(store, tmp_path, field) -> None:
    declare(store[0], records_complete=True)
    record(store[0], lambda r: r.pop(field))
    named = "master or no_master" if field == "no_master" else field

    fails(store[0], tmp_path / "nowhere", f"reef-photo has no {named}")


@pytest.mark.parametrize("name", ["pictures.json", "pictures.exempt.json"])
def test_a_file_that_cannot_be_read_is_a_fault_and_no_traceback(store, name: str) -> None:
    write(store[0] / name, "{")

    done = check(*store)

    assert done.returncode == 1 and "Traceback" not in done.stderr, done.stderr
    assert f"content/{name}: " in done.stdout


def test_the_research_pages_that_stay_are_there_and_no_record_cites_one() -> None:
    boundary = json.loads((REPO / "scripts" / "content_boundary.json").read_text("utf-8"))
    stays = boundary["stays"]["docs/research"]
    assert len(stays) == 29
    # The pages that stay are the public repository's own, whatever body of content is read.
    assert not [name for name in stays if not (REPO / "docs" / "research" / name).is_file()]
    cited = set()

    def walk(node) -> None:
        if isinstance(node, dict):
            if isinstance(node.get("reviewed"), dict):
                cited.add(node["reviewed"]["file"])
            node = list(node.values())
        if isinstance(node, list):
            for value in node:
                walk(value)

    for path in roots.content_dir().rglob("*.json"):
        walk(json.loads(path.read_text("utf-8")))
    assert not cited & set(stays)


# ---------------------------------------------------------------- pictures.mjs


@pytest.fixture
def site(tmp_path: Path) -> Path:
    """A repository holding only what web/scripts/pictures.mjs reads and writes."""
    if not shutil.which("node"):
        pytest.skip("no node")
    root = tmp_path / "site"
    for name in ("pictures.mjs", "roots.mjs"):
        write(root / "web" / "scripts" / name, (REPO / "web" / "scripts" / name).read_bytes())
    (root / "web" / "src" / "lib").mkdir(parents=True)
    pictures = root / "web" / "mockup" / "img"
    write(pictures / "a.jpg", b"first")
    write(pictures / "a.jpg.5.webp", b"its rung")
    write(pictures / "b.jpg", b"second")
    index = {
        "img/a.jpg": {"sha256": sha(pictures / "a.jpg"), "size": [5, 4], "widths": [5]},
        "img/b.jpg": {"sha256": "0" * 64, "size": [6, 4], "widths": [6]},
    }
    write(pictures / "ladder.json", index)
    records = {"a": {"file": "img/a.jpg"}, "b": {"file": "img/b.jpg"}, "c": {"file": "img/c.jpg"}}
    write(root / "content" / "pictures.json", records)
    write(root / "content" / "graphics.json", {})
    return root


def bring(root: Path) -> str:
    env = {k: v for k, v in os.environ.items() if not k.startswith("BATHYS_")}
    env |= {"BATHYS_CONTENT_DIR": "content", "BATHYS_PICTURES_DIR": "web/mockup"}
    done = subprocess.run(
        ["node", str(root / "web" / "scripts" / "pictures.mjs")],
        capture_output=True,
        text=True,
        env={**env, "BATHYS_PYTHON": "/no/python"},
    )
    assert done.returncode == 0, done.stdout + done.stderr
    return done.stdout


def test_the_build_copies_stored_sizes_and_names_stale_ones_first(site: Path) -> None:
    out = bring(site)

    media = site / "web" / "static" / "media" / "img"
    assert (media / "a.jpg").read_bytes() == b"first"
    assert (media / "a.jpg.5.webp").read_bytes() == b"its rung"
    assert (media / "b.jpg").read_bytes() == b"second"
    manifest = json.loads((site / "web" / "src" / "lib" / "pictures.gen.json").read_text())
    assert manifest == {"/media/img/a.jpg": [5, 4, [5]]}
    assert out.splitlines()[0] == "content: the folder content"
    assert "img/b.jpg" in out.splitlines()[1] and "make pictures-sizes" in out.splitlines()[1]
    assert out.splitlines()[-1] == "pictures: 2 brought, 1 missing, 1 without current sizes"


def test_without_an_index_there_is_no_manifest(site: Path) -> None:
    bring(site)
    (site / "web" / "mockup" / "img" / "ladder.json").unlink()

    out = bring(site)

    assert not (site / "web" / "src" / "lib" / "pictures.gen.json").exists()
    assert "no stored sizes" in out


# ---------------------------------------------------------------- the commands


def git(folder: Path, *args: str) -> str:
    done = subprocess.run(
        ["git", "-C", str(folder), *args], capture_output=True, text=True, check=True
    )
    return done.stdout.strip()


def commit(folder: Path, message: str = "change") -> None:
    git(folder, "add", "-A")
    git(folder, "commit", "-q", "-m", message)


def publish(folder: Path, message: str = "change") -> None:
    commit(folder, message)
    git(folder, "push", "-q", "origin", "HEAD:main")


def bare(path: Path) -> Path:
    path.mkdir(parents=True)
    git(path, "init", "-q", "--bare", "-b", "main")
    return path


def head(remote: Path) -> str:
    return git(remote, "rev-parse", "main")


MASTER_BYTES = b"the camera's own file"


class Stores:
    """Three local bare repositories standing in for the remotes, and a clone of each that
    fills them. Workspaces are the sibling folders a machine has."""

    def __init__(self, root: Path, monkeypatch: pytest.MonkeyPatch) -> None:
        self.root, self.monkeypatch = root, monkeypatch
        self.names = ("content", "pictures", "masters")
        self.remote = {name: bare(root / "remote" / f"{name}.git") for name in self.names}
        self.seed = {name: root / "seed" / name for name in self.names}
        for name, folder in self.seed.items():
            subprocess.run(
                ["git", "clone", "-q", str(self.remote[name]), str(folder)],
                check=True,
                capture_output=True,
            )
            git(folder, "checkout", "-q", "-B", "main")
        self.fill()
        self.use("here")

    def fill(self) -> None:
        pictures, content = self.seed["pictures"], self.seed["content"]
        write(self.seed["masters"] / "masters" / "img" / "reef.jpg", MASTER_BYTES)
        publish(self.seed["masters"])
        write(pictures / "img" / "reef.jpg", b"a reef")
        write(pictures / "img" / "reef.jpg.6.webp", b"rung")
        index = {"sha256": sha(pictures / "img" / "reef.jpg"), "size": [6, 4], "widths": [6]}
        write(pictures / "img" / "ladder.json", {"img/reef.jpg": index})
        publish(pictures)
        master = {"sha256": hashlib.sha256(MASTER_BYTES).hexdigest(), "bytes": len(MASTER_BYTES)}
        master["kind"] = "camera-original"
        record = picture_record("img/reef.jpg", b"a reef", master=master)
        write(content / "content" / "pictures.json", {"reef-photo": record})
        write(content / "content" / "graphics.json", {})
        write(content / "content" / "pictures.exempt.json", {})
        write(content / "content" / "pictures.tree", self.tree() + "\n")
        publish(content)

    def tree(self) -> str:
        return git(self.seed["pictures"], "rev-parse", "HEAD:img")

    def use(self, workspace: str) -> dict[str, Path]:
        """Points the settings at a set of sibling folders."""
        folders = {name: self.root / workspace / name for name in self.names}
        lines = []
        for name in self.names:
            lines.append(f"BATHYS_STORE_{name.upper()}_URL={self.remote[name]}")
            lines.append(f"BATHYS_STORE_{name.upper()}_DIR={folders[name]}")
        write(self.root / "settings.env", "\n".join(lines) + "\n")
        return folders

    def clone_masters(self) -> None:
        folder = self.root / "here" / "masters"
        subprocess.run(
            ["git", "clone", "-q", str(self.remote["masters"]), str(folder)],
            check=True,
            capture_output=True,
        )


@pytest.fixture
def machine(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    """A git of its own and no settings of the caller's."""
    config = write(
        tmp_path / "gitconfig",
        "[user]\n\tname = Test\n\temail = test@example.org\n[init]\n\tdefaultBranch = main\n",
    )
    monkeypatch.setenv("GIT_CONFIG_GLOBAL", str(config))
    monkeypatch.setenv("GIT_CONFIG_NOSYSTEM", "1")
    for name in list(os.environ):
        if name.startswith("BATHYS_"):
            monkeypatch.delenv(name)
    monkeypatch.setattr(content_store, "SETTINGS_FILE", tmp_path / "settings.env")
    # A test's push must never start the real check on the host.
    monkeypatch.setenv("BATHYS_STORE_NO_CHECK", "1")
    return tmp_path


@pytest.fixture
def stores(machine: Path, monkeypatch: pytest.MonkeyPatch) -> Stores:
    return Stores(machine, monkeypatch)


class Steps(list):
    """What a push did, in order, with the LFS steps and the checks replaced."""

    missing: list[str] = []
    fault: str | None = None


@pytest.fixture
def steps(stores: Stores, monkeypatch: pytest.MonkeyPatch) -> Steps:
    done = Steps()
    real = content_store.push_ref

    def checks(env: dict) -> None:
        done.append(("checks", env["BATHYS_CONTENT_DIR"]))
        if done.fault:
            raise content_store.Refused(done.fault)

    def push_ref(folder: Path, *args: str) -> None:
        done.append(("push", folder.name))
        real(folder, *args)

    monkeypatch.setattr(content_store, "run_checks", checks)
    monkeypatch.setattr(content_store, "push_ref", push_ref)
    monkeypatch.setattr(
        content_store, "lfs_push", lambda folder, branch: done.append(("lfs push", folder.name))
    )

    def missing(url: str, objects: list) -> list:
        done.append(("ask lfs", len(objects)))
        return done.missing

    monkeypatch.setattr(content_store, "masters_missing", missing)
    return done


def run(*argv: str) -> int:
    return content_store.main(list(argv))


def test_pull_with_no_store_says_so_and_ends_well(machine, capsys) -> None:
    assert run("pull") == 0
    assert capsys.readouterr().out == "content store: none is configured; nothing to pull\n"


@pytest.mark.parametrize("command", ["push", "verify", "remake"])
def test_other_commands_with_no_store_fail(machine, capsys, command: str) -> None:
    assert run(command) == 1
    assert "no store is configured" in capsys.readouterr().out


def test_pull_clones_what_is_absent_and_checks_every_file(stores, capsys) -> None:
    assert run("pull") == 0

    here = stores.root / "here"
    assert (here / "content" / "content" / "pictures.json").is_file()
    assert (here / "pictures" / "img" / "reef.jpg").read_bytes() == b"a reef"
    assert not (here / "masters").exists()
    out = capsys.readouterr().out
    assert "1 match their records, 0 differ, 0 missing, 0 without a checksum" in out
    assert str(stores.remote["pictures"]) in out.split("pictures:")[1]


@pytest.mark.parametrize("name", ["content", "pictures"])
def test_pull_refuses_uncommitted_work(stores, capsys, name: str) -> None:
    assert run("pull") == 0
    write(stores.root / "here" / name / "note.txt", "mine")
    write(stores.seed[name] / "later.txt", "theirs")
    publish(stores.seed[name])
    before = git(stores.root / "here" / name, "rev-parse", "HEAD")

    assert run("pull") == 1

    assert "uncommitted" in capsys.readouterr().out
    assert git(stores.root / "here" / name, "rev-parse", "HEAD") == before


def test_pull_refuses_to_drop_an_unpushed_picture(stores, capsys) -> None:
    assert run("pull") == 0
    write(stores.root / "here" / "pictures" / "img" / "new.jpg", b"new")
    commit(stores.root / "here" / "pictures")

    assert run("pull") == 1

    assert "not pushed" in capsys.readouterr().out
    assert (stores.root / "here" / "pictures" / "img" / "new.jpg").is_file()


def test_pull_brings_the_tree_the_content_records_not_a_later_one(stores) -> None:
    write(stores.seed["pictures"] / "img" / "later.jpg", b"later")
    publish(stores.seed["pictures"])

    assert run("pull") == 0

    assert not (stores.root / "here" / "pictures" / "img" / "later.jpg").exists()


def test_a_configured_store_that_cannot_be_read_is_an_error(stores, capsys) -> None:
    shutil.rmtree(stores.remote["pictures"])
    assert run("pull") == 1
    assert "pictures" in capsys.readouterr().out.splitlines()[-1]


def test_pull_survives_the_pictures_repository_made_again(stores) -> None:
    stores.use("other")
    assert run("pull") == 0
    write(stores.seed["pictures"] / "img" / "second.jpg", b"second")
    publish(stores.seed["pictures"])
    write(stores.seed["content"] / "content" / "pictures.tree", stores.tree() + "\n")
    publish(stores.seed["content"])
    stores.use("here")
    assert run("pull") == 0
    old = head(stores.remote["pictures"])
    assert run("remake", "--yes") == 0
    assert head(stores.remote["pictures"]) != old

    stores.use("other")
    assert run("pull") == 0

    other = stores.root / "other" / "pictures"
    assert git(other, "rev-parse", "HEAD") == head(stores.remote["pictures"])
    assert (other / "img" / "second.jpg").is_file()


# push ---------------------------------------------------------------


def ready(stores: Stores) -> dict[str, Path]:
    """A machine with all three clones and a new picture, committed where it belongs."""
    assert run("pull") == 0
    stores.clone_masters()
    folders = stores.use("here")
    write(folders["masters"] / "masters" / "img" / "kelp.jpg", b"kelp master")
    commit(folders["masters"])
    write(folders["pictures"] / "img" / "kelp.jpg", b"kelp")
    write(folders["pictures"] / "img" / "kelp.jpg.4.webp", b"rung")
    index = {"sha256": hashlib.sha256(b"kelp").hexdigest(), "size": [4, 4], "widths": [4]}
    edit(folders["pictures"] / "img" / "ladder.json", lambda d: d.update({"img/kelp.jpg": index}))
    commit(folders["pictures"])
    master = {"sha256": hashlib.sha256(b"kelp master").hexdigest(), "bytes": 11}
    master["kind"] = "camera-original"
    record = picture_record("img/kelp.jpg", b"kelp", master=master)
    edit(folders["content"] / "content" / "pictures.json", lambda d: d.update(kelp=record))
    commit(folders["content"])
    return folders


def heads(stores: Stores) -> dict[str, str]:
    return {name: head(stores.remote[name]) for name in stores.names}


def test_push_order_is_checks_masters_pictures_content(stores, steps) -> None:
    folders = ready(stores)

    assert run("push") == 0

    assert [step[0] if step[0] != "push" else step[1] for step in steps] == [
        "checks",
        "lfs push",
        "masters",
        "ask lfs",
        "pictures",
        "content",
    ]
    for name in stores.names:
        assert head(stores.remote[name]) == git(folders[name], "rev-parse", "HEAD")
    tree = git(folders["pictures"], "rev-parse", "HEAD:img")
    assert git(stores.remote["content"], "show", "main:content/pictures.tree") == tree
    assert git(folders["content"], "status", "--porcelain") == ""


def refused(stores, steps, capsys, message: str) -> None:
    before = heads(stores)
    content = stores.root / "here" / "content"
    line = (content / "content" / "pictures.tree").read_text()

    assert run("push") == 1

    assert message in capsys.readouterr().out
    assert heads(stores) == before
    assert not [step for step in steps if step[0] in ("push", "lfs push")]
    assert (content / "content" / "pictures.tree").read_text() == line


def test_push_refuses_a_file_with_no_record(stores, steps, capsys) -> None:
    folders = ready(stores)
    write(folders["pictures"] / "img" / "stray.jpg", b"stray")
    commit(folders["pictures"])
    refused(stores, steps, capsys, "img/stray.jpg: has no record and no exemption")


def test_push_refuses_a_record_with_no_master_or_reason(stores, steps, capsys) -> None:
    folders = ready(stores)
    edit(folders["content"] / "content" / "pictures.json", lambda d: d["kelp"].pop("master"))
    commit(folders["content"])
    refused(stores, steps, capsys, "kelp: neither master nor no_master")


def test_push_refuses_stale_sizes(stores, steps, capsys) -> None:
    folders = ready(stores)
    (folders["pictures"] / "img" / "kelp.jpg.4.webp").unlink()
    commit(folders["pictures"])
    refused(stores, steps, capsys, "img/kelp.jpg: its stored sizes are missing or stale")


def test_push_refuses_a_failing_content_check(stores, steps, capsys) -> None:
    ready(stores)
    steps.fault = "make content-check failed"
    refused(stores, steps, capsys, "make content-check failed")


@pytest.mark.parametrize("name", ["content", "pictures", "masters"])
def test_push_refuses_uncommitted_work(stores, steps, capsys, name: str) -> None:
    folders = ready(stores)
    write(folders[name] / "note.txt", "mine")
    refused(stores, steps, capsys, "uncommitted")


def test_push_refuses_before_anything_when_a_remote_has_moved(stores, steps, capsys) -> None:
    ready(stores)
    write(stores.seed["content"] / "later.txt", "theirs")
    publish(stores.seed["content"])
    refused(stores, steps, capsys, "content: the remote has commits this copy lacks")


def test_push_stops_after_the_masters_when_one_is_not_on_the_server(stores, steps, capsys) -> None:
    ready(stores)
    steps.missing = ["a" * 64]
    before = heads(stores)

    assert run("push") == 1

    assert "a" * 64 in capsys.readouterr().out
    assert head(stores.remote["pictures"]) == before["pictures"]
    assert head(stores.remote["content"]) == before["content"]
    content = stores.root / "here" / "content"
    assert git(content, "status", "--porcelain") == ""


# verify -------------------------------------------------------------


def test_verify_passes_on_a_whole_store(stores, steps, capsys) -> None:
    assert run("pull") == 0
    tmp = stores.root / "verify"

    assert run("verify", "--tmp", str(tmp)) == 0

    assert "verify: passed" in capsys.readouterr().out
    assert list(tmp.iterdir()) == []


def altered(stores: Stores) -> None:
    write(stores.seed["pictures"] / "img" / "reef.jpg", b"another reef")
    publish(stores.seed["pictures"])


def removed(stores: Stores) -> None:
    (stores.seed["pictures"] / "img" / "reef.jpg").unlink()
    publish(stores.seed["pictures"])


def promised(stores: Stores) -> None:
    path = stores.root / "here" / "content" / "content" / "pictures.json"
    edit(path, lambda d: d["reef-photo"].update(sha256="0" * 64))


@pytest.mark.parametrize(
    "tamper, message",
    [
        (altered, "reef-photo: sha256 differs from img/reef.jpg"),
        (removed, "reef-photo: img/reef.jpg is not among the pictures"),
        (promised, "reef-photo: sha256 differs from img/reef.jpg"),
    ],
)
def test_verify_fails_on_each_tamper(stores, steps, capsys, tamper, message: str) -> None:
    assert run("pull") == 0
    tamper(stores)

    assert run("verify", "--tmp", str(stores.root / "verify")) == 1

    assert message in capsys.readouterr().out


def test_verify_fails_on_a_missing_master(stores, steps, capsys) -> None:
    assert run("pull") == 0
    steps.missing = ["b" * 64]

    assert run("verify", "--tmp", str(stores.root / "verify")) == 1

    assert "b" * 64 in capsys.readouterr().out


# remake -------------------------------------------------------------


def heavy(stores: Stores) -> None:
    for number in range(4):
        write(stores.seed["pictures"] / "img" / f"heavy{number}.jpg", bytes([number]) * 1000)
    publish(stores.seed["pictures"])
    write(stores.seed["pictures"] / "img" / "heavy0.jpg", b"again" * 200)
    publish(stores.seed["pictures"])


def test_remake_pushes_in_parts_and_a_reader_sees_old_or_new(stores, monkeypatch) -> None:
    heavy(stores)
    assert run("pull") == 0
    git(stores.root / "here" / "pictures", "reset", "-q", "--hard", "origin/main")
    remote = stores.remote["pictures"]
    old, tree = head(remote), git(remote, "rev-parse", "main^{tree}")
    seen = []
    real = content_store.push_ref

    def push_ref(folder: Path, *args: str) -> None:
        real(folder, *args)
        reader = stores.root / f"reader{len(seen)}"
        subprocess.run(
            ["git", "clone", "-q", str(remote), str(reader)], check=True, capture_output=True
        )
        seen.append(git(reader, "rev-parse", "HEAD"))

    monkeypatch.setattr(content_store, "push_ref", push_ref)

    assert run("remake", "--yes", "--limit-mb", "0.0015") == 0

    new = head(remote)
    parts = len(seen) - 2  # the move of main and the removal of the side branch
    assert parts >= 3
    assert seen == [old] * parts + [new, new]
    assert git(remote, "rev-list", "--count", "main") == "1"
    assert git(remote, "rev-parse", "main^{tree}") == tree
    assert git(remote, "branch", "--list", "remake") == ""
    assert git(stores.root / "here" / "pictures", "rev-parse", "HEAD") == new


@pytest.mark.parametrize("word", ["yes", "", None])
def test_remake_does_nothing_without_the_typed_word(stores, monkeypatch, capsys, word) -> None:
    assert run("pull") == 0
    old = head(stores.remote["pictures"])

    def answer(prompt: str) -> str:
        if word is None:
            raise EOFError
        return word

    monkeypatch.setattr("builtins.input", answer)

    assert run("remake") == 1

    out = capsys.readouterr().out
    assert "replaces the history" in out
    assert head(stores.remote["pictures"]) == old


def test_remake_refuses_a_copy_that_is_not_the_remote_s(stores, capsys) -> None:
    assert run("pull") == 0
    altered(stores)

    assert run("remake", "--yes") == 1

    assert "not what the remote holds" in capsys.readouterr().out


# masters and credentials --------------------------------------------


@pytest.mark.parametrize(
    "url, ssh, endpoint",
    [
        ("https://host.example/o/r.git", None, "https://host.example/o/r.git/info/lfs"),
        ("https://host.example/o/r", None, "https://host.example/o/r.git/info/lfs"),
        ("git@host.example:o/r.git", ("git@host.example", [], "o/r.git"), None),
        ("ssh://git@host.example:22/o/r", ("git@host.example", ["-p", "22"], "o/r"), None),
    ],
)
def test_where_the_lfs_server_is(url: str, ssh, endpoint) -> None:
    assert content_store.lfs_server(url) == (endpoint, ssh)


@pytest.fixture
def lfs_server():
    """A made-up LFS batch endpoint on this machine: it holds the object ids given to it."""
    held, asked = set(), []

    class Handler(BaseHTTPRequestHandler):
        def do_POST(self) -> None:
            body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            asked.append((self.path, dict(self.headers), body))
            objects = []
            for wanted in body["objects"]:
                if wanted["oid"] in held:
                    found = {**wanted, "actions": {"download": {"href": "http://x"}}}
                else:
                    found = {**wanted, "error": {"code": 404, "message": "Not Found"}}
                objects.append(found)
            answer = json.dumps({"objects": objects}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/vnd.git-lfs+json")
            self.end_headers()
            self.wfile.write(answer)

        def log_message(self, *args) -> None:
            pass

    server = HTTPServer(("127.0.0.1", 0), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    yield f"http://127.0.0.1:{server.server_port}/o/r.git/info/lfs", held, asked
    server.shutdown()
    server.server_close()


def test_the_batch_request_asks_for_downloads_in_parts_and_names_the_missing(lfs_server) -> None:
    endpoint, held, asked = lfs_server
    objects = [(f"{number:064x}", number + 1) for number in range(150)]
    held.update(oid for oid, _ in objects if oid != objects[120][0])

    missing = content_store.batch_missing(endpoint, {"Authorization": "Basic abc"}, objects)

    assert missing == [objects[120][0]]
    assert [len(body["objects"]) for _, _, body in asked] == [100, 50]
    path, headers, body = asked[0]
    assert path == "/o/r.git/info/lfs/objects/batch"
    assert headers["Authorization"] == "Basic abc"
    assert headers["Accept"] == "application/vnd.git-lfs+json"
    assert body["operation"] == "download"
    assert body["objects"][0] == {"oid": objects[0][0], "size": 1}


def test_an_answer_without_an_object_counts_it_missing(monkeypatch) -> None:
    class Answer:
        def __enter__(self):
            return self

        def __exit__(self, *args) -> None:
            pass

        def read(self) -> bytes:
            return b'{"objects": []}'

    monkeypatch.setattr(content_store.urllib.request, "urlopen", lambda *a, **k: Answer())

    assert content_store.batch_missing("https://h.example/x", {}, [("a" * 64, 1)]) == ["a" * 64]


def test_the_https_credential_comes_from_git_and_no_file(machine) -> None:
    with (machine / "gitconfig").open("a") as config:
        config.write('[credential]\n\thelper = "!f() { echo username=u; echo password=p; }; f"\n')

    headers = content_store.credential_headers("https://host.example/o/r.git/info/lfs")

    assert headers == {"Authorization": "Basic dTpw"}


def test_a_credential_in_an_address_is_never_printed() -> None:
    hidden = content_store.redact("fatal: https://someone:secret@host.example/o/r.git gone")
    assert "secret" not in hidden and "host.example/o/r.git" in hidden


@pytest.mark.skipif(not shutil.which("git-lfs"), reason="no git-lfs")
def test_masters_pushed_by_lfs_are_found_on_a_local_remote(machine) -> None:
    remote = bare(machine / "masters.git")
    folder = machine / "masters"
    subprocess.run(["git", "init", "-q", "-b", "main", str(folder)], check=True)
    git(folder, "remote", "add", "origin", str(remote))
    git(folder, "lfs", "install", "--local")
    git(folder, "lfs", "track", "*.jpg")
    write(folder / "masters" / "img" / "a.jpg", b"a master")
    commit(folder)
    oid = hashlib.sha256(b"a master").hexdigest()
    assert content_store.masters_missing(str(remote), [(oid, 8)]) == [oid]

    content_store.lfs_push(folder, "main")

    assert content_store.masters_missing(str(remote), [(oid, 8)]) == []


def test_a_push_starts_the_check_on_the_host(stores, steps, tmp_path, monkeypatch, capsys) -> None:
    ready(stores)
    called = tmp_path / "gh-called"
    tool = tmp_path / "bin"
    tool.mkdir()
    gh = tool / "gh"
    gh.write_text(f'#!/bin/sh\necho "$@" > "{called}"\n')
    gh.chmod(0o755)
    monkeypatch.setenv("PATH", f"{tool}{os.pathsep}{os.environ['PATH']}")
    monkeypatch.delenv("BATHYS_STORE_NO_CHECK")

    assert run("push") == 0

    assert called.read_text().strip() == "workflow run real-content.yml"
    assert "push: the check on the host is started" in capsys.readouterr().out


def test_a_push_says_so_when_it_cannot_start_the_check(stores, steps, monkeypatch, capsys) -> None:
    ready(stores)
    monkeypatch.delenv("BATHYS_STORE_NO_CHECK")
    monkeypatch.setattr(content_store.shutil, "which", lambda name: None)

    assert run("push") == 0

    assert "the check on the host was not started (no gh here)" in capsys.readouterr().out
