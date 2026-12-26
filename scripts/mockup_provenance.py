#!/usr/bin/env python3
"""Builds the mockup's provenance records (RFC-007) from the pages themselves, into
web/mockup/data/:

  images.json         every reused image a page shows: the asset photos (img/assets/credits.json)
                      and the owner's photos
  original-work.json  Bathys's own work: renders, profiles, diagrams, generated illustrations,
                      writing, fonts, code
  links.json          every outbound link on a page, classified to a source, with the answer of a
                      link check
  sources.json        the source mastheads the three files point to

  python3 scripts/mockup_provenance.py [--check-links]

Without --check-links the last link check is kept. Records hold metadata only (titles, authors,
licences, URLs), never provider data.
"""

import datetime as dt
import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import roots  # noqa: E402

roots.report()
M = roots.mockup_dir()
# The image files, and the credits recorded beside them.
P = roots.pictures_dir()
OUT = M / "data"
PAGES = sorted(p.name for p in M.glob("*.html") if p.name != "logo.html")
TITLES = {
    p: re.search(r"<title>Bathys mockup: (.*?)</title>", (M / p).read_text()).group(1)
    for p in PAGES
}

SOURCES = {
    "owner": dict(
        name="Marko Dragoljevic",
        kind="photographer",
        url="https://markodragoljevic.com",
        licence="All rights reserved by the photographer; shown with the photographer's "
        "permission, which is for Bathys only",
    ),
    "commons": dict(
        name="Wikimedia Commons",
        kind="archive",
        url="https://commons.wikimedia.org",
        licence="Per file: public domain, CC0, CC BY or CC BY-SA, read from the Commons API",
    ),
    "noaa": dict(
        name="NOAA",
        kind="agency",
        url="https://www.noaa.gov",
        licence="US government works are public domain unless noted",
    ),
    "oet": dict(
        name="Ocean Exploration Trust",
        kind="operator",
        url="https://nautiluslive.org",
        licence="All rights reserved: linked, not copied",
    ),
    "soi": dict(
        name="Schmidt Ocean Institute",
        kind="operator",
        url="https://schmidtocean.org",
        licence="Footage CC BY-NC-SA 4.0 after an intake form: linked",
    ),
    "oceanx": dict(
        name="OceanX",
        kind="operator",
        url="https://oceanx.org",
        licence="Personal non-commercial viewing only: linked, not copied",
    ),
    "markodragoljevic": dict(
        name="markodragoljevic.com",
        kind="photographer",
        url="https://markodragoljevic.com",
        licence="The owner's site",
    ),
    "whoi": dict(
        name="Woods Hole Oceanographic Institution",
        kind="operator",
        url="https://www.whoi.edu",
        licence="Linked, not copied",
    ),
    "jamstec": dict(
        name="JAMSTEC",
        kind="operator",
        url="https://www.jamstec.go.jp/e/",
        licence="Linked, not copied",
    ),
    "ifremer": dict(
        name="Ifremer",
        kind="operator",
        url="https://www.ifremer.fr/en",
        licence="Linked, not copied",
    ),
    "iodp": dict(
        name="International Ocean Discovery Program",
        kind="operator",
        url="https://www.iodp.org",
        licence="Linked, not copied",
    ),
    "argo": dict(
        name="Argo",
        kind="programme",
        url="https://argo.ucsd.edu",
        licence="Argo data are free; acknowledgement requested",
    ),
    "fiu": dict(
        name="Florida International University",
        kind="operator",
        url="https://aquarius.fiu.edu",
        licence="Linked, not copied",
    ),
    "other": dict(name="Other", kind="unclassified", url="", licence="To classify"),
}
HOSTS = {
    "markodragoljevic.com": "markodragoljevic",
    "noaa.gov": "noaa",
    "nautiluslive.org": "oet",
    "schmidtocean.org": "soi",
    "oceanx.org": "oceanx",
    "wikimedia.org": "commons",
    "wikipedia.org": "commons",
    "whoi.edu": "whoi",
    "jamstec.go.jp": "jamstec",
    "ifremer.fr": "ifremer",
    "iodp.org": "iodp",
    "argo.ucsd.edu": "argo",
    "euro-argo.eu": "argo",
    "fiu.edu": "fiu",
}


