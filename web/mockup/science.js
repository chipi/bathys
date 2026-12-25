// The Science encyclopedia's three levels (D60): the landing, a science section opened by its 101, a science article.
(function () {
  const S = window.SCIENCE, host = document.querySelector("[data-sci]"); if (!S || !host) return;
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const q = new URLSearchParams(location.search), sec = (id) => S.sections.find((s) => s.id === id);
  const sUrl = (id) => "science-section.html?id=" + id, aUrl = (id) => "science-article.html?id=" + id;
  const STATE = { full: "", short: "short piece", planned: "to write" };
  const count = (s) => { const w = s.articles.filter((a) => S.articles[a].state !== "planned").length; return `${s.articles.length} science articles` + (w < s.articles.length ? ` · ${w} written` : ""); };

  // The instruments that used to be the Lab's (D44), and the echo timer. One card each.
  const TOOLS = {
    light: `<figure class="sc-chart"><div class="absorb" role="img" aria-label="Depth at which about 1 % of each colour of sunlight is left in the clearest ocean water: red about 15 m, orange 20 m, yellow 45 m, green 70 m, blue 250 m">
        <span style="--c:#ff5a4a;--d:5%">red</span><span style="--c:#ff9a3c;--d:7%">orange</span><span style="--c:#ffd84a;--d:15%">yellow</span><span style="--c:#5ef2a0;--d:23%">green</span><span style="--c:#3fa0ff;--d:83%">blue</span></div>
        <div class="axis"><span>0 m</span><span>150 m</span><span>300 m</span></div>
        <figcaption class="stamp">Depth at which about 1 % of each colour is left in the clearest ocean water (at 620, 600, 575, 550 and 475 nm). Our calculation from the values compiled by Smith and Baker (1981); approximate, and shallower near coasts.</figcaption></figure>
      <div class="lab-tool sc-tool"><h3>Try it: light at depth</h3>
        <label class="lab-l" for="d1">Depth <output id="o1" class="mono">10 m</output></label><input id="d1" type="range" min="0" max="300" value="10" step="1">
        <div class="lab-swatches" id="sw" aria-live="polite"><span data-r="15" style="--c:#ff5a4a">red</span><span data-r="20" style="--c:#ff9a3c">orange</span><span data-r="45" style="--c:#ffd84a">yellow</span><span data-r="70" style="--c:#5ef2a0">green</span><span data-r="250" style="--c:#3fa0ff">blue</span></div>
        <p class="stamp">A colour is shown while more than about 1 % of it is left, in the clearest ocean water. Faint blue goes on far deeper. Coastal water takes the colours sooner and in a different order.</p></div>`,
    pressure: `<div class="lab-tool sc-tool"><h3>Try it: pressure at depth</h3>
        <label class="lab-l" for="d2">Depth <output id="o2" class="mono">10 m</output></label><input id="d2" type="range" min="0" max="10935" value="10" step="5">
        <p class="lab-big mono" id="p2" aria-live="polite">2 bar</p>
        <p class="stamp">About 1 bar for every 10 m of seawater, plus 1 bar of air at the surface, and a little more with depth as the water gets denser: about 3 % more at the deepest point.</p></div>`,
    sound: `<div class="lab-tool sc-tool"><h3>Try it: time an echo</h3>
        <label class="lab-l" for="d3">Depth of the seafloor <output id="o3" class="mono">1,000 m</output></label><input id="d3" type="range" min="10" max="10935" value="1000" step="5">
        <p class="lab-big mono" id="p3" aria-live="polite">1.3 s</p>
        <p class="stamp">The time for a sound to reach the bottom straight below the ship and return, at 1,500 m/s. A real survey measures the speed of sound in the water, which varies by a few percent.</p></div>`,
  };
  function bindTools() {
    const $ = (i) => document.getElementById(i), n = (v, d) => v.toLocaleString("en", { maximumFractionDigits: d });
    if ($("d1")) { const u = () => { $("o1").textContent = $("d1").value + " m"; document.querySelectorAll("#sw span").forEach((s) => s.classList.toggle("gone", +$("d1").value > +s.dataset.r)); }; $("d1").addEventListener("input", u); u(); }
    if ($("d2")) { const u = () => { const m = +$("d2").value; $("o2").textContent = n(m, 0) + " m"; $("p2").textContent = n(1 + m / 10 * (1 + m * 2.8e-6), m < 100 ? 1 : 0) + " bar"; }; $("d2").addEventListener("input", u); u(); }
    if ($("d3")) { const u = () => { const m = +$("d3").value; $("o3").textContent = n(m, 0) + " m"; $("p3").textContent = n(2 * m / 1500, m < 750 ? 2 : 1) + " s"; }; $("d3").addEventListener("input", u); u(); }
  }
  const rail = (cur) => `<nav class="sci-rail" aria-label="Science sections">${S.sections.map((s) => `<a href="${sUrl(s.id)}"${s.id === cur ? ' aria-current="page"' : ""}>${esc(s.name)}</a>`).join("")}</nav>`;
  const row = (id) => { const a = S.articles[id]; return `<li class="sci-row is-${a.state}"><a href="${aUrl(id)}">${a.fig ? `<img src="${esc(a.fig[0])}" alt="" loading="lazy">` : `<span class="sci-ph" aria-hidden="true"></span>`}<span class="sci-row-t"><b>${esc(a.title)}</b>${a.line ? `<span>${esc(a.line)}</span>` : ""}</span>${STATE[a.state] ? `<span class="sample">${STATE[a.state]}</span>` : ""}</a></li>`; };

  const kind = host.dataset.sci;
  if (kind === "landing") {
    // Old addresses pointed into one long page; send them to the section or the science article they meant.
    const h = location.hash.slice(1); if (h && S.articles[h]) { location.replace(aUrl(h)); return; } if (h && sec(h)) { location.replace(sUrl(h)); return; }
    host.innerHTML = `<h2 class="sci-h">Science sections</h2><p class="ai-sub">Ten ways into how the ocean works. Each opens with a first lesson, its 101, and holds its science articles.</p>
      <ul class="sci-grid" role="list">${S.sections.map((s, k) => `<li><a class="sci-card" href="${sUrl(s.id)}"><span class="sci-n mono">${String(k + 1).padStart(2, "0")}</span><b>${esc(s.name)}</b><span>${esc(s.line)}</span><span class="stamp">${count(s)}</span></a></li>`).join("")}</ul>`;
  }
  if (kind === "section") {
    const s = sec(q.get("id")) || S.sections[0], k = S.sections.indexOf(s), prev = S.sections[k - 1], next = S.sections[k + 1];
    document.title = s.name + " · Science · Bathys";
    host.innerHTML = `<p class="crumb"><a href="science.html">Science</a> / ${esc(s.name)}</p>${rail(s.id)}
      <header class="ai-head"><h1>${esc(s.name)}</h1><p class="ai-sub">${esc(s.line)}</p></header>
      <section class="sci-101" aria-labelledby="o-h"><div class="sc-text"><h2 id="o-h"><span class="sci-badge">101</span> ${esc(s.name.replace(/^Life: /, "").replace(/^The /, "").replace(/^./, (c) => c.toUpperCase()))}, the first lesson</h2>
        ${s.opener ? s.opener.map((p) => `<p>${p}</p>`).join("") : `<p class="sc-stub stamp">This section's 101 is being written <span class="sample">to write</span></p>`}</div>
        ${s.tool ? `<div class="sci-tool">${TOOLS[s.tool]}</div>` : ""}</section>
      <section aria-labelledby="a-h"><h2 id="a-h" class="sci-h">Science articles</h2><p class="stamp">${count(s)}</p><ul class="sci-list" role="list">${s.articles.map(row).join("")}</ul></section>
      <nav class="sci-pn" aria-label="Other science sections">${prev ? `<a href="${sUrl(prev.id)}">← ${esc(prev.name)}</a>` : "<span></span>"}${next ? `<a href="${sUrl(next.id)}">${esc(next.name)} →</a>` : ""}</nav>`;
  }
  if (kind === "article") {
    const id = q.get("id") in S.articles ? q.get("id") : "heatwaves", a = S.articles[id], s = sec(a.section), ids = s.articles, k = ids.indexOf(id);
    document.title = a.title + " · Science · Bathys";
    const head = `<p class="crumb"><a href="science.html">Science</a> / <a href="${sUrl(s.id)}">${esc(s.name)}</a> / ${esc(a.title)}</p>`;
    const pn = `<nav class="sci-pn" aria-label="More in ${esc(s.name)}">${ids[k - 1] ? `<a href="${aUrl(ids[k - 1])}">← ${esc(S.articles[ids[k - 1]].title)}</a>` : "<span></span>"}${ids[k + 1] ? `<a href="${aUrl(ids[k + 1])}">${esc(S.articles[ids[k + 1]].title)} →</a>` : ""}</nav>`;
    if (a.state === "planned") host.innerHTML = `${head}<header class="ai-head"><p class="sci-kick mono">Science article · ${esc(s.name)}</p><h1>${esc(a.title)}</h1></header><p class="sc-stub stamp">This science article is not written yet <span class="sample">to write</span></p>${pn}`;
    else if (a.state === "short") host.innerHTML = `${head}<article class="sa"><header class="ai-head"><p class="sci-kick mono">Science article · ${esc(s.name)}</p><h1>${esc(a.title)}</h1></header>
        ${a.fig ? `<figure class="sa-hero"><img src="${esc(a.fig[0])}" alt="${esc(a.fig[1])}"><figcaption class="stamp">${a.cap || ""}</figcaption></figure>` : ""}
        <div class="sa-body">${a.body.map((p) => `<p>${p}</p>`).join("")}${a.links ? `<p class="ch-links">${a.links}</p>` : ""}
        <p class="sc-stub stamp">A short piece, written before the encyclopedia was planned. The full science article is to be written <span class="sample">short piece</span></p></div></article>${pn}`;
    else if (window.renderScienceArticle) host.innerHTML = head + window.renderScienceArticle(id, a, s, { esc, aUrl, sUrl }) + pn;
  }
  bindTools();
})();
