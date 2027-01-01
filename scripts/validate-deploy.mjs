// Checks a deployed Bathys in a real browser, after a deploy or by hand, and ends on PASS or FAIL.
//
//   node scripts/validate-deploy.mjs --url https://stage.example [--tier quick|full|links] [--public]
//        [--expect-code <sha>] [--expect-content <sha>] [--json report.json]
//
// quick (a few minutes): what the release names, the stage's closed doors, the API's figures, and the pages a
// visitor reaches first, each loaded, scrolled through and watched for failed requests and page errors.
// full: quick, then every page reached by links from the home page (a few of each kind of event page), and every
// internal link those pages hold. links: no browser; every page of the sitemap (or reached from the home page
// where there is none) is read, and every outside link on it is asked for. A WARN is reported and never fails
// the run; a FAIL makes the exit status 1.
// --public is the public site: it is to be found (no noindex) and names its pages (robots.txt, sitemap.xml);
// without it the site is a stage, which search engines are told to leave.
// The settings can also come from the environment: VALIDATE_URL, VALIDATE_TIER, VALIDATE_PUBLIC=1,
// VALIDATE_EXPECT_CODE, VALIDATE_EXPECT_CONTENT, VALIDATE_JSON; VALIDATE_CHROMIUM names a Chromium of the
// host's own, and VALIDATE_WORKERS the browsers of the full tier at once (3).

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { chromium } from "@playwright/test";

const { values: arg } = parseArgs({
  options: {
    url: { type: "string", default: process.env.VALIDATE_URL },
    tier: { type: "string", default: process.env.VALIDATE_TIER ?? "quick" },
    "expect-code": { type: "string", default: process.env.VALIDATE_EXPECT_CODE },
    "expect-content": { type: "string", default: process.env.VALIDATE_EXPECT_CONTENT },
    json: { type: "string", default: process.env.VALIDATE_JSON },
    public: { type: "boolean", default: process.env.VALIDATE_PUBLIC === "1" },
  },
});
if (!arg.url || !["quick", "full", "links"].includes(arg.tier)) {
  console.error("usage: node scripts/validate-deploy.mjs --url <address> [--tier quick|full|links] [--public]");
  process.exit(2);
}
const BASE = arg.url.replace(/\/$/, "");

// Pages first reached by a visitor, and what each must show once scrolled through.
const FIRST = ["/", "/pulse", "/pulse/ice", "/pulse/reefs", "/pulse/slow-changes", "/atlas", "/atlas/asset", "/data", "/science", "/stories"];
// Text that a finished page never shows: a map that was never drawn, or a load that gave up.
const UNFINISHED = /The map is being drawn\.|Data unavailable|Something went wrong/;
const CLOSED = ["/api/app/admin/users", "/docs", "/metrics", "/api/docs", "/openapi.json"];
// Event pages are drawn from the API, one shell for every id: a few of them stand for all.
const SAMPLED = [/^\/atlas\/event\/[^/]+$/];
const PER_SAMPLE = 3;
const STALE_DAYS = 3;
// Browsers of the full tier at once; each draws its WebGL on one core.
const WORKERS = Math.max(1, Number(process.env.VALIDATE_WORKERS) || 3);

const results = [];
const note = (level, check, detail = "") => {
  results.push({ level, check, detail });
  console.log(`${level.padEnd(4)} ${check}${detail ? ` :: ${detail}` : ""}`);
};
const pass = (check, detail) => note("PASS", check, detail);
const fail = (check, detail) => note("FAIL", check, detail);
const warn = (check, detail) => note("WARN", check, detail);

async function fetched(path, init) {
  const response = await fetch(BASE + path, { redirect: "manual", ...init });
  return { status: response.status, headers: response.headers, body: await response.text() };
}

async function release() {
  const { status, body } = await fetched("/release.json");
  if (status !== 200) return fail("release.json answers", `status ${status}`);
  const { commit, content } = JSON.parse(body);
  const want = { code: arg["expect-code"], content: arg["expect-content"] };
  const same = (got, expected) => !expected || (got ?? "").startsWith(expected) || expected.startsWith(got ?? "-");
  if (!same(commit, want.code)) fail("release.json names the deployed code", `${commit} is not ${want.code}`);
  else if (!same(content, want.content)) fail("release.json names the deployed content", `${content} is not ${want.content}`);
  else pass("release.json names the release", `code ${commit?.slice(0, 7)}, content ${content?.slice(0, 7)}`);
}

