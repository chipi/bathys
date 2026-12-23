// env CFG=hero,all runs only those configs; OUT=name.json sets the output file.
// usage: node fxcost.mjs <base-url> [views=split10km,dalmatia30m,seaLow,earth] [tiers=0,1,2] [n=8]
// Frame time of continuous rendering (requestRenderMode switched off for the measurement; the median interval between postRender events
// of n drawn frames after 2 warm-up frames) for each experiment alone and all together, per quality tier. Each view runs only the configs that can matter there.
// Software GL (SwiftShader): the numbers are CPU rasteriser time, good for ratios between settings, not for what a phone GPU does. Writes screens/fx-cost.json.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VIEWS } from './shootfx.mjs';
const [url, viewArg = 'split10km,dalmatia30m,seaLow,earth', tierArg = '0,1,2', nArg = '10'] = process.argv.slice(2);
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
const CONFIGS = { split10km: ['none', 'craft', 'hero', 'sea', 'all'], earth: ['none', 'craft', 'hero', 'all'], dalmatia30m: ['none', 'under', 'all'], azores500m: ['none', 'under', 'all'], seaLow: ['none', 'sea', 'hero', 'all'] };
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const res = {};
const only = process.env.CFG ? process.env.CFG.split(',') : null;
for (const view of viewArg.split(',')) for (const tier of tierArg.split(',')) for (const cfg of CONFIGS[view].filter((c) => !only || only.includes(c))) {
  const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 3 });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`${url}?tier=${tier}${cfg === 'none' ? '' : '&fx=' + cfg}`); await p.waitForFunction('window.__ready===true', { timeout: 240000 });
  await p.evaluate((wp) => window.__proto.look(wp), VIEWS[view]);
  await new Promise((r) => setTimeout(r, 1500));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 300000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 2500));
  const r = await p.evaluate(async (n) => {
    const s = window.__proto.scene, dts = []; let last = 0, k = 0;
    s.requestRenderMode = false;
    await new Promise((res) => { const f = () => { const t = performance.now(); if (k++ >= 2) dts.push(t - last); last = t; if (dts.length >= n) { s.postRender.removeEventListener(f); res(); } }; s.postRender.addEventListener(f); });
    s.requestRenderMode = true;
    dts.sort((a, c) => a - c);
    const f0 = window.__proto.state().frames; await new Promise((r) => setTimeout(r, 4000)); const f1 = window.__proto.state().frames;
    return { medianMs: dts[dts.length >> 1], minMs: dts[0], bufW: s.canvas.width, bufH: s.canvas.height, idleFramesPer4s: f1 - f0, hdr: s.highDynamicRange, tier: window.__proto.state().tier };
  }, +nArg);
  res[`${view}|tier${tier}|${cfg}`] = { ...r, medianMs: +r.medianMs.toFixed(1), minMs: +r.minMs.toFixed(1), errors: errs.length };
  console.log(view, 'tier', tier, cfg.padEnd(6), JSON.stringify(res[`${view}|tier${tier}|${cfg}`]));
  await p.close();
}
fs.writeFileSync(path.join(out, process.env.OUT || 'fx-cost.json'), JSON.stringify(res, null, 1));
await b.close();
