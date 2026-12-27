"""Bring the content and the pictures for the job that checks the real content.

Reads two read-only keys and two addresses from the environment, writes the
keys where only this job can read them, and lets the content store's own pull
do the rest. It prints nothing of its own: the caller runs it under
silent_run.py. The folders it fills are named on standard output's last line
only as settings for the steps that follow, written to the file the runner
names in GITHUB_ENV.
"""

from __future__ import annotations

import os
import pathlib
import subprocess
import sys


def main() -> int:
    temp = pathlib.Path(os.environ["RUNNER_TEMP"])
    ssh = temp / "store-ssh"
    ssh.mkdir(mode=0o700, exist_ok=True)
    hosts = []
    for name in ("content", "pictures"):
        key = ssh / name
        key.write_text(os.environ[f"STORE_{name.upper()}_KEY"].strip() + "\n")
        key.chmod(0o600)
        hosts.append(
            f"Host store-{name}\n  HostName github.com\n  User git\n"
            f"  IdentityFile {key}\n  IdentitiesOnly yes\n"
        )
    config = ssh / "config"
    config.write_text("\n".join(hosts))
    known = ssh / "known_hosts"

    store = temp / "store"
    env = dict(os.environ)
    env["GIT_SSH_COMMAND"] = (
        f"ssh -F {config} -o UserKnownHostsFile={known} -o StrictHostKeyChecking=accept-new"
    )
    env["BATHYS_STORE_CONTENT_URL"] = f"store-content:{os.environ['STORE_CONTENT_PATH']}"
    env["BATHYS_STORE_PICTURES_URL"] = f"store-pictures:{os.environ['STORE_PICTURES_PATH']}"
    env["BATHYS_STORE_MASTERS_URL"] = ""
    env["BATHYS_STORE_CONTENT_DIR"] = str(store / "content")
    env["BATHYS_STORE_PICTURES_DIR"] = str(store / "pictures")
    done = subprocess.run(
        [sys.executable, "scripts/content_store.py", "pull"], env=env, check=False
    )
    if done.returncode:
        return done.returncode

    with open(os.environ["GITHUB_ENV"], "a", encoding="utf-8") as out:
        out.write(f"BATHYS_CONTENT_DIR={store / 'content' / 'content'}\n")
        out.write(f"BATHYS_RESEARCH_DIR={store / 'content' / 'docs' / 'research'}\n")
        out.write(f"BATHYS_MOCKUP_DIR={store / 'content' / 'web' / 'mockup'}\n")
        out.write(f"BATHYS_PICTURES_DIR={store / 'pictures'}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
