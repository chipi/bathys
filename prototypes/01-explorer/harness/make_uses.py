# Builds uses.html of the mock-up, the map use cases: each a figure with callouts and a data strip. Run after harness/usecases.cjs (renders
# and callout positions) and data/sections.py (profiles) have written img/uc of the pictures folder. The folders are those of
# scripts/roots.py (BATHYS_MOCKUP_DIR, BATHYS_PICTURES_DIR).
#   python3 harness/make_uses.py
import json
import sys
from html import escape as E
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "scripts"))
import roots  # noqa: E402

M = roots.mockup_dir(); UC = roots.pictures_dir() / "img/uc"
if not (M / "mockup.js").is_file():
    sys.exit("make_uses: there is no mock-up: it is kept with the content (BATHYS_MOCKUP_DIR names the folder)")
pins = lambda n: json.loads((UC / f"{n}.json").read_text()) if (UC / f"{n}.json").exists() else []
AUD = {"curious": "Curious visitor", "diver": "Diver", "student": "Student and researcher", "dev": "Developer and data user"}

def callouts(items):
    out = []
    for c in items:
        if c.get("x") is None or not (0 < c["x"] < 1 and 0 < c["y"] < 1): continue
        side = c.get("s") or ("l" if c["x"] > 0.62 else "r")
        up = c.get("v") or ("d" if c["y"] < 0.22 else "u")
        out.append(f'<span class="co co-{side} co-{up}" style="--x:{c["x"]*100:.1f}%;--y:{c["y"]*100:.1f}%"><b>{E(c["n"])}</b>{("<i>" + E(c["t"]) + "</i>") if c.get("t") else ""}</span>')
    return "".join(out)

def fig(img, alt, credit, items, extra=""):
    return f'<figure class="uc-fig"><div class="uc-pic"><img src="img/uc/{img}" alt="{E(alt)}" loading="lazy">{callouts(items)}{extra}</div><figcaption class="stamp">{credit}</figcaption></figure>'

