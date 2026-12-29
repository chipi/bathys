"""The content store (RFC-019): pull, push, verify and make the pictures repository again.

    python scripts/content_store.py pull
    python scripts/content_store.py push
    python scripts/content_store.py verify [--tmp DIR]
    python scripts/content_store.py remake [--limit-mb 1500] [--yes]

Three private repositories hold the content, the pictures and the masters. Their addresses and the
sibling folders they are cloned into come from the settings file `.content-store.env` at the
repository root, which git ignores (`.content-store.env.example` names the settings), or from the
environment, which wins. With none set there is no store. Standard library and plain git only.

The module also holds the rules of the stored files that scripts/content_check.py applies.
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import picture_ladder  # noqa: E402

EXEMPT = "pictures.exempt.json"
TREE = "pictures.tree"
CLASSES = ("render", "mock-up", "unused")
TREE_LINE = re.compile(r"[0-9a-f]{40}\n?")

REPO = Path(__file__).resolve().parents[1]
SETTINGS_FILE = REPO / ".content-store.env"
NAMES = ("content", "pictures", "masters")
# One request of the LFS batch interface asks for this many objects at most.
BATCH = 100


class Refused(Exception):
    """A command stops, and says why."""


def records(content: Path):
    """(file name, id, record) of every picture and drawing record, and of the narrow file a
    map's record may hold, which is stored, sized and kept with a master as any other."""
    for name in ("pictures", "graphics"):
        path = content / f"{name}.json"
        if path.is_file():
            for ident, record in json.loads(path.read_text(encoding="utf-8")).items():
                yield f"content/{name}.json", ident, record
                if "narrow" in record:
                    yield f"content/{name}.json", f"{ident} (narrow)", record["narrow"]


def stored_files(pictures: Path) -> list[str]:
    """The files of a pictures folder that need a record or an exemption: all under img/, less
    the hidden ones, the index of the sizes and the sizes it names."""
    index = picture_ladder.read_index(pictures)
    made = {f"{file}.{width}.webp" for file, entry in index.items() for width in entry["widths"]}
    made = {name for name in made if (pictures / name.rsplit(".", 2)[0]).is_file()}
    found = []
    for path in (pictures / "img").rglob("*"):
        name = path.relative_to(pictures).as_posix()
        if path.is_file() and not any(part.startswith(".") for part in name.split("/")):
            if name != picture_ladder.INDEX and name not in made:
                found.append(name)
    return sorted(found)


def has_store(content: Path, pictures: Path) -> bool:
    """Whether there is a pictures store to hold this content against: the index of the stored
    sizes beside the pictures, and the list of exemptions in the content."""
    return (pictures / picture_ladder.INDEX).is_file() and (content / EXEMPT).is_file()


def record_faults(content: Path, pictures: Path, present: bool) -> list[tuple[str, str]]:
    faults = []
    for where, ident, record in records(content):
        master, reason = "master" in record, "no_master" in record
        if master and reason:
            faults.append((where, f"{ident}: both master and no_master"))
        if not present:
            continue
        if not master and not reason:
            faults.append((where, f"{ident}: neither master nor no_master"))
        file = record.get("file", "")
        path = pictures / file
        if not path.is_file():
            faults.append((where, f"{ident}: {file} is not among the pictures"))
            continue
        for field, value in (
            ("sha256", picture_ladder.digest(path)),
            ("bytes", path.stat().st_size),
        ):
            if field not in record:
                faults.append((where, f"{ident}: {file} is there and the record has no {field}"))
            elif record[field] != value:
                faults.append((where, f"{ident}: {field} differs from {file}"))
    return faults


def exemption_faults(content: Path, pictures: Path) -> list[tuple[str, str]]:
    """Every stored file has a record or an exemption, and every exemption a file."""
    where = f"content/{EXEMPT}"
    try:
        exempt = json.loads((content / EXEMPT).read_text(encoding="utf-8"))
        exempt = {file: dict(entry) for file, entry in exempt.items()}
    except (ValueError, TypeError, AttributeError) as error:
        return [(where, f"cannot be read: {error}")]
    recorded = {record.get("file") for _, _, record in records(content)}
    stored = set(stored_files(pictures))
    faults = []
    for file, entry in exempt.items():
        if entry.get("class") not in CLASSES or not entry.get("reason"):
            classes = ", ".join(CLASSES)
            faults.append((where, f"{file}: an exemption has a class ({classes}) and a reason"))
        if file not in stored:
            faults.append((where, f"{file}: the exemption names no file"))
        if file in recorded:
            faults.append((where, f"{file}: has a record and an exemption"))
    for file in sorted(stored - recorded - exempt.keys()):
        faults.append(("pictures", f"{file}: has no record and no exemption"))
    return faults


