// Renders the prototype's globe for the static mockup (img/ of the pictures folder, scripts/roots.py): a square picture with the globe as a centred
// disc 88.8 % of the width (the mockup clips it with circle(44.4 %)), the prototype's own UI hidden, and the canvas position of
// each pin, so the mockup's pins sit on their real coordinates.
//
//   node harness/mockup_globe.cjs <app url> <out.png> <lon> <lat> <altitude m> [name:lon:lat ...]
//   e.g. node harness/mockup_globe.cjs 'http://127.0.0.1:5173/?tier=2' globe-real.png -38 27 12000000 lucky:-32.28:37.29
const { chromium } = require("../../../node_modules/@playwright/test");
const fs = require("fs");

const [url, out, lon, lat, alt, ...pins] = process.argv.slice(2);
const SIZE = 2048;

(async () => {
  const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--enable-gpu"] });
  const p = await b.newPage({ viewport: { width: SIZE, height: SIZE }, deviceScaleFactor: 1 });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url, { waitUntil: "load" });
  await p.waitForFunction("window.__ready === true", null, { timeout: 120000 });
  await p.addStyleTag({ content: "#ui, #hud, #credit, #legend, #fallback, #wpanel, .wpanel, #water { display: none !important; }" });
  // Straight down with north up (look() keeps the camera's previous up vector, which turns southern views upside down).
  await p.evaluate(([lo, la, h]) => { const { Cesium, viewer } = window.__proto; viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(lo, la, h), orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 } }); }, [+lon, +lat, +alt]);
  await p.waitForTimeout(2000);
  const loaded = await p.waitForFunction("window.__proto.state().tilesLoaded === true", null, { timeout: 240000 }).then(() => true).catch(() => false);
  await p.waitForTimeout(3000);

  // Disc: the globe's silhouette on the canvas, from the camera geometry (sphere of the WGS84 mean radius).
  const geo = await p.evaluate((pinList) => {
    const { Cesium, viewer } = window.__proto;
    const scene = viewer.scene, cam = scene.camera, canvas = scene.canvas;
    const R = 6371008.8, d = Cesium.Cartesian3.magnitude(cam.positionWC);
    const alpha = Math.asin(R / d);
    const fovy = cam.frustum.fovy !== undefined ? cam.frustum.fovy : cam.frustum.fov;
    const rPx = Math.tan(alpha) / Math.tan(fovy / 2) * (canvas.clientHeight / 2);
    const centre = Cesium.SceneTransforms.worldToWindowCoordinates(scene, Cesium.Cartesian3.ZERO) || { x: canvas.clientWidth / 2, y: canvas.clientHeight / 2 };
    const pinsOut = pinList.map(([name, lo, la]) => {
      const c = Cesium.SceneTransforms.worldToWindowCoordinates(scene, Cesium.Cartesian3.fromDegrees(lo, la, 0));
      return { name, x: c ? c.x : null, y: c ? c.y : null };
    });
    return { rPx, cx: centre.x, cy: centre.y, w: canvas.clientWidth, h: canvas.clientHeight, pins: pinsOut };
  }, pins.map((s) => { const [n, lo, la] = s.split(":"); return [n, +lo, +la]; }));

  // Crop a square around the disc so the disc is 88.8 % of the width (about 1,477 px at this altitude; not rescaled).
  const side = Math.round((2 * geo.rPx) / 0.888);
  const x0 = Math.round(geo.cx - side / 2), y0 = Math.round(geo.cy - side / 2);
  // When the disc is larger than the canvas (close views), the capture is the whole canvas and positions are relative to it.
  const cx0 = Math.max(0, x0), cy0 = Math.max(0, y0), cw = Math.min(side, SIZE - cx0), ch = Math.min(side, SIZE - cy0);
  const shot = await p.screenshot({ clip: { x: cx0, y: cy0, width: cw, height: ch } });
  fs.writeFileSync(out, shot);
  const pinsPct = geo.pins.map((q) => ({ name: q.name, left: +(100 * (q.x - cx0) / cw).toFixed(1), top: +(100 * (q.y - cy0) / ch).toFixed(1) }));
  console.log(JSON.stringify({ out, tilesLoaded: loaded, discPx: Math.round(2 * geo.rPx), cropSide: side, cropFits: x0 >= 0 && y0 >= 0 && side <= SIZE, pins: pinsPct, errors }));
  await b.close();
})();
