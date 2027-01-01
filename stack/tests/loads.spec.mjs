// What each kind of page fetches, on the built site with nothing cached (RFC-021): a 3D page takes the viewer,
// the records of what it shows and the code of what it shows, and nothing else; every other page takes none
// of them. A new route declares here what it loads, or this file fails.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { contentDir } from "../../web/scripts/roots.mjs";

const routes = fileURLToPath(new URL("../../web/src/routes", import.meta.url));
const build = fileURLToPath(new URL("../../web/build", import.meta.url));

const record = (folder, id) =>
  JSON.parse(readFileSync(join(contentDir(), folder, `${id}.json`), "utf8"));
const ids = (folder) =>
  existsSync(join(contentDir(), folder))
    ? readdirSync(join(contentDir(), folder))
        .filter((file) => file.endsWith(".json"))
        .map((file) => file.slice(0, -5))
        .sort()
    : [];

// The code that is loaded only by the page that shows what it draws, each known by a mark it leaves in
// its built file.
const MARKS = {
  engine: (code) => code.includes("__THREE__"),
  village: (code) => code.includes("house-inside"),
  film: (code) => code.includes("cabin-inside") && !code.includes("house-inside"),
  sound: (code) => code.includes("lowpass") && !code.includes("__THREE__"),
  people: (code) => code.includes("clear-line"),
  walk: (code) => code.includes("lampPower"),
  rift: (code) => code.includes("#ffe9c4") && !code.includes("lampPower"),
  trench: (code) => code.includes("oiled-window"),
  plain: (code) => code.includes("jellies"),
  tour: (code) => code.includes("wheelhouse"),
  globe: (code) => code.includes("CESIUM"),
  figure: (code) => code.includes("ifig-"),
};

const models = ids("model");
// The site a mission built, which its visit is of.
const builtBy = (mission) => ids("site").map((id) => record("site", id)).find((one) => one.mission === mission);
// A model that holds another craft, as the hangar holds the saucer, takes that record too.
const held = (id) => {
  const { holds } = record("model", id);
  return holds && models.includes(holds.model) ? [`/model/${holds.model}`] : [];
};
const own = (id) => [`/model/${id}`, ...held(id)];

// The code of the floor a dive is drawn with, chosen from the record as `lib/model/floors.ts` chooses it.
function floor({ scene }) {
  const found = [...(scene.rift ? ["rift"] : []), ...(scene.coral ? ["walk"] : [])];
  if (scene.bottom || found.length) return found;
  const sights = Object.values(scene.plain?.sights ?? {});
  if (sights.includes("pale-shape")) return scene.window ? ["plain"] : [];
  return sights.includes("amphipods") || sights.includes("close-life") ? ["trench"] : [];
}

// The addresses the build made for a route: `[id]` and the like filled in from the pages there are.
function built(route) {
  const parts = route.split("/").filter(Boolean);
  let found = [""];
  for (const part of parts) {
    found = found.flatMap((at) => {
      if (!part.startsWith("[")) return [`${at}/${part}`];
      const folder = join(build, at);
      if (!existsSync(folder)) return [];
      return [
        ...new Set(
          readdirSync(folder, { withFileTypes: true })
            .map((one) => one.name.replace(/\.html(\.br|\.gz)?$/, ""))
            .filter((name) => !name.includes(".")),
        ),
      ].map((name) => `${at}/${name}`);
    });
  }
  return found.filter((at) => existsSync(join(build, `${at || "/index"}.html`))).sort();
}

const none = () => ({ code: [], records: [] });
// What an address should load is read from the content only as its test runs.
// One address of a route is enough where all its pages are made alike.
const first = (expected = none) => (addresses) => addresses.slice(0, 1).map((at) => [at, () => expected(at)]);
// Each model's page, with its own record: the one place where another's would slip in.
const eachModel = (expected) => (addresses) =>
  addresses.map((at) => [at, () => expected(at.split("/")[3])]);
const viewer = (id) => ({ code: ["engine"], records: own(id) });
// Taken apart or at work, a model is shown alone: what it holds is not fetched.
const alone = (id) => ({ code: ["engine"], records: [`/model/${id}`] });
// A page that may hold a figure takes the figures' code only when it does.
const prose = () => ({ code: null, records: [] });

