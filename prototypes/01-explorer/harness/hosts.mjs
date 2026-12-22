import puppeteer from 'puppeteer-core';
const [url] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage(); const hosts = new Set();
p.on('request', (r) => hosts.add(new URL(r.url()).host));
await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 30000 });
await p.evaluate('__proto.jump(1,2)'); await new Promise(r => setTimeout(r, 6000));
console.log(url, [...hosts]); await b.close();
