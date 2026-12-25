// Catalogue template (mockup): kind tiles, cards, list and depth views, and a side panel with a direct link (?id=).
// Draws Research assets from assets-data.js; the same template is meant for missions and organizations.
// One template, three catalogues: a page sets window.CATALOG = { items, kinds, noun, depth, self, icons } before this
// script; without it the template draws Research assets.
const C = window.CATALOG || { items: window.ASSETS, kinds: window.KINDS, noun: "research assets", depth: true };
const A = C.items, O = window.ORGS, K = C.kinds, ASSETS = window.ASSETS || [], MISSIONS = window.MISSIONS || [];
const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const STATUS = { active: "Active", retired: "Retired", historic: "Historic", running: "Running", complete: "Completed", unverified: "Status to verify", commissioning: "Installed, not yet lived in" };
const KIND_ICON = {
  ship: '<path d="M6 30h36l-5 8H11z M14 30V20h14v10 M18 20v-6h6v6 M32 30v-6l6-2"/>',
  hov: '<circle cx="24" cy="24" r="10"/><path d="M14 24h-6 M34 24h6 M24 34v6"/><circle cx="24" cy="24" r="3"/>',
  rov: '<rect x="13" y="18" width="22" height="14" rx="2"/><path d="M24 18V6 M13 32l-4 6 M35 32l4 6"/>',
  auv: '<path d="M8 24c0-4 6-7 16-7s16 3 16 7-6 7-16 7-16-3-16-7z M40 24l5-4v8z"/>',
  tow: '<path d="M6 10l14 14"/><rect x="18" y="22" width="24" height="12" rx="2"/><circle cx="26" cy="28" r="2.5"/><circle cx="35" cy="28" r="2.5"/><path d="M22 34v5 M38 34v5"/>',
  habitat: '<path d="M8 32h32 M12 32V22a12 6 0 0 1 24 0v10 M18 32v6 M30 32v6"/><circle cx="20" cy="24" r="2"/><circle cx="28" cy="24" r="2"/>',
};
Object.assign(KIND_ICON, C.icons || {});
let credits = {};
// An entry with no openly licensed photo shows a drawing of its kind, never of the thing itself.
const STAND = { ship: "ship", hov: "hov", rov: "rov", auv: "auv", habitat: "habitat", tow: "tow", exp: "exp", cruise: "exp", prog: "prog" };
// Places and species have no operator: `org` is optional, and an item without one takes a neutral colour and no chip.
const colorOf = (a) => (a.org ? O[a.org].color : "#9db3bf");
const statusChip = (a) => (a.status ? `<span class="cat-status s-${a.status}">${STATUS[a.status]}</span>` : "");
const icon = (k) => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${KIND_ICON[k] || ""}</svg>`;
// The focal point recorded with a picture keeps its subject in view when the frame crops it.
const focal = (c) => Array.isArray(c.focal) && c.focal[0] != null ? ` style="object-position:${Math.round(c.focal[0] * 100)}% ${Math.round(c.focal[1] * 100)}%"` : "";
const pic = (a, cls) => {
  const c = credits[a.pic || a.id];
  if (C.noStand && !(c && c.file)) return `<span class="cat-art ${cls}" style="--org:${colorOf(a)}" role="img" aria-label="No picture of ${esc(a.name)} yet">${icon(a.kind)}</span>`;
  return c && c.file
    ? `<img class="${cls}" src="img/assets/${esc(c.file)}" alt="${esc(a.name)}" loading="lazy"${focal(c)}>`
    : `<img class="${cls} cat-stand" src="img/graphics/kind-${STAND[a.kind] || "org"}.jpg" alt="A drawing of a typical ${esc((K[a.kind] || {}).one || "entry").toLowerCase()}; no photo of ${esc(a.name)} yet" loading="lazy">`;
};
const orgChip = (a) => (a.org ? `<span class="cat-org" style="--org:${O[a.org].color}">${esc(O[a.org].short || O[a.org].name)}</span>` : "");
const verify = (a) => (a.v ? "" : ' <span class="sample">to verify</span>');
const depthTxt = (a) => (a.depth == null ? "—" : `${a.depth.toLocaleString("en-US")} m`);

function card(a) {
  const fig = a.specs.slice(0, 2).map(([k, v]) => `<span><i>${esc(k)}</i>${esc(v)}</span>`).join("");
  return `<button type="button" class="cat-card" data-id="${a.id}" data-kind="${a.kind}" style="--org:${colorOf(a)}">
    ${pic(a, "cat-img")}
    <span class="cat-body">
      <span class="cat-title"><b>${esc(a.name)}</b><em>${esc(a.years || "")}</em></span>
      <span class="cat-chips">${orgChip(a)}${statusChip(a)}<span class="cat-kind">${esc(a.type)}</span></span>
      <span class="cat-figs">${a.depth != null ? `<span><i>Depth</i>${depthTxt(a)}</span>` : ""}${fig}</span>
      <span class="cat-curio">${esc(a.curio)}</span>
    </span>
  </button>`;
}

function tiles() {
  const box = $(".cat-tiles");
  // "All" shows four pictures, one from each of the first kinds that has one; a kind with no entries gets no tile.
  const withPic = (a) => credits[a.pic || a.id] && credits[a.pic || a.id].file;
  const four = Object.keys(K).map((k) => A.find((a) => a.kind === k && withPic(a))).filter(Boolean).concat(A.filter(withPic)).filter((a, i, l) => l.findIndex((b) => (b.pic || b.id) === (a.pic || a.id)) === i).slice(0, 4);
  const all = `<button type="button" class="cat-tile is-on" data-k="all">${four.length ? `<span class="ct-img ct-mosaic">${four.map((a) => `<img src="img/assets/${esc(credits[a.pic || a.id].file)}" alt="" loading="lazy">`).join("")}</span>` : ""}<span class="ct-name">All</span><span class="ct-n">${A.length}</span></button>`;
  box.innerHTML = all + Object.entries(K).filter(([k]) => A.some((a) => a.kind === k)).map(([k, v]) => {
    const items = A.filter((a) => a.kind === k);
    const lead = items.find((a) => credits[a.id] && credits[a.id].file) || items[0];
    const dots = items.map((a) => `<i style="background:${colorOf(a)}"></i>`).join("");
    return `<button type="button" class="cat-tile" data-k="${k}">${pic(lead, "ct-img")}<span class="ct-name">${esc(v.name)}</span><span class="ct-n">${items.length}<span class="ct-dots">${dots}</span></span></button>`;
  }).join("");
  box.querySelectorAll(".cat-tile").forEach((b) => b.addEventListener("click", () => {
    box.querySelectorAll(".cat-tile").forEach((x) => x.classList.toggle("is-on", x === b));
    filter(b.dataset.k);
  }));
}

function filter(k) {
  let n = 0;
  document.querySelectorAll("[data-kind]").forEach((el) => { const on = k === "all" || el.dataset.kind === k; el.hidden = !on; if (on && el.classList.contains("cat-card")) n++; });
  $(".cat-count b").textContent = n;
  $(".cat-count span").textContent = k === "all" ? C.noun : K[k].name.toLowerCase();
}

function listView() {
  if (!$(".cat-list tbody")) return;
  $(".cat-list tbody").innerHTML = A.map((a) => `<tr data-kind="${a.kind}"><td><a href="?id=${a.id}" data-open="${a.id}">${esc(a.name)}</a></td><td>${esc(a.type)}</td><td>${orgChip(a)}</td><td class="mono">${esc(a.years)}</td><td class="mono">${depthTxt(a)}</td><td><span class="cat-status s-${a.status}">${STATUS[a.status]}</span></td></tr>`).join("");
}

function depthView() {
  if (!C.depth) { document.querySelector('[data-view="depth"]')?.remove(); document.querySelector(".cat-depth")?.remove(); document.querySelectorAll(".cat-list th, .cat-list td").forEach((x) => { if (x.cellIndex === 4) x.remove(); }); return; }
  const y = (d) => Math.sqrt(d / 11000) * 100;
  const ticks = [0, 200, 1000, 4000, 11000].map((d) => `<span class="dl-tick" style="--y:${y(d)}%">${d.toLocaleString("en-US")} m</span>`).join("");
  const marks = A.filter((a) => a.depth != null).map((a) => `<button type="button" class="dl-mark" data-open="${a.id}" data-kind="${a.kind}" style="--y:${y(a.depth)}%;--org:${colorOf(a)}" title="${esc(a.name)}, ${depthTxt(a)} ${esc(a.depthNote || "")}"><i></i><span>${esc(a.name)}</span></button>`).join("");
  $(".cat-depth .dl-col").innerHTML = ticks + marks;
}

// Side panel
// "Here today": the rows a route answers at run time. `?state=loading` and `?state=down` draw the two states that
// matter for a block that is not in the page when it arrives.
function todayBlock(a) {
  if (!a.today) return "";
  const st = new URLSearchParams(location.search).get("state");
  const rows = st === "loading" ? a.today.map(([k]) => `<div class="is-loading"><dt>${esc(k)}</dt><dd><i></i></dd></div>`).join("")
    : st === "down" ? "" : a.today.map(([k, v, stamp, mark]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}${mark === "sample" ? ' <span class="sample">sample</span>' : ""}<span class="stamp">${mark === "flag" ? "" : '<b class="st st-current">current</b> '}${esc(stamp)}</span></dd></div>`).join("");
  const rec = a.records && !st ? `<div><dt>${esc(a.records[0])}</dt><dd>${esc(a.records[1])}<span class="stamp">${esc(a.records[2])}</span></dd></div>` : "";
  return `<h3>Here today</h3>${st === "down" ? `<p class="cp-down"><b class="st st-down">unavailable</b> Today's values are not available right now. The rest of this entry does not depend on them.</p>` : `<dl class="cp-today"${st === "loading" ? ' aria-busy="true"' : ""}>${rows}${rec}</dl>`}`;
}

