// Credits, Colophon and Library (RFC-007): each page draws from the records in data/, built by
// scripts/mockup_provenance.py. Nothing here is typed by hand.
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const get = async (n) => (await (await fetch(`data/${n}.json`)).json());
const pages = (list) => list.map((u) => `<a href="${esc(u.page)}">${esc(u.title)}</a>`).join(", ");
const toc = (groups) => `<nav class="pv-toc" aria-label="Contents">${groups.map((g) => `<a href="#${g.id}">${esc(g.name)} <span>${g.n}</span></a>`).join("")}</nav>`;

async function credits(root) {
  const [img, src] = await Promise.all([get("images"), get("sources")]);
  const S = Object.fromEntries(src.entries.map((s) => [s.id, s]));
  const groups = Object.entries(img.entries.reduce((a, e) => ((a[e.source] ||= []).push(e), a), {}))
    .map(([id, es]) => ({ id, name: S[id]?.name || id, n: es.length, es }));
  root.innerHTML = `<p class="pv-sum"><b>${img.entries.length}</b> images from <b>${groups.length}</b> sources. Use of an agency's or institution's imagery does not imply its endorsement; trademarks belong to their owners.</p>${toc(groups)}` +
    groups.map((g) => `<section class="pv-src" id="${g.id}"><header><h2>${esc(g.name)}</h2><p class="stamp">${esc(S[g.id]?.licence || "")}${S[g.id]?.url ? ` · <a href="${esc(S[g.id].url)}" target="_blank" rel="noopener noreferrer external">${esc(new URL(S[g.id].url).host)} ↗</a>` : ""}</p></header>
      <ul class="pv-list">${g.es.map((e) => `<li class="pv-img"><img src="${esc(e.path)}" alt="" loading="lazy"><div><b>${esc(e.title)}</b><span>${esc(e.author)}</span>
        <span class="stamp">${e.licence_url ? `<a href="${esc(e.licence_url)}" target="_blank" rel="noopener noreferrer external">${esc(e.licence)}</a>` : esc(e.licence)}${e.source_url ? ` · <a href="${esc(e.source_url)}" target="_blank" rel="noopener noreferrer external">original ↗</a>` : ""}${e.modifications?.length ? ` · changed: ${esc(e.modifications.join(", "))}` : ""}</span>
        <span class="pv-used">Used on ${pages(e.used_on)}</span></div></li>`).join("")}</ul></section>`).join("");
}

async function colophon(root) {
  const w = await get("original-work");
  const groups = Object.entries(w.entries.reduce((a, e) => ((a[e.section] ||= []).push(e), a), {}))
    .map(([name, es]) => ({ id: name.toLowerCase().replace(/[^a-z]+/g, "-"), name, n: es.length, es }));
  root.innerHTML = `<p class="pv-sum">Everything Bathys makes itself, and how. Reused material is on <a href="credits.html">Credits</a>; every link we send you to is in the <a href="library.html">Library</a>.</p>${toc(groups)}` +
    groups.map((g) => `<section class="pv-src" id="${g.id}"><header><h2>${esc(g.name)}</h2></header><ul class="pv-list">${g.es.map((e) => `<li><div><b>${esc(e.item)}</b><span>${esc(e.what)}</span><span class="stamp">${esc(e.made)}</span>${e.used_on.length ? `<span class="pv-used">On ${pages(e.used_on.slice(0, 8))}${e.used_on.length > 8 ? ` and ${e.used_on.length - 8} more pages` : ""}</span>` : ""}</div></li>`).join("")}</ul></section>`).join("") +
    `<section class="pv-src" id="measured"><header><h2>What we measure</h2></header><p>Page views and a few actions (which entries are opened, links copied, tours started), counted without cookies, without storing anything in your browser, and without personal data, on our own address (RFC-009). The mockup measures nothing.</p></section>`;
}

async function library(root) {
  const [l, src] = await Promise.all([get("links"), get("sources")]);
  const S = Object.fromEntries(src.entries.map((s) => [s.id, s]));
  const groups = Object.entries(l.entries.reduce((a, e) => ((a[e.source] ||= []).push(e), a), {}))
    .map(([id, es]) => ({ id, name: S[id]?.name || id, n: es.length, es }));
  root.innerHTML = `<p class="pv-sum"><b>${l.entries.length}</b> links to <b>${groups.length}</b> sources. We send you to the original wherever we can: the operator's own page first. Each link was last checked on the date beside it.</p>${toc(groups)}` +
    groups.map((g) => `<section class="pv-src" id="${g.id}"><header><h2>${esc(g.name)}</h2><p class="stamp">${esc(g.es[0].kind)}</p></header><ul class="pv-list">${g.es.map((e) => `<li><div>
      <a class="pv-out" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer external" hreflang="${esc(e.language)}">${esc(e.label)} ↗</a>
      <span class="stamp">${esc(e.host)} · ${esc(e.tier)} · ${esc(e.language)} · ${e.last_checked ? `checked ${esc(e.last_checked)}, answered ${esc(e.status)}` : "not checked yet"}</span>
      <span class="pv-used">From ${pages(e.pages)}</span></div></li>`).join("")}</ul></section>`).join("");
}

const root = document.querySelector("[data-prov]");
({ credits, colophon, library })[root.dataset.prov](root).catch((e) => { root.textContent = "The records could not be read: " + e.message; });
