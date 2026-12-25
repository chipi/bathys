// Highlights (RFC-010 §7): heroes on a mixed opening layer of the Globe, one per kind of wonder, each a door into its layer.
// Pins sit on the render where the harness projected each hero's coordinates (data/heroes-views.json).
(function () {
  const HEROES = {
    thistlegorm: { name: "SS Thistlegorm", kind: "Wreck", color: "#ffb86b", facts: ["Sunk 6 October 1941, about 30 m down", "Strait of Gubal, Red Sea"], now: "Seafloor at EMODnet detail, reef imagery, the owner's wreck photos. Tier 2; a 3D model needs a licensed survey.", more: ["uses.html#wreck", "The wreck dive"], deeper: "Wrecks" },
    ribbon: { name: "The ribbon reefs", kind: "Reef", color: "#8fd17a", facts: ["The outer edge of the Great Barrier Reef", "Photographed reefs on the shelf, canyons below"], now: "Sentinel-2 over the shallow reefs, GEBCO seafloor. Tier 2.", more: ["uses.html#reef", "Reefs on Map uses"], deeper: "Reefs" },
    cocos: { name: "Cocos Island", kind: "Sharks at a seamount", color: "#4da3ff", facts: ["Scalloped hammerheads school here by day", "103 records of the species around the island"], now: "OBIS sightings and eDNA, the owner's photos. Tier 2.", more: ["uses.html#seamount", "Why hammerheads gather"], deeper: "Life" },
    corridor: { name: "The hammerhead corridor", kind: "Migration", color: "#c792ea", facts: ["Cocos to Darwin and Wolf, about 695 km", "Tagged sharks travel between the two"], now: "Records at both ends; the path between is drawn as an approximate corridor until a tagging dataset may be shown. Tier 1.", more: ["species.html", "Scalloped hammerhead"], deeper: "Migrations" },
    lucky: { name: "Lucky Strike", kind: "Vent field", color: "#ff6b81", facts: ["Black smokers 1,700 m down", "On the Mid-Atlantic Ridge, south-west of the Azores"], now: "EMODnet seafloor, the water column above it. Tier 3 (the column).", more: ["place.html", "Open Lucky Strike"], deeper: "Seafloor and places" },
    challenger: { name: "Challenger Deep", kind: "The deepest place", color: "#9db3ff", facts: ["10,935 m, the deepest known point", "Reached by Trieste (1960) and DEEPSEA CHALLENGER (2012)"], now: "GEBCO trench, the two dives. Tier 2.", more: ["uses.html#deep", "The deepest place"], deeper: "Seafloor and places" },
    gibraltar: { name: "Strait of Gibraltar", kind: "Two seas meeting", color: "#f7d154", facts: ["Atlantic water in on top", "Saltier Mediterranean water out underneath"], now: "Model salinity, a side-on profile. Tier 3 (the profile).", more: ["uses.html#outflow", "The Mediterranean outflow"], deeper: "Water" },
    heatwave: { name: "A marine heatwave", kind: "The ocean now", color: "#ff9f7a", facts: ["Day 14, Sargasso Sea", "Detected in the daily sea temperature"], now: "Pulse's detected event (a sample until OISST is live). Tier 1.", more: ["event.html", "Open the heatwave"], deeper: "Now", sample: true },
    argo: { name: "Argo float 3902586", kind: "An instrument at work", color: "#7ee08a", facts: ["Surfaced 21 December 2026, off the Azores", "Its profile matches the model within 0.6 °C"], now: "Three real profiles of December. Tier 2.", more: ["vessels.html?id=argo-float", "The float's card"], deeper: "Vessels and instruments" },
    whoi: { name: "WHOI, Cape Cod", kind: "An organization ashore", color: "#f2b84b", facts: ["Runs Alvin, Jason, Sentry and RV Atlantis", "Woods Hole, Massachusetts"], now: "Its fleet in the catalogue. Tier 1 (a place on land).", more: ["organizations.html", "Organizations"], deeper: "Organizations" },
  };
  // Each highlight is an Atlas entry (D17): the card shows its picture and one line, and its button opens the entry's
  // own panel over the Globe. An event has a page of its own, not a panel (D6).
  const ENTRY = {
    thistlegorm: ["places.html?id=thistlegorm", "img/site/wrecks/13.jpg"], ribbon: ["places.html?id=ribbon", "img/uc/hero-ribbon.png"],
    cocos: ["places.html?id=cocos", "img/p03.jpg"], corridor: ["places.html?id=galapagos-hammerheads", "img/places/hammer.jpg"],
    lucky: ["places.html?id=lucky", "img/uc/lucky-strike.png"], challenger: ["places.html?id=challenger", "img/uc/challenger-deep.png"],
    gibraltar: ["places.html?id=gibraltar", "img/uc/section-gibraltar-salinity.png"], heatwave: [null, null],
    argo: ["vessels.html?id=argo-float", "img/assets/argo-float.jpg"], whoi: ["organizations.html?id=whoi", null],
  };
  // A card offers "Show all" only where its layer is live in V1 (D57): events and floats. Bulk wreck, reef and vent layers come after V1 (D29).
  const LIVE = ["heatwave", "argo"];
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  let V = null, view = "atlantic", on = true;
  const wrap = document.querySelector(".g-wrap"), img = wrap.querySelector("img"), orig = { src: img.src, alt: img.alt };
  const layer = document.createElement("div"); layer.className = "hl-layer"; wrap.append(layer);
  const card = document.createElement("div"); card.className = "hl-card"; card.hidden = true; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", "Highlight");
  document.querySelector(".g-stage").append(card);

  function draw() {
    wrap.classList.toggle("hl-on", on);
    layer.hidden = !on; document.querySelector(".hl-sides").hidden = !on;
    if (!on) { img.src = orig.src; img.alt = orig.alt; card.hidden = true; return; }
    img.src = V.views[view].img; img.alt = "The globe centred on the " + V.views[view].name + ", with the highlights on it";
    const P = V.pos[view];
    let html = "";
    if (P.cocos && P.darwinwolf) html += `<svg class="hl-corr" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${P.cocos[0]} ${P.cocos[1]} Q ${(P.cocos[0] + P.darwinwolf[0]) / 2 - 1.5} ${(P.cocos[1] + P.darwinwolf[1]) / 2 - 1.5}, ${P.darwinwolf[0]} ${P.darwinwolf[1]}"/></svg>`;
    for (const [id, h] of Object.entries(HEROES)) {
      const at = id === "corridor" ? (P.cocos && P.darwinwolf ? [(P.cocos[0] + P.darwinwolf[0]) / 2, (P.cocos[1] + P.darwinwolf[1]) / 2] : null) : P[id];
      if (!at) continue;
      const side = at[0] > 62 ? "l" : "r";
      html += `<button type="button" class="hl-pin hl-${side}" data-hero="${id}" style="left:${at[0]}%;top:${at[1]}%;--c:${h.color}" aria-label="${esc(h.name)}, ${esc(h.kind)}"><i></i><span>${esc(h.name)}</span></button>`;
    }
    layer.innerHTML = html;
    declutter();
    document.querySelectorAll(".hl-sides button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.side === view)));
  }

  // Labels that would overlap an earlier one hide; their pin stays, and the label shows on hover, focus or when chosen.
  function declutter() {
    const placed = [];
    layer.querySelectorAll(".hl-pin").forEach((p) => {
      p.classList.remove("hl-quiet");
      const r = p.querySelector("span").getBoundingClientRect();
      if (placed.some((q) => !(r.right < q.left || r.left > q.right || r.bottom < q.top || r.top > q.bottom))) p.classList.add("hl-quiet");
      else placed.push(r);
    });
  }
  addEventListener("resize", () => on && declutter());

  // The entry's own panel, over the Globe: the catalogue page in a frame that shows only its panel.
  function openAtlas(entry) {
    closeAtlas();
    const wrap = document.createElement("div"); wrap.className = "g-atlas";
    wrap.innerHTML = `<div class="g-atlas-scrim"></div><iframe title="Atlas entry" src="${esc(entry)}&embed=1&f=lumen${new URLSearchParams(location.search).get("lens") === "on" ? "&lens=on" : ""}"></iframe>`;
    document.body.append(wrap); document.body.classList.add("cat-open");
    wrap.querySelector(".g-atlas-scrim").addEventListener("click", closeAtlas);
  }
  function closeAtlas() { document.querySelector(".g-atlas")?.remove(); document.body.classList.remove("cat-open"); card.querySelector(".hl-open")?.focus(); }
  // The frame stays unseen until the entry's panel is drawn in it, so the catalogue page never flashes.
  addEventListener("message", (e) => { if (e.data === "atlas-close") closeAtlas(); if (e.data === "atlas-ready") document.querySelector(".g-atlas")?.classList.add("is-ready"); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.querySelector(".g-atlas")) closeAtlas(); });
  document.addEventListener("click", (e) => { const p = e.target.closest(".g-pin[data-hero]"); if (p) openHero(p.dataset.hero); });

  function openHero(id, push = true) {
    const h = HEROES[id]; if (!h) return;
    const [entry, pic] = ENTRY[id] || [];
    card.innerHTML = `<button type="button" class="hl-x" aria-label="Close">×</button>
      ${pic ? `<img class="hl-pic" src="${esc(pic)}" alt="" loading="lazy">` : ""}
      <p class="hl-kind" style="--c:${h.color}"><i></i>${esc(h.kind)}</p>
      <h3>${esc(h.name)}</h3><p class="hl-line">${esc(h.facts[0])}</p>
      <div class="hl-acts">${entry ? `<button type="button" class="btn primary hl-open">Open in the Atlas</button>` : `<a class="btn primary" href="event.html">Open the event</a>`}${LIVE.includes(id) ? `<button type="button" class="hl-deeper">Show all: ${esc(h.deeper)}</button>` : ""}</div>
      <p class="hl-deep-note stamp" hidden>In the real Globe this turns on the whole ${esc(h.deeper)} layer.</p>`;
    card.hidden = false;
    card.querySelector(".hl-x").addEventListener("click", closeHero);
    card.querySelector(".hl-deeper")?.addEventListener("click", () => { card.querySelector(".hl-deep-note").hidden = false; });
    card.querySelector(".hl-open")?.addEventListener("click", () => openAtlas(entry));
    layer.querySelectorAll(".hl-pin").forEach((p) => p.setAttribute("aria-pressed", String(p.dataset.hero === id)));
    if (push) { const u = new URL(location.href); u.searchParams.set("hero", id); history.replaceState(null, "", u); }
    card.querySelector(".hl-x").focus();
  }
  function closeHero() {
    card.hidden = true; layer.querySelectorAll(".hl-pin").forEach((p) => p.setAttribute("aria-pressed", "false"));
    const u = new URL(location.href); u.searchParams.delete("hero"); history.replaceState(null, "", u);
  }

  async function init() {
    V = await (await fetch("data/heroes-views.json")).json();
    const sides = document.createElement("div"); sides.className = "seg hl-sides"; sides.setAttribute("role", "group"); sides.setAttribute("aria-label", "Side of the globe");
    sides.innerHTML = Object.entries(V.views).filter(([k]) => Object.keys(V.pos[k]).some((id) => !id.startsWith("r_"))).map(([k, v]) => `<button type="button" data-side="${k}" aria-pressed="false">${esc(v.name.split(" and ")[0])}</button>`).join("");
    document.querySelector(".g-stage").append(sides);
    sides.addEventListener("click", (e) => { const b = e.target.closest("[data-side]"); if (!b) return; view = b.dataset.side; closeHero(); draw(); });
    layer.addEventListener("click", (e) => { const b = e.target.closest("[data-hero]"); if (b) openHero(b.dataset.hero); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !card.hidden) closeHero(); });
    const cb = document.querySelector("[data-hl-toggle]");
    cb.addEventListener("change", () => { on = cb.checked; draw(); });
    const id = new URL(location.href).searchParams.get("hero");
    if (id && HEROES[id]) { const k = id === "corridor" ? "cocos" : id; view = Object.keys(V.pos).find((v) => V.pos[v][k]) || view; }
    draw();
    const old = document.getElementById("g-panel"); if (old && on) old.hidden = true;
    if (id && HEROES[id]) openHero(id, false);
  }
  init();
})();
