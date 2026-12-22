// usage: node shoot.mjs <cesium|maplibre> <url>
// Loads the app in headless chromium, jumps to each waypoint of each path at 1x/5x
// (+20x at the final waypoint), waits for tiles, screenshots, writes screens/<engine>-results.json.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [engine, url] = process.argv.slice(2);
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/chromium', headless: true,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'],
});
const page = await browser.newPage();
await page.setViewport({ width: 900, height: 600 });
const logs = [];
page.on('console', (m) => logs.push(`${m.type()}: ${m.text()}`));
page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => logs.push(`requestfailed: ${r.url()}`));
page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/tiles/terrarium/')) logs.push(`http ${r.status()}: ${r.url()}`); });
await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', { timeout: 60000 });
const results = [];
const settle = async () => {
  await new Promise((r) => setTimeout(r, 800));
  await page.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 90000 }).catch(() => logs.push('timeout waiting tilesLoaded'));
  await new Promise((r) => setTimeout(r, 1500));
};
for (const k of [1, 5, 20]) {
  await page.evaluate((k) => { window.__proto.exaggeration(k); window.__proto.jump(-1, 0); }, k);
  await settle();
  const st = await page.evaluate(() => window.__proto.state());
  const file = `${engine}-earth-x${k}.png`;
  await page.screenshot({ path: path.join(out, file) });
  results.push({ file, path: 0, waypoint: 0, k, ...st });
  console.log(file, JSON.stringify({ alt: Math.round(st.alt), tiles: st.tilesLoaded }));
}
const only = process.env.PATHS !== undefined ? process.env.PATHS.split(',').filter(Boolean).map(Number) : [1, 2, 3];
for (let pi = 0; pi < 3; pi++) {
  if (!only.includes(pi + 1)) continue;
  for (const [wi, ks] of [[0, [1]], [1, [1, 5]], [2, [1, 5, 20]]]) {
    for (const k of ks) {
      await page.evaluate((k) => window.__proto.exaggeration(k), k);
      await page.evaluate((pi, wi) => window.__proto.jump(pi, wi), pi, wi);
      await settle();
      const st = await page.evaluate(() => window.__proto.state());
      const file = `${engine}-p${pi + 1}-w${wi}-x${k}.png`;
      await page.screenshot({ path: path.join(out, file) });
      results.push({ file, path: pi + 1, waypoint: wi, k, ...st });
      console.log(file, JSON.stringify({ alt: Math.round(st.alt), floor: st.floor == null ? null : Math.round(st.floor), tiles: st.tilesLoaded }));
    }
  }
}
fs.writeFileSync(path.join(out, `${engine}-results.json`), JSON.stringify({ results, logs: [...new Set(logs)].slice(0, 60) }, null, 1));
console.log('LOGS', [...new Set(logs)].slice(0, 15));
await browser.close();
