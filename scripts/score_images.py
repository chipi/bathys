#!/usr/bin/env python3
"""Score candidate pictures for a catalogue entry with a local vision model.

The model is the owner's own, behind an OpenAI-compatible endpoint. No paid service is called.
Set the endpoint outside this repository:

  BATHYS_VISION_URL      base URL, for example http://127.0.0.1:18006
  BATHYS_VISION_MODEL    model name the server answers to (default: the server's first model)
  BATHYS_VISION_KEY      API key, or
  BATHYS_VISION_KEY_CMD  a shell command that prints the key (the key is never printed here)

Usage:
  python3 scripts/score_images.py --subject "Alvin" --kind "crewed submersible" [--out scores.json] FILE...

The model answers factual questions about each picture (medium, role of the subject, share of the frame,
setting, quality, wide crop, focal point), then gives a mark from 1 to 5 on an anchored scale with a one-sentence
explanation. This script lowers the mark where the facts set a limit (the subject shares the frame, is indoors,
is a drawing, is small) and prints the final score.
The score is evidence for the person who picks the hero, not the decision.
"""

import argparse
import base64
import io
import json
import os
import re
import subprocess
import sys
import urllib.request

from PIL import Image

# The model first states facts about the frame, then marks it on a scale whose every level has a description and
# examples. A bare 1 to 10 mark with no facts first came back at 9 or 10 for 28 of 50 pictures.
PROMPT = """You are describing a picture for a picture editor. The picture is a candidate for the main picture of an encyclopedia card about: {subject} ({kind}).
Answer each question about what you actually see. Be strict and literal. Do not be generous.

1. medium: is this a "photo", an "engraving" (old print), a "drawing" (sketch or illustration), a "render" (computer image), or a "diagram"?
2. shows: one sentence, what the picture shows.
3. role: is a {kind} the "main" thing in the picture, does it "share" the picture with something as prominent (a crane, another vessel, a building, people), is it "minor" (small or in the background), or "absent"?
4. competing: the largest other thing in the frame, or "none".
5. share: the fraction of the picture area covered by the {kind} itself, from 0.0 to 1.0. Half the frame is 0.5. Count only the subject, not water, sky, cranes or docks.
6. setting: "in_element" (at sea under way, under water, on the seabed, working), "launch_recovery" (on a crane or a deck, going in or out of the water), "docked" (in port, alongside, moored), "indoors" (a hangar, workshop, museum, store), or "unclear".
7. quality: technical quality from 1 to 5. 5 is sharp, well exposed, true colour, high resolution. 3 is acceptable. 1 is blurred, faded, tiny or badly scanned. An old faded colour photograph is 2 or 3.
8. impact: from 1 to 5, how striking the picture is as a wide banner. 5 would stop a reader. 3 is an ordinary record shot. 1 is dull or confusing.
9. wide_crop: if the picture is cropped to a wide 16:9 frame, is the whole subject still inside: true or false?
10. focal_x, focal_y: the centre of the subject, from the left and from the top, 0.0 to 1.0.
11. score: your own mark from 1 to 5 for this picture as the card's main picture, using this scale. Most pictures are a 3. Give a 5 rarely.
   5 = outstanding. The subject is the whole point of the frame, in its element, sharp and striking. Example: a submersible lit against dark water, filling half the frame; a research ship under way at sea, close, in good light.
   4 = good. Clearly the subject, large and sharp, but an ordinary view or setting. Example: a ship alongside a quay, filling the frame, in clear light.
   3 = usable. The subject is recognisable but something weakens it: small or distant, indoors or in a museum, a faded old photograph, a tall picture that crops badly, or a good engraving or drawing where no photograph exists.
   Example: a submersible in a workshop; a ship small on the horizon; an 1870s engraving of a ship.
   2 = weak. Something else dominates and the subject is secondary: a crane with a small vehicle hanging from it, a deck full of people and equipment, cables and hoses with part of an instrument, a city behind a small ship.
   1 = unusable. The subject is absent or cannot be recognised, or the picture is a diagram, a logo, a map or text.
12. explain: one plain sentence saying why you gave that score, naming what helps and what weakens the picture.

Answer with one JSON object and nothing else:
{{"medium": "...", "shows": "...", "role": "...", "competing": "...", "share": 0.0, "setting": "...", "quality": 0, "impact": 0, "wide_crop": true, "focal_x": 0.0, "focal_y": 0.0, "score": 0, "explain": "..."}}"""


