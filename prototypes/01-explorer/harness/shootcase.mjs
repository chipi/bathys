// usage: node shootcase.mjs <engine> <url> <label> <layer:area:mode[:depth]>,...  [dpr]
// Water views one by one (DPR 3 phone viewport by default) -> screens/case-<engine>-<layer>-<area>-<mode>-<label>.png
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [engine, url, label, cases, dpr] = process.argv.slice(2);
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: Number(dpr || 3) });
const logs = []; p.on('pageerror', (e) => logs.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) logs.push(m.text().slice(0, 300)); });
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 240000 });
const areas = ['azores', 'challenger', 'gibraltar'];
await p.evaluate(() => window.__proto.exaggeration(5));
for (const c of cases.split(',')) {
  const [layer, area, mode, depth] = c.split(':');
  await p.evaluate(async (layer, area, mode, ai, d) => {
    await window.__water.set({ mode: 'off' });
    const li = await window.__water.liFor(layer, area, d);
    await window.__water.set({ layer, mode, area, li });
    window.__proto.jump(-2, ai * 2 + (mode === 'curtain' ? 1 : 0));
  }, layer, area, mode, areas.indexOf(area), Number(depth || 25));
  await new Promise((r) => setTimeout(r, 1500));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 240000 }).catch(() => logs.push('timeout tiles'));
  await new Promise((r) => setTimeout(r, 6000));
  const file = `case-${engine}-${layer}-${area}-${mode}-${label}.png`;
  await p.screenshot({ path: path.join(out, file) });
  console.log(file, JSON.stringify(await p.evaluate(() => { const s = window.__proto.state(); return { alt: Math.round(s.alt), floor: Math.round(s.floor), errors: window.__health?.errors, lastError: window.__health?.lastError }; })));
}
console.log('LOGS', [...new Set(logs)]);
await b.close();
