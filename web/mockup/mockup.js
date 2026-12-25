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
  { href: "migration.html?id=sardine-run", name: "Feature" },
  { href: "stories.html", name: "Story" },
  { href: "atlas.html", name: "Atlas" },
  { href: "place.html", name: "Place" },
  { href: "places.html", name: "Places" },
  { href: "species.html", name: "Species" },
  { href: "vessels.html", name: "Assets" },
  { href: "ships.html", name: "Ships" },
  { href: "missions.html", name: "Missions" },
  { href: "organizations.html", name: "Organizations" },
  { href: "science.html", name: "Science" },
  { href: "science-section.html?id=temperature", name: "Science section" },
  { href: "science-article.html?id=heatwaves", name: "Science article" },
  { href: "uses.html", name: "Map uses" },
  { href: "sources.html", name: "Data" },
  { href: "credits.html", name: "Credits" },
  { href: "colophon.html", name: "Colophon" },
  { href: "library.html", name: "Library" },
];

const NAV = [
  { href: "explore.html", name: "Globe" },
  { href: "pulse.html", name: "Pulse", also: ["event.html"] },
  { href: "stories-index.html", name: "Stories", also: ["stories.html"] },
  { href: "atlas.html", name: "Atlas", also: ["species.html", "vessels.html", "place.html", "places.html", "missions.html", "organizations.html", "ships.html"] },
  { href: "science.html", name: "Science", also: ["science-section.html", "science-article.html"] },
  { href: "sources.html", name: "Data" },
];

