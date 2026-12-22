import puppeteer from 'puppeteer-core';
const [url, js] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage();
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 30000 });
console.log(JSON.stringify(await p.evaluate(js), null, 1));
await b.close();
