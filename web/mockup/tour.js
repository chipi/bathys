// The Curator Tour, a sketch of RFC-008: episodes with captions and timed stages that act on the Globe (open a hero, turn the
// globe). No recorded voice yet: the clock runs on its own, and the browser's own voice can read the captions (free, local).
// The position lives in the address (?tour=curator&ep=<id>&t=<s>), nothing is stored in the browser.
(function () {
  // Scripts drafted with a language model for the mockup and reviewed by the owner before shipping (ADR-002).
  const EP = [
    ["thistlegorm", "A wreck that became a reef", ["In October 1941 a German bomber sank the SS Thistlegorm in the Strait of Gubal.", "She lies about thirty metres down, her cargo of trucks and motorcycles still in the holds.", "Eighty years on, corals and fish have made her a reef."]],
    ["lucky", "Life without sunlight", ["South-west of the Azores, 1,700 metres down, the seafloor is pulling apart.", "Water seeps into the rock, is heated, and rises again as black smoke rich in metals.", "Mussels and shrimp live here on that chemistry, not on the sun."]],
    ["gibraltar", "Two seas meeting", ["At Gibraltar the Atlantic flows into the Mediterranean on top.", "Underneath, the saltier, heavier Mediterranean water pours out the other way.", "It sinks down the slope and spreads far into the Atlantic."]],
    ["cocos", "Where hammerheads gather", ["Cocos Island is the top of an underwater mountain range.", "By day, scalloped hammerheads school over its seamounts by the hundred.", "We know of one hundred and three records of them around the island."]],
    ["corridor", "A road in the sea", ["Tagged hammerheads travel between Cocos and the Galápagos, about seven hundred kilometres.", "Until a tagging dataset can be shown, we draw the corridor as an approximate path."]],
    ["challenger", "The deepest place", ["The Challenger Deep, almost eleven kilometres down.", "Two people reached it in 1960 in the bathyscaphe Trieste, and James Cameron alone in 2012."]],
  ];
  const SECS = 5.5;   // seconds per caption line
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ep = 0, t = 0, playing = false, timer = null, voice = false, cc = true, compact = false, lastLine = -1;
  const len = (k) => EP[k][2].length * SECS;

  const box = document.createElement("section");
  box.className = "tour"; box.hidden = true; box.setAttribute("aria-label", "The Curator Tour");
  document.body.append(box);
  const start = document.createElement("button");
  start.type = "button"; start.className = "btn tour-start"; start.textContent = "Take the tour";
  document.querySelector(".hud-top").append(start);
  start.addEventListener("click", () => open(0, 0, true));

  function render() {
    const [id, title, lines] = EP[ep];
    const line = Math.min(lines.length - 1, Math.floor(t / SECS));
    box.classList.toggle("tour-compact", compact);
    box.innerHTML = `<div class="tour-head"><span class="tour-count mono">Episode ${ep + 1} of ${EP.length}</span>
        <button type="button" class="tour-ico" data-a="compact" aria-label="${compact ? "Expand the player" : "Make the player small"}">${compact ? "▴" : "▾"}</button>
        <button type="button" class="tour-ico" data-a="stop" aria-label="Stop the tour">×</button></div>
      <h3>${esc(title)}</h3>
      ${cc ? `<p class="tour-cc" aria-live="polite">${esc(lines[line])}</p>` : ""}
      <input type="range" class="tour-scrub" min="0" max="${len(ep)}" step="0.5" value="${t}" aria-label="Position in the episode">
      <div class="tour-ctl"><button type="button" data-a="prev" aria-label="Previous episode">⏮</button>
        <button type="button" data-a="play" class="tour-play" aria-label="${playing ? "Pause" : "Play"}">${playing ? "❚❚" : "▶"}</button>
        <button type="button" data-a="next" aria-label="Next episode">⏭</button>
        <button type="button" data-a="cc" aria-pressed="${cc}">CC</button>
        <button type="button" data-a="voice" aria-pressed="${voice}">Voice</button>
        <button type="button" data-a="tx">Transcript</button></div>
      <div class="tour-tx" hidden>${EP.map(([, ti, ls], k) => `<h4>${k + 1}. ${esc(ti)}</h4><p>${esc(ls.join(" "))}</p>`).join("")}</div>
      <p class="tour-foot stamp">The tour is moving the globe; press pause to take the controls. Script drafted with AI, reviewed by the owner. No recorded voice yet${voice ? ": your browser reads it" : ""}.</p>`;
    box.querySelector(".tour-scrub").addEventListener("input", (e) => seek(+e.target.value));
    box.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => act(b.dataset.a)));
    if (line !== lastLine) { lastLine = line; if (voice && playing) say(lines[line]); }
  }

  function stagesUpTo() {   // catch-up: apply every stage of this episode so far, in order (here: one, open the hero)
    const id = EP[ep][0];
    const pin = document.querySelector(`.hl-pin[data-hero="${id}"]`);
    if (!pin) {   // turn the globe to the side that shows it
      for (const side of ["atlantic", "americas", "indopacific"]) {
        document.querySelector(`.hl-sides [data-side="${side}"]`)?.click();
        if (document.querySelector(`.hl-pin[data-hero="${id}"]`)) break;
      }
    }
    document.querySelector(`.hl-pin[data-hero="${id}"]`)?.click();
  }

  function say(s) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = "en-GB"; u.rate = 0.95; speechSynthesis.speak(u); } catch {} }
  function addr() { const u = new URL(location.href); u.searchParams.set("tour", "curator"); u.searchParams.set("ep", EP[ep][0]); u.searchParams.set("t", String(Math.floor(t))); u.searchParams.delete("hero"); history.replaceState(null, "", u); }
  function tick() { t += 0.5; if (t >= len(ep)) { if (ep < EP.length - 1) { ep++; t = 0; lastLine = -1; stagesUpTo(); } else { pause(); t = len(ep); } } addr(); render(); }
  function play() { if (playing) return; playing = true; timer = setInterval(tick, 500); render(); }
  function pause() { playing = false; clearInterval(timer); try { speechSynthesis.cancel(); } catch {} render(); }
  function seek(s) { t = Math.max(0, Math.min(len(ep), s)); lastLine = -1; addr(); render(); }
  function go(k) { ep = (k + EP.length) % EP.length; t = 0; lastLine = -1; stagesUpTo(); addr(); render(); }
  function act(a) {
    if (a === "play") playing ? pause() : play();
    else if (a === "next") go(ep + 1);
    else if (a === "prev") go(ep - 1);
    else if (a === "cc") { cc = !cc; render(); }
    else if (a === "voice") { voice = !voice; lastLine = -1; if (!voice) try { speechSynthesis.cancel(); } catch {} render(); }
    else if (a === "tx") { const x = box.querySelector(".tour-tx"); x.hidden = !x.hidden; }
    else if (a === "compact") { compact = !compact; render(); }
    else if (a === "stop") stop();
  }
  function open(k, s, autoplay) {
    ep = k; t = s; box.hidden = false; document.body.classList.add("tour-on"); stagesUpTo(); addr(); render();
    if (autoplay) play();
  }
  function stop() {
    pause(); box.hidden = true; document.body.classList.remove("tour-on");
    const u = new URL(location.href); ["tour", "ep", "t"].forEach((k) => u.searchParams.delete(k)); history.replaceState(null, "", u);
  }

  // A shared or reloaded address resumes paused at its place: one press to play (no autoplay).
  const q = new URL(location.href).searchParams;
  if (q.get("tour") === "curator") {
    const k = Math.max(0, EP.findIndex((e) => e[0] === q.get("ep")));
    setTimeout(() => open(k, +q.get("t") || 0, false), 300);
  }
  if (matchMedia("(prefers-reduced-motion: reduce), (prefers-contrast: more)").matches) cc = true;
  void reduce;
})();
