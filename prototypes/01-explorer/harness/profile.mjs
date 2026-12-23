// usage: node profile.mjs <cesium|maplibre> <url> [cpuRate=4] [--headful]
// Use the production build (`npm run build`, then `npx vite preview --host --port <p>`), not the dev server.
// Phone-like load applied BEFORE navigation: CPU slowed (default 4x), network 4G (9 Mbit/s down, 1.5 Mbit/s up, 170 ms RTT),
// cache disabled, iPhone viewport at DPR 3. Measures in both apps the same way:
//   - first interactive: navigation start (performance.now() = 0) to the first state().tilesLoaded === true
//   - peak JS heap, sampled every 500 ms (performance.memory, Chrome only)
//   - the in-page "Rec" (shared/rec.js): every fly() path, flight-only frame median / max, tiles fetched, settle time
//   - WebGL context losses and render errors (shared/health.js)
// Writes screens/profile-<engine>.json. Without a GPU the browser falls back to software GL (SwiftShader): numbers are
// CPU-bound and pessimistic for GPU work.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [engine, url, rateArg, flag] = process.argv.slice(2);
const rate = Number(rateArg || 4), headful = flag === '--headful';
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
fs.mkdirSync(out, { recursive: true });
const args = ['--no-sandbox', '--ignore-gpu-blocklist', '--enable-precise-memory-info'];
if (!headful) args.push('--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader');
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: !headful, args });
const p = await b.newPage();
await p.setViewport({ width: 430, height: 800, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const cdp = await p.createCDPSession();
await cdp.send('Network.enable');
await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 170, downloadThroughput: (9 * 1e6) / 8, uploadThroughput: (1.5 * 1e6) / 8 });
await cdp.send('Emulation.setCPUThrottlingRate', { rate });
await p.evaluateOnNewDocument(() => {
  window.__fi = null;
  const t = setInterval(() => {
    try { if (window.__ready === true && window.__proto.state().tilesLoaded === true) { window.__fi = performance.now(); clearInterval(t); } } catch { /* not up yet */ }
  }, 50);
});
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
let peak = 0;
const sampler = setInterval(async () => {
  try { const h = await p.evaluate(() => (performance.memory ? performance.memory.usedJSHeapSize / 1e6 : 0)); if (h > peak) peak = h; } catch { /* navigating */ }
}, 500);
await p.goto(url);
await p.waitForFunction('window.__fi !== null', { timeout: 600000, polling: 200 });
const firstInteractiveMs = await p.evaluate(() => window.__fi);
const t0 = Date.now();
const results = await p.evaluate(() => window.__rec.run());
const info = await p.evaluate(() => {
  const c = document.createElement('canvas').getContext('webgl2'); const e = c.getExtension('WEBGL_debug_renderer_info');
  return { gl: e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a', health: window.__health ?? null, heapNow: performance.memory ? performance.memory.usedJSHeapSize / 1e6 : null };
});
clearInterval(sampler);
console.log(`${engine} cpu x${rate} 4G, first interactive ${(firstInteractiveMs / 1000).toFixed(1)} s, Rec ${((Date.now() - t0) / 1000).toFixed(0)} s, peak heap ${peak.toFixed(0)} MB, ctxlost ${info.health?.contextLost}, renderer: ${info.gl}`);
console.table(results.map((r) => ({ path: r.path, medianMs: +r.median?.toFixed(1), maxMs: +r.max?.toFixed(1), tiles: r.tiles, KB: r.kb, flightS: +r.seconds.toFixed(1), settleMs: r.settleMs })));
console.log('errors', errs.slice(0, 5));
fs.writeFileSync(path.join(out, `profile-${engine}.json`), JSON.stringify({ engine, rate, firstInteractiveMs, peakHeapMB: peak, ...info, results, errors: errs }, null, 1));
await b.close();
