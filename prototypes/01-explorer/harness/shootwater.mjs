// usage: node shootwater.mjs <cesium|maplibre> <url>   -> screens/<engine>-water-<area>-<mode>-x5.png
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [engine, url] = process.argv.slice(2);
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
const p = await b.newPage(); await p.setViewport({ width: 900, height: 600 });
const logs = []; p.on('pageerror', (e) => logs.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) logs.push(m.text().slice(0, 200)); });
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 60000 });
const areas = ['azores', 'challenger', 'gibraltar'], depthFor = { azores: 454, challenger: 454, gibraltar: 100 };
const res = [];
await p.evaluate(() => window.__proto.exaggeration(5));
for (const [ai, area] of areas.entries()) for (const mode of ['slice', 'curtain', 'volume']) {
  const t0 = Date.now();
  await p.evaluate(async (area, mode, ai, d) => {
    const a = await window.__water.set({ mode: 'off' });
    const man = window.__water.man.areas[area]; const li = man.depths.reduce((bi, x, i) => (Math.abs(x - d) < Math.abs(man.depths[bi] - d) ? i : bi), 0);
    await window.__water.set({ mode, area, li });
    window.__proto.jump(-2, ai * 2 + (mode === 'curtain' ? 1 : 0));
  }, area, mode, ai, depthFor[area]);
  await new Promise((r) => setTimeout(r, 800));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 90000 }).catch(() => logs.push('timeout tiles'));
  await new Promise((r) => setTimeout(r, 2500));
  const st = await p.evaluate(() => window.__proto.state());
  const file = `${engine}-water-${area}-${mode}-x5.png`;
  await p.screenshot({ path: path.join(out, file) });
  res.push({ file, setupMs: Date.now() - t0, alt: Math.round(st.alt), floor: Math.round(st.floor) });
  console.log(file, JSON.stringify(res.at(-1)));
}
console.log('LOGS', [...new Set(logs)]);
await b.close();
