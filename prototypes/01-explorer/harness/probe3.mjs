import puppeteer from 'puppeteer-core'; import fs from 'node:fs';
const [url, js, file] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage(); await p.goto(url); await p.waitForFunction('window.__ready===true', { timeout: 30000 });
const d = await p.evaluate(`(async()=>{const bm=await (${js}); const c=document.createElement('canvas'); c.width=bm.width;c.height=bm.height; c.getContext('2d').drawImage(bm,0,0); return c.toDataURL('image/png');})()`);
fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); await b.close();
