const FLAVORS = [
  { id: "lumen", name: "Bioluminescent Atlas" },
  { id: "notebook", name: "Field Notebook" },
  { id: "openwater", name: "Open Water Light" },
];

const PAGES = [
  { href: "index.html", name: "Home" },
  { href: "explore.html", name: "Globe" },
  { href: "pulse.html", name: "Pulse" },
  { href: "event.html", name: "Event" },
  { href: "stories-index.html", name: "Stories" },
  { href: "stories.html", name: "Story" },
  { href: "atlas.html", name: "Atlas" },
  { href: "place.html", name: "Place" },
  { href: "species.html", name: "Species" },
  { href: "vessels.html", name: "Assets" },
  { href: "ships.html", name: "Ships" },
  { href: "missions.html", name: "Missions" },
  { href: "organizations.html", name: "Organizations" },
  { href: "science.html", name: "Science" },
  { href: "lab.html", name: "Lab" },
  { href: "sources.html", name: "Data" },
];

const NAV = [
  { href: "explore.html", name: "Globe" },
  { href: "pulse.html", name: "Pulse", also: ["event.html"] },
  { href: "stories-index.html", name: "Stories", also: ["stories.html"] },
  { href: "atlas.html", name: "Atlas", also: ["species.html", "vessels.html", "place.html", "missions.html", "organizations.html", "ships.html"] },
  { href: "science.html", name: "Science" },
  { href: "lab.html", name: "Lab" },
  { href: "sources.html", name: "Data" },
];

const BOTTOM = [
  { href: "explore.html", name: "Globe", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" },
  { href: "pulse.html", name: "Pulse", also: ["event.html"], icon: "M3 12h4l2-5 4 10 2-5h6" },
  { href: "stories-index.html", name: "Stories", also: ["stories.html"], icon: "M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4V4Zm4 5h6M9 13h6" },
  { href: "atlas.html", name: "Atlas", also: ["species.html", "vessels.html", "place.html", "missions.html", "organizations.html", "ships.html"], icon: "M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2V6Zm5-2v14m6-12v14" },
  { href: "sources.html", name: "More", also: ["science.html", "lab.html"], icon: "M5 12h.01M12 12h.01M19 12h.01" },
];

const params = new URLSearchParams(location.search);
const current = FLAVORS.some((f) => f.id === params.get("f")) ? params.get("f") : "lumen";
document.documentElement.dataset.f = current;

const here = location.pathname.split("/").pop() || "index.html";

function withFlavor(href, flavor = current) {
  const [path, hash] = href.split("#");
  return `${path}?f=${flavor}${hash ? "#" + hash : ""}`;
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "text") node.textContent = v;
    else if (k === "html") node.innerHTML = v;
    else node.setAttribute(k, v);
  }
  for (const c of children) node.append(c);
  return node;
}

function isHere(item) {
  return item.href === here || (item.also || []).includes(here);
}

function compareBar() {
  const bar = el("div", { class: "mk-bar", role: "region", "aria-label": "Mockup: compare flavors" });
  const flavors = el("div", { class: "mk-group" }, [el("span", { class: "mk-label", text: "Flavor" })]);
  FLAVORS.forEach((f, i) => {
    const a = el("a", { href: withFlavor(here + location.hash, f.id), class: "mk-chip", text: `${i + 1} ${f.name}` });
    if (f.id === current) a.setAttribute("aria-current", "true");
    flavors.append(a);
  });
  const pages = el("div", { class: "mk-group mk-pages" }, [el("span", { class: "mk-label", text: "Page" })]);
  for (const p of PAGES) {
    const a = el("a", { href: withFlavor(p.href), class: "mk-page", text: p.name });
    if (p.href === here) a.setAttribute("aria-current", "page");
    pages.append(a);
  }
  bar.append(pages);
  return bar;
}

function siteHeader() {
  const header = el("header", { class: "site-header" });
  header.append(el("a", { href: withFlavor("index.html"), class: "wordmark", text: "bathys" }));
  const nav = el("nav", { class: "site-nav", "aria-label": "Main" });
  const list = el("ul");
  for (const n of NAV) {
    const a = el("a", { href: withFlavor(n.href), text: n.name });
    if (isHere(n)) a.setAttribute("aria-current", "page");
    list.append(el("li", {}, [a]));
  }
  nav.append(list);
  const search = el("button", { class: "search", type: "button", "aria-label": "Search Bathys" });
  search.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><span class="search-hint">Search</span>';
  header.append(nav, search);
  return header;
}