const BOTTOM = [
  { href: "explore.html", name: "Globe", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" },
  { href: "pulse.html", name: "Pulse", also: ["event.html"], icon: "M3 12h4l2-5 4 10 2-5h6" },
  { href: "stories-index.html", name: "Stories", also: ["stories.html"], icon: "M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4V4Zm4 5h6M9 13h6" },
  { href: "atlas.html", name: "Atlas", also: ["species.html", "vessels.html", "place.html", "places.html", "missions.html", "organizations.html", "ships.html"], icon: "M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2V6Zm5-2v14m6-12v14" },
  { more: [["science.html", "Science", "Science sections, science articles, the glossary"], ["sources.html", "Sources and credits", "Where every number and picture comes from"]],
    name: "More", also: ["science.html", "science-section.html", "science-article.html", "sources.html", "credits.html", "colophon.html", "library.html"], icon: "M5 12h.01M12 12h.01M19 12h.01" },
];

const params = new URLSearchParams(location.search);
const current = FLAVORS.some((f) => f.id === params.get("f")) ? params.get("f") : "lumen";
document.documentElement.dataset.f = current;

// The Science Lens is carried in the address, never stored: a link keeps it on, a reload keeps it on.
let lensOn = params.get("lens") === "on";

const here = location.pathname.split("/").pop() || "index.html";

function withFlavor(href, flavor = current) {
  const [path, hash] = href.split("#");
  return `${path}?f=${flavor}${lensOn ? "&lens=on" : ""}${hash ? "#" + hash : ""}`;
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
  const lens = el("button", { class: "lens-btn", type: "button", "aria-pressed": String(lensOn), "aria-label": "Science Lens: the science behind what is on this page" });
  lens.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3"/></svg><span class="lens-hint">Lens</span>';
  header.append(nav, lens, search);
  // No language button in V1 (D26): it returns with the first translated language. The picker's code stays below.
  return header;
}

function bottomBar() {
  const nav = el("nav", { class: "bottom-bar", "aria-label": "Main, mobile" });
  for (const b of BOTTOM) {
    const a = b.more ? el("button", { type: "button", "aria-haspopup": "true", "aria-expanded": "false" }) : el("a", { href: withFlavor(b.href) });
    a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${b.icon}"/></svg><span>${b.name}</span>`;
    if (b.more ? b.also.includes(here) : isHere(b)) a.setAttribute("aria-current", "page");
    nav.append(a);
    if (b.more) {
      const sheet = el("div", { class: "more-sheet", hidden: "" });
      const ul = el("ul", { role: "list" });
      for (const [href, name, what] of b.more) {
        const l = el("a", { href: withFlavor(href) }, [el("b", { text: name }), el("span", { text: what })]);
        if (href === here) l.setAttribute("aria-current", "page");
        ul.append(el("li", {}, [l]));
      }
      sheet.append(ul);
      const set = (open) => { sheet.hidden = !open; a.setAttribute("aria-expanded", String(open)); };
      a.addEventListener("click", () => { set(sheet.hidden); if (!sheet.hidden) sheet.querySelector("a").focus(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) { set(false); a.focus(); } });
      document.addEventListener("click", (e) => { if (!sheet.hidden && !sheet.contains(e.target) && !a.contains(e.target)) set(false); });
      document.body.append(sheet);
    }
  }
  return nav;
}

function siteFooter() {
  const f = el("footer", { class: "site-footer" });
  f.innerHTML = `
    <p class="footer-line">Bathys follows the ocean from the surface to the seabed, with the source of every number.</p>
    <p class="footer-small">Text and illustrations CC BY 4.0 · code MIT · provider data stays with its providers: <a href="${withFlavor("sources.html")}">sources and credits</a></p>
    <p class="footer-small footer-prov"><a href="${withFlavor("credits.html")}">Credits</a> · <a href="${withFlavor("colophon.html")}">Colophon</a> · <a href="${withFlavor("library.html")}">Library</a></p>
    <p class="footer-small">Mockup. Figures marked <span class="sample">sample</span> are placeholders, not measurements; the globe is our render of open data; other illustrations are stand-ins.</p>`;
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
const UNDER = { alt: "1,800 m", where: "below the surface", relief: 1, img: "img/uc/globe-column.svg", short: "The water column under you, 1,800 m down",
  cap: "1,800 m down, south-west of the Azores (29.0° W, 36.3° N): temperature from the surface to the seabed, 19.4 °C at the top, 4.0 °C where you are, seabed at 3,494 m. Model analysis of 20 Dec 2026, 44 levels; seabed GEBCO 2026. Generated using E.U. Copernicus Marine Service Information." };
const TEMP = { relief: 5, img: "img/globe-temp.png", short: "Temperature slice at 454 m over the Azores",
  cap: "Temperature at 454 m, 20 Dec 2026, Azores box, 1/12° grid, relief ×5. Generated using E.U. Copernicus Marine Service Information.", legend: "0 °C → 30 °C" };
// Switches whose data the page shows as pins, not as a drawn layer: they need no "not drawn" note.
const PIN_LAYERS = ["Events", "Places", "Research vessels", "A wreck, a reef, sharks, a migration, a vent, the deepest place, two seas, the ocean now, an instrument, an organization"];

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

// Glossary on Science: ocean terms from the canonical glossary (docs/concept/BA-00-introduction.md §7), internal notes removed.
const GLOSSARY = [{"id": "gl-abyssal-plain", "t": "Abyssal plain", "d": "The flat, sediment-covered floor of the deep ocean, mostly 3,000 to 6,000 m down. With the hills around them, these plains make up much of the deep seafloor.", "s": ""}, {"id": "gl-abyssal-zone", "t": "Abyssal zone", "d": "The depth zone from 4,000 to 6,000 m: near-freezing, high pressure, no sunlight. Sea cucumbers and brittle stars live on its floor, fed largely by marine snow.", "s": "depth zone, hadal zone, marine snow"}, {"id": "gl-anomaly", "t": "Anomaly (temperature)", "d": "The difference between a measured value and its long-term average for the same place and day of year (the climatology). Bathys always names the climatology an anomaly is measured against.", "s": "climatology, marine heatwave"}, {"id": "gl-argo-program", "t": "Argo program", "d": "Approximately 4,000 autonomous profiling floats distributed across the global ocean. Each dives to 2,000m, collects temperature and salinity profiles, surfaces to transmit data via satellite, repeats every 10 days. 30+ contributing nations.", "s": ""}, {"id": "gl-auv", "t": "AUV (Autonomous Underwater Vehicle)", "d": "An unmanned underwater vehicle following a pre-programmed mission. Examples: Sentry (WHOI), Autosub (NOC). Contrast with ROV, HOV.", "s": ""}, {"id": "gl-baseline", "t": "Baseline", "d": "The reference a value is compared with, always named where it is shown. Temperature anomalies use OISST's 1971–2000; heatwaves use 1982–2011 or 1991–2020; Coral Reef Watch uses its own.", "s": "climatology"}, {"id": "gl-bathymetry", "t": "Bathymetry", "d": "The measurement of ocean depth and mapping of the seafloor. Bathymetric data in Bathys comes from GEBCO and, in European and nearby seas, EMODnet.", "s": ""}, {"id": "gl-bathypelagic-zone", "t": "Bathypelagic zone", "d": "The ocean depth zone from 1,000m to 4,000m. The midnight zone. No sunlight. Bioluminescence is the primary light source. Anglerfish, dragonfish, giant squid.", "s": "depth zone"}, {"id": "gl-biological-pump", "t": "Biological pump", "d": "The process by which carbon transfers from the ocean surface to the deep ocean via sinking organic matter. One of the most important climate-regulating mechanisms on Earth.", "s": ""}, {"id": "gl-bioluminescence", "t": "Bioluminescence", "d": "Light made by living things through a chemical reaction. Off California, about three quarters of the animals whose kind could be judged, drifting or swimming from the surface to 3,900 m, can or probably can make it.", "s": ""}, {"id": "gl-bleaching-alert", "t": "Bleaching alert", "d": "A NOAA Coral Reef Watch alert level for a reef, set from current heat stress and degree heating weeks.", "s": ""}, {"id": "gl-chemosynthesis", "t": "Chemosynthesis", "d": "Biological production of organic compounds using chemical energy rather than light. The basis of life at hydrothermal vents and cold seeps. Known since the 1880s; in 1977 whole communities living on it were found at vents.", "s": ""}, {"id": "gl-climatology", "t": "Climatology", "d": "A long-term average (typically 30 years) of an ocean variable for each place and day of year, over the years of a baseline. The anomaly maps and the two heatwave detections each use their own, and each is named.", "s": ""}, {"id": "gl-cmems", "t": "CMEMS (Copernicus Marine Environment Monitoring Service)", "d": "European ocean data service providing currents, temperature, salinity, chlorophyll, sea level.", "s": ""}, {"id": "gl-cold-seep", "t": "Cold seep", "d": "Seafloor environment where hydrocarbon-rich fluid seeps through sediment, supporting chemosynthetic communities. Parallel ecosystem to hydrothermal vents.", "s": ""}, {"id": "gl-coral-triangle", "t": "Coral Triangle", "d": "Tropical Indo-Pacific region covering Indonesia, Malaysia, Philippines, Papua New Guinea, Timor-Leste, Solomon Islands. Over 75% of all known coral species and 3,000+ fish species. The most biodiverse marine region on Earth.", "s": ""}, {"id": "gl-depth-zone", "t": "Depth zone", "d": "One of five standard ocean depth classifications: epipelagic, mesopelagic, bathypelagic, abyssal, hadal. See individual entries.", "s": ""}, {"id": "gl-dhw", "t": "DHW (degree heating weeks)", "d": "Coral Reef Watch's accumulated heat-stress measure for a reef.", "s": ""}, {"id": "gl-edna", "t": "eDNA (Environmental DNA)", "d": "Genetic material taken from water, sediment or air rather than from an organism. It can show many species that are present without catching any, though not all.", "s": ""}, {"id": "gl-endemic", "t": "Endemic", "d": "A species found naturally only in one specific location. The Galápagos Marine Reserve has 18.2% endemic marine species. Shown with a gold badge on Atlas species pages.", "s": ""}, {"id": "gl-epipelagic-zone", "t": "Epipelagic zone", "d": "The ocean depth zone 0–200m. The sunlit zone. Where almost all marine photosynthesis occurs. Home to coral reefs, most commercial fish, and the phytoplankton producing half of Earth's oxygen.", "s": ""}, {"id": "gl-gebco", "t": "GEBCO (General Bathymetric Chart of the Oceans)", "d": "The international authority for ocean bathymetric mapping. Produces the global seafloor elevation model at 15 arc-second resolution. Data backbone of the Bathys globe.", "s": ""}, {"id": "gl-hadal-zone", "t": "Hadal zone", "d": "The ocean depth zone below 6,000m. Found only in ocean trenches. Extreme pressure, cold, total darkness. Amphipods, snailfish, foraminifera, xenophyophores. Named after Hades, the Greek god of the underworld.", "s": ""}, {"id": "gl-hov", "t": "HOV (Human-Occupied Vehicle)", "d": "A crewed submersible for deep-sea research. Examples: Alvin, Nautile, Shinkai 6500, Fendouzhe, Bakunawa (formerly Limiting Factor).", "s": ""}, {"id": "gl-hydrothermal-vent", "t": "Hydrothermal vent", "d": "A seafloor fissure from which geothermally heated water emerges. Black smokers (sulfide-rich, up to 400°C) and white smokers. Home to ecosystems fed by chemical energy rather than sunlight. Discovered 1977, with Alvin.", "s": ""}, {"id": "gl-iucn-red-list", "t": "IUCN Red List", "d": "Global assessment of species conservation status. Categories from Least Concern through Extinct. Used in every Bathys species card.", "s": ""}, {"id": "gl-marine-heatwave", "t": "Marine heatwave", "d": "A period when ocean temperature stays unusually warm for its place and season for several days or more. Bathys states the definition it uses when it labels one.", "s": ""}, {"id": "gl-marine-snow", "t": "Marine snow", "d": "The continuous shower of mostly organic material falling from upper ocean to deep seafloor. Primary food source for deep-sea benthic communities. A major vector of the biological pump.", "s": ""}, {"id": "gl-mesopelagic-zone", "t": "Mesopelagic zone", "d": "The ocean depth zone 200m–1,000m. The twilight zone. Home of the deep scattering layer, animals that rise at night to feed; important in carrying carbon downwards, and still little known.", "s": ""}, {"id": "gl-mpa", "t": "MPA (Marine Protected Area)", "d": "A geographically defined marine space managed for conservation. About 10 % of the ocean is in protected or conserved areas (Protected Planet, April 2026). Target: 30 % by 2030.", "s": ""}, {"id": "gl-obis", "t": "OBIS (Ocean Biodiversity Information System)", "d": "Primary global database for marine species occurrence records. 100M+ records, 160,000+ species. Used in Bathys species cards for occurrence distribution maps.", "s": ""}, {"id": "gl-oisst", "t": "OISST", "d": "NOAA's Optimum Interpolation Sea Surface Temperature: daily, global, 0.25° resolution, since September 1981.", "s": ""}, {"id": "gl-pelagic", "t": "Pelagic", "d": "Of or relating to the open ocean water column. The pelagic zones — epipelagic through hadal — are the primary depth classification system used in Bathys.", "s": ""}, {"id": "gl-phytoplankton", "t": "Phytoplankton", "d": "Microscopic drifting photosynthetic organisms of the sunlit ocean. They make most of the ocean's share, about half, of Earth's yearly oxygen. Base of most marine food webs.", "s": ""}, {"id": "gl-rov", "t": "ROV (Remotely Operated Vehicle)", "d": "An unmanned underwater vehicle tethered to a surface ship. Primary tool for deep-sea exploration and sampling. Examples: Jason (WHOI), Hercules (OET), SuBastian (Schmidt), VICTOR 6000 (Ifremer).", "s": ""}, {"id": "gl-sofar-channel", "t": "SOFAR channel", "d": "A layer where sound travels slowest, often 600 to 1,200 m down and near the surface towards the poles. It can carry low sounds thousands of kilometres; whales may use it.", "s": ""}, {"id": "gl-thermocline", "t": "Thermocline", "d": "A layer where temperature falls quickly with depth, between warm mixed water and cold deep water. It bends sound and slows mixing.", "s": ""}, {"id": "gl-thermohaline-circulation", "t": "Thermohaline circulation", "d": "The slow global circulation linked to differences of temperature and salt, often drawn as a conveyor belt. Its Atlantic part is the AMOC. It moves heat and carbon around the planet.", "s": ""}, {"id": "gl-worms", "t": "WoRMS (World Register of Marine Species)", "d": "Authoritative taxonomic register for all marine species. Maintained at the Flanders Marine Institute.", "s": ""}, {"id": "gl-xenophyophore", "t": "Xenophyophore", "d": "A giant single-celled foraminiferan of the deep seafloor, up to 20 cm across, among the largest single cells known. Found from about 500 m to the trenches.", "s": ""}];

// The 14 languages of the real build, as in the orrery (Serbian in Cyrillic). The mockup stays in English: choosing one sets the
// page's lang and direction so layout (right-to-left Arabic) can be judged; the text is translated in the real build.
const LOCALES = [["en-US", "English", "EN"], ["es", "Español", "ES"], ["fr", "Français", "FR"], ["de", "Deutsch", "DE"], ["pt-BR", "Português", "PT"],
  ["it", "Italiano", "IT"], ["nl", "Nederlands", "NL"], ["sr-Cyrl", "Српски", "СР"], ["zh-CN", "简体中文", "ZH"], ["ja", "日本語", "JA"], ["ko", "한국어", "KO"],
  ["hi", "हिन्दी", "HI"], ["ar", "العربية", "AR"], ["ru", "Русский", "RU"]];

function langPicker(header) {
  let cur = "en-US";
  try { cur = localStorage.getItem("bathys-lang") || cur; } catch {}
  const wrap = el("div", { class: "lang" });
  const btn = el("button", { type: "button", class: "lang-btn", "aria-haspopup": "true", "aria-expanded": "false", "aria-label": "Language" });
  const menu = el("div", { class: "lang-menu", hidden: "" });
  menu.append(el("p", { class: "lang-note", text: "The mockup is in English; the real build is translated into all fourteen." }));
  const list = el("ul", { role: "list" });
  const apply = (code) => {
    const l = LOCALES.find((x) => x[0] === code) || LOCALES[0];
    btn.textContent = l[2];
    document.documentElement.lang = l[0];
    document.documentElement.dir = l[0] === "ar" ? "rtl" : "ltr";
    list.querySelectorAll("button").forEach((b) => b.setAttribute("aria-current", String(b.dataset.lang === l[0])));
  };
  for (const [code, name] of LOCALES) {
    const b = el("button", { type: "button", "data-lang": code, lang: code, text: name });
    b.addEventListener("click", () => { try { localStorage.setItem("bathys-lang", code); } catch {} apply(code); close(); btn.focus(); });
    list.append(el("li", {}, [b]));
  }
  menu.append(list);
  const close = () => { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); };
  btn.addEventListener("click", () => { const open = menu.hidden; menu.hidden = !open; btn.setAttribute("aria-expanded", String(open)); if (open) list.querySelector('[aria-current="true"]')?.focus(); });
  document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) close(); });
  menu.addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); btn.focus(); } });
  wrap.append(btn, menu);
  header.append(wrap);
  apply(cur);
}

