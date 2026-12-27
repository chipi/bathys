// Renders the Globe page's zoomed states for the static mockup (img/ of the pictures folder, scripts/roots.py), each from a fresh page with the
// prototype's UI hidden, 1600 x 1000:
//   globe-azores.png   the Azores from 700 km            globe-pico.png   Pico and Faial from 30 km
//   globe-under.png    1,800 m under the sea, Azores     globe-temp.png   temperature slice at about 450 m, Azores box (x5 vertical)
//
//   node harness/mockup_states.cjs <app url> <out dir>
const { chromium } = require("../../../node_modules/@playwright/test");
const path = require("path");
const [url, outDir] = process.argv.slice(2);

const states = [
  ["globe-azores.png", async (p) => p.evaluate(() => window.__proto.look({ from: [-28.0, 35.4, 700000], to: [-28.0, 38.5, 0], fixedFrom: true }))],
  ["globe-pico.png", async (p) => p.evaluate(() => window.__proto.look({ from: [-28.4, 38.2, 30000], to: [-28.4, 38.5, 0], fixedFrom: true }))],
  ["globe-under.png", async (p) => p.evaluate(() => window.__proto.look({ from: [-29.0, 36.3, -1800], to: [-29.0, 37.0, 0], fixedFrom: false }))],
  ["globe-temp.png", async (p) => p.evaluate(async () => {
    window.__proto.exaggeration(5);
    const li = await window.__water.liFor("temperature", "azores", 450);
    await window.__water.set({ layer: "temperature", mode: "slice", area: "azores", li });
    window.__proto.jump(-2, 0);
  })],
];

(async () => {
  const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--enable-gpu"] });
  for (const [file, go] of states) {
    const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url, { waitUntil: "load" });
    await p.waitForFunction("window.__ready === true", null, { timeout: 120000 });
    await p.addStyleTag({ content: "#ui, #hud, #credit, #legend, #fallback, #wpanel, .wpanel, #water { display: none !important; }" });
    await go(p);
    await p.waitForTimeout(2000);
    const loaded = await p.waitForFunction("window.__proto.state().tilesLoaded === true", null, { timeout: 240000 }).then(() => true).catch(() => false);
    await p.waitForTimeout(3000);
    await p.screenshot({ path: path.join(outDir, file) });
    console.log(JSON.stringify({ file, tilesLoaded: loaded, errors }));
    await p.close();
  }
  await b.close();
})();
