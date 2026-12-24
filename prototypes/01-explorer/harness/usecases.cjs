// Clean renders (prototype UI hidden) for the mockup's map use cases, 1600 x 1000, into <out dir> (web/mockup/img/uc, gitignored).
//   node harness/usecases.cjs <app url> <out dir> [name,name]
const { chromium } = require("../../../node_modules/@playwright/test");
const path = require("path");
const fs = require("fs");
const [url, outDir, only] = process.argv.slice(2);
const look = (from, to, x = 1, fixedFrom = true) => async (p) => p.evaluate(([f, t, k, ff]) => { window.__proto.exaggeration(k); window.__proto.look({ from: f, to: t, fixedFrom: ff }); }, [from, to, x, fixedFrom]);
const water = (layer, mode, area, cam, depth = null, x = 5) => async (p) => p.evaluate(async ([l, m, a, c, d, k]) => {
  window.__proto.exaggeration(k);
  const li = d == null ? 0 : await window.__water.liFor(l, a, d);
  await window.__water.set({ layer: l, mode: m, area: a, li, particles: false });
  window.__proto.jump(-2, c);
}, [layer, mode, area, cam, depth, x]);
const waterAt = (layer, mode, area, from, to, depth = null, x = 5) => async (p) => p.evaluate(async ([l, m, a, f, t, d, k]) => {
  window.__proto.exaggeration(k);
  const li = d == null ? 0 : await window.__water.liFor(l, a, d);
  await window.__water.set({ layer: l, mode: m, area: a, li, particles: false });
  window.__proto.look({ from: f, to: t, fixedFrom: true });
}, [layer, mode, area, from, to, depth, x]);
// Named points per view, projected to screen at the rendered ground height (callouts on the mockup page).
const PINS = {
  "thistlegorm-abu-nuhas": [["SS Thistlegorm", 33.92, 27.81417], ["Abu Nuhas wrecks", 33.92556, 27.58139], ["Shadwan Island", 34.0, 27.48]],
  "ras-mohammed": [["Shark and Yolanda reefs", 34.258, 27.732]],
  "cocos-seamounts": [["Cocos Island", -87.06, 5.53]],
  "pico-summit-to-seafloor": [["Pico summit, 2,351 m", -28.3994, 38.4686], ["Faial", -28.70, 38.58], ["São Jorge", -28.08, 38.65]],
  "raja-ampat": [["Kri Island", 130.69, -0.555], ["Batanta", 130.65, -0.85], ["Waigeo", 130.8, -0.25]],
  "lucky-strike": [["Lucky Strike vent field, 1,700 m", -32.28, 37.29]],
  "challenger-deep": [["Challenger Deep, 10,935 m", 142.5917, 11.3733]],
  "gibraltar-salinity-volume": [["Strait of Gibraltar", -5.6, 35.97], ["Atlantic", -7.0, 35.6], ["Mediterranean", -4.8, 36.2]],
  "azores-currents-slice": [["Terceira", -27.22, 38.72], ["São Miguel", -25.5, 37.78]],
};
const states = {
  "gibraltar-salinity-curtain": waterAt("salinity", "curtain", "gibraltar", [-5.9, 35.62, 9000], [-5.9, 35.93, -2500]),
  "gibraltar-salinity-volume": water("salinity", "volume", "gibraltar", 4),
  "azores-temperature-curtain": waterAt("temperature", "curtain", "azores", [-29, 36.05, 3000], [-29, 37.0, -9000]),
  "azores-chlorophyll-curtain": waterAt("chlorophyll", "curtain", "azores", [-29, 36.9, 200], [-29, 37.0, -700]),
  "azores-currents-slice": water("currents", "slice", "azores", 0, 50),
  "challenger-deep": look([142.3, 9.4, 260000], [142.3, 11.4, -8000], 3),
  "lucky-strike": look([-32.75, 36.3, 130000], [-32.28, 37.29, -1800], 3),
  "pico-summit-to-seafloor": look([-28.05, 37.95, 45000], [-28.4, 38.47, 0], 2),
  "thistlegorm-abu-nuhas": look([33.97, 27.25, 45000], [33.96, 27.66, 0], 1),
  "ras-mohammed": look([34.25, 27.6, 15000], [34.25, 27.74, 0], 1),
  "cocos-seamounts": look([-87.05, 5.2, 60000], [-87.05, 5.53, -200], 3),
  "raja-ampat": look([130.68, -1.3, 75000], [130.68, -0.6, 0], 1),
};
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const names = only ? only.split(",") : Object.keys(states);
  const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--enable-gpu"] });
  for (const name of names) {
    const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url, { waitUntil: "load" });
    await p.waitForFunction("window.__ready === true", null, { timeout: 120000 });
    await p.addStyleTag({ content: "#ui, #hud, #credit, #legend, #fallback, #wpanel, .wpanel, #water { display: none !important; }" });
    await states[name](p);
    await p.waitForTimeout(2000);
    const loaded = await p.waitForFunction("window.__proto.state().tilesLoaded === true", null, { timeout: 240000 }).then(() => true).catch(() => false);
    await p.waitForTimeout(3000);
    await p.screenshot({ path: path.join(outDir, name + ".png") });
    const pins = await p.evaluate((list) => {
      const { Cesium, viewer } = window.__proto, scene = viewer.scene;
      return list.map(([n, lo, la]) => {
        const h = scene.globe.getHeight(Cesium.Cartographic.fromDegrees(lo, la)) ?? 0;
        const c = Cesium.SceneTransforms.worldToWindowCoordinates(scene, Cesium.Cartesian3.fromDegrees(lo, la, h));
        return { n, x: c ? Math.round(c.x / 16) / 100 : null, y: c ? Math.round(c.y / 10) / 100 : null };
      });
    }, PINS[name] || []);
    fs.writeFileSync(path.join(outDir, name + ".json"), JSON.stringify(pins));
    // Records to draw as dots (e.g. OBIS occurrences), if a <name>.points.json of [lon, lat, kind] sits in the out dir.
    const pf = path.join(outDir, name + ".points.json");
    if (fs.existsSync(pf)) {
      const dots = await p.evaluate((list) => {
        const { Cesium, viewer } = window.__proto, scene = viewer.scene;
        return list.map(([lo, la, k]) => {
          const h = scene.globe.getHeight(Cesium.Cartographic.fromDegrees(lo, la)) ?? 0;
          const c = Cesium.SceneTransforms.worldToWindowCoordinates(scene, Cesium.Cartesian3.fromDegrees(lo, la, h));
          return c ? [Math.round(c.x), Math.round(c.y), k] : null;
        }).filter(Boolean);
      }, JSON.parse(fs.readFileSync(pf, "utf8")));
      fs.writeFileSync(path.join(outDir, name + ".dots.json"), JSON.stringify(dots));
    }
    console.log(JSON.stringify({ name, tilesLoaded: loaded, errors, pins }));
    await p.close();
  }
  await b.close();
})();