function bottomBar() {
  const nav = el("nav", { class: "bottom-bar", "aria-label": "Main, mobile" });
  for (const b of BOTTOM) {
    const a = el("a", { href: withFlavor(b.href) });
    a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${b.icon}"/></svg><span>${b.name}</span>`;
    if (isHere(b)) a.setAttribute("aria-current", "page");
    nav.append(a);
  }
  return nav;
}

function siteFooter() {
  const f = el("footer", { class: "site-footer" });
  f.innerHTML = `
    <p class="footer-line">Bathys follows the ocean from the surface to the seabed, with the source of every number.</p>
    <p class="footer-small">Text and illustrations CC BY 4.0 · code MIT · provider data stays with its providers: <a href="${withFlavor("sources.html")}">sources and credits</a> · <a href="${withFlavor("sources.html")}#report">Spot an error?</a></p>
    <p class="footer-small">Mockup. Figures marked <span class="sample">sample</span> are placeholders, not measurements; the globe is our render of open data; other illustrations are generated stand-ins.</p>`;
  return f;
}

function series(n, seed, drift) {
  let x = seed;
  const rand = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  const out = [];
  let v = -0.3;
  for (let i = 0; i < n; i++) {
    v += (rand() - 0.5) * 0.2 + Math.sin(i / 7) * 0.012;
    v *= 0.95;
    out.push(v + i * drift);
  }
  return out;
}

function drawRecord(svg) {
  const w = 600, h = Number(svg.dataset.h || 140), pad = 8;
  const n = Number(svg.dataset.points || 150);
  const data = series(n, Number(svg.dataset.seed || 7), Number(svg.dataset.drift || 0.0065));
  const min = Math.min(...data, -0.7), max = Math.max(...data, 1.1);
  const y = (v) => h - pad - ((v - min) / (max - min)) * (h - pad * 2);
  const x = (i) => (i / (n - 1)) * w;
  const line = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.innerHTML = `<line class="rec-base" x1="0" x2="${w}" y1="${y(0)}" y2="${y(0)}"/>
    <path class="rec-area" d="${line}L${w},${h}L0,${h}Z"/>
    <path class="rec-line" d="${line}"/>
    <circle class="rec-now" cx="${x(n - 1)}" cy="${y(data[n - 1])}" r="4"/>`;
}

function evidence() {
  const drawer = el("aside", { class: "drawer", id: "drawer", "aria-label": "Evidence", hidden: "" });
  drawer.innerHTML = `<div class="drawer-in">
    <button type="button" class="drawer-close" aria-label="Close evidence"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <h2 class="drawer-title">Evidence</h2>
    <ol class="chain">
      <li><span class="chain-k">Claim</span><span class="chain-v" data-claim></span></li>
      <li><span class="chain-k">Observation</span><span class="chain-v mono" data-obs></span></li>
      <li><span class="chain-k">Source</span><span class="chain-v" data-src></span></li>
    </ol>
    <p class="drawer-note">Every claim on Bathys opens to its source like this. <span class="sample">sample</span></p>
  </div>`;
  document.body.append(drawer);
  const open = (btn) => {
    drawer.querySelector("[data-claim]").textContent = btn.dataset.claim || "";
    drawer.querySelector("[data-obs]").textContent = btn.dataset.obs || "";
    drawer.querySelector("[data-src]").textContent = btn.dataset.src || "";
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add("open"));
    drawer.querySelector(".drawer-close").focus();
  };
  const close = () => { drawer.classList.remove("open"); setTimeout(() => (drawer.hidden = true), 300); };
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".ev");
    if (b) { e.preventDefault(); open(b); }
    if (e.target.closest(".drawer-close")) close();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !drawer.hidden) close(); });
}

function reveal() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("[data-reveal]").forEach((n) => { n.classList.add("pre"); io.observe(n); });
}

