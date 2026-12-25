// Renders one story from window.STORIES into <main class="story">. Classic script: it runs before mockup.js binds the page.
(() => {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const id = new URLSearchParams(location.search).get("id") || "murres";
  const s = (window.STORIES || {})[id], main = document.querySelector("main.story");
  if (!s) { main.innerHTML = `<p class="s-dek" style="padding:48px var(--gutter)">No such story.</p>`; return; }
  const kind = (h) => (/^species/.test(h) ? " k-species" : /^(place|places|migration)/.test(h) ? " k-place" : "");
  // In a paragraph: [words](address) is a link to an entry, {ev:key} is an evidence marker.
  const text = (t) => esc(t)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, w, h) => `<a class="chip${kind(h)}" href="${h}">${w}</a>`)
    .replace(/\s*\{ev:([a-z0-9-]+)\}/g, (_, k) => { const e = s.evidence[k]; return e ? `<button class="ev" type="button" aria-label="Evidence" data-claim="${esc(e[0])}" data-obs="${esc(e[1])}" data-src="${esc(e[2])}"></button>` : ""; });
  // A line of published values: [[label, value], ...]. The values are also given as a list, for readers who cannot see the line.
  const lineChart = (x) => { const W = 720, H = 260, L = 46, R = 12, T = 12, B = 30, v = x.rows.map((r) => r[1]).filter((n) => n !== null), lo = x.min ?? Math.min(...v), hi = x.max ?? Math.max(...v);
    const X = (k) => L + (W - L - R) * k / (x.rows.length - 1), Y = (n) => T + (H - T - B) * (1 - (n - lo) / (hi - lo)), ticks = [lo, (lo + hi) / 2, hi];
    const every = Math.ceil(x.rows.length / 8);
    return `<figure class="s-chart s-line"><p class="label">${esc(x.title)}</p><p class="stamp">${esc(x.unit)}</p>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(x.alt || x.title)}">
        ${ticks.map((t) => `<line x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}" class="s-grid"/><text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end" class="s-tick">${esc(Number(t.toFixed(2)))}</text>`).join("")}
        ${x.mark ? `<line x1="${L}" x2="${W - R}" y1="${Y(x.mark[0])}" y2="${Y(x.mark[0])}" class="s-markline"/>` : ""}
        ${x.rows.reduce((runs, r, k) => { if (r[1] === null) runs.push([]); else runs[runs.length - 1].push(`${X(k).toFixed(1)},${Y(r[1]).toFixed(1)}`); return runs; }, [[]]).filter((run) => run.length).map((run) => `<polyline fill="none" class="s-path" points="${run.join(" ")}"/>`).join("")}
        ${x.rows.map((r, k) => (k % every === 0 || k === x.rows.length - 1 ? `<text x="${X(k)}" y="${H - 8}" text-anchor="middle" class="s-tick">${esc(r[0])}</text>` : "")).join("")}
      </svg>${x.mark ? `<p class="stamp s-mark">The dashed line marks ${esc(x.mark[1])}: ${esc(x.mark[0])}.</p>` : ""}
      <details class="s-values"><summary class="stamp">The values</summary><p class="stamp">${x.rows.map((r) => `${esc(r[0])}: ${r[1] === null ? "no full year" : esc(r[1])}`).join(" · ")}</p></details>
      <figcaption class="stamp">${esc(x.caption)} ${esc(x.source)}.</figcaption></figure>`; };
  const exhibit = (x) => !x ? "" : x.type === "line" ? lineChart(x) : x.type === "bars"
    ? `<figure class="s-chart s-bars"><p class="label">${esc(x.title)}</p><p class="stamp">${esc(x.unit)}</p><ul${x.mark ? ` style="--mark:${(x.mark[0] / x.max) * 100}%"` : ""}>${x.rows.map(([l, v, u]) => `<li><span>${esc(l)}</span><i><b style="width:${Math.max(0.6, (v / x.max) * 100)}%"></b>${Array.isArray(u) ? `<s style="left:${(u[0] / x.max) * 100}%;width:${((u[1] - u[0]) / x.max) * 100}%" title="${esc(u[0])} to ${esc(u[1])}"></s>` : ""}${x.mark ? "<u></u>" : ""}</i><em>${esc(v)}${u === undefined ? "" : Array.isArray(u) ? ` <small>${esc(u[0])}–${esc(u[1])}</small>` : ` <small>(${esc(u)})</small>`}</em></li>`).join("")}</ul>${x.mark ? `<p class="stamp s-mark">The line marks ${esc(x.mark[1])}: ${esc(x.mark[0])}.</p>` : ""}<figcaption class="stamp">${esc(x.caption)} ${esc(x.source)}.</figcaption></figure>`
    : x.type === "table"
    ? `<figure class="s-chart s-score"><p class="label">${esc(x.title)}</p><div class="s-scroll"><table><thead><tr>${x.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${x.rows.map((r) => `<tr>${r.map((c, k) => (k ? `<td data-h="${esc(x.head[k])}">${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div><figcaption class="stamp">${esc(x.caption)}</figcaption></figure>`
    : `<figure class="s-chart"><svg class="record" data-points="${x.points || 160}" data-seed="${x.seed || 3}" role="img" aria-label="${esc(x.alt)}"></svg><div class="axis">${x.axis.map((a) => `<span>${esc(a)}</span>`).join("")}</div><figcaption class="stamp">${esc(x.caption)} <span class="sample">sample</span></figcaption></figure>`;
  const links = (h, l) => (l && l.length ? `<section><h3 class="label">${h}</h3><ul>${l.map(([a, t]) => `<li><a href="${esc(a)}">${esc(t)}</a></li>`).join("")}</ul></section>` : "");
  document.title = `Bathys mockup: ${s.title}`;
  main.innerHTML = `
  <header class="s-open">
    ${s.hero ? `<figure class="s-open-fig"><img src="${esc(s.hero[0])}" alt="${esc(s.hero[1])}" width="900" height="599"><figcaption>${esc(s.hero[2])}${s.hero[3] ? ` · <a href="${esc(s.hero[3])}">${esc(s.hero[3].replace(/^https?:\/\//, ""))}</a>` : ""}</figcaption></figure>` : `<p class="sc-stub stamp">The opening picture is not made yet <span class="sample">to draw</span></p>`}
    <div class="s-open-t">
      <p class="label s-meta">Story · ${esc(s.collection)}</p>
      <h1>${esc(s.title)}</h1>
      <p class="s-dek">${esc(s.dek)}</p>
      <p class="stamp">${s.chapters.length} chapters · ${s.sources.length} sources · ${esc(s.published)}${s.reviewed !== true ? " · a draft, not yet reviewed" : ""}</p>
    </div>
  </header>
  <nav class="s-chapters" aria-label="Chapters"><ol>${s.chapters.map((c, k) => `<li><a href="#${c.id}"${k ? "" : ' aria-current="true"'}>${esc(c.h)}</a></li>`).join("")}</ol></nav>
  <article class="s-body">
    <p class="s-question"><span class="label">The question</span> ${esc(s.question)}</p>
    ${s.chapters.map((c) => `<section id="${c.id}"><h2>${esc(c.h)}</h2>${c.ps.map((p, k) => `<p>${text(p)}</p>${k === 0 && c.note ? `<aside class="s-note"><span class="label">Note</span> ${esc(c.note)}</aside>` : ""}`).join("")}${c.verdict ? `<p class="s-verdict"><span class="label">Verdict</span> <b>${esc(c.verdict[0])}.</b> ${esc(c.verdict[1])}</p>` : ""}${exhibit(c.exhibit)}</section>`).join("")}
    <footer class="s-end">
      <div class="s-follow">${links("In the Atlas", s.follow.atlas)}${links("In Science", s.follow.science)}${links("In the data", s.follow.data)}</div>
      <section><h3 class="label">Sources</h3><ol class="s-sources">${s.sources.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ol></section>
      <p class="stamp">Drafted with a language model from these sources${s.reviewed !== true ? "; a draft, not yet reviewed" : " and reviewed by an independent scientific reviewer"} (ADR-002).</p>
    </footer>
  </article>`;
})();
