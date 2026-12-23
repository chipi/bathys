// usage: node check.mjs <url> [--norec]   (Cesium app; the URL gets ?tier=2 appended so the governor cannot change the tier)
// Evidence for: sea surface + sky under water (A1), HUD real metres (A3), S2 floor clamp (scripted zoom through the seabed),
// M2 context loss and restore (WEBGL_lose_context) in slice and volume mode, imagery sampler, Rec.
// Exit code 1 if a check fails.
import puppeteer from 'puppeteer-core';
const [url0, flag] = process.argv.slice(2);
const url = url0 + (url0.includes('?') ? '&' : '?') + 'tier=2';
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 1 });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push('console: ' + m.text()); });
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 240000 });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const check = (name, ok, extra = '') => { if (!ok) fails++; console.log(ok ? 'PASS' : 'FAIL', name, extra); };
const snap = () => p.evaluate(() => { const s = window.__proto.viewer.scene, st = window.__proto.state(); return { alt: Math.round(st.alt), floorRaw: Math.round(st.floor), k: st.exaggeration, seaShow: window.__proto.sea?.show ?? null, skyBoxShow: s.skyBox.show, hud: document.getElementById('hud').textContent }; });
await p.evaluate(() => window.__proto.exaggeration(5));
for (const [name, fn] of [['above sea (50 km)', () => window.__proto.look({ from: [-29.35, 36.05, 50000], to: [-29, 36.3, -3400], fixedFrom: true })], ['under sea (-1800 m x5 -> -9000 raw)', () => window.__proto.jump(-2, 1)]]) {
  await p.evaluate(fn); await wait(4000);
  console.log(name, JSON.stringify(await snap()));
}
await p.evaluate(() => window.__proto.exaggeration(1));

// ---- S2: scripted zoom straight down into the seabed ----
const zoom = (clamp) => p.evaluate(async (clamp) => {
  const pr = window.__proto, sc = pr.scene;
  pr.setClamp(clamp);
  pr.look({ from: [-29.0, 36.3, -2500], to: [-29.0, 36.3, -4000], fixedFrom: true });
  await new Promise((r) => setTimeout(r, 3000));
  for (let i = 0; i < 30; i++) { pr.viewer.camera.moveForward(400); sc.render(); }
  sc.render();
  const st = pr.state();
  return { alt: st.alt, floor: st.floor, clamp: st.clamp };
}, clamp);
const off = await zoom(false);
check('S2 repro: without the clamp the zoom ends below the floor', off.alt < off.floor, JSON.stringify(off));
const on = await zoom(true);
check('S2 with the clamp the zoom ends above the floor', on.alt > on.floor, JSON.stringify(on));

// ---- M2: lose and restore the WebGL context ----
const lose = async (mode) => {
  await p.evaluate(async (mode) => {
    const pr = window.__proto; pr.exaggeration(1); pr.look({ from: [-29.0, 36.2, 60000], to: [-29.0, 36.5, -1000], fixedFrom: true });
    await pr.water.set({ mode, layer: 'temperature', area: 'azores', particles: true });
    await new Promise((r) => setTimeout(r, 2500));
  }, mode);
  const before = await p.evaluate(() => { const s = window.__proto.state(); return { lon: s.lon, lat: s.lat, alt: s.alt, frames: s.frames, prims: window.__proto.waterPrimCount(), trails: window.__proto.trailsShown(), rec: s.recoveries }; });
  await p.evaluate(() => { window.__recovered = null; const gl = window.__proto.scene.canvas.getContext('webgl2'); const ext = gl.getExtension('WEBGL_lose_context'); window.__ext = ext; ext.loseContext(); });
  await wait(400);
  const mid = await p.evaluate(() => ({ recovering: window.__proto.state().recovering, lost: window.__health.contextLost }));
  await p.evaluate(() => window.__ext.restoreContext());
  await p.waitForFunction('window.__recovered', { timeout: 20000 }).catch(() => {});
  await wait(3000);
  const after = await p.evaluate(() => { const s = window.__proto.state(); return { lon: s.lon, lat: s.lat, alt: s.alt, frames: s.frames, prims: window.__proto.waterPrimCount(), trails: window.__proto.trailsShown(), rec: s.recoveries, how: window.__recovered, hErr: window.__health.errors, restored: window.__health.contextRestored }; });
  const moved = Math.hypot(after.lon - before.lon, after.lat - before.lat) * 111000, dAlt = Math.abs(after.alt - before.alt);
  console.log(mode, 'before', JSON.stringify(before), 'during', JSON.stringify(mid), 'after', JSON.stringify(after));
  check(`M2 ${mode}: context lost seen, recovering flag set`, mid.recovering === true && mid.lost >= 1);
  check(`M2 ${mode}: rebuilt once, by the restored event`, after.rec === before.rec + 1 && after.how === 'restored', `how=${after.how}`);
  check(`M2 ${mode}: frames drawn after the restore`, after.frames > before.frames, `frames ${before.frames} -> ${after.frames}`);
  check(`M2 ${mode}: camera restored (moved ${moved.toFixed(2)} m, altitude changed ${dAlt.toFixed(2)} m)`, moved < 5 && dAlt < 5);
  check(`M2 ${mode}: water rebuilt (primitives ${before.prims} -> ${after.prims}, trails ${before.trails} -> ${after.trails})`, after.prims === before.prims && after.trails === before.trails);
  check(`M2 ${mode}: render errors 0`, after.hErr === 0);
};
await lose('slice');
await lose('volume');
// a frame is really drawn after the second restore: change the view and wait for postRender
const drawn = await p.evaluate(async () => { const f0 = window.__proto.state().frames; window.__proto.look({ from: [-29.0, 36.1, 40000], to: [-29.0, 36.4, -2000], fixedFrom: true }); await new Promise((r) => setTimeout(r, 2500)); return window.__proto.state().frames - f0; });
check('M2 a frame is drawn after the restore', drawn > 0, `frames drawn ${drawn}`);

console.log('sampler', JSON.stringify(await p.evaluate(() => window.__proto.samplerInfo())));
console.log('tier', JSON.stringify(await p.evaluate(() => { const t = window.__proto.tiers; return { tier: t.tier, forced: t.forced, probe: t.probe, start: t.startSource }; })));
if (flag !== '--norec') {
  const rec = await p.evaluate(() => { window.__proto.water.set({ mode: 'off' }); return window.__rec.run(); });
  console.table(rec.map((r) => ({ path: r.path, median: +r.median?.toFixed(1), max: +r.max?.toFixed(1), tiles: r.tiles, flightS: +r.seconds.toFixed(1), settleMs: r.settleMs })));
}
check('page errors 0', errs.length === 0, JSON.stringify(errs.slice(0, 5)));
console.log(fails ? `CHECK FAIL (${fails})` : 'CHECK PASS');
await b.close();
process.exit(fails ? 1 : 0);
