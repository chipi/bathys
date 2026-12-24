// Gallery (RFC-007 §8): one image large with its credit, a counter, a thumbnail strip, arrows and swipe to move, pinch and
// double-tap to zoom (drag to look around when zoomed), Esc or swipe down to close, focus kept inside, the next image
// preloaded, and its own address (img=<n>). Items: { src, alt, title, author, licence, source_url }.
(function () {
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let items = [], i = 0, box = null, prevFocus = null, onClose = null;
  let scale = 1, tx = 0, ty = 0;

  function build() {
    box = document.createElement("div");
    box.className = "gal"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Gallery");
    box.innerHTML = `<div class="gal-top"><span class="gal-count mono" aria-live="polite"></span><button type="button" class="gal-x" aria-label="Close the gallery">×</button></div>
      <div class="gal-stage"><button type="button" class="gal-nav gal-prev" aria-label="Previous image">‹</button><img class="gal-img" alt=""><button type="button" class="gal-nav gal-next" aria-label="Next image">›</button></div>
      <p class="gal-cap"></p><div class="gal-thumbs" role="list"></div>`;
    document.body.append(box);
    box.querySelector(".gal-x").addEventListener("click", close);
    box.querySelector(".gal-prev").addEventListener("click", () => go(i - 1));
    box.querySelector(".gal-next").addEventListener("click", () => go(i + 1));
    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.stopPropagation(); close(); }
      else if (e.key === "ArrowRight") go(i + 1);
      else if (e.key === "ArrowLeft") go(i - 1);
      else if (e.key === "Tab") {   // keep focus inside
        const f = [...box.querySelectorAll("button")].filter((b) => !b.hidden);
        const k = f.indexOf(document.activeElement);
        if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    gestures(box.querySelector(".gal-stage"), box.querySelector(".gal-img"));
  }

  function setTransform(img) { img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`; }
  function resetZoom(img) { scale = 1; tx = 0; ty = 0; setTransform(img); }

  function gestures(stage, img) {
    const pts = new Map(); let start = null, pinch0 = 0, scale0 = 1, lastTap = 0;
    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".gal-nav")) return;
      stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) start = { x: e.clientX, y: e.clientY, tx, ty, t: performance.now() };
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); scale0 = scale; }
    });
    stage.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { const [a, b] = [...pts.values()]; scale = Math.min(4, Math.max(1, scale0 * Math.hypot(a.x - b.x, a.y - b.y) / pinch0)); setTransform(img); }
      else if (pts.size === 1 && start && scale > 1) { tx = start.tx + e.clientX - start.x; ty = start.ty + e.clientY - start.y; setTransform(img); }
    });
    const end = (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (pts.size || !start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y, quick = performance.now() - start.t < 500;
      if (scale === 1 && quick && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1));
      else if (scale === 1 && quick && dy > 80 && Math.abs(dy) > Math.abs(dx)) close();
      else if (Math.abs(dx) < 6 && Math.abs(dy) < 6) {
        const now = performance.now();
        if (now - lastTap < 300) { if (scale > 1) resetZoom(img); else { scale = 2.5; setTransform(img); } }
        lastTap = now;
      }
      start = null;
    };
    stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
    stage.addEventListener("wheel", (e) => { e.preventDefault(); scale = Math.min(4, Math.max(1, scale * (e.deltaY < 0 ? 1.15 : 0.87))); if (scale === 1) { tx = 0; ty = 0; } setTransform(img); }, { passive: false });
  }

  function go(n) {
    i = (n + items.length) % items.length;
    const it = items[i], img = box.querySelector(".gal-img");
    resetZoom(img);
    if (!reduce) { img.classList.remove("gal-in"); void img.offsetWidth; img.classList.add("gal-in"); }
    img.src = it.src; img.alt = it.alt || it.title || "";
    box.querySelector(".gal-count").textContent = `${i + 1} of ${items.length}`;
    box.querySelector(".gal-cap").innerHTML = `<b>${esc(it.title)}</b> <span class="stamp">${esc(it.author)}${it.licence ? " · " + esc(it.licence) : ""}${it.source_url ? ` · <a href="${esc(it.source_url)}" target="_blank" rel="noopener noreferrer external">original ↗</a>` : ""}</span>`;
    box.querySelectorAll(".gal-thumb").forEach((t, k) => t.setAttribute("aria-current", String(k === i)));
    box.querySelector(`.gal-thumb[data-k="${i}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" });
    [i + 1, i - 1].forEach((k) => { const p = items[(k + items.length) % items.length]; if (p) new Image().src = p.src; });
    const u = new URL(location.href); u.searchParams.set("img", String(i + 1)); history.replaceState(null, "", u);
  }

  function open(list, start, opts = {}) {
    if (!box) build();
    items = list; onClose = opts.onClose || null; prevFocus = document.activeElement;
    box.querySelector(".gal-thumbs").innerHTML = items.map((it, k) => `<button type="button" class="gal-thumb" role="listitem" data-k="${k}" aria-label="Image ${k + 1}: ${esc(it.title)}"><img src="${esc(it.src)}" alt="" loading="lazy"></button>`).join("");
    box.querySelectorAll(".gal-thumb").forEach((t) => t.addEventListener("click", () => go(+t.dataset.k)));
    box.hidden = false; document.body.classList.add("gal-open");
    go(start || 0);
    box.querySelector(".gal-x").focus();
  }

  function close() {
    if (!box || box.hidden) return;
    box.hidden = true; document.body.classList.remove("gal-open");
    const u = new URL(location.href); u.searchParams.delete("img"); history.replaceState(null, "", u);
    if (onClose) onClose();
    prevFocus?.focus?.();
  }

  window.Gallery = { open, close };
})();
