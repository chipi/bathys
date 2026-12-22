import puppeteer from 'puppeteer-core';
const [url, js, file, wait] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 2 });
const reqs = []; p.on('response', (r) => { if (r.url().includes('/tiles/img/')) reqs.push(r.status() + ' ' + r.url().split('/tiles/')[1]); });
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 60000 });
await p.evaluate(js); await new Promise(r => setTimeout(r, +wait || 8000));
await p.screenshot({ path: file }); console.log(reqs.length, reqs.filter(x => !x.startsWith('200')).slice(0, 10)); console.log(reqs.slice(0,12)); await b.close();
