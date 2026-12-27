// Screenshots of every page of the mock-up (BATHYS_MOCKUP_DIR) at desktop and phone size, plus a
// list of what broke on each page (console errors, failed requests, images
// that did not load). Output goes to .build/mockup-shots/<round>/, which git
// ignores: the pages show the owner's photographs, which are never committed.
//
//   make mockup-shots ROUND=r1          (or: node scripts/mockup-shots.mjs r1)

import { spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mockupDir, picturesDir, reportRoots } from "../web/scripts/roots.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
reportRoots();
const mockup = mockupDir();
if (!existsSync(join(mockup, "mockup.js"))) {
  console.error(
    "mockup-shots: there is no mock-up: it is kept with the content (BATHYS_MOCKUP_DIR names the folder)",
  );
  process.exit(2);
}
const { chromium } = await import("@playwright/test");
const round = process.argv[2] || new Date().toISOString().slice(0, 10);
const flavor = process.env.FLAVOR || "lumen";
const out = join(root, ".build", "mockup-shots", round);

// The page bar in mockup.js is the one list of pages; read it rather than keep
// a second copy here.
const source = readFileSync(join(mockup, "mockup.js"), "utf8");
const block = source.match(/const PAGES = \[([\s\S]*?)\];/);
if (!block) throw new Error(`PAGES not found in mockup.js of the mock-up`);
const pages = [...block[1].matchAll(/href: "([^"]+)", name: "([^"]+)"/g)].map(
  ([, href, name]) => ({ href, name, slug: href.replace(/\.html$/, "") }),
);

const viewports = [
  { id: "desktop", width: 1440, height: 900, deviceScaleFactor: 1, isMobile: false },
  { id: "phone", width: 390, height: 844, deviceScaleFactor: 2, isMobile: true },
];

// The mock-up's pages ask for img/, which is kept with the pictures: one folder of links serves both.
function staged() {
  if (existsSync(join(mockup, "img"))) return mockup;
  const at = join(root, ".build", "mockup-serve");
  rmSync(at, { recursive: true, force: true });
  mkdirSync(at, { recursive: true });
  for (const name of readdirSync(mockup)) symlinkSync(join(mockup, name), join(at, name));
  symlinkSync(join(picturesDir(), "img"), join(at, "img"));
  return at;
}

// Port 0 lets the OS pick a free port, so a preview server already running on
// 8471 does not collide with this one.
function serve() {
  return new Promise((resolve, reject) => {
    const server = spawn("python3", ["-u", "-m", "http.server", "0", "--bind", "127.0.0.1"], {
      cwd: staged(),
      stdio: ["ignore", "pipe", "pipe"],
    });
    server.on("error", reject);
    server.stdout.on("data", (chunk) => {
      const port = String(chunk).match(/port (\d+)/);
      if (port) resolve({ server, base: `http://127.0.0.1:${port[1]}` });
    });
  });
}

const { server, base } = await serve();
const stop = () => server.kill();
process.on("exit", stop);
process.on("SIGINT", () => process.exit(130));
process.on("SIGTERM", () => process.exit(143));

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const report = { round, flavor, taken: new Date().toISOString(), pages: [] };
let failed = 0;

for (const page of pages) {
  const entry = { ...page, problems: [], shots: [] };
  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.deviceScaleFactor,
      isMobile: vp.isMobile,
      hasTouch: vp.isMobile,
      reducedMotion: "reduce",
    });
    const tab = await context.newPage();
    const note = (kind, text) => entry.problems.push({ viewport: vp.id, kind, text });
    tab.on("console", (m) => m.type() === "error" && note("console", m.text()));
    tab.on("pageerror", (e) => note("script", e.message));
    tab.on("requestfailed", (r) => note("request", `${r.url()} ${r.failure()?.errorText ?? ""}`));
    tab.on("response", (r) => r.status() >= 400 && note("request", `${r.status()} ${r.url()}`));

    try {
      await tab.goto(`${base}/${page.href}?f=${flavor}`, { waitUntil: "networkidle", timeout: 30000 });
      await tab.evaluate(() => document.fonts.ready);
      const broken = await tab.$$eval("img", (imgs) =>
        imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute("src")),
      );
      broken.forEach((src) => note("image", `did not load: ${src}`));

      for (const full of [false, true]) {
        const file = `${page.slug}-${vp.id}-${full ? "full" : "first"}.png`;
        await tab.screenshot({ path: join(out, file), fullPage: full, animations: "disabled" });
        entry.shots.push(file);
      }
      console.log(`OK   ${page.slug} ${vp.id}`);
    } catch (error) {
      failed += 1;
      note("load", error.message.split("\n")[0]);
      console.log(`FAIL ${page.slug} ${vp.id}: ${error.message.split("\n")[0]}`);
    }
    await context.close();
  }
  for (const p of entry.problems) console.log(`     ${p.viewport} ${p.kind}: ${p.text}`);
  report.pages.push(entry);
}

// The Globe page's states (zoom, Temperature, dive) are only reachable by clicking, so each round also captures them.
const states = [
  ["zoom1", ['.hud-ctl button[aria-label="Zoom in"]']],
  ["zoom1-temp", ['.hud-ctl button[aria-label="Zoom in"]', '.g-layers label:has-text("Temperature") input']],
  ["zoom2", ['.hud-ctl button[aria-label="Zoom in"]', '.hud-ctl button[aria-label="Zoom in"]']],
  ["under", [".hud-dive"]],
];
const globe = report.pages.find((p) => p.slug === "explore");
if (globe) {
  for (const vp of viewports) {
    for (const [name, clicks] of states) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor,
        isMobile: vp.isMobile, hasTouch: vp.isMobile, reducedMotion: "reduce" });
      const tab = await context.newPage();
      const errs = [];
      tab.on("pageerror", (e) => errs.push(e.message));
      try {
        await tab.goto(`${base}/explore.html?f=${flavor}`, { waitUntil: "networkidle", timeout: 30000 });
        for (const c of clicks) await tab.click(c);
        await tab.waitForTimeout(300);
        const file = `explore-${vp.id}-${name}.png`;
        await tab.screenshot({ path: join(out, file), animations: "disabled" });
        globe.shots.push(file);
      } catch (error) {
        errs.push(error.message.split("\n")[0]);
      }
      errs.forEach((e) => globe.problems.push({ viewport: vp.id, kind: `state ${name}`, text: e }));
      console.log(`${errs.length ? "FAIL" : "OK  "} explore ${vp.id} ${name}`);
      if (errs.length) failed += 1;
      await context.close();
    }
  }
}

await browser.close();
writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2));
const problems = report.pages.reduce((n, p) => n + p.problems.length, 0);
console.log(`\n${pages.length} pages, ${problems} problems, ${failed} failed loads -> ${out}`);
console.log(failed ? "FAIL" : "PASS");
process.exit(failed ? 1 : 0);