def dots_svg(name):
    """An SVG overlay (kept with the renders, out of git) of records projected by the harness: amber = seen, cyan ring = eDNA."""
    f = UC / f"{name}.dots.json"
    if not f.exists():
        return ""
    d = json.loads(f.read_text())
    marks = "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="none" stroke="#5ef2c0" stroke-width="2.5"/>' if k == "edna" else
                    f'<circle cx="{x}" cy="{y}" r="6" fill="#ffb86b" stroke="#050b14" stroke-width="1.5"/>' for x, y, k in d)
    (UC / f"{name}.dots.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">{marks}</svg>')
    return f'<img class="uc-dots" src="img/uc/{name}.dots.svg" alt="">'


def section_fig(name, alt, items):
    m = json.loads((UC / f"{name}.json").read_text())
    dt = [d for d in (100, 200, 250, 500, 1000, 2000, 3000, 4000) if d < m["dmax"]]
    dt = dt if m["dmax"] <= 1000 else [1000, 2000, 3000, 4000]
    ticks = "".join(f'<span class="sx-d" style="--y:{d/m["dmax"]*100:.2f}%">{d:,} m</span>' for d in dt)
    km = m["km"]; step = 50 if km < 400 else 100
    kt = "".join(f'<span class="sx-k" style="--x:{k/km*100:.2f}%">{k} km</span>' for k in range(step, km, step))
    stops = ", ".join(f"rgb({c[0]},{c[1]},{c[2]}) {t*100:.0f}%" for t, c in m["ramp"]["stops"])
    lo, hi = m["ramp"]["lo"], m["ramp"]["hi"]
    leg = f'<div class="sx-leg"><span class="sx-bar" style="background:linear-gradient(90deg,{stops})"></span><span>{lo} {m["unit"]}</span><span>{hi} {m["unit"]}</span></div>'
    credit = f'Our profile along {m["lat"]}°N, {abs(m["lon"][0])}°W to {abs(m["lon"][1])}°W ({km} km), surface to {m["dmax"]:,} m, model analysis of {m["date"]} · seafloor and land: GEBCO 2026 · Generated using E.U. Copernicus Marine Service Information'
    return f'<figure class="uc-fig"><div class="uc-pic sx">{ticks}{kt}<img src="img/uc/{name}.png" alt="{E(alt)}" loading="lazy">{callouts(items)}</div>{leg}<figcaption class="stamp">{credit}</figcaption></figure>'

BLOCK = '''<figure class="uc-fig"><div class="uc-pic"><svg class="block" viewBox="0 0 1600 1000" role="img" aria-label="Drawing: a research ship at the surface of a block of ocean maps a swath of seafloor with a fan of sonar beams while a robot on a cable works on the seafloor below; its track runs back across the block">
<defs><linearGradient id="bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a6f9a"/><stop offset="1" stop-color="#06213a"/></linearGradient>
<linearGradient id="bs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b3550"/><stop offset="1" stop-color="#041726"/></linearGradient>
<linearGradient id="fan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ef2c0" stop-opacity=".45"/><stop offset="1" stop-color="#5ef2c0" stop-opacity=".05"/></linearGradient></defs>
<rect width="1600" height="1000" fill="#050b14"/>
<polygon points="260,300 1100,180 1420,330 580,450" fill="#3fd0e0" fill-opacity=".16" stroke="#8fe6ef" stroke-opacity=".5"/>
<polygon points="260,300 580,450 580,880 260,730" fill="url(#bw)"/>
<polygon points="580,450 1420,330 1420,760 580,880" fill="url(#bs)"/>
<path d="M260,690 C330,660 380,720 450,700 C520,680 540,760 580,800 L580,880 L260,730 Z" fill="#0d2233"/>
<path d="M580,800 C700,760 760,820 860,770 C960,720 1000,600 1080,640 C1160,690 1250,700 1420,690 L1420,760 L580,880 Z" fill="#0d2233"/>
<path d="M600,790 C700,752 760,812 860,762 C960,712 1000,592 1080,632 C1160,682 1250,692 1410,682" fill="none" stroke="#5ef2c0" stroke-opacity=".5" stroke-width="2"/>
<path d="M470,410 L900,350 L1260,300" fill="none" stroke="#ffb86b" stroke-width="3" stroke-dasharray="10 8"/>
<polygon points="900,352 760,780 1040,700" fill="url(#fan)"/>
<path d="M760,780 C850,745 950,735 1040,700" fill="none" stroke="#5ef2c0" stroke-width="5" stroke-opacity=".8"/>
<g transform="translate(900,352)"><path d="M-70,-6 L60,-6 L78,-18 L70,8 L-62,8 Z" fill="#e6f4f7"/><rect x="-20" y="-34" width="34" height="28" fill="#e6f4f7"/><rect x="-6" y="-52" width="6" height="18" fill="#e6f4f7"/><path d="M-66,-6 L-66,-34 L-50,-34" fill="none" stroke="#e6f4f7" stroke-width="4"/></g>
<line x1="836" y1="360" x2="700" y2="742" stroke="#e6f4f7" stroke-width="2" stroke-dasharray="3 5"/>
<g transform="translate(700,748)"><rect x="-16" y="-12" width="32" height="22" rx="3" fill="#ffd24a"/><circle cx="18" cy="0" r="4" fill="#ffb86b"/></g>
</svg>''' 
BLOCK_CO = [dict(n="Ship track", t="The cruise's path, from its navigation file", x=0.33, y=0.39), dict(n="Multibeam swath", t="A fan of sound maps a strip of seafloor on every pass", x=0.6, y=0.62),
            dict(n="ROV on its cable", t="Dive positions and video at the seafloor", x=0.44, y=0.76), dict(n="Our seafloor", t="GEBCO or EMODnet, under the real track", x=0.84, y=0.7)]

CASES = [
 ("Seafloor", [
  dict(id="wreck", t="Plan a wreck dive", aud=["diver"], img=fig("thistlegorm-abu-nuhas.png", "The Strait of Gubal from the south: the Sinai coast at the top, reefs and the shelf in pale blue, deeper water dark", "Our render · EMODnet DTM 2024 seafloor, Sentinel-2 cloudless land and reef, © OpenStreetMap contributors coast · no vertical exaggeration",
       [dict(p, t={"SS Thistlegorm": "Sunk 6 October 1941, about 30 m", "Abu Nuhas wrecks": "Carnatic (1869) and Chrisoula K (1981), 600 m apart", "Shadwan Island": ""}[p["n"]]) for p in pins("thistlegorm-abu-nuhas")]),
       what="The shelf, the reefs and the wrecks as one picture: where a site sits, how deep the water is around it, and what lies between it and the next.",
       have="Seafloor at EMODnet detail; reef and land from Sentinel-2; the coastline; wreck positions for the Thistlegorm and the Carnatic (Wikipedia) and the Chrisoula K (one dive blog)", need="Positions of the Giannis D and the Kimon M (no reliable source found); depths from one dive authority, not dive sites that disagree", where="Place page; Globe"),
  dict(id="reef", t="See a reef wall from above and below", aud=["diver", "curious"], img=fig("ras-mohammed.png", "Ras Mohammed: the tip of Sinai, the pale reef flat, and the dark drop-off into deep water", "Our render · EMODnet DTM 2024, Sentinel-2 cloudless · no vertical exaggeration", [dict(p, t="Where the reef flat drops into deep water") for p in pins("ras-mohammed")]),
       what="The edge where a shallow reef flat falls into hundreds of metres of water, which is why the fish gather there.", have="Seafloor; reef colour from Sentinel-2", need="Coral Reef Watch heat stress over the reef; the national park boundary (WDPA terms allow showing, not redistributing)", where="Place page; Pulse (bleaching)"),
  dict(id="seamount", t="Why hammerheads gather here", aud=["curious", "diver"], img=fig("cocos-seamounts.png", "Cocos Island and the seamounts around it, with dots where scalloped hammerheads were recorded", "Our render · GEBCO 2026, Sentinel-2 cloudless · seafloor exaggerated 3 times · 103 OBIS records of Sphyrna lewini: amber, 38 sightings (iNaturalist, CC BY-NC and CC BY; Isla del Coco checklist, CC0); cyan rings, 65 eDNA detections (UNESCO eDNA Expeditions, CC0)", [dict(p, t="Seamounts all around, where the schools gather by day") for p in pins("cocos-seamounts")], dots_svg("cocos-seamounts")),
       what="An island is only the top of a mountain range under the sea. Its seamounts are where the schools of hammerheads gather by day.", have="Seafloor; island from Sentinel-2; 103 OBIS records of scalloped hammerheads (CC0, CC BY, CC BY-NC by dataset)", need="Whether CC BY-NC records may be shown on the site; model temperature for a Cocos box (in hand for three other areas)", where="Species page; Place page"),
  dict(id="summit", t="From summit to seafloor", aud=["curious", "student"], img=fig("pico-summit-to-seafloor.png", "Pico, Faial and São Jorge, with the seafloor around them in blue", "Our render · EMODnet DTM 2024 and GEBCO 2026, Sentinel-2 cloudless · relief exaggerated 2 times", [dict(p, t="", v="d" if p["n"] == "São Jorge" else None) for p in pins("pico-summit-to-seafloor")]),
       what="Land and seafloor as one surface: a volcano that is mostly under water, and the channels between the islands.", have="Everything: land relief, seafloor, island imagery", need="Nothing for the picture; a height-and-depth readout under the cursor", where="Globe; Science"),
  dict(id="archipelago", t="The shallows of an archipelago", aud=["diver"], img=fig("raja-ampat.png", "Raja Ampat: green islands, pale shallow reefs and channels of deep blue water", "Our render · GEBCO 2026, Sentinel-2 cloudless · no vertical exaggeration", [dict(p, t="") for p in pins("raja-ampat")]),
       what="Where the reefs are shallow and where the channels run deep, which decides the currents divers ride.", have="Seafloor at GEBCO detail; reefs from Sentinel-2", need="Finer seafloor (Indonesia's BATNAS: licence not found); reef extent (Allen Coral Atlas: licence to check)", where="Place page"),
  dict(id="vents", t="A vent field on the ridge", aud=["curious", "student"], img=fig("lucky-strike.png", "The rough relief of the Mid-Atlantic Ridge south-west of the Azores", "Our render · GEBCO 2026 and EMODnet · seafloor exaggerated 3 times", [dict(p, t="Black smokers on a volcano in the rift valley") for p in pins("lucky-strike")]),
       what="The ridge where the seafloor pulls apart, and where hot springs feed life without sunlight.", have="Seafloor", need="Vent positions (InterRidge database: terms to read)", where="Place page (Lucky Strike); Science"),
  dict(id="deep", t="The deepest place", aud=["curious"], img=fig("challenger-deep.png", "The Mariana Trench as a long dark trough in the Pacific floor", "Our render · GEBCO 2026 · seafloor exaggerated 3 times", [dict(p, t="Reached by Trieste in 1960 and DEEPSEA CHALLENGER in 2012") for p in pins("challenger-deep")]),
       what="The trench as a shape, and the dives that reached its floor, placed where they happened.", have="Seafloor", need="Dive positions from the mission records", where="Place page; Missions"),
 ]),
 ("The water", [
  dict(id="outflow", t="The Mediterranean spilling into the Atlantic", aud=["student", "curious"], img=section_fig("section-gibraltar-salinity", "A west-to-east profile through the Strait of Gibraltar: salty Mediterranean water in yellow fills the east and flows down the Atlantic slope under fresher Atlantic water", [
       dict(n="Atlantic water", t="Fresher, it flows in at the surface", x=0.12, y=0.12), dict(n="Mediterranean water", t="Saltier and heavier, it fills the basin", x=0.86, y=0.4), dict(n="The outflow", t="It spills over the sill and sinks down the slope", x=0.27, y=0.42)]),
       what="Two seas meeting: the Atlantic flows in on top while the saltier Mediterranean pours out underneath.", have="Model salinity, 50 levels, daily", need="Nothing for the picture; a profile you draw yourself on the map", where="Explorer; Science; a story"),
  dict(id="layers", t="Layers of warmth over the ridge", aud=["student"], img=section_fig("section-azores-temperature", "A west-to-east temperature profile across the Azores: a warm thin surface layer, cooling quickly with depth, over rugged seafloor", [
       dict(n="Mixed surface layer", t="Warm, stirred by wind", x=0.5, y=0.04), dict(n="Thermocline", t="Temperature falls fast with depth", x=0.3, y=0.17), dict(n="Deep water", t="A few degrees, all year", x=0.4, y=0.6), dict(n="Flank of the Mid-Atlantic Ridge", t="Lucky Strike lies on the ridge, 30 km north of this line", x=0.04, y=0.25, v="d")]),
       what="The ocean is layered: the sun warms a thin top layer and the deep stays cold.", have="Model temperature, 50 levels to 5,728 m", need="Argo profiles at the same place, to set measurements beside the model", where="Explorer; Science"),
  dict(id="eddies", t="Eddies at 50 metres", aud=["curious", "dev"], img=fig("azores-currents-slice.png", "Current speed at 50 m around the Azores: swirls of faster water in light blue against slow water in purple", "Our render · current speed at 50 m, model analysis · Generated using E.U. Copernicus Marine Service Information · GEBCO 2026", [dict(p, t="") for p in pins("azores-currents-slice")]),
       what="The open ocean is full of slow whirlpools tens of kilometres wide that carry heat and food.", have="Model currents, daily", need="Nothing; animated drift particles exist in the prototype", where="Explorer"),
  dict(id="salt3d", t="Salt water in three dimensions", aud=["student", "curious"], img=fig("gibraltar-salinity-volume.png", "Salinity as a translucent volume over the Strait of Gibraltar, saltier water in light green on the Mediterranean side", "Our render · salinity volume, model analysis · Generated using E.U. Copernicus Marine Service Information · GEBCO 2026, Sentinel-2 cloudless · 5 times vertical", [dict(p, t="") for p in pins("gibraltar-salinity-volume")]),
       what="The same water masses as a block, to turn and look into.", have="Model salinity", need="Nothing for the picture", where="Explorer"),
  dict(id="heat", t="How deep a heatwave goes", aud=["curious", "student"], img=fig("../globe-temp.png", "A temperature slice at 454 m over the Azores", "Our render · temperature at 454 m · Generated using E.U. Copernicus Marine Service Information · 5 times vertical", []),
       what="A marine heatwave is found at the surface; the model shows whether the warmth reaches down to where the animals live.", have="Model temperature for three areas", need="OISST daily anomaly (the Pulse figures are samples today); model temperature over a detected event", where="Event page; Pulse"),
 ]),
 ("People and instruments", [
  dict(id="cruise", t="Follow a research cruise", aud=["curious", "student"], img=f'{BLOCK}{callouts(BLOCK_CO)}</div><figcaption class="stamp">Drawing: Bathys, after the block cutaways of magazine infographics; not to scale</figcaption></figure>',
       what="A ship's real track laid on our seafloor, with the strip it mapped and where its robot dived.", have="Seafloor; the Research ships page", need="Cruise tracks (R2R navigation for Nautilus and Falkor (too); R2R calls its products evaluation-only, terms to read); dive positions", where="Ships; Missions; Globe"),
  dict(id="argo", t="A float's profile beside the model", aud=["student", "dev"], img='<figure class="uc-fig"><div class="uc-pic uc-chart"><img src="img/uc/argo-vs-model.svg" alt="Temperature against depth at 37.0 degrees north, 28.85 degrees west: the Argo float and the model lie almost on top of each other, about 19 degrees at the surface, 12 at 500 m and 4 at 2,000 m" loading="lazy"></div><figcaption class="stamp">Argo float 3902586, cycle 97, 21 December 2026, 37.02°N 28.85°W, real-time data not yet quality-controlled, via Argovis · These data were collected and made freely available by the International Argo Program and the national programs that contribute to it (argo.ucsd.edu, ocean-ops.org) · Model: Generated using E.U. Copernicus Marine Service Information, analysis of 20 December 2026, the nearest 1/12° cell</figcaption></figure>',
         what="A float measured the water off the Azores on 21 December; the model's profile at the same place is within about 0.6 °C of it from the surface to 2,000 m. Measurement and model, side by side, is how a visitor learns to trust both.", have="Model temperature; three Argo profiles from float 3902586 near 37°N (free, acknowledgement requested)", need="Delayed-mode, quality-controlled profiles (this one is real-time); the floats near any place the visitor picks", where="Explorer; Science (Argo)"),
  dict(id="reuse", t="Take the numbers with you", aud=["dev"], img="", what="Every picture on this page comes from a grid: the profile's values, its source and licence, as a file.", have="The grids behind each picture", need="A reuse kit per picture (values, source, licence, citation)", where="Data; Lab"),
 ]),
]

def card(c):
    aud = "".join(f'<span class="uc-aud">{AUD[a]}</span>' for a in c["aud"])
    return f'''      <article class="uc" id="{c["id"]}">
        {c["img"]}
        <div class="uc-text">
          <h3>{E(c["t"])}</h3>
          <p class="uc-auds">{aud}</p>
          <p>{E(c["what"])}</p>
          <dl class="uc-data"><div><dt>In hand</dt><dd>{E(c["have"])}</dd></div><div><dt>To fetch</dt><dd>{E(c["need"])}</dd></div><div><dt>Lives on</dt><dd>{E(c["where"])}</dd></div></dl>
        </div>
      </article>'''

body = []
for title, cases in CASES:
    sid = "g-" + title.lower().split()[0]
    body.append(f'    <section class="uc-group" aria-labelledby="{sid}"><h2 id="{sid}">{E(title)}</h2>\n' + "\n".join(card(c) for c in cases) + "\n    </section>")
idx = "".join(f'<a href="#{c["id"]}">{E(c["t"])}</a>' for _, cs in CASES for c in cs)
html = f'''<!DOCTYPE html>
<html lang="en" data-f="lumen">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bathys mockup: Map uses</title>
<link rel="stylesheet" href="base.css">
<link rel="stylesheet" href="flavors.css">
<script type="module" src="mockup.js"></script>
</head>
<body class="p-uses">
<div data-site-header></div>
<main class="vessels uses">
  <header class="v-head">
    <p class="label">Review page · not a surface of the site</p>
    <h1>What the maps are for</h1>
    <p>Fifteen uses of the seafloor and water maps, each drawn from data we already render. Every picture says who it serves, what is in hand, what is still to fetch, and where on the site it lives. Callouts follow the magazine habit: a short name, one line, a thin rule to the thing.</p>
    <nav class="uc-index" aria-label="Uses">{idx}</nav>
  </header>
{chr(10).join(body)}
</main>
<div data-site-footer></div>
</body>
</html>
'''
(M / "uses.html").write_text(html)
print("cases", sum(len(cs) for _, cs in CASES))