// The earth as seen from orbit on a clear day (owner, 2026-12-23, option G):
// green pulled toward red turns the stand-in's teal sea blue and its green land
// olive, and blue pushed away from red deepens the sea without tinting sand or
// ice. A CSS filter alone cannot do both, so the pages reference this by id.
function earthFilter() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  svg.innerHTML = '<filter id="earth-clear" color-interpolation-filters="sRGB">' +
    '<feColorMatrix type="matrix" values="1 0 0 0 0  0.4 0.6 0 0 0  -0.3 0 1.3 0 0  0 0 0 1 0"/></filter>';
  return svg;
}

// Globe page: the zoom buttons, "Go below the surface" and the Temperature layer show real renders of prototype 01 (img/, from
// prototypes/01-explorer/harness/mockup_states.cjs). Only what the prototype draws is shown; a layer it does not draw at the
// current height says so instead of showing a picture.
const GLOBE_STATES = [
  { alt: "11,800 km", where: "above the surface", relief: 1 },
  { alt: "700 km", where: "the Azores", relief: 1, img: "img/globe-azores.png", short: "The Azores from 700 km",
    cap: "The Azores from 700 km. Our render: seafloor EMODnet 2024 and GEBCO 2026, land NASA Blue Marble and Sentinel-2." },
  { alt: "30 km", where: "Pico and Faial", relief: 1, img: "img/globe-pico.png", short: "Pico and Faial from 30 km",
    cap: "Pico and Faial from 30 km. Our render: seafloor EMODnet 2024, land Sentinel-2." },
];
const UNDER = { alt: "1,800 m", where: "below the surface", relief: 1, img: "img/globe-under.png", short: "The seafloor seen from 1,800 m down",
  cap: "1,800 m down, south-west of the Azores. Our render of the EMODnet 2024 seafloor; the water is not drawn yet." };
const TEMP = { relief: 5, img: "img/globe-temp.png", short: "Temperature slice at 454 m over the Azores",
  cap: "Temperature at 454 m, 20 Dec 2026, Azores box, 1/12° grid, relief ×5. Generated using E.U. Copernicus Marine Service Information.", legend: "0 °C → 30 °C" };
// Switches whose data the page shows as pins, not as a drawn layer: they need no "not drawn" note.
const PIN_LAYERS = ["Events", "Places", "Research vessels"];