def used_on(src):
    pages = [p for p in PAGES if src in (M / p).read_text()]
    return [{"page": p, "title": TITLES[p]} for p in pages]


def images():
    out = []
    cred = json.loads((P / "img" / "assets" / "credits.json").read_text())
    for slug, c in cred.items():
        if not c.get("file"):
            continue
        out.append(
            dict(
                id="asset-" + slug,
                path="img/assets/" + c["file"],
                source="commons",
                source_type="commons",
                title=c.get("title", ""),
                author=c.get("author_or_credit", ""),
                source_url=c.get("source_page_url", ""),
                licence=c.get("licence", ""),
                licence_url=c.get("licence_url", ""),
                modifications=["downloaded at 1280 px wide", "cropped to 16:10 by the page"],
                used_on=[{"page": "vessels.html", "title": "Research assets"}],
            )
        )
    # feature-article photos (img/places/credits.json), used by the migration articles and the
    # Science chapters
    for slug, c in json.loads((P / "img" / "places" / "credits.json").read_text()).items():
        out.append(
            dict(
                id="place-" + slug,
                path="img/places/" + c["file"],
                source="commons",
                source_type="commons",
                title=c.get("title", ""),
                author=c.get("author_or_credit", ""),
                source_url=c.get("source_page_url", ""),
                licence=c.get("licence", ""),
                licence_url="",
                modifications=["downloaded at 1280 or 1600 px wide"]
                + (["burned-in caption cropped off"] if slug == "orca-2" else []),
                used_on=[{"page": "migration.html", "title": "Atlas feature articles"}]
                + used_on("img/places/" + c["file"]),
            )
        )
    for f in sorted(
        list((P / "img").glob("p[0-9][0-9].jpg")) + list((P / "img" / "site").glob("*/*.jpg"))
    ):
        rel = f.relative_to(P).as_posix()
        u = used_on(rel)
        if not u:
            continue
        out.append(
            dict(
                id="owner-" + f.stem,
                path=rel,
                source="owner",
                source_type="owner",
                title=f.name,
                author="Marko Dragoljevic",
                source_url="https://markodragoljevic.com",
                licence="All rights reserved, shown with the photographer's permission",
                licence_url="",
                modifications=["resized for the web"],
                used_on=u,
            )
        )
    return out


