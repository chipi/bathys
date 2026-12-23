// usage: node tiercheck.mjs <url>   S1 evidence: probe start tier, governor drop after slow frames, setTier knobs, nothing in localStorage (OQ-18).
import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fails = 0; const check = (n, ok, x = '') => { if (!ok) fails++; console.log(ok ? 'PASS' : 'FAIL', n, x); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(u, pre) {
  const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 2 });
  if (pre) await p.evaluateOnNewDocument(pre);
  await p.goto(u); await p.waitForFunction('window.__ready===true', { timeout: 240000 }); return p;
}
const info = (p) => p.evaluate(() => { const t = window.__proto.tiers, s = window.__proto.scene; return { tier: t.tier, src: t.startSource, drops: t.drops, last: t.lastDrop, saved: localStorage.getItem('bathys.tier'), res: window.__proto.viewer.resolutionScale, mse: s.globe.maximumScreenSpaceError }; });
// 1 no saved tier: the probe decides (this headless run is software GL, so the probe must say low)
let p = await open(url, () => localStorage.clear());
let i = await info(p); check('probe on software GL starts at low', i.tier === 0 && i.src === 'probe', JSON.stringify(i)); await p.close();
// 2 governor: force the start at high with ?tier=2 is a pin, so start from the probe (low) and raise by hand, then slow frames drop it again
p = await open(url, () => localStorage.clear());
await p.evaluate(() => window.__proto.tiers.set(2));
await p.evaluate(() => window.__proto.fly(0));
await wait(9000); i = await info(p);
check('governor dropped a tier (median above 33 ms for 2 s)', i.drops >= 1 && i.tier < 2, JSON.stringify(i));
check('setTier knobs applied', i.mse === [6, 3, 2][i.tier] && Math.abs(i.res - Math.min(2, [1, 1.5, 2][i.tier])) < 1e-9, `res ${i.res} mse ${i.mse}`);
check('nothing stored in the browser', await p.evaluate(() => localStorage.length === 0 && sessionStorage.length === 0 && document.cookie === ''), '');
await p.close();
// 4 ?tier=n pins: no governor, nothing saved
p = await open(url + '?tier=2', () => localStorage.clear());
await p.evaluate(() => window.__proto.fly(0)); await wait(7000); i = await info(p);
check('?tier=2 pins the tier (no drop)', i.tier === 2 && i.drops === 0, JSON.stringify(i)); await p.close();
console.log(fails ? `TIER FAIL (${fails})` : 'TIER PASS');
await b.close(); process.exit(fails ? 1 : 0);
