// Atlas feature article (?id=<place id>): opening photo, editorial body with the route map on our globe, a field sketch per
// movement, a season strip that lights the map, a fact box and notes. Text from articles-data.js, facts from places-data.js.
(async function () {
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ids = Object.keys(window.ARTICLES);
  const id = ids.includes(new URL(location.href).searchParams.get("id")) ? new URL(location.href).searchParams.get("id") : ids[0];
  const A = window.ARTICLES[id], P = window.PLACES[id], M = window.MONTHS;
  let credits = {}, RM = null;
  try { credits = await (await fetch("img/places/credits.json")).json(); } catch {}
  try { RM = await (await fetch("data/route-maps.json")).json(); } catch {}
  const cr = (k) => credits[k] || {};
  const credit = (k) => { const c = cr(k); return c.author_or_credit ? `${esc(c.author_or_credit)} · ${esc(c.licence)} · <a href="${esc(c.source_page_url)}" target="_blank" rel="noopener noreferrer external">Wikimedia Commons ↗</a>` : ""; };
  document.title = `Bathys mockup: ${A.title}`;
  const photos = [A.hero, ...A.body.filter((b) => b[0] === "fig").map((b) => b[1])];

  // The route on our globe, rendered for this region with the route's places projected on it, framed 16:9 around the route.
  function map() {
    const R = RM && RM[P.route]; if (!R) return "";
    const key = (i) => String(i), pos = R.pos, used = new Set(P.segs.flatMap((s) => [s[0], s[1]]));
    const xy = [...used].filter((i) => pos[key(i)]).map((i) => pos[key(i)]);
    let x0 = Math.min(...xy.map((p) => p[0])), x1 = Math.max(...xy.map((p) => p[0])), y0 = Math.min(...xy.map((p) => p[1])), y1 = Math.max(...xy.map((p) => p[1]));
    let w = Math.max((x1 - x0) * 1.45, 40), h = Math.max((y1 - y0) * 1.3, 22);
    const ar = Math.min(16 / 9, Math.max(0.8, w / h));   // tall routes get a taller frame
    if (w / h > ar) h = w / ar; else w = h * ar;
    if (w > 100) { h = h * 100 / w; w = 100; }
    if (h > 100) { w = w * 100 / h; h = 100; }
    let vx = Math.min(Math.max((x0 + x1) / 2 - w / 2, 0), 100 - w), vy = Math.min(Math.max((y0 + y1) / 2 - h / 2, 0), 100 - h);
    const fs = w * 0.021, r = w * 0.0075;
    let s = `<svg viewBox="${vx} ${vy} ${w} ${h}" role="img" aria-label="Map: the route of ${esc(P.name)} on the globe"><image href="${R.img}" x="0" y="0" width="100" height="100" preserveAspectRatio="none"/>`;
    for (const [a, b, d] of P.segs) { const pa = pos[key(a)], pb = pos[key(b)]; if (pa && pb) s += `<path class="rt${d ? " d" : ""}" vector-effect="non-scaling-stroke" d="M${pa[0]} ${pa[1]} L${pb[0]} ${pb[1]}"/>`; }
    const placed = [];
    [...used].forEach((i) => {
      const p = pos[key(i)]; if (!p) return;
      s += `<circle class="pt" data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="${r}" vector-effect="non-scaling-stroke"/>`;
      if (placed.some((q) => Math.abs(q[1] - p[1]) < fs * 1.3 && Math.abs(q[0] - p[0]) < w * 0.3)) return;
      placed.push(p);
      const left = p[0] > vx + w * 0.7;
      s += `<text x="${p[0] + (left ? -r * 2 : r * 2)}" y="${p[1] + fs * 0.35}" style="font-size:${fs}px;stroke-width:${fs * 0.22}px" text-anchor="${left ? "end" : "start"}">${esc(P.labels[i])}</text>`;
    });
    s += `</svg>`;
    return `<figure class="ft-fig ft-wide"><div class="ft-map" style="aspect-ratio:${(w / h).toFixed(3)};width:min(100%, calc(80vh * ${(w / h).toFixed(3)}))">${s}<p class="ft-map-key"><span><i></i>published places</span><span><i class="d"></i>inferred or detected at both ends</span></p></div>
      <figcaption>${esc(P.where)}. The route joins places named in published studies; it is an approximate corridor, not a track.<span class="stamp">Our globe render (GEBCO; Sentinel-2 cloudless by EOX) · route from the sources below</span></figcaption></figure>`;
  }

  // Field sketches, one per movement, drawn for Bathys from the cited descriptions.
  const rnd = (k) => { const v = Math.sin(k * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const fish = (x, y, n, sp) => Array.from({ length: n }, (_, k) => { const a = rnd(k) * Math.PI * 2, d = Math.sqrt(rnd(k + 99)), fx = x + sp / 2 + Math.cos(a) * d * sp / 2, fy = y + 22 + Math.sin(a) * d * 22; return `<ellipse cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" rx="3" ry="1.2" fill="#3d4954" transform="rotate(-12 ${fx.toFixed(1)} ${fy.toFixed(1)})"/>`; }).join("");
  const shark = (x, y, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path class="ink thin" d="M-12 0 L10 0 M10 -5 L10 5 M-12 0 L-17 -4 M-12 0 L-17 4 M-2 0 L1 -5"/></g>`;
  const whale = (x, y, s = 1, calf = false) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0 C-24 -10 14 -12 26 -3 C30 0 30 3 26 5 C12 10 -20 8 -30 0 Z" fill="${calf ? "#7d8a96" : "#4b5a68"}"/><path d="M-30 0 L-40 -7 M-30 0 L-40 7" class="ink thin"/></g>`;
  const SK = {
    "sardine-run": () => {
      const panel = (x0, shelf, title) => `<g transform="translate(${x0} 0)">
        <text class="lab" x="0" y="22">${title}</text>
        <path d="M0 80 L0 330 L40 330 L40 90 Z" fill="#c9b78f"/>
        <path d="M40 180 L${shelf} 190 L${shelf + 90} 340 L370 345 L370 80 L40 80 Z" fill="#dbe7ee"/>
        <path d="M40 80 L40 180 L${shelf} 190 L${shelf - 10} 80 Z" fill="var(--sk-cool)" opacity="0.45"/>
        <ellipse cx="${shelf + 95}" cy="150" rx="${shelf < 150 ? 95 : 80}" ry="62" fill="var(--sk-warm)" opacity="0.5"/>
        <path class="ink" d="M0 80 L370 80"/><path class="ink" d="M40 180 L${shelf} 190 L${shelf + 90} 340 L370 345"/>
        ${fish(50, 112, 70, shelf - 60)}
        <path class="ink thin" d="M${shelf - 120} 40 l8 22 l6 -14 M${shelf - 90} 30 l8 22 l6 -14"/>
        ${shark(shelf - 30, 160, 0.9)}${shark(shelf - 70, 150, 0.7, true)}
      </g>`;
      return `<svg class="sk" viewBox="0 0 800 400" role="img" aria-label="Sketch: two cross-sections of the coast. On most of the coast a wide shelf holds a band of cool water where the sardines travel, with the warm Agulhas Current offshore. At Waterfall Bluff the shelf is narrow and the current comes close.">
        ${panel(10, 230, "Most of the coast: a wide shelf")}${panel(420, 110, "Waterfall Bluff: the gateway")}
        <text x="56" y="222">cool coastal band,</text><text x="56" y="242">below about 21 °C</text>
        <text x="335" y="50" text-anchor="middle">Agulhas Current,</text><text x="335" y="68" text-anchor="middle">warm, flowing south-west</text>
        <text x="20" y="378">sardines, gannets diving, sharks and dolphins following</text>
        <text x="635" y="250">the shelf narrows;</text><text x="635" y="270">the warm current</text><text x="635" y="290">comes close</text>
        <text class="lab" x="790" y="395" text-anchor="end">Bathys sketch after Fréon et al. 2010 · not to scale</text></svg>`;
    },
    "blue-whales": () => {
      const X = (m) => 70 + (m - 1) * 60, Y = (lat) => 330 - (lat - 5) * 6.2;
      const bloomTop = [[3, 28], [4, 32], [5, 36], [6, 40], [7, 44], [8, 47], [9, 48], [10, 46], [11, 40]], bloomBot = [[11, 30], [10, 33], [9, 34], [8, 33], [7, 31], [6, 28], [5, 24], [4, 21], [3, 20]];
      const whaleLat = [12, 12, 15, 26, 29, 33, 35, 37, 39, 38, 30, 22];
      return `<svg class="sk" viewBox="0 0 800 400" role="img" aria-label="Sketch: latitude against month. The spring bloom moves north from March to September; the whales arrive along the coast as the bloom usually does, and winter far to the south.">
        <path class="ink thin" d="M70 30 L70 330 L740 330"/>
        ${[10, 20, 30, 40, 50].map((l) => `<text class="lab" x="62" y="${Y(l) + 4}" text-anchor="end">${l}° N</text>`).join("")}
        ${M.map((m, k) => `<text class="lab" x="${X(k + 1)}" y="352" text-anchor="middle">${m}</text>`).join("")}
        <path d="M${bloomTop.map(([m, l]) => `${X(m)} ${Y(l)}`).join(" L")} L${bloomBot.map(([m, l]) => `${X(m)} ${Y(l)}`).join(" L")} Z" fill="var(--sk-life)" opacity="0.28"/>
        <text x="${X(6)}" y="${Y(45)}" text-anchor="middle">the spring bloom, in an average year</text>
        <path class="ink" stroke="var(--sk-route)" d="M${whaleLat.map((l, k) => `${X(k + 1)} ${Y(l)}`).join(" L")}" style="stroke:var(--sk-route)"/>
        ${whaleLat.map((l, k) => whale(X(k + 1), Y(l), 0.45)).join("")}
        <text x="${X(1)}" y="${Y(17)}">Costa Rica Dome,</text><text x="${X(1)}" y="${Y(14) + 4}">Gulf of California</text>
        <text x="${X(9)}" y="${Y(41) - 6}">feeding off California</text>
        <text class="lab" x="740" y="390" text-anchor="end">Bathys sketch after Abrahms et al. 2019 · schematic</text></svg>`;
    },
    "southern-residents": () => {
      const cx = 400, cy = 200, R = 130, r0 = 86;
      const arc = (m0, m1, col, lab, sub) => {
        const a = (m) => (m - 1) / 12 * Math.PI * 2 - Math.PI / 2, p = (rad, ang) => [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)];
        const A0 = a(m0), A1 = a(m1 + 1) - 0.02, big = A1 - A0 > Math.PI ? 1 : 0;
        const [x1, y1] = p(R, A0), [x2, y2] = p(R, A1), [x3, y3] = p(r0, A1), [x4, y4] = p(r0, A0);
        const mid = (A0 + A1) / 2, [lx, ly] = p(R + 26, mid), anc = Math.cos(mid) > 0.2 ? "start" : Math.cos(mid) < -0.2 ? "end" : "middle";
        return `<path d="M${x1} ${y1} A${R} ${R} 0 ${big} 1 ${x2} ${y2} L${x3} ${y3} A${r0} ${r0} 0 ${big} 0 ${x4} ${y4} Z" fill="${col}" opacity="0.75"/><text x="${lx}" y="${ly}" text-anchor="${anc}">${lab}</text><text class="lab" x="${lx}" y="${ly + 16}" text-anchor="${anc}">${sub}</text>`;
      };
      return `<svg class="sk" viewBox="0 0 800 400" role="img" aria-label="Sketch: a year of the Southern Residents by what they eat. Summer: Chinook in Haro Strait. Autumn: chum and coho in Puget Sound. Winter: K and L pods on the outer coast, mostly Chinook. Spring: back inland.">
        ${arc(6, 8, "var(--sk-cool)", "Chinook, Haro Strait", "Jun–Aug · Fraser River fish")}
        ${arc(9, 9, "#9fc3d8", "Salish Sea", "Sep")}
        ${arc(10, 12, "var(--sk-warm)", "Chum and coho, Puget Sound", "Oct–Dec")}
        ${arc(1, 3, "var(--sk-route)", "K and L on the outer coast", "Jan–Mar · 93% Chinook")}
        ${arc(4, 5, "var(--sk-life)", "Back inland, Chinook", "Apr–May")}
        <text x="${cx}" y="${cy - 4}" text-anchor="middle">a year</text><text x="${cx}" y="${cy + 16}" text-anchor="middle">by salmon</text>
        <text class="lab" x="790" y="392" text-anchor="end">Bathys sketch after Hanson et al. 2021</text></svg>`;
    },
    "galapagos-hammerheads": () => {
      const isl = (x0) => `<path d="M${x0 + 120} 330 L${x0 + 150} 140 L${x0 + 175} 95 L${x0 + 200} 92 L${x0 + 220} 130 L${x0 + 250} 330 Z" fill="#8f8573"/><path class="ink thin" d="M${x0} 110 L${x0 + 370} 110"/><path class="ink thin" d="M${x0} 335 L${x0 + 370} 335"/>`;
      const school = Array.from({ length: 22 }, (_, k) => shark(70 + (k * 41 % 80), 150 + (k * 29 % 120), 0.9, k % 3 === 0)).join("");
      const night = Array.from({ length: 8 }, (_, k) => shark(420 + (k * 97 % 340), 140 + (k * 61 % 170), 0.9, k % 2 === 0)).join("");
      return `<svg class="sk" viewBox="0 0 800 400" role="img" aria-label="Sketch: by day the hammerheads school close against the island's wall; by night they spread into open water to hunt alone.">
        <rect x="400" y="30" width="390" height="310" fill="#1f2a3a" opacity="0.12"/>
        <text class="lab" x="10" y="22">Day: schooling at the island</text><text class="lab" x="420" y="22">Night: hunting alone in open water</text>
        ${isl(10)}${isl(410)}${school}${night}
        <circle cx="740" cy="62" r="14" fill="#f3e7b5"/>
        <text x="20" y="372">at Wolf's south-eastern corner, in the current</text>
        <text x="420" y="372">spread out, then back by morning</text>
        <text class="lab" x="790" y="396" text-anchor="end">Bathys sketch after Hearn et al. 2010 · not to scale</text></svg>`;
    },
    "humpbacks-polynesia": () => `<svg class="sk" viewBox="0 0 800 400" role="img" aria-label="Sketch: in the Antarctic summer the whales feed on krill at the ice edge; in the southern winter they give birth and nurse in the warm, calm lagoons of French Polynesia, where there is almost nothing for them to eat.">
        <text class="lab" x="10" y="22">Antarctica · Jan–Mar · the feast</text><text class="lab" x="430" y="22">French Polynesia · Jul–Nov · the fast</text>
        <rect x="10" y="40" width="360" height="290" fill="#d9e8f1"/><path d="M10 40 L150 40 L130 70 L90 64 L60 84 L10 78 Z" fill="#fff" stroke="var(--sk-ink)" stroke-width="1.2"/>
        ${Array.from({ length: 60 }, (_, k) => `<circle cx="${30 + (k * 53 % 320)}" cy="${120 + (k * 37 % 190)}" r="1.8" fill="#d0653d"/>`).join("")}
        ${whale(200, 200, 2.2)}<text x="40" y="355">krill, cold water: building fat for the year</text>
        <rect x="430" y="40" width="360" height="290" fill="#cfeeea"/><path d="M500 140 L560 60 L590 92 L620 50 L680 140 Z" fill="#6f8a5a"/><path class="ink thin" d="M440 150 L780 150"/>
        <circle cx="740" cy="80" r="18" fill="#f4c95d"/>
        ${whale(570, 240, 2)}${whale(640, 220, 1.1, true)}
        <text x="440" y="355">warm, calm, close to shore: calves, and little food</text>
        <path class="ink" d="M380 190 L420 190 M412 182 L420 190 L412 198"/>
        <text class="lab" x="790" y="392" text-anchor="end">Bathys sketch · not to scale</text></svg>`,
  };
  const CH = {
    "gray-whales": () => {
      const rows = [["2016", 25000, 30000], ["2022/23", 13300, 16000], ["2024/25", 11700, 14200], ["2025/26", 15930, 20530]];
      const X = (n) => 110 + n / 36000 * 560;
      return `<svg class="sk" viewBox="0 0 800 260" role="img" aria-label="Chart: estimated eastern North Pacific gray whales. 2016: 25,000 to 30,000. 2022 to 2023: 13,300 to 16,000. 2024 to 2025: 11,700 to 14,200. 2025 to 2026: 15,930 to 20,530.">
        <text class="lab" x="10" y="20">Estimated gray whales, eastern North Pacific (range)</text>
        ${[0, 10000, 20000, 30000].map((n) => `<path class="ink thin" d="M${X(n)} 36 L${X(n)} 222" opacity="0.25"/><text class="lab" x="${X(n)}" y="242" text-anchor="middle">${n.toLocaleString("en")}</text>`).join("")}
        ${rows.map(([y, a, b], k) => `<text x="130" y="${66 + k * 46}" text-anchor="end">${y}</text><rect x="${X(a)}" y="${50 + k * 46}" width="${X(b) - X(a)}" height="22" fill="${k === 3 ? "var(--sk-route)" : "var(--sk-cool)"}"/><text class="lab" x="${X(b) + 8}" y="${66 + k * 46}">${a.toLocaleString("en")}–${b.toLocaleString("en")}</text>`).join("")}
        <text class="lab" x="790" y="258" text-anchor="end">NOAA Fisheries; Lang, Eguchi and Weller 2026</text></svg>`;
    },
  };

  function season() {
    const now = new Date().getMonth() + 1;
    return `<section class="ft-season" aria-label="Where they are, month by month"><h2>Month by month</h2>
      <div class="ft-months" role="group" aria-label="Month">${M.map((m, k) => `<button type="button" data-m="${k + 1}" class="${P.months[k + 1] ? "on" : ""}" aria-pressed="${k + 1 === now}">${m}</button>`).join("")}</div>
      <p class="ft-mtext" aria-live="polite"></p></section>`;
  }

  const blocks = A.body.map(([t, a, b]) => {
    if (t === "p") return `<p>${esc(a)}</p>`;
    if (t === "h") return `<h2>${esc(a)}</h2>`;
    if (t === "quote") return `<blockquote class="ft-quote">${esc(a)}<cite>${esc(b)}</cite></blockquote>`;
    if (t === "fig") return `<figure class="ft-fig"><img src="img/places/${esc(a)}.jpg" alt="${esc(b)}" loading="lazy" data-ph="${esc(a)}"><figcaption>${esc(b)}<span class="stamp">${credit(a)}</span></figcaption></figure>`;
    if (t === "map") return map();
    if (t === "sketch") return SK[id] ? `<figure class="ft-fig ft-wide ft-sketch">${SK[id]()}</figure>` : "";
    if (t === "chart") return CH[id] ? `<figure class="ft-fig ft-chart">${CH[id]()}</figure>` : "";
    if (t === "season") return season();
    return "";
  }).join("");

  const more = ids.filter((k) => k !== id).map((k) => `<a href="migration.html?id=${k}"><img src="img/places/${window.ARTICLES[k].hero}.jpg" alt="" loading="lazy"><span>${esc(window.ARTICLES[k].kicker)}</span><b>${esc(window.ARTICLES[k].title)}</b></a>`).join("");
  document.querySelector(".ft").innerHTML = `
    <header class="ft-open"><img src="img/places/${A.hero}.jpg" alt="${esc(P.photo[1])}" data-ph="${A.hero}">
      <div class="ft-open-t"><span class="ft-kicker">${esc(A.kicker)}</span><h1>${esc(A.title)}</h1><p class="ft-dek">${esc(A.dek)}</p></div>
      <p class="ft-credit stamp">${credit(A.hero)}</p></header>
    <div class="ft-paper">
      <article class="ft-body"><p class="ft-byline">Bathys Atlas · ${esc(P.name)} · drafted with AI from cited sources, reviewed by the owner</p>
        <section class="ft-glance ft-wide" aria-label="At a glance"><dl>${P.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
          <a class="ft-btn" href="explore.html?place=${id}">See it on the globe</a></section>
        ${blocks}
        <aside class="ft-aside ft-wide">
          <div class="ft-box"><h3>The science</h3><a href="${esc(P.science[0])}">${esc(P.science[1])}</a><ul>${P.related.map(([u, l]) => `<li><a href="${esc(u.startsWith("?") ? "explore.html" + u : u)}">${esc(l)}</a></li>`).join("")}</ul></div>
          <div class="ft-box"><h3>The data</h3><p style="margin:0">${esc(P.data)}</p></div>
        </aside>
      </article>
    <section class="ft-notes"><h3>Sources</h3><ol>${P.sources.map(([l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer external">${esc(l)} ↗</a></li>`).join("")}</ol>
      <p>Photos: ${photos.map((k) => `${esc(cr(k).author_or_credit)} (${esc(cr(k).licence)})`).join("; ")}. Map: our render. Sketches: drawn for Bathys from the sources. Text drafted with a language model from these sources (ADR-002). <a href="credits.html">Credits</a> · <a href="sources.html">Spot an error?</a></p></section>
    <section class="ft-more"><h3>More journeys</h3><div class="ft-more-row">${more}</div></section></div>`;

  // The season strip lights the places on the map for the chosen month.
  const pick = (m) => {
    document.querySelectorAll(".ft-months button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.m === m)));
    const t = document.querySelector(".ft-mtext"); if (t) t.textContent = `${M[m - 1]}: ${P.months[m] || "no published record for this month"}`;
    document.querySelectorAll(".ft-map .pt").forEach((c) => c.classList.toggle("off", !(P.pts[+c.dataset.i] || []).includes(m)));
  };
  document.querySelectorAll(".ft-months button").forEach((b) => b.addEventListener("click", () => pick(+b.dataset.m)));
  const now = new Date().getMonth() + 1;
  pick(P.months[now] ? now : +Object.keys(P.months)[0]);

  const gal = photos.map((k) => ({ src: `img/places/${k}.jpg`, alt: cr(k).title, title: cr(k).description || cr(k).title, author: cr(k).author_or_credit, licence: cr(k).licence, source_url: cr(k).source_page_url }));
  document.querySelectorAll("[data-ph]").forEach((im) => im.addEventListener("click", () => window.Gallery.open(gal, Math.max(0, photos.indexOf(im.dataset.ph)))));
})();
