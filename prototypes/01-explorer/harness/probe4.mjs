import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage(); await p.setViewport({ width: 900, height: 600 }); await p.goto('http://localhost:5171/'); await p.waitForFunction('window.__ready===true', { timeout: 30000 });
await p.evaluate(`window.__log=[]; const v=__proto.viewer; v.imageryLayers.removeAll(); const o=__hyp.requestImage.bind(__hyp); __hyp.requestImage=async (x,y,l)=>{const bm=await o(x,y,l); const c=new OffscreenCanvas(bm.width,bm.height); const g=c.getContext('2d'); g.drawImage(bm,0,0); const d=g.getImageData(0,0,bm.width,bm.height).data; const px=(i,j)=>Array.from(d.slice((j*256+i)*4,(j*256+i)*4+4)).join(','); __log.push([l,x,y,px(128,128),px(200,100)]); return bm;}; v.imageryLayers.addImageryProvider(__hyp); __proto.jump(-1,0);`);
await new Promise(r => setTimeout(r, 8000));
console.log(JSON.stringify(await p.evaluate('__log')));
await b.close();
