// Screenshots of pages of the built site (web/build/) at phone and desktop width, plus what broke on each.
// Output goes to .build/site-shots/, which git ignores.
//
//   node scripts/site-shots.mjs /globe /atlas/asset/alvin

import { mkdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const build = join(root, "web", "build");
const out = join(root, ".build", "site-shots");

const paths = process.argv.slice(2);
if (!paths.length) throw new Error("usage: node scripts/site-shots.mjs /path [/path ...]");

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".woff2": "font/woff2",
};

const isFile = (file) => statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;

// An address maps to its file as the web server in stack/ does it, the one shell for every event included.
function fileFor(address) {
  const path = normalize(decodeURIComponent(address));
  const names = [path, `${path}.html`, join(path, "index.html")];
  if (path.startsWith("/atlas/event/")) names.push("/atlas/event.html");
  return names.map((name) => join(build, name)).find(isFile);
}

const server = createServer((request, response) => {
  const found = fileFor(new URL(request.url, "http://localhost").pathname);
  const file = found ?? join(build, "404.html");
  response.writeHead(found ? 200 : 404, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  response.end(readFileSync(file));
});
// Port 0 lets the OS pick a free port.
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const viewports = [
  { id: "phone", width: 390, height: 844, deviceScaleFactor: 2, isMobile: true },
  { id: "desktop", width: 1280, height: 900, deviceScaleFactor: 1, isMobile: false },
];

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
let failed = 0;

for (const path of paths) {
  const slug = path.replace(/^\/|\/$/g, "").replace(/[^a-zA-Z0-9-]+/g, "_") || "home";
  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.deviceScaleFactor,
      isMobile: vp.isMobile,
      hasTouch: vp.isMobile,
      reducedMotion: "reduce",
    });
    const tab = await context.newPage();
    const problems = [];
    tab.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
    tab.on("pageerror", (e) => problems.push(`script: ${e.message}`));
    tab.on("response", (r) => r.status() >= 400 && problems.push(`request: ${r.status()} ${r.url()}`));
    try {
      await tab.goto(base + path, { waitUntil: "networkidle", timeout: 30000 });
      await tab.evaluate(() => document.fonts.ready);
      for (const full of [false, true]) {
        const file = `${slug}-${vp.id}-${full ? "full" : "first"}.png`;
        await tab.screenshot({ path: join(out, file), fullPage: full, animations: "disabled" });
      }
      console.log(`OK   ${path} ${vp.id}`);
    } catch (error) {
      failed += 1;
      console.log(`FAIL ${path} ${vp.id}: ${error.message.split("\n")[0]}`);
    }
    for (const problem of problems) console.log(`     ${problem}`);
    await context.close();
  }
}

await browser.close();
server.close();
console.log(`${out}\n${failed ? "FAIL" : "PASS"}`);
process.exit(failed ? 1 : 0);