def store_faults(content: Path, pictures: Path) -> list[tuple[str, str]]:
    """(where, message) of every fault; the rules of the files run only where `has_store`."""
    present = has_store(content, pictures)
    faults = record_faults(content, pictures, present)
    tree = content / TREE
    if tree.is_file() and not TREE_LINE.fullmatch(tree.read_text(encoding="utf-8")):
        faults.append((f"content/{TREE}", "not one git tree id"))
    if present:
        faults += exemption_faults(content, pictures)
        recorded = [record.get("file", "") for _, _, record in records(content)]
        faults += [
            ("pictures", f"{file}: its stored sizes are missing or stale (make pictures-sizes)")
            for file in picture_ladder.stale(pictures, recorded)
        ]
    return faults


# settings and git ----------------------------------------------------


def settings() -> dict[str, str]:
    found = {}
    if SETTINGS_FILE.is_file():
        for line in SETTINGS_FILE.read_text(encoding="utf-8").splitlines():
            name, equals, value = line.strip().partition("=")
            if equals and not name.startswith("#"):
                found[name.strip()] = value.strip().strip("\"'")
    found.update({k: v for k, v in os.environ.items() if k.startswith("BATHYS_STORE_") and v})
    return found


def redact(text: str) -> str:
    """An address as it may be printed: without what stands before its host."""
    return re.sub(r"(\b[a-z+]+://)[^/@\s]+@", r"\1***@", text)


class Store:
    """One repository: its address and the sibling folder it is cloned into."""

    def __init__(self, name: str, found: dict[str, str]) -> None:
        self.name = name
        self.url = found.get(f"BATHYS_STORE_{name.upper()}_URL", "")
        folder = found.get(f"BATHYS_STORE_{name.upper()}_DIR", "")
        if not folder:
            # As `git clone` would name it, beside this repository.
            folder = f"../{re.split('[/:]', self.url.rstrip('/'))[-1].removesuffix('.git')}"
        self.folder = (REPO / folder).resolve()


def configured(*wanted: str) -> list[Store]:
    found = settings()
    stores = [Store(name, found) for name in wanted]
    missing = [f"BATHYS_STORE_{s.name.upper()}_URL" for s in stores if not s.url]
    if missing:
        if not any(found.get(f"BATHYS_STORE_{name.upper()}_URL") for name in NAMES):
            raise Refused("no store is configured (.content-store.env.example names the settings)")
        raise Refused(f"the store is configured in part; also set {', '.join(missing)}")
    for store in stores:
        print(f"{store.name}: {redact(store.url)} at {store.folder}", flush=True)
    return stores


def git(folder: Path | None, *args: str, env: dict | None = None, data: str | None = None) -> str:
    """The output of one git command; a failure carries git's own words."""
    clean = {
        k: v
        for k, v in os.environ.items()
        if k not in ("GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE")
    }
    command = ["git", *(["-C", str(folder)] if folder else []), *args]
    done = subprocess.run(
        command,
        capture_output=True,
        text=True,
        input=data,
        env={**clean, "GIT_TERMINAL_PROMPT": "0", **(env or {})},
    )
    if done.returncode:
        said = " ".join((done.stderr or done.stdout).split())
        raise Refused(redact(f"git {args[0]} failed: {said}"))
    return done.stdout.strip()


def ancestor(folder: Path, older: str, newer: str) -> bool:
    try:
        git(folder, "merge-base", "--is-ancestor", older, newer)
    except Refused:
        return False
    return True


def reach(store: Store, *args: str) -> str:
    """A git command that needs the repository itself; unreadable is an error, never passed over."""
    try:
        return git(None if args[0] == "clone" else store.folder, *args)
    except Refused as error:
        raise Refused(f"{store.name}: {error}") from None


