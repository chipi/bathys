// Atlas feature article (?id=<place id>): opening photo, editorial body with the route map on our globe, a field sketch per
// movement, a season strip that lights the map, a fact box and notes. Text from articles-data.js, facts from places-data.js.
(async function () {
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ids = Object.keys(window.ARTICLES);
  const id = ids.includes(new URL(location.href).searchParams.get("id")) ? new URL(location.href).searchParams.get("id") : ids[0];
  const A = window.ARTICLES[id], P = window.PLACES[id], M = window.MONTHS;
  let credits = {}, RM = null, HV = null;
  try { credits = await (await fetch("img/places/credits.json")).json(); } catch {}
  try { RM = await (await fetch("data/route-maps.json")).json(); } catch {}
  try { HV = await (await fetch("data/heroes-views.json")).json(); } catch {}
  let GR = null; try { GR = await (await fetch("data/graphics.json")).json(); } catch {}
  Object.assign(credits, A.credits);
  const cr = (k) => credits[k] || {};
  const from = (url) => /wikimedia\.org/.test(url) ? "Wikimedia Commons" : String(url).replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
  const credit = (k) => { const c = cr(k); return c.author_or_credit ? `${esc(c.author_or_credit)} · ${esc(c.licence)} · <a href="${esc(c.source_page_url)}" target="_blank" rel="noopener noreferrer external">${esc(from(c.source_page_url))} ↗</a>` : ""; };
  document.title = `Bathys mockup: ${A.title}`;
  const photos = [...new Set([A.hero, ...A.body.filter((b) => b[0] === "fig" || b[0] === "afig").map((b) => b[1])].filter(Boolean))];

  // The route on our globe, rendered for this region with the route's places projected on it. Editorial map conventions:
  // the line coloured by phase of the year, direction marks, months on the places, spaced names on sea and land, numbered
  // callouts with leader lines, a locator globe, and a season bar under the map that lights the places for a month.
  const phaseOf = (months) => (P.phases || []).find((ph) => months.some((m) => ph[2].includes(m)));
  function segPhase(a, b) {
    const ma = P.pts[a] || [], mb = P.pts[b] || [], common = ma.filter((m) => mb.includes(m));
    return phaseOf(common.length ? common.slice(-1) : mb.length ? [mb[0]] : ma);
  }
  function map() {
    const R = RM && RM[P.route]; if (!R) return "";
    // A route frames the points its legs join; a subject with no route (a species on its shores) frames all its places.
    const pos = R.pos, used = new Set(P.segs.length ? P.segs.flatMap((s) => [s[0], s[1]]) : P.labels.map((_, i) => i));
    const xy = [...used].filter((i) => pos[i]).map((i) => pos[i]);
    let x0 = Math.min(...xy.map((p) => p[0])), x1 = Math.max(...xy.map((p) => p[0])), y0 = Math.min(...xy.map((p) => p[1])), y1 = Math.max(...xy.map((p) => p[1]));
    let w = Math.max((x1 - x0) * 1.6, 44), h = Math.max((y1 - y0) * 1.35, 24);
    const ar = Math.min(1.25, Math.max(0.8, w / h));   // the map sits in the margin: near square   // tall routes get a taller frame
    if (w / h > ar) h = w / ar; else w = h * ar;
    if (w > 100) { h = h * 100 / w; w = 100; }
    if (h > 100) { w = w * 100 / h; h = 100; }
    const vx = Math.min(Math.max((x0 + x1) / 2 - w / 2, 0), 100 - w), vy = Math.min(Math.max((y0 + y1) / 2 - h / 2, 0), 100 - h);
    const fs = w * 0.036, r = w * 0.012, F = (p) => [((p[0] - vx) / w * 100).toFixed(2), ((p[1] - vy) / h * 100).toFixed(2)];
    let s = `<svg viewBox="${vx} ${vy} ${w} ${h}" role="img" aria-label="Map: the route of ${esc(P.name)}, coloured by season"><image href="${R.img}" x="0" y="0" width="100" height="100" preserveAspectRatio="none"/>`;
    for (const [x, y, t, k] of P.mapLabels || []) s += `<text class="ml ml-${k}" x="${x}" y="${y}" style="font-size:${fs * (k === "sea" ? 1.15 : 0.95)}px;letter-spacing:${fs * 0.55}px" text-anchor="middle">${esc(t)}</text>`;
    for (const [a, b, d] of P.segs) {
      const pa = pos[a], pb = pos[b]; if (!pa || !pb) continue;
      const ph = segPhase(a, b), col = ph ? ph[1] : "#f0c4ff";
      s += `<path class="rt${d ? " d" : ""}" style="stroke:${col}" vector-effect="non-scaling-stroke" d="M${pa[0]} ${pa[1]} L${pb[0]} ${pb[1]}"/>`;
      const mx = (pa[0] + pb[0]) / 2, my = (pa[1] + pb[1]) / 2, ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]) * 180 / Math.PI, c = r * 1.6;
      if (Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) > c * 6) s += `<path class="chev" style="fill:${col}" transform="translate(${mx} ${my}) rotate(${ang})" d="M${c} 0 L${-c} ${-c} L${-c * 0.4} 0 L${-c} ${c} Z"/>`;
    }
    const placed = [];
    [...used].forEach((i) => {
      const p = pos[i]; if (!p) return;
      s += `<circle class="pt" data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="${r}" vector-effect="non-scaling-stroke"/>`;
      if (placed.some((q) => Math.abs(q[1] - p[1]) < fs * 1.25 && Math.abs(q[0] - p[0]) < w * 0.45)) return;
      placed.push(p);
      const left = p[0] > vx + w * 0.62, mo = (P.pts[i] || []).map((m) => M[m - 1]), when = mo.length > 2 ? `${mo[0]}–${mo[mo.length - 1]}` : mo.join(", ");
      s += `<text class="pl" x="${p[0] + (left ? -r * 2.2 : r * 2.2)}" y="${p[1] - fs * 0.1}" style="font-size:${fs}px;stroke-width:${fs * 0.22}px" text-anchor="${left ? "end" : "start"}">${esc(P.labels[i])}</text>`;
      if (when && false) s += `<text class="pm" x="${p[0] + (left ? -r * 2.2 : r * 2.2)}" y="${p[1] + fs * 0.95}" style="font-size:${fs * 0.72}px;stroke-width:${fs * 0.18}px" text-anchor="${left ? "end" : "start"}">${esc(when)}</text>`;
    });
    const co = (P.callouts || []).filter(([i]) => pos[i]);
    co.forEach(([i, , , dx, dy], k) => {
      const p = pos[i], bx = p[0] + dx / 100 * w, by = p[1] + dy / 100 * h;
      void bx; void by;
      s += `<circle class="cn" cx="${p[0]}" cy="${p[1]}" r="${r * 2.4}"/><text class="cnt" x="${p[0]}" y="${p[1] + fs * 0.36}" style="font-size:${fs}px" text-anchor="middle">${k + 1}</text>`;
    });
    s += `</svg>`;
    // Callouts sit on the map, left-aligned, and always inside the frame: near an edge they open towards the middle.
    const boxes = co.map(([i, t, x, dx, dy], k) => {
      const p = pos[i]; let [l, tp] = F([p[0] + dx / 100 * w, p[1] + dy / 100 * h]).map(Number);
      let side = dx < 0 ? "l" : "r";
      if (side === "r" && l > 76) side = "l"; if (side === "l" && l < 24) side = "r";
      tp = Math.min(Math.max(tp, 9), 91);
      return `<div class="ft-co co-${side}" style="left:${l}%;top:${tp}%"><b><span>${k + 1}</span>${esc(t)}</b>${esc(x)}</div>`; }).join("");
    const loc = locator();
    const legend = (P.phases || []).map(([n, c]) => `<span><i style="border-color:${c}"></i>${esc(n)}</span>`).join("");
    // Each phase as one or two bands (a phase that runs over New Year is split), its name inside; travel phases end in an arrow.
    const runs = (ms) => { const o = [], set = new Set(ms); for (let m = 1; m <= 12; m++) if (set.has(m) && !set.has(m - 1)) { let e = m; while (set.has(e + 1)) e++; o.push([m, e]); } return o; };
    const bar = (P.phases || []).map(([n, c, ms]) => { const travel = /north|south|run|return|crossing/i.test(n);
      return `<div class="sb-row">${runs(ms).map(([a, b], k) => `<span class="sb-band${travel ? " go" : ""}" style="--c:${c};grid-column:${a} / ${b + 1}">${k === 0 ? esc(n) : ""}</span>`).join("")}</div>`; }).join("");
    return `<figure class="ft-fig ft-margin ft-mapfig"><div class="ft-mapcol"><div class="ft-map" style="aspect-ratio:${(w / h).toFixed(3)}">${s}</div>
      <div class="ft-under"><div class="ft-side">${loc}<ol class="ft-notes-map">${co.map(([, t, x], k) => `<li><span class="nm-n">${k + 1}</span><b>${esc(t)}</b>${esc(x)}</li>`).join("")}</ol></div><div class="ft-key"><div class="ft-legend">${legend}<span><i class="d"></i>inferred, or detected at both ends</span></div>
        <div class="ft-sbar" aria-label="Where they are, month by month"><p class="ft-label">The year on the move</p><div class="ft-months" role="group" aria-label="Month">${M.map((m, k) => `<button type="button" data-m="${k + 1}" aria-pressed="false">${m}</button>`).join("")}</div><div class="sb-rows">${bar}<i class="sb-now" aria-hidden="true"></i></div></div>
        <p class="ft-mtext" aria-live="polite"></p>
        </div></div>
      <figcaption>${esc(P.where)}. ${P.segs.length ? "The route joins places named in published studies; it is an approximate corridor, not a track." : "The points are named places from published studies, not the whole range."}<span class="stamp">Our globe render (GEBCO; Sentinel-2 cloudless by EOX) · ${P.segs.length ? "route" : "places"} from the sources below</span></figcaption></div></figure>`;
  }
  // A small globe in the map's corner, with a box where the map is (the side of our highlights render that shows the route).
  function locator() {
    if (!HV) return "";
    const k = (i) => `r_${P.route}_${i}`;
    const score = (v) => { const q = P.pts.map((_, i) => HV.pos[v][k(i)]).filter(Boolean); if (!q.length) return -1e9;
      const cx = q.reduce((t, p) => t + p[0], 0) / q.length, cy = q.reduce((t, p) => t + p[1], 0) / q.length;
      return q.length / P.pts.length * 100 - Math.hypot(cx - 50, cy - 50); };   // most of the route, nearest the centre
    const side = Object.keys(HV.pos).sort((a, b) => score(b) - score(a))[0];
    const q = P.pts.map((_, i) => HV.pos[side][k(i)]).filter(Boolean);
    const bx0 = Math.min(...q.map((p) => p[0])) - 3, bx1 = Math.max(...q.map((p) => p[0])) + 3, by0 = Math.min(...q.map((p) => p[1])) - 3, by1 = Math.max(...q.map((p) => p[1])) + 3;
    let lx = bx1 + 3 > 82 ? bx0 - 3 : bx1 + 3, la = bx1 + 3 > 82 ? "end" : "start", ly = by0 + 4;
    if (la === "end" && lx < 16) { lx = bx0; la = "start"; ly = by1 + 6; }   // a route as wide as the globe: the label goes under the box
    return `<div class="ft-loc" aria-hidden="true"><svg viewBox="-6 -2 112 112"><defs><clipPath id="lc"><circle cx="50" cy="50" r="44.4"/></clipPath><filter id="pale" color-interpolation-filters="sRGB"><feColorMatrix type="luminanceToAlpha" result="l"/><feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0"/>
        <feComponentTransfer><feFuncR type="discrete" tableValues="0.80 0.80 0.91 0.91 0.93 0.95"/><feFuncG type="discrete" tableValues="0.87 0.87 0.86 0.86 0.89 0.93"/><feFuncB type="discrete" tableValues="0.92 0.92 0.74 0.74 0.78 0.90"/></feComponentTransfer></filter>
      <radialGradient id="lg" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="1" stop-color="#000" stop-opacity="0.18"/></radialGradient></defs>
      <ellipse cx="50" cy="103" rx="30" ry="3.5" class="loc-sh"/><image href="${HV.views[side].img}" x="0" y="0" width="100" height="100" clip-path="url(#lc)" filter="url(#pale)" class="loc-img"/><circle cx="50" cy="50" r="44.4" fill="url(#lg)"/><circle cx="50" cy="50" r="44.4" class="loc-rim"/>
      <rect x="${bx0}" y="${by0}" width="${bx1 - bx0}" height="${by1 - by0}" class="loc-box"/><text x="${lx}" y="${ly}" text-anchor="${la}" class="loc-lab">DETAIL</text></svg></div>`;
  }

  // To scale: the six animals and a diver on one ruler, as house-style silhouettes (data/graphics.json holds how each
  // was made and checked). This article's animal is at full strength; the others are paler and link to their articles.
  const SIZES = { "sardine-run": "sardine", "blue-whales": "blue", "gray-whales": "gray", "southern-residents": "orca", "galapagos-hammerheads": "hammer", "humpbacks-polynesia": "humpback", "marine-iguanas": "iguana" };
  function scale() {
    const g = GR && GR[SIZES[id]], dv = GR && GR.diver, z = P.size; if (!g || !dv || !z) return "";
    const [len, v, name] = z, W = 400, dl = dv.length_m;
    // One scale for both: the animal along a ruler, the diver under its head.
    const px = (W - 8) / Math.max(len, dl), aw = len * px, ah = aw / g.aspect, dw = dl * px, dh = dw / dv.aspect;
    const step = len > 20 ? 10 : len > 8 ? 5 : len > 2 ? 1 : len > 0.5 ? 0.5 : 0.1, ticks = []; for (let t = 0; t <= len + 1e-9; t += step) ticks.push(+t.toFixed(2));
    const fmt = (m) => m < 1 ? `${Math.round(m * 100)} cm` : `${m} m`, ry = ah + 10, dy = ry + 34;
    return `<figure class="ft-fig ft-margin ft-scale"><p class="ft-label">To scale</p><svg class="sk" viewBox="0 0 ${W} ${dy + dh + 26}" role="img" aria-label="${esc(name)}, ${fmt(len)} long, and a diver 1.8 m tall, at one scale">
        <image href="${g.file}" x="0" y="0" width="${aw}" height="${ah}"/>
        <path class="sc-r" d="M0 ${ry} L${aw} ${ry}"/>${ticks.map((t) => `<path class="sc-r" d="M${t * px} ${ry} L${t * px} ${ry + 5}"/>`).join("")}
        <text class="sc-l" x="0" y="${ry + 20}">0</text><text class="sc-l" x="${Math.max(aw, 60)}" y="${ry + 20}" text-anchor="end">${fmt(len)}${v ? " *" : ""}</text>
        <image href="${dv.file}" x="0" y="${dy}" width="${dw}" height="${dh}"/><text class="sc-l" x="0" y="${dy + dh + 18}">A diver, 1.8 m tall</text></svg>
      <figcaption>${esc(name)}, ${fmt(len)}.${v ? " * As commonly published, to verify." : ""}<span class="stamp">Bathys illustration · <a href="colophon.html">how they were made</a></span></figcaption></figure>`;
  }

  // A photo with labels and leader lines laid over it, in the photo's own coordinates (percent of width and height).
  function afig(key, cap, notes) {
    const ov = notes.map(([x, y, t, d, side]) => {
      const lx = side === "l" ? x - 14 : x + 14;
      return `<line x1="${x}" y1="${y}" x2="${lx}" y2="${y - 8}" vector-effect="non-scaling-stroke"/><circle cx="${x}" cy="${y}" r="0.7"/>`;
    }).join("");
    const labels = notes.map(([x, y, t, d, side]) => `<div class="an an-${side}" style="left:${side === "l" ? x - 14 : x + 14}%;top:${y - 8}%"><b>${esc(t)}</b>${esc(d)}</div>`).join("");
    return `<figure class="ft-fig ft-wide ft-afig"><div class="af"><img src="img/places/${esc(key)}.jpg" alt="${esc(cap)}" loading="lazy" data-ph="${esc(key)}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ov}</svg>${labels}</div>
      <figcaption>${esc(cap)}<span class="stamp">${credit(key)}</span></figcaption></figure>`;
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
        ${panel(10, 230, "Where the shelf is wider")}${panel(420, 110, "Waterfall Bluff: the gateway")}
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
    "pacific-leatherbacks": () => {
      const nettle = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-9 0 A9 8 0 0 1 9 0 Z" fill="#d0883d"/><path class="ink thin" d="M-6 0 q-3 8 0 16 M0 0 q3 9 0 18 M6 0 q-3 8 0 16"/></g>`;
      return `<svg class="sk" viewBox="0 0 800 400" role="img" aria-label="Sketch: a plan of the central California coast in summer. Cold water rises along the shore, sea nettles gather in the sheltered water behind a headland, and a leatherback feeds there over the shelf, inside the 200 metre depth line.">
        <path d="M640 30 L800 30 L800 360 L620 360 C640 300 650 260 640 220 C630 190 540 180 535 155 C545 135 610 140 625 110 C640 80 630 55 640 30 Z" fill="#c9b78f"/>
        <path class="ink thin" stroke-dasharray="5 6" d="M400 30 C420 120 360 220 390 360"/>
        <ellipse cx="560" cy="245" rx="75" ry="65" fill="var(--sk-warm)" opacity="0.22"/>
        ${[[525, 215], [575, 225], [550, 260], [600, 250], [520, 270], [585, 285]].map(([x, y]) => nettle(x, y)).join("")}
        <g transform="translate(465 250)"><ellipse rx="30" ry="18" fill="#3d4954"/><circle cx="36" r="8" fill="#3d4954"/><path d="M8 -14 L20 -46 L22 -12 Z M8 14 L20 46 L22 12 Z M-22 -10 L-38 -22 L-30 -4 Z M-22 10 L-38 22 L-30 4 Z" fill="#3d4954"/></g>
        ${[90, 190, 290].map((y) => `<path class="ink" style="stroke:var(--sk-cool)" d="M250 ${y + 20} C300 ${y} 340 ${y} 372 ${y - 8} m-12 -2 l12 2 l-6 10"/>`).join("")}
        <text x="40" y="70">cold, rich water rises</text><text x="40" y="90">in spring and early summer</text>
        <text x="405" y="50">200 m depth line</text>
        <text x="650" y="175">headland</text>
        <text x="420" y="345">sea nettles collect in the lee</text>
        <text class="lab" x="790" y="392" text-anchor="end">Bathys sketch after Benson et al. 2011 · schematic</text></svg>`;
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
      // NOAA's estimates, season by season (95% range). The seasons without a count are left out, not interpolated.
      const rows = [["2015/16", 24890, 29760], ["2019/20", 18350, 21940], ["2021/22", 15850, 19180], ["2022/23", 13300, 16020], ["2023/24", 17770, 21510], ["2024/25", 11690, 14190], ["2025/26", 15930, 20530]];
      const X = (n) => 110 + n / 36000 * 560, H = 50 + rows.length * 34 + 26;
      return `<svg class="sk" viewBox="0 0 800 ${H + 40}" role="img" aria-label="Chart: estimated eastern North Pacific gray whales, 95 percent range, by season. ${rows.map(([y, lo, hi]) => `${y}: ${lo.toLocaleString("en")} to ${hi.toLocaleString("en")}`).join(". ")}.">
        <text class="lab" x="10" y="20">Estimated gray whales, eastern North Pacific (95% range, seasons with a count)</text>
        ${[0, 10000, 20000, 30000].map((n) => `<path class="ink thin" d="M${X(n)} 36 L${X(n)} ${H}" opacity="0.25"/><text class="lab" x="${X(n)}" y="${H + 18}" text-anchor="middle">${n.toLocaleString("en")}</text>`).join("")}
        ${rows.map(([y, lo, hi], k) => `<text x="130" y="${64 + k * 34}" text-anchor="end">${y}</text><rect x="${X(lo)}" y="${50 + k * 34}" width="${X(hi) - X(lo)}" height="18" fill="${k === rows.length - 1 ? "var(--sk-route)" : "var(--sk-cool)"}"/><text class="lab" x="${X(hi) + 8}" y="${64 + k * 34}">${lo.toLocaleString("en")}–${hi.toLocaleString("en")}</text>`).join("")}
        <text class="lab" x="790" y="${H + 36}" text-anchor="end">NOAA Fisheries abundance memos; seasons unevenly spaced</text></svg>`;
    },
  };

  const season = () => "";   // the season bar now sits under the map

  let seenP = false;
  const render = (([t, a, b, c]) => {
    if (t === "scale") return scale();
    if (t === "plate") return "";   // the plate opens the margin
    if (t === "plate!") { const g = GR && GR["plate-" + SIZES[id]]; if (!g) return "";
      return `<figure class="ft-fig ft-margin ft-plate"><img src="${g.file}" alt="Illustration of a ${esc(g.name.toLowerCase())} seen from the side" loading="lazy" style="aspect-ratio:${g.aspect}">
        <figcaption><span class="pl-name">${esc(g.name)}</span><i>${esc(g.sci)}</i><span class="pl-look">${esc(g.look)}</span><span class="stamp">Bathys illustration, checked against ${esc(g.reference.file.replace(/\.[a-z]+$/i, ""))} · <a href="colophon.html">how it was made</a></span></figcaption></figure>`; }
    if (t === "afig") return afig(a, b, c);
    if (t === "p") { const first = !seenP; seenP = true; return `<p${first ? ' class="ft-first"' : ""}>${esc(a)}</p>`; }
    if (t === "h") return `<h2><span class="ft-label">${esc(P.name)}</span>${esc(a)}</h2>`;
    if (t === "quote") return `<blockquote class="ft-quote ft-wide"><p>“${esc(a)}”</p><cite>${esc(b)}</cite></blockquote>`;
    if (t === "fig") return `<figure class="ft-fig"><img src="img/places/${esc(a)}.jpg" alt="${esc(b)}" loading="lazy" data-ph="${esc(a)}"><figcaption>${esc(b)}<span class="stamp">${credit(a)}</span></figcaption></figure>`;
    if (t === "map") return "";   // the map opens the article, above the text
    if (t === "sketch" && GR && GR["sketch-" + id]) { const g = GR["sketch-" + id];
      return `<figure class="ft-fig ft-wide ft-gsketch"><div class="gs"><img src="${g.file}" alt="${esc(g.labels.map((l) => l[2] + ": " + l[3]).join(". "))}" loading="lazy" style="aspect-ratio:${g.aspect}">${g.labels.map(([, , t1, t2]) => `<div class="gs-l"${g.labels.length === 1 ? ' style="grid-column:1 / -1"' : ""}><b>${esc(t1)}</b>${esc(t2)}</div>`).join("")}</div>
        <figcaption>${esc(g.note)}<span class="stamp">Bathys illustration, checked against ${esc(g.reference.file.replace(/\.[a-z]+$/i, ""))} · <a href="colophon.html">how it was made</a></span></figcaption></figure>`; }
    if (t === "sketch") return SK[id] ? `<figure class="ft-fig ft-wide ft-sketch">${SK[id]()}</figure>` : "";
    if (t === "chart") return CH[id] ? `<figure class="ft-fig ft-chart">${CH[id]()}</figure>` : "";
    if (t === "season") return season();
    return "";
  });
  const blocks = A.body.map(render).join(""), plate = render(["plate!"]);

  const more = ids.filter((k) => k !== id && window.ARTICLES[k].hero).map((k) => `<a href="migration.html?id=${k}"><img src="img/places/${window.ARTICLES[k].hero}.jpg" alt="" loading="lazy"><span>${esc(window.ARTICLES[k].kicker)}</span><b>${esc(window.ARTICLES[k].title)}</b></a>`).join("");
  document.querySelector(".ft").innerHTML = `
    <header class="ft-open">${A.hero ? `<img src="img/places/${A.hero}.jpg" alt="${esc(P.photo[1])}" data-ph="${A.hero}">` : ""}
      <div class="ft-open-t"><span class="ft-kicker">${esc(A.kicker)}</span><h1>${esc(A.title)}</h1><p class="ft-dek">${esc(A.dek)}</p></div>
      ${A.hero ? `<p class="ft-credit stamp">${credit(A.hero)}</p>` : ""}</header>
    <div class="ft-paper">
      <article class="ft-body">${plate}<section class="ft-glance ft-margin" aria-label="At a glance"><dl>${P.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
          ${P.globe === false ? "" : `<a class="ft-btn" href="explore.html?place=${id}">See it on the globe</a>`}</section>
        ${map()}
        <p class="ft-byline">Bathys Atlas · ${esc(P.name)}</p>
        ${blocks}
        <aside class="ft-aside ft-wide">
          <div class="ft-box">${P.science ? `<h3>The science</h3><a href="${esc(P.science[0])}">${esc(P.science[1])}</a>` : "<h3>In the Atlas</h3>"}<ul>${P.related.map(([u, l]) => `<li><a href="${esc(u.startsWith("?") ? "explore.html" + u : u)}">${esc(l)}</a></li>`).join("")}</ul></div>
          <div class="ft-box"><h3>The data</h3><p style="margin:0">${esc(P.data)}</p></div>
        </aside>
      </article>
    <section class="ft-notes"><h3>Sources</h3><ol>${P.sources.map(([l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer external">${esc(l)} ↗</a></li>`).join("")}</ol>
      <p>${photos.length ? `Photos: ${photos.map((k) => `${esc(cr(k).author_or_credit)} (${esc(cr(k).licence)})`).join("; ")}. Map: our render. Sketches: drawn for Bathys from the sources. ` : ""}Text drafted with a language model from these sources (ADR-002). <a href="credits.html">Credits</a></p></section>
    <section class="ft-more"><h3>${A.hero ? "More journeys" : "Journeys in the Atlas"}</h3><div class="ft-more-row">${more}</div></section></div>`;

  // The season strip lights the places on the map for the chosen month.
  const pick = (m) => {
    document.querySelectorAll(".ft-months button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.m === m)));
    const t = document.querySelector(".ft-mtext"); if (t) t.innerHTML = `<b>${M[m - 1]}</b> ${esc(P.months[m] || "No published record for this month.")}`;
    const nowEl = document.querySelector(".sb-now"); if (nowEl) nowEl.style.left = `calc(${(m - 0.5) / 12 * 100}% - 1px)`;
    document.querySelectorAll(".sb-band").forEach((b) => { const [a, e] = b.style.gridColumn.split("/").map((x) => parseInt(x, 10)); b.classList.toggle("lit", m >= a && m < e); });
    document.querySelectorAll(".ft-map .pt").forEach((c) => c.classList.toggle("off", !(P.pts[+c.dataset.i] || []).includes(m)));
  };
  document.querySelectorAll(".ft-months button").forEach((b) => b.addEventListener("click", () => pick(+b.dataset.m)));
  const now = new Date().getMonth() + 1;
  pick(P.months[now] ? now : +Object.keys(P.months)[0]);

  const gal = photos.map((k) => ({ src: `img/places/${k}.jpg`, alt: cr(k).title, title: cr(k).description || cr(k).title, author: cr(k).author_or_credit, licence: cr(k).licence, source_url: cr(k).source_page_url }));
  document.querySelectorAll("[data-ph]").forEach((im) => im.addEventListener("click", () => window.Gallery.open(gal, Math.max(0, photos.indexOf(im.dataset.ph)))));
})();
