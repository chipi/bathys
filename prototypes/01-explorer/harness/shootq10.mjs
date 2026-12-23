// usage: node shootq10.mjs <url> <label> [dpr,dpr] [view,view]  -> screens/q10-<view>-dpr<N>-<label>.png, tile MB per view in screens/q10-bytes-<label>.json
// 430 x 700 CSS px viewport (a phone). Cache off, a fresh page per view (so the tile MB is what a cold load of that view fetches); ?tier=2 pins the quality tier.
// The button row and the water panel are hidden for the shot; the HUD and the credit stay.
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const [url, label, dprArg = '3,2', only] = process.argv.slice(2);
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
export const VIEWS = {
  split10km: { from: [16.40, 43.43, 10_000], to: [16.43, 43.50, 0] },
  split8km: { from: [16.41, 43.44, 8_000], to: [16.43, 43.50, 0] },
  split3km: { from: [16.42, 43.468, 3_000], to: [16.435, 43.50, 0] },
  gibraltar10km: { from: [-5.40, 36.04, 10_000], to: [-5.35, 36.13, 0] },
  azores10km: { from: [-25.68, 37.65, 10_000], to: [-25.67, 37.745, 0] },
  dalmatiaUnder30m: { from: [16.42, 43.24, -30], to: [16.60, 43.255, -55], fixedFrom: true },
  gibraltar100km: { from: [-5.6, 35.2, 100_000], to: [-5.6, 36.0, 0] },
  azores50km: { from: [-25.5, 37.2, 50_000], to: [-25.5, 37.8, 0] },
};
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const res = {};
for (const dpr of dprArg.split(',').map(Number)) {
  for (const [name, wp] of Object.entries(VIEWS)) {
    if (only && !only.split(',').includes(name)) continue;
    const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: dpr });
    const cdp = await p.createCDPSession(); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    let bytes = 0, files = 0, e404 = 0; const urls = new Map();
    cdp.on('Network.requestWillBeSent', (e) => urls.set(e.requestId, e.request.url));
    cdp.on('Network.responseReceived', (e) => { if (e.response.status === 404 && (urls.get(e.requestId) || '').includes('/tiles/')) e404++; });
    cdp.on('Network.loadingFinished', (e) => { const u = urls.get(e.requestId) || ''; if (u.includes('/tiles/')) { bytes += e.encodedDataLength; files++; } });
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url + (url.includes('?') ? '&' : '?') + 'tier=2'); await p.waitForFunction('window.__ready===true', { timeout: 240000 });
    await p.addStyleTag({ content: '#ui, #water { display: none !important; }' });
    await p.evaluate((wp) => window.__proto.look(wp), wp);
    await new Promise((r) => setTimeout(r, 1500));
    await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 300000 }).catch(() => console.log('timeout tiles', name));
    await new Promise((r) => setTimeout(r, 4000));
    await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 60000 }).catch(() => {});
    const st = await p.evaluate(() => { const s = window.__proto.state(); return { alt: Math.round(s.alt), floor: s.floor == null ? null : Math.round(s.floor) }; });
    await p.screenshot({ path: path.join(out, `q10-${name}-dpr${dpr}-${label}.png`) });
    res[`${name}@dpr${dpr}`] = { tileMB: +(bytes / 1e6).toFixed(2), files, notFound: e404, ...st, pageErrors: errs.length };
    console.log(name, 'dpr', dpr, JSON.stringify(res[`${name}@dpr${dpr}`]));
    await p.close();
  }
}
fs.writeFileSync(path.join(out, `q10-bytes-${label}${only ? '-' + only.replace(/,/g, '_') : ''}.json`), JSON.stringify(res, null, 1));
await b.close();
