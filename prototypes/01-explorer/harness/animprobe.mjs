// usage: node animprobe.mjs <base-url>  -> screens/fx-anim.json
// How often the animated sea asks for a frame while the camera is idle (requestRenderMode keeps everything else still).
// animTicks = requests made by the throttle timer in 6 s; frames = frames actually drawn (software GL cannot keep up at the higher rates, so the drawn count is a lower bound).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VIEWS } from './shootfx.mjs';
const [url] = process.argv.slice(2);
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const res = {};
for (const [name, view, tier, fx] of [['none-near-sea', 'seaLow', 2, ''], ['sea tier 0 (low)', 'seaLow', 0, 'sea'], ['sea tier 1 (medium)', 'seaLow', 1, 'sea'], ['sea tier 2 (high)', 'seaLow', 2, 'sea'], ['sea tier 2, camera at 50 km', 'azores50km', 2, 'sea'], ['sea tier 2, camera at 12 km', 'split10km', 2, 'sea']]) {
  const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 1 });
  await p.goto(`${url}?tier=${tier}${fx ? '&fx=' + fx : ''}`); await p.waitForFunction('window.__ready===true', { timeout: 240000 });
  await p.evaluate((wp) => window.__proto.look(wp), VIEWS[view]);
  await new Promise((r) => setTimeout(r, 1500));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 300000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 3000));
  const a = await p.evaluate(() => { const s = window.__proto.state(); return [s.frames, s.animTicks]; });
  await new Promise((r) => setTimeout(r, 6000));
  const c = await p.evaluate(() => { const s = window.__proto.state(); return [s.frames, s.animTicks, s.waterSea]; });
  res[name] = { framesDrawnIn6s: c[0] - a[0], animRequestsIn6s: c[1] - a[1], requestsPerSecond: +((c[1] - a[1]) / 6).toFixed(1), waterMaterial: c[2] };
  console.log(name, JSON.stringify(res[name]));
  await p.close();
}
fs.writeFileSync(path.join(out, 'fx-anim.json'), JSON.stringify(res, null, 1));
await b.close();
