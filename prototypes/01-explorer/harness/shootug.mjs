// usage: node shootug.mjs <url> -> screens/q10-underground-<variant>.png  (S3: the view from below the seabed, clamp off)
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [url] = process.argv.slice(2);
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const v of ['black', 'tint']) {
  const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 2 });
  await p.goto(`${url}?tier=2&clamp=0&ug=${v}`); await p.waitForFunction('window.__ready===true', { timeout: 120000 });
  await p.addStyleTag({ content: '#ui, #water { display: none !important; }' });
  await p.evaluate(() => window.__proto.look({ from: [-29.0, 36.3, -3700], to: [-29.0, 36.33, -2000], fixedFrom: true }));
  await new Promise((r) => setTimeout(r, 1500));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 120000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 3000));
  console.log(v, JSON.stringify(await p.evaluate(() => { const s = window.__proto.state(); return { alt: Math.round(s.alt), floor: Math.round(s.floor) }; })));
  await p.screenshot({ path: path.join(out, `q10-underground-${v}.png`) });
  await p.close();
}
await b.close();
