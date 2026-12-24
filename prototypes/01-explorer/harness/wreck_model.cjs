// Places a NOAA Ocean Exploration photogrammetry model (Cesium 3D Tiles, published on Construkted Reality) on our seafloor at a
// published position and captures it: the deepest tier of a place of interest (RFC-010). The model's tileset has an identity
// transform (local metres around its own origin), so it is set on an east-north-up frame at the position, on the seafloor
// height the globe draws there. Nothing is downloaded beyond what the browser streams.
//
//   node harness/wreck_model.cjs <app url> <out dir>
// Default: USS Muskallunge (SS-262), 635 m, position from NOAA's EX2103 dive 11 summary (UCH-restricted dive; the summary
// prints the on-bottom fix). Interim use for non-commercial work (owner, 2026-12-24).
const { chromium } = require("../../../node_modules/@playwright/test");
const fs = require("fs");
const path = require("path");
const [url, outDir] = process.argv.slice(2);
const W = { name: "uss-muskallunge", lon: -71.71521, lat: 39.71468, tiles: "https://s3.us-east-2.wasabisys.com/construkted-assets/adxpborbdog/tileset.json" };

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--enable-gpu"] });
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  const errors = []; p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url, { waitUntil: "load" });
  await p.waitForFunction("window.__ready === true", null, { timeout: 120000 });
  await p.addStyleTag({ content: "#ui, #hud, #credit, #legend, #fallback, #wpanel, .wpanel, #water { display: none !important; }" });
  // 1. Go there from above so the terrain under the wreck loads, then read the seafloor height.
  await p.evaluate((w) => { window.__proto.exaggeration(1); window.__proto.look({ from: [w.lon, w.lat - 0.05, 6000], to: [w.lon, w.lat, -600], fixedFrom: true }); }, W);
  await p.waitForFunction("window.__proto.state().tilesLoaded === true", null, { timeout: 240000 }).catch(() => {});
  await p.waitForTimeout(2000);
  const floor = await p.evaluate((w) => { const { Cesium, viewer } = window.__proto; return viewer.scene.globe.getHeight(Cesium.Cartographic.fromDegrees(w.lon, w.lat)); }, W);
  // 2. Load the tileset and set it on the seafloor.
  const info = await p.evaluate(async ([w, h]) => {
    const { Cesium, viewer } = window.__proto;
    const ts = await Cesium.Cesium3DTileset.fromUrl(w.tiles, { maximumScreenSpaceError: 4 });
    ts.modelMatrix = Cesium.Transforms.eastNorthUpToFixedFrame(Cesium.Cartesian3.fromDegrees(w.lon, w.lat, h + 2));
    viewer.scene.primitives.add(ts);
    window.__wreck = ts;
    const r = ts.boundingSphere.radius;
    return { radius: r };
  }, [W, floor]);
  const shots = [["near", [W.lon, W.lat - 0.0016, floor + 70], [W.lon, W.lat, floor]], ["side", [W.lon - 0.0018, W.lat - 0.0006, floor + 30], [W.lon, W.lat, floor + 5]]];
  for (const [n, from, to] of shots) {
    await p.evaluate(([f, t]) => window.__proto.look({ from: f, to: t, fixedFrom: true }), [from, to]);
    await p.waitForTimeout(3000);
    await p.waitForFunction("window.__proto.state().tilesLoaded === true && window.__wreck.tilesLoaded === true", null, { timeout: 240000 }).catch(() => {});
    await p.waitForTimeout(3000);
    await p.screenshot({ path: path.join(outDir, `${W.name}-${n}.png`) });
  }
  console.log(JSON.stringify({ wreck: W.name, floor, ...info, errors }));
  await b.close();
})();
