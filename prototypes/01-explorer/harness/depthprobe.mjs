// usage: node depthprobe.mjs <base-url>  -> screens/fx-depthprobe.json
// Do the translucent sea sheets write depth? Camera at -30 m looking up at the sheet. (1) the sheet's render state says depthMask false;
// (2) scene.pickPosition at the screen centre (reads the depth buffer) finds nothing; (3) with ?fxdebug=1 the under-water stage paints the
// blue channel 1 where the depth buffer holds no geometry, and the centre pixel is blue-channel 255 although the sheet is drawn there (its colour is in the frame without the stage).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [url] = process.argv.slice(2);
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const wp = { from: [16.42, 43.24, -30], to: [16.4204, 43.24, 40], fixedFrom: true };
const res = {};
for (const [name, q] of [['sea-sheet-flat', 'fx=under&fxdebug=1'], ['sea-sheet-water-shown-from-above-only', 'fx=under,sea&fxdebug=1'], ['stage-off', 'fx=']]) {
  const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 1 });
  await p.goto(`${url}?tier=2&${q}`); await p.waitForFunction('window.__ready===true', { timeout: 240000 });
  await p.addStyleTag({ content: '#ui, #hud, #credit, #water { display: none !important; }' });
  await p.evaluate((w) => window.__proto.look(w), wp);
  await new Promise((r) => setTimeout(r, 4000));
  const info = await p.evaluate(() => {
    const s = window.__proto.scene, sea = window.__proto.sea;
    const rs = sea.appearance.renderState ?? sea.appearance.getRenderState();
    const c = new window.__proto.Cesium.Cartesian2(s.canvas.clientWidth / 2, s.canvas.clientHeight / 2);
    const pick = s.pickPositionSupported ? s.pickPosition(c) : 'unsupported';
    return { seaShown: sea.show, seaDepthMask: rs.depthMask, seaDepthTest: rs.depthTest.enabled, pickPosition: pick === undefined ? 'undefined (no depth at the centre)' : String(pick), camHeight: s.camera.positionCartographic.height };
  });
  await p.screenshot({ path: path.join(out, `fx-depthprobe-${name}.png`) });
  const px = await p.evaluate(async (n) => {
    const img = new Image(); img.src = `/__none`; return null;
  }, name).catch(() => null);
  res[name] = info;
  console.log(name, JSON.stringify(info));
  await p.close();
}
fs.writeFileSync(path.join(out, 'fx-depthprobe.json'), JSON.stringify(res, null, 1));
await b.close();