def original_work():
    def w(section, item, what, made, used):
        return dict(section=section, item=item, what=what, made=made, used_on=used)

    out = [
        w(
            "Renders",
            "The globe",
            "The Earth seen from space, ocean first",
            "Our render in prototype 01 (CesiumJS): GEBCO 2026, NASA Blue Marble, Sentinel-2 "
            "cloudless by EOX, © OpenStreetMap contributors",
            used_on("img/globe-real.png"),
        ),
        w(
            "Renders",
            "Zoomed views of the Azores",
            "The islands and the seafloor from 700 km and 30 km",
            "Our renders: EMODnet DTM 2024, GEBCO 2026, Sentinel-2",
            used_on("img/globe-azores.png") + used_on("img/globe-pico.png"),
        ),
        w(
            "Renders",
            "Temperature at 454 m",
            "A slice of the ocean model over the Azores",
            "Our render: Copernicus Marine model, 20 Dec 2026",
            used_on("img/globe-temp.png"),
        ),
        w(
            "Renders",
            "Map uses pictures",
            "Fourteen views of seafloor and water with callouts",
            "Our renders and profiles (harness/usecases.cjs, data/sections.py); data credited on "
            "each picture",
            used_on("uses.html"),
        ),
        w(
            "Profiles and charts",
            "The water column",
            "Temperature from the surface to the seabed under the viewer",
            "Our drawing from the Copernicus Marine model and GEBCO (data/water_column.py)",
            [{"page": "explore.html", "title": TITLES["explore.html"]}],
        ),
        w(
            "Profiles and charts",
            "Argo float against the model",
            "One float's profile beside the model's",
            "Our chart from Argo data (free, acknowledged) and Copernicus Marine "
            "(data/argo_vs_model.py)",
            used_on("uses.html"),
        ),
        w(
            "Diagrams",
            "Science diagrams",
            "Argo's ten-day cycle, the bleaching scale, the depth zones",
            "Drawn for Bathys in SVG",
            used_on("science.html"),
        ),
        w(
            "Diagrams",
            "A research cruise in a block of ocean",
            "Ship track, multibeam swath, ROV on its cable",
            "Drawn for Bathys in SVG, after magazine block cutaways; not to scale",
            used_on("uses.html"),
        ),
        w(
            "Diagrams",
            "Depth ladder and timelines",
            "Assets at their depth, missions through time",
            "Drawn by the pages from their own data",
            used_on("vessels.html") + used_on("missions.html"),
        ),
        w(
            "Renders",
            "Route maps",
            "Six regional views of the globe with a migration route on each",
            "Our renders in prototype 01 (harness/mockup_globe.cjs): GEBCO 2026, Sentinel-2 "
            "cloudless by EOX; routes drawn from the cited studies",
            [{"page": "migration.html", "title": "Atlas feature articles"}],
        ),
        w(
            "Renders",
            "A NOAA wreck model on our seafloor",
            "USS Muskallunge in prototype 01",
            "Our render of NOAA Ocean Exploration's photogrammetry model (Cesium 3D Tiles), "
            "interim non-commercial use (owner, 2026-12-24)",
            [],
        ),
        w(
            "Diagrams",
            "Field sketches for the journeys",
            "The sardines' cool band, the bloom calendar, a year by salmon, day and night at Wolf, "
            "feast and fast, the gray whale count",
            "Drawn for Bathys in SVG from the cited studies; schematic, not to scale",
            [{"page": "migration.html", "title": "Atlas feature articles"}],
        ),
        (
            lambda G: w(
                "Generated illustrations",
                f"{len(G)} illustrations for the Atlas",
                "Species plates, diagrams, scale silhouettes, story drawings and the stand-in for "
                "each kind of entry",
                "Generated with an image model from written briefs and checked against reference "
                "photographs or descriptions; redrawn where a check found a fault",
                [{"page": "migration.html", "title": "Atlas feature articles"}],
            )
        )(json.loads((M / "data" / "graphics.json").read_text())),
        w(
            "Generated illustrations",
            "Stand-in pictures",
            "The early globe, seafloor, cutaway and ship pictures",
            "Generated with an image model for the mockup, marked as stand-ins on the page; the "
            "tool was not recorded",
            used_on("img/vessel.png")
            + used_on("img/globe.png")
            + used_on("img/floor.png")
            + used_on("img/cutaway.png"),
        ),
        w(
            "Writing",
            "The pages' text",
            "Headings, Science articles, catalogue entries, captions",
            "Drafted with a language model and reviewed by the owner (ADR-002); facts cite their "
            "sources, unverified ones say so",
            [{"page": p, "title": TITLES[p]} for p in PAGES],
        ),
    ]
    for fam, file in (
        ("Figtree", "figtree-var.woff2"),
        ("JetBrains Mono", "jbmono-var.woff2"),
        ("Bodoni Moda", "bodoni-italic-var.woff2"),
        ("Source Serif 4", "sourceserif-var.woff2"),
        ("Nunito", "nunito-var.woff2"),
    ):
        out.append(
            w(
                "Fonts",
                fam,
                "Typeface",
                f"SIL Open Font License 1.1; self-hosted (fonts/{file})",
                [],
            )
        )
    out.append(w("Code", "The mockup", "HTML, CSS and JavaScript, no libraries", "MIT licence", []))
    out.append(
        w(
            "Code",
            "Prototype 01",
            "The 3D globe and seafloor explorer",
            "MIT licence; uses CesiumJS (Apache 2.0)",
            [],
        )
    )
    return out


