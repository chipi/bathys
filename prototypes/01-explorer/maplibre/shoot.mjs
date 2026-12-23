// usage: node shoot.mjs <url> <label> [views] [dpr]  -> screens/ml-<view>-<label>.png (default DPR 3)
// Copy of harness/shootview.mjs with MapLibre-only views; prints the camera state for every shot.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const puppeteer = createRequire(path.join(here, '../harness/package.json'))('puppeteer-core');
const [url, label, only, dprArg] = process.argv.slice(2);
const out = path.resolve(here, '../screens');
const views = {
  gibraltarPath3: { from: [-6.1, 35.85, -150], to: [-5.97, 35.89, -400] },
  rockCoast: { from: [-5.28, 36.06, -40], to: [-5.345, 36.14, 150] },
  rockCoast2: { from: [-5.30, 36.10, -20], to: [-5.345, 36.14, 300] },
  gibraltarUnder: { from: [-5.9, 35.95, -60], to: [-5.9, 36.15, -300] },
  gibraltarAbove: { from: [-5.9, 35.5, 8_000], to: [-5.9, 36.0, 0], fixedFrom: true },
  azoresUnder2: { from: [-29.0, 36.3, -1800], to: [-29.0, 37, -2600] },
  azoresUnder: { from: [-29.0, 36.3, -1800], to: [-29.0, 37, 0] },
  azoresSea20km: { from: [-25.5, 37.3, 20_000], to: [-25.5, 37.8, 0], fixedFrom: true },
  azoresLand5km: { from: [-25.6, 37.7, 5_000], to: [-25.6, 37.8, 0], fixedFrom: true },
  azoresLand40km: { from: [-25.5, 37.0, 40_000], to: [-25.5, 37.8, 0], fixedFrom: true },
  challenger200km: { from: [142.2, 10.2, 200_000], to: [142.2, 11.33, -5000], fixedFrom: true },
  dogger150km: { from: [2.5, 53.0, 150_000], to: [2.5, 54.5, 0], fixedFrom: true },
  mariana1170km: { from: [145.3, 14.5, 1_170_000], to: [145.3, 14.5, 0], fixedFrom: true },
  shallowGibraltar: { from: [-5.9, 35.7, 3_000], to: [-5.9, 36.0, 0], fixedFrom: true },
  doggerLow: { from: [2.5, 53.6, 12_000], to: [2.5, 54.2, -20], fixedFrom: true },
  seam: { from: [-3.0, 41.0, 6_000], to: [-3.0, 42.0, 0], fixedFrom: true },
};
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
const p = await b.newPage(); await p.setViewport({ width: +(process.env.W||430), height: +(process.env.H||700), deviceScaleFactor: +(dprArg || 3) });
const errs = []; p.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errs.push(m.text().slice(0, 300)); });
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 90000 });
for (const [name, wp] of Object.entries(views)) {
  if (only && only !== 'all' && !only.split(',').includes(name)) continue;
  await p.evaluate((wp) => window.__proto.look(wp), wp);
  await new Promise((r) => setTimeout(r, 1500));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 240000 }).catch(() => console.log('timeout tiles'));
  // once the DEM tiles are in, look again: the library's camera check ran on parent-tile elevations on the first jump
  if (process.env.REJUMP) await p.evaluate((wp) => window.__proto.look(wp), wp);
  await new Promise((r) => setTimeout(r, 3000));
  const st = await p.evaluate(() => window.__proto.state());
  const file = `ml-${name}-${label}.png`;
  await p.screenshot({ path: path.join(out, file) });
  console.log(file, JSON.stringify({ altReal: Math.round(st.altReal), floorReal: Math.round(st.floorReal), pitch: +st.pitch.toFixed(1), fade: st.landFade }));
}
console.log('ERRORS', [...new Set(errs)].slice(0, 6));
await b.close();
