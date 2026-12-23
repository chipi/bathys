// usage: node shootq.mjs <url> <label> <dpr> [view,view]  -> screens/q-<view>-<label>-dpr<dpr>.png plus q-bytes-<label>-dpr<dpr>.json
// 10 km quality evidence. Cache off; the counter is reset after a jump to the whole Earth, so tile MB is what one cold jump fetches.
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const [url, label, dprArg, only] = process.argv.slice(2);
const dpr = +dprArg || 2;
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
const views = {
  split10km: { from: [16.44, 43.38, 10_000], to: [16.44, 43.52, 0] },
  split8km: { from: [16.44, 43.41, 8_000], to: [16.44, 43.52, 0] },
  split3km: { from: [16.44, 43.465, 3_000], to: [16.44, 43.51, 0] },
  gibraltar10km: { from: [-5.45, 35.93, 10_000], to: [-5.45, 36.07, 0] },
  azores10km: { from: [-25.66, 37.62, 10_000], to: [-25.66, 37.76, 0] },
  under30: { from: [16.28, 43.0, -30], to: [16.38, 43.02, -60], fixedFrom: true },
  gibraltar100km: { from: [-5.6, 35.2, 100_000], to: [-5.6, 36.0, 0] },
  azores50km: { from: [-25.5, 37.2, 50_000], to: [-25.5, 37.8, 0] },
};
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = []; const res = {};
for (const [name, wp] of Object.entries(views)) {
  if (only && !only.split(',').includes(name)) continue;
  const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: dpr });
  const cdp = await p.createCDPSession(); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  let bytes = 0, files = 0, e404 = 0; const urls = new Map();
  cdp.on('Network.requestWillBeSent', (e) => urls.set(e.requestId, e.request.url));
  cdp.on('Network.responseReceived', (e) => { if (e.response.status === 404 && (urls.get(e.requestId) || '').includes('/tiles/')) e404++; });
  cdp.on('Network.loadingFinished', (e) => { const u = urls.get(e.requestId) || ''; if (u.includes('/tiles/')) { bytes += e.encodedDataLength; files++; } });
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 240000 });
  await p.addStyleTag({ content: '#water,#hud,#legend{display:none!important}' });
  await p.evaluate(() => window.__proto.look({ from: [0, 0, 20_000_000], to: [0, 0, 0] }));
  await new Promise((r) => setTimeout(r, 1500));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 240000 }).catch(() => {});
  bytes = 0; files = 0; e404 = 0;
  await p.evaluate((wp) => window.__proto.look(wp), wp);
  await new Promise((r) => setTimeout(r, 1500));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 300000 }).catch(() => console.log('timeout tiles'));
  await new Promise((r) => setTimeout(r, 4000));
  await p.screenshot({ path: path.join(out, `q-${name}-${label}-dpr${dpr}.png`) });
  const st = await p.evaluate(() => window.__proto.state());
  res[name] = { tileMB: +(bytes / 1e6).toFixed(2), files, notFound: e404, alt: Math.round(st.alt), floor: Math.round(st.floor) };
  console.log(name, JSON.stringify(res[name]));
  await p.close();
}
console.log('pageerrors', errs.length, errs.slice(0, 3));
fs.writeFileSync(path.join(out, `q-bytes-${label}-dpr${dpr}${only ? '-' + only.replace(/,/g, '_') : ''}.json`), JSON.stringify(res, null, 1));
await b.close();
