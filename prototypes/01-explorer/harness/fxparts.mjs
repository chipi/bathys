// usage: node fxparts.mjs <base-url> [view=split10km] [tiers=1,2] [n=10]  -> screens/fx-parts.json
// The cost of each part of the hero pass on its own (software GL, see fxcost.mjs): sky atmosphere, ground atmosphere, FXAA, grade stage, HDR + tonemapper.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VIEWS } from './shootfx.mjs';
const [url, view = 'split10km', tierArg = '1,2', nArg = '10'] = process.argv.slice(2);
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../screens');
const b = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const res = {};
for (const tier of tierArg.split(',')) {
  const p = await b.newPage(); await p.setViewport({ width: 430, height: 700, deviceScaleFactor: 3 });
  await p.goto(`${url}?tier=${tier}&fx=hero`); await p.waitForFunction('window.__ready===true', { timeout: 240000 });
  await p.evaluate((wp) => window.__proto.look(wp), VIEWS[view]);
  await new Promise((r) => setTimeout(r, 1500));
  await p.waitForFunction('window.__proto.state().tilesLoaded === true', { timeout: 300000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 2500));
  const r = await p.evaluate(async (n) => {
    const P = window.__proto, s = P.scene, fx = P.fx, out = {};
    fx.update = () => {};
    const set = (o) => { s.skyAtmosphere.show = !!o.sky; s.globe.showGroundAtmosphere = !!o.ground; s.postProcessStages.fxaa.enabled = !!o.fxaa; fx.grade.enabled = !!o.grade; s.highDynamicRange = !!o.hdr && fx.hdrSupported; };
    const measure = async () => {
      const dts = []; let last = 0, k = 0; s.requestRenderMode = false;
      await new Promise((res) => { const f = () => { const t = performance.now(); if (k++ >= 3) dts.push(t - last); last = t; if (dts.length >= n) { s.postRender.removeEventListener(f); res(); } }; s.postRender.addEventListener(f); });
      s.requestRenderMode = true; dts.sort((a, c) => a - c); return +dts[dts.length >> 1].toFixed(1);
    };
    for (const [name, o] of Object.entries({ none: {}, sky: { sky: 1 }, ground: { ground: 1 }, fxaa: { fxaa: 1 }, grade: { grade: 1 }, hdr: { hdr: 1 }, all: { sky: 1, ground: 1, fxaa: 1, grade: 1, hdr: 1 } })) { set(o); out[name] = await measure(); }
    return out;
  }, +nArg);
  res[`${view}|tier${tier}`] = r; console.log(view, 'tier', tier, JSON.stringify(r));
  await p.close();
}
fs.writeFileSync(path.join(out, 'fx-parts.json'), JSON.stringify(res, null, 1));
await b.close();
