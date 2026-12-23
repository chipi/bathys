// "Rec" button for both apps: runs each fly() path once, with the frame statistics reset before every path, and shows the
// median and maximum frame time (flight only) and the number of tile files fetched, plus the settle time after it, so a phone can be measured by hand.
//   initRec({ container, paths, fly(i) -> Promise, resetStats(), state() -> { medianFrameMs, maxFrameMs, tilesLoaded } })
// Results are also left in window.__rec.results (and returned by window.__rec.run()) for the harness.

export function initRec({ container, paths, fly, resetStats, state }) {
  let tiles = 0, bytes = 0;
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (e.name.includes('/tiles/')) { tiles++; bytes += e.transferSize || 0; }
    }).observe({ type: 'resource', buffered: false });
  } catch { /* resource timing not available: tiles stay 0 */ }

  const out = document.createElement('div');
  out.id = 'rec';
  out.style.cssText = 'position:fixed;z-index:6;left:8px;bottom:96px;background:rgba(6,24,48,.88);color:#cfe4f2;padding:6px 8px;border-radius:6px;font:12px/1.35 ui-monospace,monospace;white-space:pre;display:none;max-width:calc(100vw - 16px)';
  document.body.append(out);
  const btn = document.createElement('button');
  btn.textContent = 'Rec'; btn.id = 'recbtn';
  container.append(btn);

  const api = { results: [], running: false };
  const settled = async (ms) => {
    const t0 = performance.now();
    while (performance.now() - t0 < ms) { if (state().tilesLoaded === true) return true; await new Promise((r) => setTimeout(r, 100)); }
    return false;
  };
  api.run = async () => {
    if (api.running) return api.results;
    api.running = true; api.results = []; btn.classList.add('on'); out.style.display = 'block';
    for (let i = 0; i < paths.length; i++) {
      out.textContent = `Rec: path ${i + 1}/${paths.length} ...\n` + fmt(api.results);
      resetStats();
      const t0 = tiles, b0 = bytes, c0 = performance.now();
      await fly(i);
      // snapshot the frame statistics the moment the flight ends: after it, a request-render app draws nothing while idle
      // and the idle gap would show up as a huge max frame time. The wait for the tiles is timed on its own.
      const st = state(), c1 = performance.now();
      const loaded = await settled(20000);
      api.results.push({ path: paths[i].label, median: st.medianFrameMs, max: st.maxFrameMs, tiles: tiles - t0, kb: Math.round((bytes - b0) / 1024), seconds: (c1 - c0) / 1000, settleMs: loaded ? Math.round(performance.now() - c1) : null, settled: loaded });
    }
    api.running = false; btn.classList.remove('on');
    out.textContent = fmt(api.results);
    return api.results;
  };
  btn.onclick = () => { if (!api.running) api.run(); else out.style.display = out.style.display === 'none' ? 'block' : 'none'; };
  out.onclick = () => { out.style.display = 'none'; };
  window.__rec = api;
  return api;
}

function fmt(rs) {
  const f = (v) => (v == null ? '  -  ' : v.toFixed(1).padStart(6));
  return ['path                      median ms  max ms  tiles  KB  settle ms (after the flight)'].concat(rs.map((r) => `${r.path.padEnd(25).slice(0, 25)} ${f(r.median)}  ${f(r.max)}  ${String(r.tiles).padStart(5)}  ${r.kb}  ${r.settled ? r.settleMs : 'not settled in 20 s'}`)).join('\n');
}