async function doors() {
  const home = await fetched("/");
  const noindex = /noindex/i.test(home.headers.get("x-robots-tag") ?? "");
  if (arg.public) {
    if (noindex) fail("/ may be found by search engines", "X-Robots-Tag noindex on the public site");
    else pass("/ may be found by search engines");
    const robots = await fetched("/robots.txt");
    if (robots.status === 200 && /^Sitemap: \S+\/sitemap\.xml$/m.test(robots.body)) pass("robots.txt names the sitemap");
    else fail("robots.txt names the sitemap", `status ${robots.status}`);
    const map = await fetched("/sitemap.xml");
    const listed = (map.body.match(/<loc>/g) ?? []).length;
    if (map.status === 200 && listed > 100) pass("sitemap.xml lists the pages", `${listed} pages`);
    else fail("sitemap.xml lists the pages", `status ${map.status}, ${listed} pages`);
  } else if (!noindex) fail("/ tells search engines to stay away", "no X-Robots-Tag noindex");
  else pass("/ tells search engines to stay away");
  if (/nosniff/i.test(home.headers.get("x-content-type-options") ?? "")) pass("/ carries the security headers");
  else fail("/ carries the security headers", "no X-Content-Type-Options nosniff");
  for (const path of CLOSED) {
    const { status } = await fetched(path);
    if (status === 404) pass(`${path} is closed`);
    else fail(`${path} is closed`, `status ${status}`);
  }
}

async function figures() {
  const { status, body } = await fetched("/api/app/ocean/today");
  if (status !== 200) return fail("the API's figures of today answer", `status ${status}`);
  const today = JSON.parse(body);
  const held = (today.figures ?? []).filter((figure) => figure.as_of);
  if (!held.length) return fail("the API holds figures of today", "none has a date");
  pass("the API holds figures of today", `${held.length} of ${today.figures.length}`);
  const newest = held.map((figure) => figure.as_of).sort().at(-1);
  const age = (Date.now() - Date.parse(`${newest}T00:00:00Z`)) / 86_400_000;
  if (age > STALE_DAYS) warn("the newest figure is recent", `${newest}, ${Math.floor(age)} days old`);
  else pass("the newest figure is recent", newest);
  for (const path of ["/api/app/ocean/interactive/pulse", "/api/app/ocean/series/sst_anomaly_global"]) {
    const answer = await fetched(path);
    if (answer.status === 200) pass(`${path} answers`);
    else fail(`${path} answers`, `status ${answer.status}`);
  }
}

function watch(page) {
  const seen = { failed: [], errors: [], tiles: 0, badTiles: 0 };
  page.on("pageerror", (error) => seen.errors.push(String(error).slice(0, 160)));
  page.on("requestfailed", (request) => {
    if (!/ERR_ABORTED/.test(request.failure()?.errorText ?? "")) seen.failed.push(`${request.url()} ${request.failure()?.errorText}`);
  });
  page.on("response", (response) => {
    const url = response.url();
    if (url.includes("/tiles/img/")) {
      seen.tiles += 1;
      if (response.status() >= 400) seen.badTiles += 1;
    } else if (response.status() >= 400 && url.startsWith(BASE)) seen.failed.push(`${response.status()} ${url}`);
  });
  return () => {
    const now = { ...seen, failed: [...seen.failed], errors: [...seen.errors] };
    seen.failed.length = 0;
    seen.errors.length = 0;
    return now;
  };
}

// Loads a page, scrolls it through so that what draws on sight is drawn, and judges what it did. The first pages
// are given time to finish drawing; the crawl's pages only to load, as their drawing is not judged.
async function visit(page, take, path, { strict = true } = {}) {
  take();
  let status = "none";
  const pace = strict ? { idle: 15_000, step: 700, pause: 250, settle: 1_000 } : { idle: 5_000, step: 1_400, pause: 80, settle: 200 };
  try {
    const response = await page.goto(BASE + path, { waitUntil: "load", timeout: 60_000 });
    status = response?.status() ?? "none";
    // The globe and the models keep fetching while they draw: the network may never fall quiet.
    await page.waitForLoadState("networkidle", { timeout: pace.idle }).catch(() => {});
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < Math.min(height, 20_000); y += pace.step) {
      await page.evaluate((to) => window.scrollTo(0, to), y);
      await page.waitForTimeout(pace.pause);
    }
    await page.waitForLoadState("networkidle", { timeout: pace.idle }).catch(() => {});
    await page.waitForTimeout(pace.settle);
  } catch (error) {
    return fail(`${path} loads`, error.message.split("\n")[0].slice(0, 120));
  }
  const seen = take();
  const text = await page.locator("body").innerText().catch(() => "");
  const unfinished = strict ? UNFINISHED.exec(text) : null;
  const problems = [
    status !== 200 && `status ${status}`,
    seen.failed.length && `${seen.failed.length} failed: ${seen.failed[0]}`,
    seen.errors.length && `${seen.errors.length} page errors: ${seen.errors[0]}`,
    unfinished && `shows "${unfinished[0]}"`,
  ].filter(Boolean);
  if (problems.length) fail(`${path} loads whole`, problems.join("; "));
  else pass(`${path} loads whole`);
  return seen;
}