const DECLARED = {
  "/": first(),
  "/about": first(),
  "/atlas": first(),
  "/atlas/[kind]": (addresses) => addresses.map((at) => [at, none]),
  "/atlas/[kind]/[id]": (addresses) =>
    [...new Map(addresses.map((at) => [at.split("/")[2], at])).values()].map((at) => [at, none]),
  "/atlas/[kind]/[id]/model": eachModel(viewer),
  "/atlas/[kind]/[id]/model/apart": eachModel(alone),
  "/atlas/[kind]/[id]/model/blueprint": eachModel(viewer),
  "/atlas/[kind]/[id]/model/how": eachModel(alone),
  "/atlas/[kind]/[id]/model/dive": eachModel((id) => ({
    code: ["engine", ...floor(record("model", id))],
    records: [`/model/${id}`],
  })),
  "/atlas/[kind]/[id]/model/size": first(),
  "/atlas/[kind]/[id]/model/sources": first(),
  "/atlas/[kind]/[id]/model/tour": eachModel((id) => ({
    code: ["engine", "people", "tour"],
    records: null,
    only: [id, "sp-350"],
  })),
  "/atlas/[kind]/[id]/story": first(prose),
  "/atlas/[kind]/[id]/visit": (addresses) =>
    addresses.map((at) => [at, () => {
      const site = builtBy(at.split("/")[3]);
      const stands = [...(site.buildings ?? []).map((one) => one.model), site.saucer?.model];
      return {
        code: ["engine", "people", "village"],
        records: [`/site/${site.id}`, ...[...new Set(stands.filter(Boolean))].map((id) => `/model/${id}`)],
      };
    }]),
  "/atlas/articles": first(),
  // The shell answers only with an event in the address.
  "/atlas/event": () => [["/atlas/event/no-such-event", none]],
  "/atlas/models": first(),
  "/colophon": first(),
  "/credits": first(),
  "/data": first(),
  "/data/watch": first(),
  "/data/watch/[id]": first(),
  "/globe": first(() => ({ code: ["globe"], records: [] })),
  "/library": first(),
  "/privacy": first(),
  "/pulse": first(),
  "/pulse/ice": first(),
  "/pulse/reefs": first(),
  "/pulse/slow-changes": first(),
  "/science": first(),
  "/science/[section]": first(),
  "/science/[section]/[article]": first(prose),
  "/science/articles": first(),
  "/science/figures/[id]": (addresses) => addresses.map((at) => [at, () => ({ code: ["figure"], records: [] })]),
  "/science/glossary": first(),
  "/science/reading-list": first(),
  "/science/watch-list": first(),
  "/stories": first(),
  "/stories/[id]": first(prose),
};

const pages = readdirSync(routes, { recursive: true, encoding: "utf8" })
  .filter((file) => /(^|\/)\+page(@[^/]*)?\.svelte$/.test(file))
  .map((file) => `/${file.replace(/\/?\+page[^/]*$/, "")}`)
  .sort();

// A stage is drawn without a graphics card on the host, which takes its time.
test.describe.configure({ timeout: 180_000 });

test("every route declares what it loads", () => {
  expect(pages.filter((route) => !DECLARED[route])).toEqual([]);
});

test("every mark is still found in the built code", () => {
  const folder = join(build, "_app/immutable");
  const left = new Set(Object.keys(MARKS));
  for (const file of readdirSync(folder, { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".js")) continue;
    const code = readFileSync(join(folder, file), "utf8");
    for (const name of left) if (MARKS[name](code)) left.delete(name);
  }
  // A body of content with no floor, site or ship of a kind builds its code all the same.
  expect([...left]).toEqual([]);
});

/** Everything a press of `step` brings: which marked code, and which records. */
async function watch(page) {
  const kinds = new Set();
  const records = new Set();
  const reading = [];
  page.on("response", (response) => {
    const path = new URL(response.url()).pathname;
    if (/^\/(model|site)\/.*\.json$/.test(path)) records.add(path.slice(0, -5));
    if (!path.endsWith(".js")) return;
    reading.push(
      response
        .text()
        .then((code) => {
          for (const [name, holds] of Object.entries(MARKS)) if (holds(code)) kinds.add(name);
        })
        .catch(() => {}),
    );
  });
  return async () => {
    await page.waitForLoadState("networkidle");
    await Promise.all(reading.splice(0));
    const found = { code: [...kinds].sort(), records: [...records].sort() };
    kinds.clear();
    records.clear();
    return found;
  };
}

async function opened(page) {
  const stage = page.locator(".mv-stage").first();
  if (!(await stage.count())) return;
  const open = stage.getByRole("button", { name: /^Open/ });
  if (await open.count()) await open.first().click();
  await expect(stage).toHaveAttribute("data-state", /ready|failed/, { timeout: 120_000 });
}

for (const route of pages) {
  if (!DECLARED[route]) continue;
  for (const [address, expected] of DECLARED[route](built(route))) {
    test(`${route} at ${address || "/"} loads what it shows and no more`, async ({ page }) => {
      const want = expected();
      const taken = await watch(page);
      await page.goto(address || "/");
      await opened(page);
      const found = await taken();
      // Code that a page takes only where it holds a figure.
      const code = want.code ?? ((await page.locator('[class*="ifig"]').count()) ? ["figure"] : []);
      expect(found.code, "code").toEqual([...code].sort());
      if (want.records) expect(found.records, "records").toEqual([...new Set(want.records)].sort());
      else {
        const others = found.records.filter(
          (path) => path.startsWith("/model/") && !want.only.includes(path.slice(7)),
        );
        expect(others, "another model's record").toEqual([]);
      }
    });
  }
}

const filmed = ids("site")
  .map((id) => record("site", id))
  .filter((one) => one.films?.length);

for (const { id, mission, films } of filmed) {
  test(`${id}: a film and its sound load when they are asked for, and not before`, async ({ page }) => {
    const [address] = built("/atlas/[kind]/[id]/visit").filter((at) => at.includes(`/${mission}/`));
    test.skip(!address, "no page visits this site");
    const taken = await watch(page);
    await page.goto(address);
    await opened(page);
    await taken();
    const [film] = films;
    await page.getByRole("button", { name: new RegExp(film.button.replace(/[?]/g, "\\?")) }).click();
    await page.locator(".mv-bar").waitFor();
    expect(await taken()).toEqual({ code: ["film"], records: [`/site/${id}/${film.id}`] });
    await page.locator(".mv-sound").click();
    expect(await taken()).toEqual({ code: ["sound"], records: [] });
  });
}
