// usage: node check.mjs <url>   (Cesium app) -- evidence for: sea surface + sky under water (A1), HUD real metres (A3), Rec.
import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 1 });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 240000 });
const snap = () => p.evaluate(() => { const s = window.__proto.viewer.scene, st = window.__proto.state(); return { alt: Math.round(st.alt), floorRaw: Math.round(st.floor), k: st.exaggeration, seaShow: window.__proto.sea?.show ?? null, skyBoxShow: s.skyBox.show, hud: document.getElementById('hud').textContent }; });
await p.evaluate(() => window.__proto.exaggeration(5));
for (const [name, fn] of [['above sea (50 km)', () => window.__proto.look({ from: [-29.35, 36.05, 50000], to: [-29, 36.3, -3400], fixedFrom: true })], ['under sea (-1800 m x5 -> -9000 raw)', () => window.__proto.jump(-2, 1)]]) {
  await p.evaluate(fn); await new Promise((r) => setTimeout(r, 4000));
  console.log(name, JSON.stringify(await snap()));
}
const rec = await p.evaluate(() => window.__rec.run());
console.table(rec.map((r) => ({ path: r.path, median: +r.median?.toFixed(1), max: +r.max?.toFixed(1), tiles: r.tiles, flightS: +r.seconds.toFixed(1), settleMs: r.settleMs })));
console.log('errors', errs);
await b.close();
