// usage: node shootview.mjs <engine> <url> <label>  -> screens/fix-<engine>-<view>-<label>.png at DPR 3
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [engine, url, label, only] = process.argv.slice(2);
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
const views = {
  challenger200km: { from: [142.2, 10.2, 200_000], to: [142.2, 11.33, -5000], fixedFrom: true },
  azores50km: { from: [-25.5, 37.2, 50_000], to: [-25.5, 37.8, 0], fixedFrom: true },
  azores20km: { from: [-25.5, 37.55, 20_000], to: [-25.5, 37.8, 0], fixedFrom: true },
  dogger150km: { from: [2.5, 53.0, 150_000], to: [2.5, 54.5, 0], fixedFrom: true },
  gibraltar100km: { from: [-5.6, 35.2, 100_000], to: [-5.6, 36.0, 0], fixedFrom: true },
  earth: { from: [-30, 15, 20_000_000], to: [-30, 15, 0], fixedFrom: true },
  mariana1170km: { from: [145.3, 14.5, 1_170_000], to: [145.3, 14.5, 0], fixedFrom: true },
};
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 3 });
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 90000 });
for (const [name, wp] of Object.entries(views)) {
  if (only && !only.split(',').includes(name)) continue;
  await p.evaluate((wp) => window.__proto.look(wp), wp);
  await new Promise((r) => setTimeout(r, 1500));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 240000 }).catch(() => console.log('timeout tiles'));
  await new Promise((r) => setTimeout(r, 4000));
  const file = `fix-${engine}-${name}-${label}.png`;
  await p.screenshot({ path: path.join(out, file) });
  console.log(file);
}
await b.close();
