// usage: node shootfx.mjs <base-url> <label> <fx|none> [view,view] [dpr=3] [tier=2]  -> screens/fx-<view>-<label>.png
// Visual experiments of 2026-12-23 (cesium/fx.js). 430 x 700 CSS px, ?tier pinned, ?fx=<flags>; the button row and the water panel are hidden for the shot.
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const VIEWS = {
  split10km: { from: [16.40, 43.43, 10_000], to: [16.43, 43.50, 0] },
  split50km: { from: [16.40, 42.88, 50_000], to: [16.42, 43.45, 0] },
  azores50km: { from: [-25.5, 37.2, 50_000], to: [-25.5, 37.8, 0] },
  earth: { from: [-30, 15, 20_000_000], to: [-30, 15, 0] },
  dalmatia30m: { from: [16.42, 43.24, -30], to: [16.60, 43.255, -55], fixedFrom: true },
  azores500m: { from: [-25.30, 37.30, -500], to: [-25.15, 37.45, -900], fixedFrom: true },
  seaLow: { from: [16.30, 43.22, 25], to: [16.2987, 43.2210, 4], fixedFrom: true },
};
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [url, label, fx, only, dprArg = '3', tier = '2'] = process.argv.slice(2);
  const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [name, wp] of Object.entries(VIEWS)) {
    if (only && !only.split(',').includes(name)) continue;
    const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: +dprArg });
    const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 300)); });
    await p.goto(`${url}?tier=${tier}${fx && fx !== 'none' ? '&fx=' + fx : ''}`); await p.waitForFunction('window.__ready===true', { timeout: 240000 });
    await p.addStyleTag({ content: '#ui, #water { display: none !important; }' });
    await p.evaluate((wp) => window.__proto.look(wp), wp);
    await new Promise((r) => setTimeout(r, 1500));
    await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 300000 }).catch(() => console.log('timeout tiles', name));
    await new Promise((r) => setTimeout(r, 3000));
    await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 60000 }).catch(() => {});
    const st = await p.evaluate(() => { const s = window.__proto.state(); return { alt: Math.round(s.alt), floor: s.floor == null ? null : Math.round(s.floor), fx: s.fx, hdr: s.hdr, waterSea: s.waterSea }; });
    await p.screenshot({ path: path.join(out, `fx-${name}-${label}.png`) });
    console.log(name, label, JSON.stringify(st), 'errors', JSON.stringify([...new Set(errs)].slice(0, 4)));
    await p.close();
  }
  await b.close();
}
