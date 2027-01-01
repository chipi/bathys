"""Which platform commit `ocean/.venv` was installed from, as scripts/platform_pin.py reads it."""

import importlib.util
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
_spec = importlib.util.spec_from_file_location("platform_pin", ROOT / "scripts" / "platform_pin.py")
pin = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(pin)

SHA = "6963412a0a0a21c895dbc47583d2c6ede4f51e41"


def test_the_pin_is_one_full_commit():
    assert len(pin.pinned()) == 40


def test_a_git_install_names_its_commit():
    url = {"url": "https://github.com/chipi/podcast_scraper.git", "vcs_info": {"commit_id": SHA}}
    assert pin.installed_commit(url)[0] == SHA


def test_an_index_install_has_no_commit():
    commit, why = pin.installed_commit(None)
    assert commit is None and "index" in why


def test_a_folder_that_is_no_checkout_has_no_commit(tmp_path):
    commit, why = pin.installed_commit({"url": f"file://{tmp_path}", "dir_info": {}})
    assert commit is None and "not a git checkout" in why


def test_a_checkout_names_its_head(tmp_path):
    git = ["git", "-C", str(tmp_path), "-c", "user.name=t", "-c", "user.email=t@example.invalid"]
    subprocess.run(["git", "init", "-q", str(tmp_path)], check=True)
    subprocess.run([*git, "commit", "-q", "--allow-empty", "-m", "x"], check=True)
    head = subprocess.run([*git, "rev-parse", "HEAD"], capture_output=True, text=True).stdout
    assert pin.installed_commit({"url": f"file://{tmp_path}", "dir_info": {}})[0] == head.strip()


def _checkout(tmp_path):
    repo = tmp_path / "platform"
    (repo / "src" / "pkg").mkdir(parents=True)
    (repo / "src" / "pkg" / "a.py").write_text("A = 1\n")
    git = ["git", "-C", str(repo), "-c", "user.name=t", "-c", "user.email=t@example.invalid"]
    subprocess.run(["git", "init", "-q", str(repo)], check=True)
    subprocess.run([*git, "add", "."], check=True)
    subprocess.run([*git, "commit", "-q", "-m", "x"], check=True)
    head = subprocess.run([*git, "rev-parse", "HEAD"], capture_output=True, text=True).stdout
    site = tmp_path / "site" / "pkg"
    site.mkdir(parents=True)
    (site / "a.py").write_text("A = 1\n")
    return repo, head.strip(), site


def test_files_installed_as_committed_pass(tmp_path):
    repo, head, site = _checkout(tmp_path)
    (site / "__pycache__").mkdir()
    (site / "__pycache__" / "a.cpython-312.pyc").write_bytes(b"\0")
    installed = [
        ("pkg/a.py", site / "a.py"),
        ("pkg/__pycache__/a.cpython-312.pyc", site / "__pycache__" / "a.cpython-312.pyc"),
        ("pkg-1.0.dist-info/RECORD", tmp_path / "RECORD"),
    ]
    assert pin.strays(installed, repo, head) == []


def test_a_file_the_commit_lacks_is_a_stray(tmp_path):
    # v1.0.0: 0004_plans.py came from a stale build/ folder of a checkout whose HEAD was the pin.
    repo, head, site = _checkout(tmp_path)
    (site / "b.py").write_text("B = 2\n")
    installed = [("pkg/a.py", site / "a.py"), ("pkg/b.py", site / "b.py")]
    assert pin.strays(installed, repo, head) == ["pkg/b.py is not in the pinned commit"]


def test_a_changed_file_is_a_stray(tmp_path):
    repo, head, site = _checkout(tmp_path)
    (site / "a.py").write_text("A = 2\n")
    assert pin.strays([("pkg/a.py", site / "a.py")], repo, head) == [
        "pkg/a.py differs from the pinned commit"
    ]
