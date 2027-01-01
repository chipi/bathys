"""Sentences that are true only for now, as "28.7 per cent so far" or "we found no report": their
list is content/standing.json (docs/recipes/standing-sentences.md).

The content check holds the list to the texts: a sentence that speaks of now and is not listed is a
fault, and so is a listed one that its piece no longer says. ``make standing`` prints the list's
state and ends with 1 when a sentence is due to be looked at again."""

from __future__ import annotations

import json
import re
import sys
from collections.abc import Iterable, Iterator
from datetime import date, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import roots  # noqa: E402

#: The words by which a sentence speaks of now. A dated fact, "in June 2026 they counted 41", stays
#: true and is none of these.
NOW = re.compile(
    r"\bas of (?=\d|January|February|March|April|May|June|July|August|September|October|November"
    r"|December|now|today)|\b(?:so far|to date|currently|at present|for now|as yet|not yet)\b"
    r"|\b(?:latest|newest|most recent)\b|\b(?:is|are|has|have) still\b"
    r"|\bstill (?:stands?|holds?|waits?|unmapped|in force)\b"
    r"|\b(?:we|have|has) (?:have )?(?:found|find|know of) no\b|\bcould not confirm\b"
    r"|\b(?:now|today),? (?:some |about |only |more than |over |under |at least )?\d"
    r"|\bholds? the record\b"
    r"|\b(?:will|(?:is|are) (?:to|planned|due|expected)|plans? to|expects? to)\b[^.]{0,80}"
    r"\b20(?:2[6-9]|3\d)\b",
    re.IGNORECASE,
)
SOON = timedelta(days=60)


def speaking_of_now(name: str, document: object) -> Iterator[str]:
    """Each sentence of ours in a file that speaks of now, once, as the page shows it."""
    from content_check import NOT_SHOWN, QUOTATION, sentences, shown_strings

    if name in NOT_SHOWN or name in ("pictures.json", "graphics.json"):
        return
    seen = set()
    for _, text in shown_strings(document):
        for sentence in sentences(text):
            said = " ".join(sentence.split())
            if said not in seen and NOW.search(QUOTATION.sub(" ", said)):
                seen.add(said)
                yield said


def list_faults(listed: list[dict], spoken: Iterable[tuple[str, str]]) -> Iterator[str]:
    """``spoken`` is every ``(piece, sentence)`` of the texts that speaks of now."""
    spoken = set(spoken)
    held = [(entry["piece"], entry["says"]) for entry in listed]
    for piece, says in sorted(set(one for one in held if held.count(one) > 1)):
        yield f"{piece} is listed twice: {says}"
    for piece, says in sorted(set(held) - spoken):
        yield f"{piece} no longer says: {says}"
    for piece, says in sorted(spoken - set(held)):
        yield f"{piece} says what is true only for now, and it is not listed: {says}"


def due(listed: list[dict], today: date) -> tuple[list[dict], list[dict]]:
    """The entries to look at again by today, and those that come due soon."""
    dated = sorted((e for e in listed if "again" in e), key=lambda e: (e["again"], e["piece"]))
    late = [e for e in dated if date.fromisoformat(e["again"]) <= today]
    soon = [e for e in dated if today < date.fromisoformat(e["again"]) <= today + SOON]
    return late, soon


def main() -> int:
    content = roots.content_dir()
    roots.report(content=content)
    listed = json.loads((content / "standing.json").read_text(encoding="utf-8"))
    late, soon = due(listed, date.today())
    for name, entries in (("DUE", late), ("soon", soon)):
        for entry in entries:
            print(f"{name:<5} {entry['again']} {entry['piece']}: {entry['says']}")
    always = sum("always" in entry for entry in listed)
    print(
        f"standing: {len(listed)} sentences, {always} that always hold, "
        f"{len(late)} due now, {len(soon)} within {SOON.days} days"
    )
    return int(bool(late))


if __name__ == "__main__":
    sys.exit(main())