function glossary() {
  const host = document.querySelector("[data-glossary]");
  if (!host) return;
  const sorted = [...GLOSSARY].sort((a, b) => a.t.localeCompare(b.t));
  const letters = [...new Set(sorted.map((g) => g.t[0].toUpperCase()))];
  const idx = el("nav", { class: "gl-index", "aria-label": "Glossary letters" });
  for (const L of letters) idx.append(el("a", { href: "#gl-" + L, text: L }));
  host.append(idx);
  for (const L of letters) {
    host.append(el("h3", { class: "gl-letter", id: "gl-" + L, text: L }));
    const dl = el("dl", { class: "gl-list" });
    for (const g of sorted.filter((x) => x.t[0].toUpperCase() === L)) {
      const dd = el("dd", { text: g.d });
      if (g.s) dd.append(el("span", { class: "gl-see", text: " See also: " + g.s + "." }));
      dl.append(el("div", { id: g.id }, [el("dt", { text: g.t }), dd]));
    }
    host.append(dl);
  }
}

// Global search (mockup): a static index of what the mockup's pages hold, grouped by kind. The real build searches the platform.
const SEARCH = [
  ...[["Lucky Strike", "Hydrothermal vent field, Mid-Atlantic Ridge, 1,700 m", "place.html"], ["Mid-Atlantic Ridge, Azores segment", "Ridge, North Atlantic", "atlas.html"],
      ["Challenger Deep", "Trench, Pacific, 10,935 m", "atlas.html"], ["Sargasso Sea", "Sea, North Atlantic", "atlas.html"], ["Cocos Island", "Island and seamounts, Pacific", "atlas.html"],
      ["Great Barrier Reef", "Reef system, Pacific", "atlas.html"],
      ["Grand Congloué", "Two ancient wrecks off Marseille", "migration.html?id=grand-congloue"], ["Strait of Gibraltar", "Strait, Atlantic and Mediterranean", "atlas.html"]].map(([n, d, h]) => ({ n, d, h, k: "Places", c: "k-place" })),
  ...[["The sardine run", "South Africa · May to July", "sardine-run"], ["Blue whales", "California to the Costa Rica Dome", "blue-whales"], ["Gray whales", "Arctic to Baja California", "gray-whales"], ["Southern Resident orcas", "Salish Sea · 76 whales", "southern-residents"], ["Hammerheads of the Galápagos", "Darwin, Wolf, Cocos, Malpelo", "galapagos-hammerheads"], ["Humpbacks of French Polynesia", "Antarctica to Moorea and Rurutu", "humpbacks-polynesia"], ["Marine iguanas", "Galápagos · the lizard that goes to sea", "marine-iguanas"]].map(([n, d, id]) => ({ n, d, h: "migration.html?id=" + id, k: "Migration", c: "k-exp" })),
  ...[["Scalloped hammerhead", "Sphyrna lewini · Critically Endangered", "species.html"], ["Oceanic manta", "Mobula birostris · Endangered", "science.html#mantas"]].map(([n, d, h]) => ({ n, d, h, k: "Species", c: "k-species" })),
  ...[["Okeanos Explorer", "NOAA exploration ship", "ships.html#okeanos"], ["E/V Nautilus", "Ocean Exploration Trust", "ships.html#nautilus"], ["Falkor (too)", "Schmidt Ocean Institute", "ships.html#falkor"],
      ["OceanXplorer", "OceanX", "ships.html#oceanx"], ["JOIDES Resolution", "Drill ship, 1985–2024", "vessels.html"], ["Chikyu", "Drill ship, JAMSTEC", "vessels.html"],
      ["RV Atlantis", "Research ship, WHOI", "vessels.html"], ["HMS Challenger", "Survey ship, 1858–1921", "vessels.html"], ["Trieste", "Bathyscaphe, 1953–1966", "vessels.html"],
      ["DEEPSEA CHALLENGER", "Crewed submersible, 2012", "vessels.html"], ["Alvin", "Crewed submersible, WHOI", "vessels.html"], ["Nautile", "Crewed submersible, Ifremer", "vessels.html"],
      ["Shinkai 6500", "Crewed submersible, JAMSTEC", "vessels.html"], ["Jason", "Remotely operated vehicle, WHOI", "vessels.html"], ["Sentry", "Autonomous underwater vehicle, WHOI", "vessels.html"],
      ["Argo float 3902586", "Profiling float, Coriolis", "vessels.html"], ["Aquarius Reef Base", "Underwater habitat", "vessels.html"]].map(([n, d, h]) => ({ n, d, h, k: "Research assets", c: "k-vessel" })),
  ...[["Challenger expedition", "1872–1876", "missions.html"], ["Trieste to the Challenger Deep", "Crewed dive, 1960", "missions.html"], ["DEEPSEA CHALLENGE", "Crewed dive, 2012", "missions.html"],
      ["EX2605 Cook Islands", "Okeanos Explorer, 2026", "ships.html#okeanos"], ["Scientific ocean drilling", "DSDP, ODP, IODP", "missions.html"], ["Argo", "Programme, 2000–", "missions.html"],
      ["GO-SHIP", "Programme, 2007–", "missions.html"], ["UN Ocean Decade", "Programme, 2021–2030", "missions.html"], ["Marine heatwave, Sargasso Sea", "Event, detected by Bathys", "event.html"]].map(([n, d, h]) => ({ n, d, h, k: "Missions and events", c: "k-exp" })),
  ...[["IOC-UNESCO", "Intergovernmental", "organizations.html"], ["NOAA", "Government agency, United States", "organizations.html"], ["Ifremer", "Government institute, France", "organizations.html"],
      ["JAMSTEC", "Government agency, Japan", "organizations.html"], ["Woods Hole Oceanographic Institution", "WHOI · research institute", "organizations.html"],
      ["Schmidt Ocean Institute", "Foundation", "organizations.html"], ["Ocean Exploration Trust", "Non-profit", "organizations.html"], ["OceanX", "Exploration and media", "ships.html#oceanx"],
      ["POGO", "Network, 58 members", "organizations.html"]].map(([n, d, h]) => ({ n, d, h, k: "Organizations", c: "k-vessel" })),
  ...[["Light, 101", "Science · layers", "science.html#light"], ["How the seafloor is mapped", "Science · the seafloor", "science.html#mapping"], ["Ridges and hydrothermal vents", "Science · the seafloor", "science.html#vents"],
      ["Wrecks as reefs", "Science · the seafloor", "science.html#wrecks"], ["Sea surface temperature and the anomaly", "Science · ocean heat", "science.html#sst"], ["Marine heatwaves", "Science · ocean heat", "science.html#heatwaves"],
      ["Coral bleaching", "Science · ocean heat", "science.html#bleaching"], ["Temperature below the surface", "Science · ocean heat", "science.html#below"], ["Argo floats, how they work", "Science · watching the ocean", "science.html#argo"],
      ["Research ships and their robots", "Science · watching the ocean", "science.html#ships"], ["Hammerheads", "Science · life", "science.html#hammerheads"], ["Mantas", "Science · life", "science.html#mantas"]].map(([n, d, h]) => ({ n, d, h, k: "Science", c: "k-place" })),
  ...[["OISST v2.1", "NOAA NCEI · sea surface temperature", "sources.html"], ["GEBCO 2026 grid", "Seafloor depth", "sources.html"], ["EMODnet bathymetry", "European and Red Sea seafloor", "sources.html"],
      ["OBIS occurrences", "Species records", "sources.html"], ["WoRMS", "Species names", "sources.html"], ["Copernicus Marine", "Ocean model", "sources.html"], ["Coral Reef Watch", "Heat stress on reefs", "sources.html"],
      ["Sea Ice Index", "NSIDC", "sources.html"], ["Protected areas (WDPA)", "UNEP-WCMC", "sources.html"]].map(([n, d, h]) => ({ n, d, h, k: "Data sources", c: "k-species" })),
  ...GLOSSARY.map((g) => ({ n: g.t, d: g.d.split(". ")[0], h: "science.html#" + g.id, k: "Glossary", c: "" })),
  ...PAGES.map((pg) => ({ n: pg.name, d: "Page", h: pg.href, k: "Pages", c: "" })),
];

