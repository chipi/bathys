// usage: node shootupg.mjs <url> <label> [view,view]  -> screens/upg-<view>-<label>.png at DPR 3, plus tile MB fetched per view
// Cache is disabled; the counter is reset after a jump to the whole Earth, so the figure is the tiles one cold jump to the view fetches.
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const [url, label, only] = process.argv.slice(2);
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
const views = {
  dalmatia270km: { from: [16.4, 41.8, 270_000], to: [16.4, 43.3, 0] },
  dalmatia50km: { from: [16.45, 42.75, 50_000], to: [16.45, 43.3, 0] },
  gibraltar100km: { from: [-5.6, 35.2, 100_000], to: [-5.6, 36.0, 0] },
  azores50km: { from: [-25.5, 37.2, 50_000], to: [-25.5, 37.8, 0] },
  dogger150km: { from: [2.5, 53.0, 150_000], to: [2.5, 54.5, 0] },
};
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 3 });
const cdp = await p.createCDPSession(); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
let bytes = 0, files = 0, e404 = 0; const urls = new Map();
cdp.on('Network.requestWillBeSent', (e) => urls.set(e.requestId, e.request.url));
cdp.on('Network.responseReceived', (e) => { if (e.response.status === 404 && (urls.get(e.requestId) || '').includes('/tiles/')) e404++; });
cdp.on('Network.loadingFinished', (e) => { const u = urls.get(e.requestId) || ''; if (u.includes('/tiles/')) { bytes += e.encodedDataLength; files++; } });
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 240000 });
const res = {};
for (const [name, wp] of Object.entries(views)) {
  if (only && !only.split(',').includes(name)) continue;
  await p.evaluate(() => window.__proto.look({ from: [0, 0, 20_000_000], to: [0, 0, 0] }));
  await new Promise((r) => setTimeout(r, 1500));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 240000 }).catch(() => {});
  bytes = 0; files = 0; e404 = 0;
  await p.evaluate((wp) => window.__proto.look(wp), wp);
  await new Promise((r) => setTimeout(r, 1500));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 300000 }).catch(() => console.log('timeout tiles'));
  await new Promise((r) => setTimeout(r, 4000));
  await p.screenshot({ path: path.join(out, `upg-${name}-${label}.png`) });
  res[name] = { tileMB: +(bytes / 1e6).toFixed(2), files, notFound: e404 };
  console.log(name, JSON.stringify(res[name]));
}
fs.writeFileSync(path.join(out, `upg-bytes-${label}${only ? '-' + only.replace(/,/g, '_') : ''}.json`), JSON.stringify(res, null, 1));
await b.close();