def links(check):
    prev = {}
    if (OUT / "links.json").exists():
        prev = {e["url"]: e for e in json.loads((OUT / "links.json").read_text())["entries"]}
    found = {}
    for p in PAGES:
        for m in re.finditer(
            r'<a\s[^>]*href="(https?://[^"]+)"[^>]*>(.*?)</a>', (M / p).read_text(), re.S
        ):
            url = m.group(1).split("#")[0]
            q = urllib.parse.urlsplit(url)
            query = urllib.parse.urlencode(
                [
                    (k, v)
                    for k, v in urllib.parse.parse_qsl(q.query)
                    if not k.startswith(("utm_", "fbclid"))
                ]
            )
            url = urllib.parse.urlunsplit(
                (q.scheme, q.netloc.replace("m.wikipedia", "wikipedia"), q.path, query, "")
            )
            label = re.sub(r"<[^>]+>", "", m.group(2)).strip()
            host = q.netloc.lower()
            src = next((v for k, v in HOSTS.items() if host.endswith(k)), "other")
            e = found.setdefault(
                url,
                dict(
                    url=url,
                    label=label,
                    host=host,
                    source=src,
                    kind=SOURCES[src]["kind"],
                    tier="core",
                    language="en",
                    pages=[],
                ),
            )
            if p not in [x["page"] for x in e["pages"]]:
                e["pages"].append({"page": p, "title": TITLES[p]})
    # catalogue entries carry their own links (assets-data.js): [label, url, kind]
    js = (M / "assets-data.js").read_text()
    for m in re.finditer(r'\{ id: "([^"]+)", links: (\[.*?\]\]|\[\]),', js):
        for label, url, kind in json.loads(m.group(2)):
            host = urllib.parse.urlsplit(url).netloc.lower()
            src = next((v for k, v in HOSTS.items() if host.endswith(k)), "other")
            e = found.setdefault(
                url,
                dict(
                    url=url,
                    label=label,
                    host=host,
                    source=src,
                    kind=kind,
                    tier="intro",
                    language="en",
                    pages=[],
                ),
            )
            e["pages"].append(
                {"page": "vessels.html?id=" + m.group(1), "title": "Research assets: " + m.group(1)}
            )
    # place records carry their sources (places-data.js): ["label", "url"]
    for m in re.finditer(
        r'\["([^"\]]+)", "(https?://[^"]+)"\]', (M / "places-data.js").read_text()
    ):
        label, url = m.group(1), m.group(2)
        host = urllib.parse.urlsplit(url).netloc.lower()
        src = next((v for k, v in HOSTS.items() if host.endswith(k)), "other")
        e = found.setdefault(
            url,
            dict(
                url=url,
                label=label,
                host=host,
                source=src,
                kind=SOURCES[src]["kind"],
                tier="core",
                language="en",
                pages=[],
            ),
        )
        if "migration.html" not in [x["page"] for x in e["pages"]]:
            e["pages"].append({"page": "migration.html", "title": "Atlas feature articles"})
    for url, e in found.items():
        e["last_checked"] = prev.get(url, {}).get("last_checked")
        e["status"] = prev.get(url, {}).get("status")
        if check:
            try:
                req = urllib.request.Request(
                    url, method="HEAD", headers={"User-Agent": "bathys-mockup link check"}
                )
                with urllib.request.urlopen(req, timeout=15) as r:
                    e["status"] = r.status
            except Exception as ex:
                e["status"] = getattr(ex, "code", None) or "no answer"
            e["last_checked"] = dt.date.today().isoformat()
    return sorted(found.values(), key=lambda e: (e["source"], e["url"]))


def main():
    OUT.mkdir(exist_ok=True)
    head = dict(
        schema_version=1,
        generated_at=dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        generator="scripts/mockup_provenance.py",
    )
    imgs, work, lks = images(), original_work(), links("--check-links" in sys.argv)
    for name, entries in (("images", imgs), ("original-work", work), ("links", lks)):
        (OUT / f"{name}.json").write_text(
            json.dumps(dict(head, entries=entries), indent=1, ensure_ascii=False)
        )
    (OUT / "sources.json").write_text(
        json.dumps(
            dict(head, entries=[dict(id=k, **v) for k, v in SOURCES.items()]),
            indent=1,
            ensure_ascii=False,
        )
    )
    bad = [
        e
        for e in lks
        if e["status"] not in (200, None)
        and not (isinstance(e["status"], int) and e["status"] < 400)
    ]
    print(
        f"images {len(imgs)}, original work {len(work)}, links {len(lks)} "
        f"({len(bad)} not answering 2xx/3xx)"
    )
    for e in bad:
        print("  ", e["status"], e["url"])


if __name__ == "__main__":
    main()