async function interactions(page, take) {
  take();
  await page.goto(`${BASE}/globe`, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForTimeout(8_000);
  const globe = take();
  if (!globe.tiles) fail("the globe loads its tiles", "no tile was asked for");
  else if (globe.badTiles) fail("the globe loads its tiles", `${globe.badTiles} of ${globe.tiles} failed`);
  else pass("the globe loads its tiles", `${globe.tiles} tiles`);
  if (globe.errors.length) fail("the globe runs without page errors", globe.errors[0]);

  await page.goto(`${BASE}/atlas/asset/alvin/model`, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForTimeout(4_000);
  const canvas = await page.locator("canvas").count();
  const model = take();
  if (!canvas || model.errors.length || model.failed.length) {
    fail("a model draws", `${canvas} canvas, ${model.errors.length} errors, ${model.failed.length} failed`);
  } else pass("a model draws", "/atlas/asset/alvin/model");

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.click('button[aria-label="Search Bathys"]');
  await page.fill("#gs-q", "alvin");
  const found = await page
    .locator('dialog a[href="/atlas/asset/alvin"], [role="dialog"] a[href="/atlas/asset/alvin"]')
    .first()
    .waitFor({ timeout: 10_000 })
    .then(() => true, () => false);
  if (found) pass("search finds an entry", '"alvin" finds /atlas/asset/alvin');
  else fail("search finds an entry", '"alvin" does not find /atlas/asset/alvin');

  await page.goto(`${BASE}/atlas/asset`, { waitUntil: "networkidle" });
  const card = page.locator('main a[href^="/atlas/asset/"]').first();
  const href = await card.getAttribute("href");
  await card.click();
  await page.waitForTimeout(1_000);
  const opened = new URL(page.url()).pathname === href;
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);
  const closed = new URL(page.url()).pathname === "/atlas/asset";
  if (opened && closed) pass("an Atlas card opens its entry and Escape closes it", href);
  else fail("an Atlas card opens its entry and Escape closes it", `opened ${opened}, closed ${closed}`);

  const sources = await page.goto(`${BASE}/data`, { waitUntil: "networkidle" }).then(() => page.locator("main table tbody tr").count());
  if (sources) pass("Sources lists its datasets", `${sources} rows`);
  else fail("Sources lists its datasets", "no row");
}

// Every page reached by links from the home page, a few of each sampled kind, and every internal link they hold.
// Each worker is a browser of its own: a browser draws through one GPU process, and in software that is one core.
async function everything() {
  const queue = ["/"];
  const seen = new Set(queue);
  const sampled = new Map();
  const links = new Map();
  let pages = 0;
  let busy = 0;
  async function worker() {
    const own = await launch();
    const page = await (await own.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    const take = watch(page);
    try {
      for (;;) {
        const path = queue.shift();
        if (!path) {
          if (!busy) return;
          await new Promise((resolve) => setTimeout(resolve, 200));
          continue;
        }
        busy += 1;
        await visit(page, take, path, { strict: false });
        pages += 1;
        const hrefs = await page
          .$$eval("a[href^='/']", (anchors) => anchors.map((a) => a.getAttribute("href")))
          .catch(() => []);
        for (const raw of hrefs) {
          const href = raw.split("#")[0].split("?")[0];
          if (!href) continue;
          if (!links.has(href)) links.set(href, path);
          if (seen.has(href) || /\.[a-z0-9]{2,5}$/i.test(href) || href.startsWith("/_app/")) continue;
          const kind = SAMPLED.find((pattern) => pattern.test(href));
          if (kind) {
            const count = sampled.get(kind) ?? 0;
            if (count >= PER_SAMPLE) continue;
            sampled.set(kind, count + 1);
          }
          seen.add(href);
          queue.push(href);
        }
        busy -= 1;
      }
    } finally {
      await own.close();
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, worker));
  pass("every linked page was visited", `${pages} pages, ${WORKERS} browsers`);
  const targets = [...links].filter(([href]) => !SAMPLED.some((pattern) => pattern.test(href)) || seen.has(href));
  let broken = 0;
  for (let at = 0; at < targets.length; at += 8) {
    const answers = await Promise.all(targets.slice(at, at + 8).map(([href]) => fetched(href, { method: "GET" })));
    answers.forEach(({ status }, i) => {
      if (status >= 400) {
        broken += 1;
        const [href, from] = targets[at + i];
        fail(`${href} answers`, `status ${status}, linked from ${from}`);
      }
    });
  }
  if (!broken) pass("every internal link answers", `${targets.length} links`);
}

// The pages of the sitemap, or where there is none every page reached from the home page, read without a
// browser; every outside link they hold is asked for once. A link gone (404, 410) fails; a refusal, a
// server's error or no answer only warns: many sites refuse a datacenter, and that says nothing of the link.
async function outsideLinks() {
  const map = await fetched("/sitemap.xml");
  let pages = map.status === 200 ? [...map.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname) : [];
  const from = new Map();
  const read = async (path) => {
    const { status, body } = await fetched(path);
    const inside = [];
    for (const [, href] of body.matchAll(/href="([^"#]+)/g)) {
      const link = href.replace(/&amp;/g, "&");
      if (/^https?:\/\//.test(link) && !link.startsWith(BASE)) {
        if (!from.has(link)) from.set(link, path);
      } else if (link.startsWith("/") && !link.startsWith("/_app/") && !/\.[a-z0-9]{2,5}$/i.test(link)) inside.push(link);
    }
    return { status, inside };
  };
  if (!pages.length) {
    const seen = new Set(["/"]);
    const queue = ["/"];
    while (queue.length) {
      const { inside } = await read(queue.shift());
      for (const link of inside) if (!seen.has(link) && !SAMPLED.some((re) => re.test(link))) seen.add(link) && queue.push(link);
    }
    pages = [...seen];
  } else {
    for (let at = 0; at < pages.length; at += 8) await Promise.all(pages.slice(at, at + 8).map(read));
  }
  pass("the pages were read", `${pages.length} pages, ${from.size} outside links`);
  const links = [...from];
  let gone = 0;
  let unsure = 0;
  for (let at = 0; at < links.length; at += 8) {
    await Promise.all(
      links.slice(at, at + 8).map(async ([link, page]) => {
        let status;
        try {
          const answer = await fetch(link, {
            redirect: "follow",
            signal: AbortSignal.timeout(20_000),
            headers: { "user-agent": "Mozilla/5.0 (compatible; Bathys link check)" },
          });
          status = answer.status;
          await answer.body?.cancel();
        } catch (error) {
          status = error.name === "TimeoutError" ? "no answer in 20 s" : error.cause?.code ?? error.message;
        }
        if (status === 404 || status === 410) {
          gone += 1;
          fail(`${link} is there`, `status ${status}, on ${page}`);
        } else if (typeof status !== "number" || status >= 400) {
          unsure += 1;
          warn(`${link} answers`, `${status}, on ${page}`);
        }
      })
    );
  }
  if (!gone) pass("no outside link is gone", `${links.length} links, ${unsure} unsure`);
}

const launch = () =>
  chromium.launch({
    executablePath: process.env.VALIDATE_CHROMIUM || undefined,
    args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"],
  });
const browser = arg.tier === "links" ? null : await launch();
try {
  await release();
  await doors();
  if (browser) {
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    const take = watch(page);
    await figures();
    for (const path of FIRST) await visit(page, take, path);
    await interactions(page, take);
    if (arg.tier === "full") await everything();
  } else await outsideLinks();
} catch (error) {
  fail("the check ran to its end", error.message.split("\n")[0]);
} finally {
  await browser?.close();
}

const failed = results.filter((r) => r.level === "FAIL").length;
const warned = results.filter((r) => r.level === "WARN").length;
if (arg.json) writeFileSync(arg.json, `${JSON.stringify({ url: BASE, tier: arg.tier, results }, null, 2)}\n`);
console.log(`VALIDATE ${failed ? "FAIL" : "PASS"} (${arg.tier}): ${results.length - failed - warned} passed, ${warned} warned, ${failed} failed`);
process.exit(failed ? 1 : 0);