function searchDialog() {
  const dlg = el("dialog", { class: "gsearch", "aria-label": "Search Bathys" });
  dlg.innerHTML = '<form method="dialog" class="gs-box" role="search"><label class="vh" for="gs-q">Search Bathys</label>' +
    '<input id="gs-q" type="search" autocomplete="off" placeholder="A place, a species, a ship, a mission, a source"><kbd class="gs-esc">Esc</kbd></form>' +
    '<div class="gs-results" role="listbox" aria-label="Results"></div><p class="gs-foot stamp">Mockup index of what these pages hold. ↑↓ to move, Enter to open.</p>';
  document.body.append(dlg);
  const q = dlg.querySelector("#gs-q"), out = dlg.querySelector(".gs-results");
  let hits = [], at = 0;
  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function run() {
    const t = norm(q.value.trim());
    hits = t ? SEARCH.filter((r) => norm(r.n + " " + r.d + " " + r.k).includes(t)) : SEARCH.filter((r) => r.k !== "Pages").slice(0, 0);
    at = 0;
    out.replaceChildren();
    if (!t) { out.append(el("p", { class: "gs-empty", text: "Try Lucky Strike, hammerhead, Nautilus, heatwave, GEBCO." })); return; }
    if (!hits.length) { out.append(el("p", { class: "gs-empty", text: `Nothing in the mockup matches "${q.value.trim()}".` })); return; }
    let i = 0;
    for (const kind of [...new Set(hits.map((h) => h.k))]) {
      out.append(el("h3", { class: "gs-kind", text: kind }));
      for (const r of hits.filter((h) => h.k === kind)) {
        const a = el("a", { href: withFlavor(r.h.split("#")[0]) + (r.h.includes("#") ? "#" + r.h.split("#")[1] : ""), class: "gs-hit", role: "option", id: "gs-" + i, "data-i": String(i) });
        a.innerHTML = `<span class="gs-n ${r.c ? "chip " + r.c : ""}"></span><span class="gs-d"></span>`;
        a.querySelector(".gs-n").textContent = r.n; a.querySelector(".gs-d").textContent = r.d;
        out.append(a); i++;
      }
    }
    mark();
  }
  function mark() {
    out.querySelectorAll(".gs-hit").forEach((a) => a.setAttribute("aria-selected", String(+a.dataset.i === at)));
    const cur = out.querySelector(`#gs-${at}`);
    if (cur) { q.setAttribute("aria-activedescendant", cur.id); cur.scrollIntoView({ block: "nearest" }); }
  }
  q.addEventListener("input", run);
  q.addEventListener("keydown", (e) => {
    const n = out.querySelectorAll(".gs-hit").length;
    if (e.key === "ArrowDown" && n) { e.preventDefault(); at = (at + 1) % n; mark(); }
    if (e.key === "ArrowUp" && n) { e.preventDefault(); at = (at - 1 + n) % n; mark(); }
    if (e.key === "Enter" && n) { e.preventDefault(); out.querySelector(`#gs-${at}`).click(); }
  });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  const open = () => { if (!dlg.open) { dlg.showModal(); q.select(); run(); } };
  document.querySelectorAll(".site-header .search").forEach((b) => b.addEventListener("click", open));
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); }
    if (e.key === "/" && !e.target.closest("input, textarea, select")) { e.preventDefault(); open(); }
  });
}

