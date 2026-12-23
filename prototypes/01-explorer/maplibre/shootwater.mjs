// usage: node shootwater.mjs <url> <label> [dpr]  -> screens/ml-water-<case>-<label>.png (volume ray march, trails, sea surface)
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const puppeteer = createRequire(path.join(here, '../harness/package.json'))('puppeteer-core');
const [url, label, dprArg] = process.argv.slice(2);
const out = path.resolve(here, '../screens');
const cases = [
  { name: 'vol-out', layer: 'temperature', mode: 'volume', area: 'azores', wp: { from: [-29, 34.0, 250_000], to: [-29, 37.9, -3000], fixedFrom: true } },
  { name: 'vol-low', layer: 'temperature', mode: 'volume', area: 'azores', wp: { from: [-29, 35.6, 60_000], to: [-29, 37.5, -1000], fixedFrom: true } },
  { name: 'vol-in', layer: 'temperature', mode: 'volume', area: 'azores', wp: { from: [-29.4, 37.0, -600], to: [-28.6, 37.0, -900] } },
  { name: 'vol-chl', layer: 'chlorophyll', mode: 'volume', area: 'gibraltar', wp: { from: [-6.0, 34.3, 120_000], to: [-6.0, 36.0, -300], fixedFrom: true } },
  { name: 'trails', layer: 'currents', mode: 'slice', area: 'gibraltar', wp: { from: [-6.0, 34.0, 150_000], to: [-6.0, 36.0, -300], fixedFrom: true }, wait: 6000 },
  { name: 'sea-above', layer: 'temperature', mode: 'off', area: 'gibraltar', wp: { from: [-5.6, 35.6, 4_000], to: [-5.6, 36.0, 0], fixedFrom: true } },
  { name: 'sea-below', layer: 'temperature', mode: 'off', area: 'gibraltar', wp: { from: [-5.9, 35.8, -30], to: [-5.9, 36.1, 0], fixedFrom: true } },
];
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.setViewport({ width: +(process.env.W||430), height: +(process.env.H||700), deviceScaleFactor: +(dprArg || 2) });
const errs = []; p.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errs.push(m.text().slice(0, 300)); });
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 90000 });
await p.evaluate(() => window.__proto.exaggeration(5));
for (const c of cases) {
  if (process.argv[5] && !process.argv[5].split(',').includes(c.name)) continue;
  await p.evaluate(async (c) => {
    await window.__water.set({ mode: 'off' });
    if (c.mode !== 'off') { const li = await window.__water.liFor(c.layer, c.area, 150); await window.__water.set({ layer: c.layer, mode: c.mode, area: c.area, li }); }
    window.__proto.look(c.wp);
  }, c);
  await new Promise((r) => setTimeout(r, 1500));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 120000 }).catch(() => console.log('timeout tiles'));
  await new Promise((r) => setTimeout(r, c.wait || 3000));
  const file = `ml-water-${c.name}-${label}.png`;
  await p.screenshot({ path: path.join(out, file) });
  console.log(file);
}
console.log('ERRORS', [...new Set(errs)].slice(0, 6));
await b.close();