def working_copy(store: Store) -> None:
    """The folder is a clone of the configured repository, on main, with nothing uncommitted."""
    if not (store.folder / ".git").is_dir():
        raise Refused(f"{store.name}: {store.folder} is not a clone; clone it there first")
    if git(store.folder, "config", "remote.origin.url") != store.url:
        raise Refused(f"{store.name}: {store.folder} is a clone of another address")
    if git(store.folder, "branch", "--show-current") != "main":
        raise Refused(f"{store.name}: {store.folder} is not on the branch main")
    changed = git(store.folder, "status", "--porcelain", "--untracked-files=all")
    if changed:
        listed = "; ".join(changed.splitlines()[:10])
        raise Refused(f"{store.name}: uncommitted or untracked files in {store.folder}: {listed}")


def clone_if_absent(store: Store) -> bool:
    if store.folder.exists() and any(store.folder.iterdir()):
        return False
    reach(store, "clone", "--quiet", "--no-local", store.url, str(store.folder))
    return True


def recorded_tree(content: Path) -> str | None:
    path = content / TREE
    return path.read_text(encoding="utf-8").strip() if path.is_file() else None


def masters_of(content: Path) -> list[tuple[str, int]]:
    return sorted(
        {
            (record["master"]["sha256"], record["master"]["bytes"])
            for _, _, record in records(content)
            if "master" in record
        }
    )


# the masters and LFS -------------------------------------------------


def lfs_push(folder: Path, branch: str) -> None:
    """Sends the objects of the commits being pushed; no hook is relied on."""
    try:
        git(folder, "lfs", "push", "origin", branch)
    except Refused as error:
        raise Refused(f"masters: {error}") from None


def lfs_server(url: str):
    """(endpoint, None) for an HTTPS address; (None, (target, options, path)) for SSH, where the
    host names the endpoint when asked."""
    parts = urllib.parse.urlsplit(url)
    if parts.scheme in ("http", "https"):
        path = parts.path.rstrip("/")
        path += "" if path.endswith(".git") else ".git"
        host = parts.netloc.rsplit("@", 1)[-1]
        return f"{parts.scheme}://{host}{path}/info/lfs", None
    if parts.scheme == "ssh":
        target = parts.netloc.rsplit(":", 1)[0] if parts.port else parts.netloc
        options = ["-p", str(parts.port)] if parts.port else []
        return None, (target, options, parts.path.lstrip("/"))
    target, colon, path = url.partition(":")
    if not colon:
        raise Refused("masters: the address is neither HTTPS nor SSH")
    return None, (target, [], path)


def credential_headers(endpoint: str) -> dict[str, str]:
    """What git's own credential helpers know for this host; nothing is read from a file of ours."""
    parts = urllib.parse.urlsplit(endpoint)
    asked = f"protocol={parts.scheme}\nhost={parts.netloc}\npath={parts.path.lstrip('/')}\n\n"
    try:
        answer = git(None, "credential", "fill", data=asked)
    except Refused:
        return {}
    found = dict(line.split("=", 1) for line in answer.splitlines() if "=" in line)
    if "username" not in found or "password" not in found:
        return {}
    pair = f"{found['username']}:{found['password']}".encode()
    return {"Authorization": f"Basic {base64.b64encode(pair).decode()}"}


def ssh_authorisation(target: str, options: list[str], path: str) -> tuple[str, dict[str, str]]:
    done = subprocess.run(
        ["ssh", *options, "--", target, "git-lfs-authenticate", path, "download"],
        capture_output=True,
        text=True,
    )
    if done.returncode:
        raise Refused(f"masters: the host gave no LFS access: {' '.join(done.stderr.split())}")
    found = json.loads(done.stdout)
    return found["href"], found.get("header", {})