function open(id, push = true) {
  const a = A.find((x) => x.id === id);
  if (!a) return;
  const p = $(".cat-panel"), c = credits[a.pic || a.id] || {};
  // One row of three tiles, the same three for every asset: depth, built, in service. The rest go to the data tab.
  const tile = ([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`;
  const depthTile = a.depth != null ? [["Depth", `${depthTxt(a)}${a.depthNote ? " " + a.depthNote : ""}`]] : [];
  const yrs = String(a.years || ""), service = a.service || (/^\d{4}–$/.test(yrs) ? `since ${yrs.slice(0, 4)}` : yrs);
  const dup = /^(rated|depth|deepest|deepest sounding|in service|in water|years|owner|operator|run by|built)$/i;
  const std = ASSETS.includes(a)
    ? [...depthTile, ...a.specs.filter(([k]) => /^built$/i.test(k)), ...(service ? [[a.serviceLabel || "In service", `${service}${O[a.org].short || O[a.org].name ? " · " + (O[a.org].short || O[a.org].name) : ""}`]] : [])]
    : a.specs.slice(0, 3);
  const rest = ASSETS.includes(a) ? a.specs.filter(([k]) => !dup.test(k)) : a.specs.slice(3).concat(a.runBy ? [["Run by", a.runBy]] : []);
  const top = std.concat(rest).slice(0, 3), more = std.concat(rest).slice(3);
  const tiles = top.map(tile).join("");
  const about = (a.about || [a.lede]).map((p) => `<p class="cp-lede">${esc(p)}</p>`).join("");
  const g = a.depth == null ? "" : `<div class="cp-gauge"><span class="cpg-bar"><i style="--y:${Math.sqrt(a.depth / 11000) * 100}%"></i></span><span class="cpg-txt"><b>${depthTxt(a)}</b> ${esc(a.depthNote || "")}${a.dived ? " (a single dive)" : ""}${verify(a)}</span></div>`;
  const mine = C.self ? MISSIONS.filter((m) => m.org === a.id || (m.orgs || []).includes(a.id)) : [];
  // Cross-links by id: the missions that list this asset, the ship it rides on, and what it carries.
  const chip = (x, note) => { const cr = credits[x.id]; return `<a class="cp-asset" href="vessels.html?id=${x.id}">${cr && cr.file ? `<img src="img/assets/${esc(cr.file)}" alt="" loading="lazy">` : `<span class="cp-asset-art">${icon(x.kind)}</span>`}<b>${esc(x.name)}</b><span>${esc(note || x.type)}</span></a>`; };
  const isAsset = ASSETS.includes(a), flown = isAsset ? MISSIONS.filter((m) => (m.assets || []).includes(a.id)) : [];
  const host = isAsset && a.aboard ? ASSETS.find((x) => x.id === a.aboard) : null, carried = isAsset ? ASSETS.filter((x) => x.aboard === a.id) : [];
  const mrow = (m) => { const cr = credits[m.pic]; return `<a class="cp-mrow" href="missions.html?id=${m.id}">${cr && cr.file ? `<img src="img/assets/${esc(cr.file)}" alt="" loading="lazy">` : `<span class="cp-asset-art">${icon(m.kind)}</span>`}<span><b>${esc(m.name)}</b><em>${esc(m.type)} · ${esc(m.years)}</em><i>${esc(m.curio)}</i></span></a>`; };
  const linked = [...flown, ...mine], loose = (a.missions || []).filter((m) => !linked.some((f) => f.name === m));
  const ms = linked.map(mrow).join("") + loose.map((m) => `<div class="cp-mrow cp-mrow-plain"><span><b>${esc(m)}</b><em>No entry in the catalogue yet</em></span></div>`).join("");
  const nMs = linked.length + loose.length;
  // Assets as photo chips: a mission's own list, or everything an organization runs.
  const fleet = (C.self ? ASSETS.filter((x) => x.org === a.id) : (a.assets || []).map((i) => ASSETS.find((x) => x.id === i)).filter(Boolean));
  // Pictures: this entry's photo, then the photos of what it is linked to, each with its credit; a click opens it large.
  const shot = (x, note) => { const cr = credits[x.pic || x.id]; return cr && cr.file ? [{ src: "img/assets/" + cr.file, alt: x.name, title: note ? `${x.name} (${note})` : x.name, author: cr.author_or_credit, licence: cr.licence, source_url: cr.source_page_url }] : []; };
  // The entry's own further pictures (its `gallery` names credit records), then what it is linked to. Five items at most, a video included.
  const own = (a.gallery || []).map((k) => credits[k]).filter((cr) => cr && cr.file).map((cr) => ({ src: "img/assets/" + cr.file, alt: cr.caption || a.name, title: cr.caption || a.name, author: cr.author_or_credit, licence: cr.licence, source_url: cr.source_page_url }));
  const pix = [...shot(a), ...own, ...(host ? shot(host, "its support ship") : []), ...carried.flatMap((x) => shot(x, "carried aboard")), ...fleet.filter((x) => (x.pic || x.id) !== (a.pic || a.id)).flatMap((x) => shot(x))]
    .filter((v, k, all) => all.findIndex((w) => w.src === v.src) === k).slice(0, (a.videos || []).length ? 4 : 5)
    .concat((a.videos || []).map((v) => ({ video: true, embed: v.embed || "", src: v.poster ? "img/assets/" + v.poster : (credits[a.pic || a.id] || {}).file ? "img/assets/" + credits[a.pic || a.id].file : "", alt: v.title, title: v.title, author: v.credit, licence: v.licence, source_url: v.source, sample: !!v.sample })));
  const fl = fleet.map((x) => { const cr = credits[x.id]; return `<a class="cp-asset" href="vessels.html?id=${x.id}">${cr && cr.file ? `<img src="img/assets/${esc(cr.file)}" alt="" loading="lazy">` : `<span class="cp-asset-art">${icon(x.kind)}</span>`}<b>${esc(x.name)}</b><span>${esc(x.type)}</span></a>`; }).join("") + (a.assetsNote ? `<p class="stamp">${esc(a.assetsNote)}</p>` : "");
  const reads = (a.articles || []).map(([i, t]) => `<a class="cp-link" href="migration.html?id=${esc(i)}">Feature article: ${esc(t)} →</a>`).join("");
  p.innerHTML = `<div class="cp-head" style="--org:${colorOf(a)}">
      <span class="cat-chips">${C.self || !a.org ? orgChip(a) : `<a class="cat-org cp-orglink" href="organizations.html?id=${a.org}" style="--org:${O[a.org].color}" title="${esc(O[a.org].name)}">${esc(O[a.org].short || O[a.org].name)}</a>`}${statusChip(a)}<span class="cat-kind">${esc(a.type)}</span></span>
      <button type="button" class="cp-close" aria-label="Close">×</button>
      <h2>${esc(a.name)}</h2><p class="cp-curio">${esc(a.curio)}${verify(a)}${a.sample ? ' <span class="sample">sample</span>' : ""}</p>
    </div>
    <figure class="cp-fig">${pic(a, "cp-img")}<figcaption class="stamp">${c.file ? `${esc(c.author_or_credit || "")} · ${esc(c.licence || "")}` : C.noStand ? "No picture yet" : `Bathys illustration · a typical ${esc((K[a.kind] || {}).one || "entry").toLowerCase()}, not ${esc(a.name)} · no openly licensed photo yet`}</figcaption></figure>
    <div class="cp-tabs" role="tablist"><button role="tab" aria-selected="true" data-t="ov">Overview</button>${a.story ? '<button role="tab" aria-selected="false" data-t="story">Story</button>' : ""}${nMs ? `<button role="tab" aria-selected="false" data-t="ms">Missions <span class="cp-n">${nMs}</span></button>` : ""}${a.timeline ? '<button role="tab" aria-selected="false" data-t="time">Timeline</button>' : ""}<button role="tab" aria-selected="false" data-t="pics">Pictures${pix.length ? ` <span class="cp-n">${pix.length}</span>` : ""}</button><button role="tab" aria-selected="false" data-t="data">Data</button><button role="tab" aria-selected="false" data-t="src">Sources</button></div>
    <section data-tab="ov"><dl class="cp-specs">${tiles}</dl>${about}${todayBlock(a)}
      ${reads ? `<h3>Read</h3><div class="cp-links">${reads}</div>` : ""}
      ${fl ? `<h3>${C.self ? "Runs" : "Assets"}</h3><div class="cp-fleet">${fl}</div>` : ""}
      ${host ? `<h3>Aboard</h3><div class="cp-fleet">${chip(host, a.aboardNote || "its support ship")}</div>` : ""}
      ${carried.length ? `<h3>Carries</h3><div class="cp-fleet">${carried.map((x) => chip(x)).join("")}</div>` : ""}
      ${a.track ? `<h3>Where it has been</h3><img class="cp-track" src="img/globe-real.png" alt="The globe with a sample cruise track"><p class="stamp">Track: sample · Our render</p>` : ""}</section>
    ${a.story ? `<section data-tab="story" hidden>${a.story.art ? `<figure class="cp-story-art"><img src="${esc(a.story.art[0])}" alt="${esc(a.story.art[1])}" loading="lazy"><figcaption class="stamp">${esc(a.story.art[2])}</figcaption></figure>` : ""}
      <ol class="cp-beats">${a.story.beats.map(([w, t, x]) => `<li><span class="mono">${esc(w)}</span><b>${esc(t)}</b><p>${esc(x)}</p></li>`).join("")}</ol>${a.story.note ? `<p class="stamp">${esc(a.story.note)}</p>` : ""}</section>` : ""}
    ${nMs ? `<section data-tab="ms" hidden><div class="cp-mlist">${ms}</div></section>` : ""}
    ${a.timeline ? `<section data-tab="time" hidden><ol class="cp-beats cp-time">${a.timeline.map(([y, t, m]) => `<li><span class="mono">${esc(y)}</span><p>${esc(t)}${m ? ` <span class="sample">${esc(m)}</span>` : ""}</p></li>`).join("")}</ol><p class="stamp cp-ref">Dated entries of this place: events from the data and missions from their entries.</p></section>` : ""}
    <section data-tab="pics" hidden>${pix.length ? `<div class="cp-gal">${pix.map((x, k) => `<button type="button" data-pix="${k}" class="${x.video ? "is-video" : ""}" aria-current="${k === 0}" aria-label="${x.video ? "Play" : "Show"} ${esc(x.title)}"><img src="${esc(x.src)}" alt="" loading="lazy">${x.video ? '<span class="cp-play" aria-hidden="true">▶</span>' : ""}</button>`).join("")}</div>` : `<p class="stamp cp-ref">No openly licensed picture yet.</p>`}</section>
    <section data-tab="data" hidden><table class="cp-table"><tbody>${std.concat(rest).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table></section>
    <section data-tab="src" hidden>${(a.links || []).length ? `<h3>Go to the original</h3><ul class="cp-out">${a.links.map(([l, u, k]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer external" hreflang="en">${esc(l)} ↗</a><span class="stamp">${esc(new URL(u).host)} · ${esc(k)} · en</span></li>`).join("")}</ul>` : ""}<p class="stamp cp-ref">${a.v ? C.sourceNote || "Facts read on the operator's own pages and the NERC platform register; see the research note on research ships." : C.unverifiedNote || "Facts as commonly published; each still to check against the operator's page."}</p><p class="stamp cp-ref"><a href="library.html">Every link we point to</a> · <a href="credits.html">Credits</a></p></section>`;
  p.hidden = false; $(".cat-scrim").hidden = false; document.body.classList.add("cat-open");
  // The hero is the gallery's current picture: a thumbnail in the Pictures tab puts its picture there, with its
  // credit; a click on the hero opens it large.
  let cur = 0;
  const ph = p.querySelector(".cp-fig .cp-img"), cap = p.querySelector(".cp-fig figcaption");
  const fig = p.querySelector(".cp-fig");
  const show = (k) => { cur = k; const x = pix[k];
    // A video plays in the hero's place. Its player is loaded only now, on the reader's click, from the privacy-enhanced
    // address; a sample has no video behind it yet.
    fig.querySelector(".cp-video")?.remove(); ph.hidden = !!x.video;
    if (x.video) ph.insertAdjacentHTML("afterend", x.embed ? `<div class="cp-video"><iframe src="${esc(x.embed)}" title="${esc(x.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : `<div class="cp-video cp-video-empty"><span class="cp-play" aria-hidden="true">▶</span><p>The video plays here.<br><span class="sample">sample</span> No video has been chosen for this entry yet.</p></div>`);
    ph.src = x.src; ph.alt = x.alt; cap.textContent = `${x.title !== a.name ? x.title + " · " : ""}${x.author || ""} · ${x.licence || ""}`;
    p.querySelectorAll("[data-pix]").forEach((b) => b.setAttribute("aria-current", String(+b.dataset.pix === k))); };
  if (ph && ph.tagName === "IMG" && pix.length) {
    ph.classList.add("cp-zoomable"); ph.tabIndex = 0; ph.setAttribute("role", "button"); ph.setAttribute("aria-label", "Open the picture large");
    const go = () => window.Gallery.open(pix, cur, { onClose: () => ph.focus() });
    ph.addEventListener("click", go); ph.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  }
  p.querySelector(".cp-close").addEventListener("click", close);
  p.querySelectorAll("[data-pix]").forEach((b) => b.addEventListener("click", () => { show(+b.dataset.pix); p.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }));
  p.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => {
    p.querySelectorAll("[data-t]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    p.querySelectorAll("[data-tab]").forEach((s) => { s.hidden = s.dataset.tab !== b.dataset.t; });
  }));
  document.querySelectorAll(".cat-card").forEach((x) => x.classList.toggle("is-sel", x.dataset.id === id));
  if (push) { const u = new URL(location.href); u.searchParams.set("id", id); history.replaceState(null, "", u); }
  if (EMBED) parent.postMessage("atlas-ready", "*");
  p.querySelector(".cp-close").focus();
}
function galleryItems() {
  return A.filter((x) => credits[x.id] && credits[x.id].file).map((x) => {
    const c = credits[x.id];
    return { id: x.id, src: "img/assets/" + c.file, alt: x.name, title: x.name, author: c.author_or_credit, licence: c.licence, source_url: c.source_page_url };
  });
}
function openGallery(id, n) {
  const list = galleryItems();
  const k = n != null ? n : Math.max(0, list.findIndex((x) => x.id === id));
  window.Gallery.open(list, k, { onClose: () => $(".cat-panel .cp-close")?.focus() });
}

const EMBED = new URLSearchParams(location.search).get("embed") === "1";
if (EMBED) { document.documentElement.classList.add("embed"); const b = document.createElement("base"); b.target = "_top"; document.head.append(b); }
function close() {
  if (EMBED) { parent.postMessage("atlas-close", "*"); return; }
  $(".cat-panel").hidden = true; $(".cat-scrim").hidden = true; document.body.classList.remove("cat-open");
  const u = new URL(location.href); u.searchParams.delete("id"); history.replaceState(null, "", u);
  document.querySelectorAll(".cat-card.is-sel").forEach((x) => { x.classList.remove("is-sel"); x.focus(); });
}

async function init() {
  try { credits = await (await fetch("img/assets/credits.json")).json(); } catch { credits = {}; }
  Object.assign(credits, C.credits || {});
  $(".cat-grid").innerHTML = A.map(card).join("");
  tiles(); listView(); depthView(); filter("all");
  document.addEventListener("click", (e) => {
    const c = e.target.closest(".cat-card, [data-open]");
    if (c) { e.preventDefault(); open(c.dataset.id || c.dataset.open); }
  });
  $(".cat-scrim").addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$(".cat-panel").hidden && !document.body.classList.contains("gal-open")) close(); });
  document.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-view]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelectorAll("[data-pane]").forEach((p) => { p.hidden = p.dataset.pane !== b.dataset.view; });
  }));
  const q = new URL(location.href).searchParams, id = q.get("id"), img = parseInt(q.get("img") || "", 10);
  if (id) open(id, false);
  if (img > 0) openGallery(id, img - 1);
}
init();
