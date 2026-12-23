// usage: node fallbackcheck.mjs <url>   M3 evidence: no WebGL 2 -> fallback; failed start (manifest 500) -> fallback; screenshots screens/q10-fallback-*.png
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [url] = process.argv.slice(2);
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
let fails = 0; const check = (n, ok, x = '') => { if (!ok) fails++; console.log(ok ? 'PASS' : 'FAIL', n, x); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const state = (p) => p.evaluate(() => ({ shown: !document.getElementById('fallback').hidden, why: document.querySelector('#fallback [data-why]').textContent, appHidden: document.getElementById('app').style.display, text: document.body.innerText.length }));
// 1 no WebGL at all
let b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-3d-apis'] });
let p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(url); await wait(2500);
let s = await state(p); check('no WebGL 2: fallback shown', s.shown && s.why.length > 0 && s.appHidden === 'none', JSON.stringify(s));
check('no WebGL 2: no uncaught page error', errs.length === 0, JSON.stringify(errs));
await p.screenshot({ path: path.join(out, 'q10-fallback-nowebgl.png') }); await b.close();
// 2 WebGL fine, start fails (manifest request fails)
b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 2 });
await p.setRequestInterception(true); p.on('request', (r) => (r.url().includes('/tiles/manifest.json') ? r.respond({ status: 500, body: 'x' }) : r.continue()));
await p.goto(url); await wait(3000);
s = await state(p); check('failed start: fallback shown', s.shown && s.why.length > 0, JSON.stringify(s));
await p.screenshot({ path: path.join(out, 'q10-fallback-failedstart.png') }); await b.close();
console.log(fails ? `FALLBACK FAIL (${fails})` : 'FALLBACK PASS'); process.exit(fails ? 1 : 0);