def batch_missing(endpoint: str, headers: dict, objects: list) -> list[str]:
    """The ids among (id, size) that the server cannot give: its batch interface is asked for
    downloads and nothing is downloaded."""
    missing = []
    for start in range(0, len(objects), BATCH):
        part = objects[start : start + BATCH]
        body = {
            "operation": "download",
            "transfers": ["basic"],
            "objects": [{"oid": oid, "size": size} for oid, size in part],
        }
        request = urllib.request.Request(
            f"{endpoint}/objects/batch",
            data=json.dumps(body).encode(),
            headers={
                **headers,
                "Accept": "application/vnd.git-lfs+json",
                "Content-Type": "application/vnd.git-lfs+json",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                answer = json.loads(response.read())
            held = {
                found["oid"]
                for found in answer["objects"]
                if "error" not in found and "download" in found.get("actions", {})
            }
        except (urllib.error.URLError, OSError, ValueError, KeyError) as error:
            raise Refused(redact(f"masters: the LFS server did not answer: {error}")) from None
        missing += [oid for oid, _ in part if oid not in held]
    return missing


def masters_missing(url: str, objects: list) -> list[str]:
    """The masters that the masters repository cannot give."""
    if not objects:
        return []
    folder = Path(url.removeprefix("file://"))
    if folder.is_dir():  # a repository on this machine holds its objects as files
        missing = []
        for oid, size in objects:
            held = folder / "lfs" / "objects" / oid[:2] / oid[2:4] / oid
            if not (held.is_file() and held.stat().st_size == size):
                missing.append(oid)
        return missing
    endpoint, ssh = lfs_server(url)
    if ssh:
        endpoint, headers = ssh_authorisation(*ssh)
    else:
        headers = credential_headers(endpoint)
    return batch_missing(endpoint, headers, objects)


# the commands --------------------------------------------------------


def file_counts(content: Path, pictures: Path) -> tuple[dict[str, int], list[str]]:
    counts = dict.fromkeys(("match", "differ", "missing", "unsummed"), 0)
    wrong, seen = [], set()
    for _, ident, record in records(content):
        file = record["file"]
        if file in seen:
            continue
        seen.add(file)
        path = pictures / file
        if not path.is_file():
            counts["missing"] += 1
            wrong.append(f"{ident}: {file} is not among the pictures")
        elif "sha256" not in record:
            counts["unsummed"] += 1
        elif picture_ladder.digest(path) != record["sha256"]:
            counts["differ"] += 1
            wrong.append(f"{ident}: sha256 differs from {file}")
        else:
            counts["match"] += 1
    return counts, wrong


def pull(args: argparse.Namespace) -> int:
    found = settings()
    if not any(found.get(f"BATHYS_STORE_{name.upper()}_URL") for name in NAMES):
        print("content store: none is configured; nothing to pull")
        return 0
    content, pictures = configured("content", "pictures")
    if not clone_if_absent(content):
        working_copy(content)
        reach(content, "pull", "--quiet", "--ff-only", "origin", "main")
    body = content.folder / "content"
    if not clone_if_absent(pictures):
        working_copy(pictures)
        # What the remote held when last asked: a history made again must not look like work here.
        if not ancestor(pictures.folder, "HEAD", "refs/remotes/origin/main"):
            raise Refused(f"pictures: {pictures.folder} has commits that are not pushed")
        reach(pictures, "fetch", "--quiet", "origin")
    tree = recorded_tree(body)
    if tree is None:
        print("pull: the content records no pictures tree; the newest pictures are brought")
        commit = git(pictures.folder, "rev-parse", "origin/main")
    else:
        history = git(pictures.folder, "log", "--format=%H", "origin/main").split()
        for commit in history:
            if git(pictures.folder, "rev-parse", f"{commit}:img") == tree:
                break
        else:
            raise Refused(f"pictures: no commit holds the tree the content records, {tree}")
    git(pictures.folder, "checkout", "--quiet", "-B", "main", commit)
    counts, wrong = file_counts(body, pictures.folder)
    for line in wrong:
        print(line)
    print(
        "pull: served files: {match} match their records, {differ} differ, {missing} missing, "
        "{unsummed} without a checksum".format(**counts)
    )
    return 1 if wrong else 0


def run_checks(env: dict) -> None:
    """The content checks of this repository, on the working copies that are about to be pushed."""
    for target in ("content-check", "release-check"):
        done = subprocess.run(["make", "-C", str(REPO), target], env=env)
        if done.returncode:
            raise Refused(f"make {target} failed")


def push_ref(folder: Path, *args: str) -> None:
    git(folder, "push", "--quiet", *args)


def push(args: argparse.Namespace) -> int:
    content, pictures, masters = configured("content", "pictures", "masters")
    for store in (masters, pictures, content):
        working_copy(store)
        reach(store, "fetch", "--quiet", "origin")
        heads = git(store.folder, "ls-remote", "--heads", "origin", "main")
        if heads and not ancestor(store.folder, "origin/main", "HEAD"):
            raise Refused(f"{store.name}: the remote has commits this copy lacks; pull first")
    body = content.folder / "content"
    tree_file = body / TREE
    before = tree_file.read_bytes() if tree_file.is_file() else None
    tree_file.write_text(git(pictures.folder, "rev-parse", "HEAD:img") + "\n", encoding="utf-8")
    committed = False
    try:
        if not has_store(body, pictures.folder):
            raise Refused(
                f"no {picture_ladder.INDEX} in the pictures or no {EXEMPT} in the content"
            )
        faults = store_faults(body, pictures.folder)
        if faults:
            for where, message in faults:
                print(f"{where}: {message}")
            raise Refused(f"{len(faults)} faults; nothing was pushed")
        run_checks(
            {
                **os.environ,
                "BATHYS_CONTENT_DIR": str(body),
                "BATHYS_RESEARCH_DIR": str(content.folder / "docs" / "research"),
                "BATHYS_MOCKUP_DIR": str(content.folder / "web" / "mockup"),
                "BATHYS_PICTURES_DIR": str(pictures.folder),
            }
        )
        lfs_push(masters.folder, "main")
        push_ref(masters.folder, "origin", "HEAD:main")
        wanted = masters_of(body)
        missing = masters_missing(masters.url, wanted)
        if missing:
            for oid in missing:
                print(f"masters: not on the server: {oid}")
            raise Refused(f"{len(missing)} masters are missing; pictures and content not pushed")
        push_ref(pictures.folder, "origin", "HEAD:main")
        if git(content.folder, "status", "--porcelain", "--", f"content/{TREE}"):
            git(content.folder, "add", "--", f"content/{TREE}")
            git(content.folder, "commit", "--quiet", "-m", "content: record the pictures tree")
        committed = True
        push_ref(content.folder, "origin", "HEAD:main")
    finally:
        if not committed:
            if before is None:
                tree_file.unlink(missing_ok=True)
            else:
                tree_file.write_bytes(before)
    print(f"push: done; {len(wanted)} masters answer, pictures and content are pushed")
    start_check()
    return 0


CHECK_WORKFLOW = "real-content.yml"


def start_check() -> None:
    """Start the job that checks the real content, so a push is confirmed now and not at night."""
    if os.environ.get("BATHYS_STORE_NO_CHECK"):
        return
    gh = shutil.which("gh")
    if gh is None:
        print("push: the check on the host was not started (no gh here); it runs tonight")
        return
    done = subprocess.run(
        [gh, "workflow", "run", CHECK_WORKFLOW],
        cwd=REPO,
        capture_output=True,
        text=True,
        check=False,
    )
    if done.returncode == 0:
        print("push: the check on the host is started")
    else:
        print("push: the check on the host was not started; it runs tonight")


def verify(args: argparse.Namespace) -> int:
    content, pictures, masters = configured("content", "pictures", "masters")
    body = content.folder / "content"
    if not body.is_dir():
        raise Refused(f"content: {body} is not there; run make content-pull")
    tmp = (args.tmp or REPO / ".build").resolve()
    tmp.mkdir(parents=True, exist_ok=True)
    work = Path(tempfile.mkdtemp(prefix="content-verify-", dir=tmp))
    try:
        fresh = work / "pictures"
        reach(pictures, "clone", "--quiet", "--no-local", pictures.url, str(fresh))
        differences = []
        tree, held = recorded_tree(body), git(fresh, "rev-parse", "HEAD:img")
        if tree != held:
            differences.append(f"pictures: the tree is {held}, the content records {tree}")
        found = record_faults(body, fresh, True)
        if (body / EXEMPT).is_file():
            found += exemption_faults(body, fresh)
        else:
            differences.append(f"content: there is no {EXEMPT}")
        differences += [f"{where}: {message}" for where, message in found]
        wanted = masters_of(body)
        differences += [
            f"masters: not on the server: {oid}" for oid in masters_missing(masters.url, wanted)
        ]
        for line in differences:
            print(line)
        if differences:
            print(f"verify: FAILED, {len(differences)} differences")
            return 1
        total = sum(1 for _ in records(body))
        print(f"verify: passed: {total} records, {len(wanted)} masters, tree {held}")
        return 0
    finally:
        shutil.rmtree(work)


def parts_of(entries: list, limit: int) -> list[list]:
    parts, size = [[]], 0
    for entry in entries:
        if entry[2] > limit:
            raise Refused(f"pictures: {entry[3]} alone is larger than a part may be")
        if parts[-1] and size + entry[2] > limit:
            parts.append([])
            size = 0
        parts[-1].append(entry)
        size += entry[2]
    return parts


def remake(args: argparse.Namespace) -> int:
    (pictures,) = configured("pictures")
    folder = pictures.folder
    working_copy(pictures)
    reach(pictures, "fetch", "--quiet", "origin")
    old = git(folder, "rev-parse", "origin/main")
    if git(folder, "rev-parse", "HEAD") != old:
        raise Refused("pictures: this copy is not what the remote holds; pull or push first")
    entries = []
    for line in git(folder, "ls-tree", "-r", "-l", "-z", "HEAD").split("\0"):
        if line:
            meta, path = line.split("\t", 1)
            mode, _, blob, size = meta.split()
            entries.append((mode, blob, int(size), path))
    parts = parts_of(entries, int(args.limit_mb * 1_000_000))
    total = sum(entry[2] for entry in entries)
    print(
        f"remake: replaces the history of {redact(pictures.url)}. Its {len(entries)} files "
        f"({total / 1e6:.1f} MB) go to the branch 'remake' in {len(parts)} parts; then main moves "
        "to one new commit of the same files, and 'remake' is removed. The history main had is "
        "gone from the remote."
    )
    if not args.yes:
        try:
            word = input('Type "remake" to go on: ')
        except EOFError:
            word = ""
        if word != "remake":
            print("remake: nothing was changed")
            return 1
    with tempfile.TemporaryDirectory(dir=folder / ".git") as scratch:
        env = {"GIT_INDEX_FILE": str(Path(scratch) / "index")}
        parent: list[str] = []
        for number, part in enumerate(parts, 1):
            listed = "".join(f"{mode} {blob}\t{path}\0" for mode, blob, _, path in part)
            git(folder, "update-index", "-z", "--index-info", env=env, data=listed)
            tree = git(folder, "write-tree", env=env)
            message = f"pictures: part {number} of {len(parts)}"
            commit = git(folder, "commit-tree", tree, *parent, "-m", message)
            parent = ["-p", commit]
            push_ref(folder, "--force", "origin", f"{commit}:refs/heads/remake")
            print(f"remake: part {number} of {len(parts)} pushed", flush=True)
    if tree != git(folder, "rev-parse", "HEAD^{tree}"):
        raise Refused("pictures: the parts do not add up to the current files; main is unchanged")
    final = git(folder, "commit-tree", tree, "-m", "pictures: the current files")
    lease = f"--force-with-lease=refs/heads/main:{old}"
    push_ref(folder, lease, "origin", f"{final}:refs/heads/main")
    push_ref(folder, "origin", ":refs/heads/remake")
    git(folder, "reset", "--quiet", "--keep", final)
    print(f"remake: main is {final}")
    return 0


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("pull", help="clone what is absent and bring content and pictures")
    commands.add_parser("push", help="push masters, then pictures, then content, after the checks")
    check = commands.add_parser("verify", help="prove what the stores hold")
    check.add_argument("--tmp", type=Path, help="default: .build/ in this repository")
    again = commands.add_parser(
        "remake",
        help="replace the history of the pictures repository on the remote with its current files",
        description="Replaces the history of the pictures repository ON THE REMOTE with one commit "
        "of its current files. The old history cannot be brought back from there.",
    )
    again.add_argument("--limit-mb", type=float, default=1500, help="the size of one push")
    again.add_argument("--yes", action="store_true", help="do not ask for the typed word")
    args = parser.parse_args(argv)
    run = {"pull": pull, "push": push, "verify": verify, "remake": remake}[args.command]
    try:
        return run(args)
    except Refused as error:
        print(f"content store: {error}")
        return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