// The Science Lens: with it on, the things on a page that Science explains are marked, and a note beside the page says
// what each is and links to its chapter. The notes are the glossary's own sentences; nothing is written twice.
const LENS = [
  [/anomal/i, "gl-anomaly", "sst", "Sea surface temperature"], [/heatwave/i, "gl-marine-heatwave", "heatwaves", "Marine heatwaves"],
  [/bleaching/i, "gl-bleaching-alert", "bleaching", "Bleaching"], [/baseline|climatolog/i, "gl-climatology", "sst", "Sea surface temperature"],
  [/\bargo\b|floats?\b/i, "gl-argo-program", "argo", "Argo"], [/bathymetry|seafloor/i, "gl-bathymetry", "mapping", "Mapping the seafloor"],
  [/\bvents?\b/i, "gl-hydrothermal-vent", "vents", "Vents"], [/protected area/i, "gl-mpa", null, null], [/sightings|biodiversity/i, "gl-obis", null, null],
  [/robots? on a cable|\bROV\b/i, "gl-rov", "ships", "Research ships"], [/free robots?|\bAUV\b/i, "gl-auv", "ships", "Research ships"],
  [/crewed submersible|\bHOV\b/i, "gl-hov", "ships", "Research ships"], [/sunlit|twilight|midnight|depth zone/i, "gl-depth-zone", "light", "Light, 101"],
  [/thermocline/i, "gl-thermocline", "below", "Below the surface"], [/red list|\bIUCN\b/i, "gl-iucn-red-list", null, null],
];
function scienceLens() {
  const btn = document.querySelector(".lens-btn"); if (!btn) return;
  const panel = el("aside", { class: "lens-panel", hidden: "", "aria-label": "Science Lens" });
  document.body.append(panel);
  let notes = [], cur = 0;
  const scan = () => {
    unmark();
    notes = [];
    if (here.startsWith("science")) return;
    // The page, and an entry's panel when one is open.
    const roots = [document.querySelector(".cat-panel:not([hidden])"), document.querySelector("main") || document.body].filter(Boolean);
    const cands = roots.flatMap((root) => [...root.querySelectorAll("h1,h2,h3,h4,th,dt,label,summary,button,b,i,span,a,li")]).filter((x) => !x.children.length && x.offsetParent && !x.closest(".lens-panel") && x.textContent.trim().length > 2 && x.textContent.trim().length < 64);
    for (const [re, gid, ch, chName] of LENS) {
      const hit = cands.find((x) => re.test(x.textContent) && !x.classList.contains("lens-mark"));
      const g = GLOSSARY.find((y) => y.id === gid);
      if (!hit || !g) continue;
      // The mark is an outline; the number beside it is its own control, so a marked link or button still does its job.
      const badge = el("span", { class: "lens-badge", role: "button", tabindex: "0", "aria-label": `Science note ${notes.length + 1}: ${g.t}`, text: String(notes.length + 1) });
      hit.classList.add("lens-mark"); hit.append(badge);
      notes.push({ hit, g, ch, chName, badge });
    }
  };
  const unmark = () => { document.querySelectorAll(".lens-badge").forEach((b) => b.remove()); document.querySelectorAll(".lens-mark").forEach((x) => x.classList.remove("lens-mark", "is-cur")); };
  const show = () => {
    panel.hidden = !lensOn; document.documentElement.dataset.lens = lensOn ? "on" : "off"; btn.setAttribute("aria-pressed", String(lensOn));
    if (!lensOn) return;
    const head = `<p class="lens-k"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/></svg>Science Lens<button type="button" class="lens-x" aria-label="Turn the Lens off">×</button></p>`;
    if (!notes.length) {
      panel.innerHTML = head + (here.startsWith("science") ? `<p class="lens-d">You are in Science. The Lens marks, on every other page, what these chapters explain.</p>` : `<p class="lens-d">Nothing on this page has a note yet.</p><p class="lens-go"><a href="${withFlavor("science.html")}">Open Science →</a></p>`);
    } else {
      cur = Math.max(0, Math.min(cur, notes.length - 1)); const n = notes[cur];
      notes.forEach((x, k) => x.hit.classList.toggle("is-cur", k === cur));
      const two = n.g.d.split(/(?<=\.)\s+/).slice(0, 2).join(" ");
      panel.innerHTML = head + `<p class="lens-n"><b>${cur + 1}</b> of ${notes.length} on this page</p><h2 class="lens-t">${n.g.t}</h2><p class="lens-d">${two}</p>
        <p class="lens-go"><a href="${withFlavor("science.html#" + (n.ch || n.g.id))}">${n.ch ? "Read the chapter: " + n.chName : "In the glossary"} →</a></p>
        <p class="lens-nav"><button type="button" data-lens-step="-1" ${cur ? "" : "disabled"}>← Previous</button><button type="button" data-lens-step="1" ${cur < notes.length - 1 ? "" : "disabled"}>Next →</button></p>`;
    }
    panel.querySelector(".lens-x").addEventListener("click", () => toggle(false));
    panel.querySelectorAll("[data-lens-step]").forEach((b) => b.addEventListener("click", () => { cur += Number(b.dataset.lensStep); show(); notes[cur].hit.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }));
  };
  const toggle = (on) => {
    lensOn = on;
    const u = new URL(location.href); if (on) u.searchParams.set("lens", "on"); else u.searchParams.delete("lens"); history.replaceState(null, "", u);
    document.querySelectorAll("a[href]").forEach((a) => { const h = a.getAttribute("href"); if (/^[a-z-]+\.html\?f=/.test(h)) a.setAttribute("href", on ? (h.includes("lens=on") ? h : h.replace(/(\?f=[a-z]+)/, "$1&lens=on")) : h.replace("&lens=on", "")); });
    if (on) scan(); show();
    if (!on) unmark();
  };
  btn.addEventListener("click", () => toggle(!lensOn));
  const pick = (e) => { const b = e.target.closest && e.target.closest(".lens-badge"); if (!b || !lensOn) return; if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return; const k = notes.findIndex((x) => x.badge === b); if (k < 0) return; e.preventDefault(); e.stopPropagation(); cur = k; show(); };
  document.addEventListener("click", pick, true); document.addEventListener("keydown", pick, true);
  // An entry's panel opens and closes after load; look again when it does.
  const cp = document.querySelector(".cat-panel");
  if (cp) new MutationObserver((ms) => { if (lensOn && ms.some((x) => ![...x.addedNodes, ...x.removedNodes].some((n) => n.classList && n.classList.contains("lens-badge")) || x.type === "attributes")) { clearTimeout(cp._t); cp._t = setTimeout(() => { scan(); show(); }, 120); } }).observe(cp, { attributes: true, attributeFilter: ["hidden"], childList: true });
  // Catalogue cards and panels are drawn after load; look again once they are there.
  if (lensOn) { scan(); show(); setTimeout(() => { scan(); show(); }, 700); } else document.documentElement.dataset.lens = "off";
}

function init() {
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
  // Pulse with fewer figures (`?state=fewer`): a figure whose source's terms are not read is absent, not greyed (D19).
  if (here === "pulse.html" && params.get("state") === "fewer") document.querySelectorAll(".of-3, .of-4").forEach((x) => x.remove());
  searchDialog();
  glossary();
  scienceLens();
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