function globeStates() {
  const stage = document.querySelector(".g-stage");
  const wrap = stage && stage.querySelector(".g-wrap");
  if (!wrap) return;
  const view = document.createElement("figure");
  view.className = "g-view"; view.hidden = true;
  view.innerHTML = '<figcaption class="stamp"></figcaption>';
  stage.append(view);
  const alt = document.querySelector(".hud-alt");
  const dive = document.querySelector(".hud-dive");
  const relief = document.querySelector(".hud-relief");
  const labels = [...document.querySelectorAll(".g-layers label")];
  const notes = new Map(labels.map((l) => { const n = document.createElement("p"); n.className = "g-note"; n.hidden = true; l.after(n); return [l, n]; }));
  const name = (l) => l.querySelector("span").textContent.trim();
  const temp = labels.find((l) => name(l) === "Temperature")?.querySelector("input");
  let i = 0, under = false;

  function render() {
    const s = under ? UNDER : GLOBE_STATES[i];
    const showTemp = !under && i === 1 && temp && temp.checked;
    const pic = showTemp ? TEMP : s;
    wrap.hidden = !!pic.img;
    view.hidden = !pic.img;
    if (pic.img) {
      const img = view.querySelector("img") || view.insertBefore(document.createElement("img"), view.firstChild);   // created on first use: no empty img
      img.src = pic.img;
      img.alt = pic.short;
      view.querySelector("figcaption").textContent = pic.cap + (pic.legend ? " Scale " + pic.legend + "." : "");
    }
    for (const [l, n] of notes) {
      const on = l.querySelector("input").checked, nm = name(l);
      let text = "";
      if (on && nm === "Temperature" && !showTemp) {
        text = under ? "Not drawn below the surface yet." : i === 0 ? "Not drawn at this height yet; zoom in once for the Azores box." : "Not drawn at 30 km yet; zoom out once for the Azores box.";
      } else if (on && nm !== "Temperature" && !PIN_LAYERS.includes(nm)) {
        text = "Not drawn in the prototype yet.";
      }
      n.textContent = text; n.hidden = !text;
    }
    if (alt) alt.innerHTML = `${s.alt} <span class="hud-long">· ${s.where}</span>`;
    if (relief && relief.firstChild) {
      relief.firstChild.textContent = `Relief ×${pic.relief} · `;
      const t = relief.querySelector("button");
      if (t) { t.textContent = pic.relief === 1 ? "5×" : "1×"; t.title = `Show relief ×${pic.relief === 1 ? 5 : 1} (not drawn in the mockup)`; }
    }
    if (dive) { dive.firstChild.textContent = under ? "Back to the surface " : "Go below the surface "; dive.classList.toggle("is-up", under); dive.setAttribute("aria-pressed", String(under)); }
  }
  const leave = () => document.querySelector(".g-close")?.click();   // the selected place's panel does not describe a zoomed view
  const zoom = (d) => { under = false; i = Math.max(0, Math.min(i + d, GLOBE_STATES.length - 1)); if (i > 0) leave(); render(); };
  const btn = (label) => document.querySelector(`.hud-ctl button[aria-label="${label}"]`);
  btn("Zoom in")?.addEventListener("click", () => zoom(1));
  btn("Zoom out")?.addEventListener("click", () => zoom(-1));
  btn("Reset view")?.addEventListener("click", () => { under = false; i = 0; render(); });
  dive?.addEventListener("click", () => { under = !under; if (under) leave(); render(); });
  labels.forEach((l) => l.querySelector("input").addEventListener("change", render));
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select")) return;
    if (e.key === "+" || e.key === "=") zoom(1);
    if (e.key === "-") zoom(-1);
    if (e.key === "Escape") document.querySelector(".g-close")?.click();
  });
  render();
}

function init() {
  document.body.prepend(earthFilter());
  document.body.prepend(compareBar());
  const slot = document.querySelector("[data-site-header]");
  if (slot) slot.replaceWith(siteHeader());
  const fslot = document.querySelector("[data-site-footer]");
  if (fslot) fslot.replaceWith(siteFooter());
  document.body.append(bottomBar());
  document.querySelectorAll("a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    if (/^[a-z]+\.html(#.*)?$/.test(href)) a.setAttribute("href", withFlavor(href));
  });
  document.querySelectorAll("svg.record").forEach(drawRecord);
  evidence();
  reveal();
  globeStates();
  const panel = document.getElementById("g-panel");
  const hint = document.querySelector(".g-hint");
  document.querySelectorAll(".g-pin[aria-pressed]").forEach((pin) => {
    pin.addEventListener("click", () => {
      document.querySelectorAll(".g-pin[aria-pressed]").forEach((p) => { p.classList.remove("is-on"); p.setAttribute("aria-pressed", "false"); });
      pin.classList.add("is-on"); pin.setAttribute("aria-pressed", "true");
      if (panel) panel.hidden = pin.getAttribute("aria-controls") !== "g-panel";
      if (hint) { hint.hidden = !panel || !panel.hidden; hint.textContent = panel && panel.hidden ? "This point's page is not in the mockup." : ""; }
    });
  });
  const close = document.querySelector(".g-close");
  if (close && panel) close.addEventListener("click", () => {
    panel.hidden = true;
    document.querySelectorAll(".g-pin[aria-pressed]").forEach((p) => { p.classList.remove("is-on"); p.setAttribute("aria-pressed", "false"); });
    if (hint) { hint.hidden = false; hint.textContent = "Choose a point on the globe to open it."; }
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select")) return;
    const i = FLAVORS.findIndex((f) => f.id === current);
    let next = null;
    if (e.key === "]") next = FLAVORS[(i + 1) % FLAVORS.length];
    if (e.key === "[") next = FLAVORS[(i + FLAVORS.length - 1) % FLAVORS.length];
    if (/^[1-3]$/.test(e.key)) next = FLAVORS[Number(e.key) - 1];
    if (next) location.href = withFlavor(here + location.hash, next.id);
  });
}

init();