def compute(r, w, h):
    """The final score: the model's own mark on the anchored 1 to 5 scale, lowered by fixed limits that follow from
    its factual answers. A first version added the facts up into a score; the local model overstates the share of
    the frame and the quality, so the sum came out a point too high, while its own anchored mark agreed with a
    second model on 17 of 26 pictures and within one point on 25."""
    s = r.get("score")
    if not isinstance(s, (int, float)):
        return None, ["no mark given"]
    s = float(min(5, max(1, s)))
    limits = []
    share = r.get("share") if isinstance(r.get("share"), (int, float)) else None
    if r.get("role") == "absent" or r.get("medium") == "diagram":
        limits.append((1, "the subject is absent, or it is a diagram"))
    if r.get("role") == "minor" or (share is not None and share < 0.1):
        limits.append((2, "the subject is a minor part of the frame"))
    if r.get("role") == "share":
        limits.append((3, "shares the frame with " + str(r.get("competing"))))
    if r.get("setting") == "indoors":
        limits.append((3, "indoors, not in its element"))
    if r.get("medium") in ("engraving", "drawing", "render"):
        limits.append((3, "a " + str(r.get("medium")) + ", not a photograph"))
    if isinstance(r.get("quality"), (int, float)) and r["quality"] <= 2:
        limits.append((3, "low technical quality"))
    if min(w, h) < 600:
        limits.append((3, "under 600 px on its short side"))
    if r.get("wide_crop") is False:
        limits.append((4, "loses part of the subject in a wide crop"))
    notes = [why for lim, why in sorted(limits) if lim < s]
    return min([s] + [lim for lim, _ in limits]), notes


def key():
    if os.environ.get("BATHYS_VISION_KEY"):
        return os.environ["BATHYS_VISION_KEY"]
    cmd = os.environ.get("BATHYS_VISION_KEY_CMD")
    return (
        subprocess.run(cmd, shell=True, capture_output=True, text=True, check=True).stdout.strip()
        if cmd
        else ""
    )


def call(url, k, body):
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode(),
        headers={
            "Content-Type": "application/json",
            **({"Authorization": "Bearer " + k} if k else {}),
        },
    )
    return json.load(urllib.request.urlopen(req, timeout=180))


def score(base, k, model, path, subject, kind):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    im.thumbnail((896, 896))
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=85)
    uri = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
    body = {
        "model": model,
        "temperature": 0,
        "max_tokens": 400,
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": PROMPT.format(subject=subject, kind=kind)},
                    {"type": "image_url", "image_url": {"url": uri}},
                ],
            }
        ],
    }
    text = call(base + "/v1/chat/completions", k, body)["choices"][0]["message"]["content"]
    m = re.search(r"\{.*\}", text, re.S)
    try:
        out = json.loads(m.group(0)) if m else {}
    except json.JSONDecodeError:
        out = {}
    out.update(file=os.path.basename(path), width=w, height=h, aspect=round(w / h, 2))
    if "role" not in out:
        out.update(final=None, error="unreadable answer", raw=text[:300])
    else:
        out["final"], out["notes"] = compute(out, w, h)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--subject", required=True)
    ap.add_argument("--kind", required=True)
    ap.add_argument("--out")
    ap.add_argument("files", nargs="+")
    a = ap.parse_args()
    base = os.environ.get("BATHYS_VISION_URL", "").rstrip("/")
    if not base:
        sys.exit("BATHYS_VISION_URL is not set: point it at the local vision model")
    k = key()
    model = os.environ.get("BATHYS_VISION_MODEL")
    if not model:
        req = urllib.request.Request(
            base + "/v1/models", headers={"Authorization": "Bearer " + k} if k else {}
        )
        model = json.load(urllib.request.urlopen(req, timeout=30))["data"][0]["id"]
    rows = [score(base, k, model, f, a.subject, a.kind) for f in a.files]
    rows.sort(key=lambda r: -(r.get("final") or 0))
    for r in rows:
        print(
            f"{r.get('final')!s:>4} (model {r.get('score')})  {r['file']:<26} {r.get('medium', ''):<9} {r.get('role', ''):<6} {r.get('setting', ''):<15} {r.get('explain') or r.get('error', '')}{' [limit: ' + '; '.join(r['notes']) + ']' if r.get('notes') else ''}"
        )
    if a.out:
        json.dump(
            {"subject": a.subject, "kind": a.kind, "model": model, "rows": rows},
            open(a.out, "w"),
            indent=1,
            ensure_ascii=False,
        )


if __name__ == "__main__":
    main()
