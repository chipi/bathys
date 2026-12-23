// usage: node viewprobe.mjs <url> <out.png> <lon,lat,alt> <lon,lat,alt> [dpr]  one view, UI hidden
import puppeteer from 'puppeteer-core';
const [url, out, f, t, dpr] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: Number(dpr || 2) });
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 240000 });
await p.evaluate(() => { for (const id of ['ui', 'hud', 'credit']) document.getElementById(id).style.display = 'none'; });
await p.evaluate((wp) => window.__proto.look(wp), { from: f.split(',').map(Number), to: t.split(',').map(Number) });
await new Promise((r) => setTimeout(r, 1500));
await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 300000 }).catch(() => console.log('timeout tiles'));
await new Promise((r) => setTimeout(r, 4000));
await p.screenshot({ path: out });
await b.close();
