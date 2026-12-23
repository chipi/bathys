// usage: node fly.mjs <url>  -- runs the animated fly() of each path once (frame statistics reset before each) and reports page errors.
import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); await p.setViewport({ width: 900, height: 600 });
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errs.push('console: ' + m.text()); });
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 60000 });
for (let i = 0; i < 3; i++) {
  const t0 = Date.now();
  await p.evaluate((i) => { window.__proto.resetStats(); return window.__proto.fly(i); }, i);
  const st = await p.evaluate(() => window.__proto.state());
  console.log(`path ${i + 1}: fly() resolved after ${Date.now() - t0} ms, final alt ${Math.round(st.alt)} floor ${Math.round(st.floor)} flying=${st.flying} median ${st.medianFrameMs?.toFixed(1)} ms max ${st.maxFrameMs?.toFixed(1)} ms`);
}
console.log('errors:', errs.length, errs.slice(0, 5));
await b.close();
