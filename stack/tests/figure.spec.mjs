// The interactive figures in a browser, on the built site, for every figure of the content the site
// was built from. A body of content with no figure skips it.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { pulseBundle, pulseGrid } from "../../web/tests/fixtures/pulse-bundle.mjs";
import { sentence } from "../../web/src/lib/components/interactive/years.ts";
import { contentDir } from "../../web/scripts/roots.mjs";

const all = (folder) =>
  existsSync(join(contentDir(), folder))
    ? readdirSync(join(contentDir(), folder))
        .filter((file) => file.endsWith(".json"))
        .sort()
        .map((file) =>
          JSON.parse(readFileSync(join(contentDir(), folder, file), "utf8")),
        )
    : [];

const figures = all("interactive");
const columns = figures.filter((figure) => figure.type === "column");
const sections = figures.filter((figure) => figure.type === "section");
const charts = figures.filter((figure) => figure.type === "years");
const maps = figures.filter((figure) => figure.type === "map");
const metres = (depth) => `${new Intl.NumberFormat("en-GB").format(depth)} m`;

test.skip(!figures.length, "the content holds no interactive figure");

function watch(page) {
  const errors = [];
  page.on(
    "console",
    (message) => message.type() === "error" && errors.push(message.text()),
  );
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

const address = (figure) => `/science/figures/${figure.id}`;
const sideways = (page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
const scrolled = (page) => page.evaluate(() => window.scrollY);
const live = (page) => expect(page.locator(".ifig-column")).toHaveClass(/live/);

// Every label's box, and every pair that lies over another.
const overlaps = (page) =>
  page.evaluate(() => {
    const boxes = [
      ...document.querySelectorAll(
        ".ifig-column li.thing, .ifig-column li.band",
      ),
    ].map((node) => ({
      text: node.textContent.trim().slice(0, 30),
      ...node.getBoundingClientRect().toJSON(),
    }));
    const found = [];
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const [a, b] = [boxes[i], boxes[j]];
        const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (across > 1 && down > 1) found.push(`${a.text} | ${b.text}`);
      }
    }
    // A band that lies over a mark on the axis.
    const marks = [
      ...document.querySelectorAll(
        ".ifig-column .marks circle, .ifig-column .marks rect",
      ),
    ]
      .map((mark) => mark.getBoundingClientRect())
      .filter((box) => box.width);
    for (const band of document.querySelectorAll(
      ".ifig-column li.zone, .ifig-column li.scale",
    )) {
      const box = band.getBoundingClientRect();
      if (
        marks.some(
          (m) =>
            m.top + m.height / 2 > box.top && m.top + m.height / 2 < box.bottom,
        )
      ) {
        found.push(`${band.textContent.trim().slice(0, 30)} covers a mark`);
      }
    }
    // A mark or a drawing that leaves the water.
    const water = document
      .querySelector(".ifig-column .col")
      .getBoundingClientRect();
    for (const box of boxes) {
      if (
        box.left < water.left - 1 ||
        box.right > water.right + 1 ||
        box.bottom > water.bottom + 1
      ) {
        found.push(`${box.text} leaves the water`);
      }
    }
    return found;
  });

for (const figure of columns) {
  const floor = figure.floor["depth-m"];

  test.describe(figure.id, () => {
    for (const [width, height] of [
      [1440, 900],
      [760, 900],
      [390, 844],
      [320, 700],
    ]) {
      test(`stands whole and unmoving at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.addInitScript(() => {
          window.__shift = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              if (!entry.hadRecentInput) window.__shift += entry.value;
          }).observe({ type: "layout-shift", buffered: true });
        });
        const errors = watch(page);
        await page.goto(address(figure));
        await live(page);
        for (let y = 0; y < 30; y++) await page.mouse.wheel(0, height);
        await page.waitForLoadState("networkidle");
        expect(await sideways(page)).toBe(false);
        expect(await overlaps(page)).toEqual([]);
        expect(await page.evaluate(() => window.__shift)).toBeLessThan(0.02);
        expect(errors).toEqual([]);
      });
    }

    test("is read down and up by the keyboard", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(address(figure));
      await live(page);
      const rail = page.getByRole("slider", { name: "Depth" });
      const readout = page.locator(".ifig-column .readout strong");

      await rail.focus();
      await page.keyboard.press("End");
      await expect(readout).toHaveText(metres(floor));
      await expect(rail).toHaveAttribute(
        "aria-valuetext",
        new RegExp(`^${metres(floor).slice(0, -2)} metres`),
      );
      await page.keyboard.press("Home");
      await expect(readout).toHaveText("0 m");
      const top = await scrolled(page);
      await page.keyboard.press("ArrowDown");
      await expect.poll(() => scrolled(page)).toBeGreaterThan(top);
      await page.keyboard.press("PageDown");
      await expect(readout).not.toHaveText("0 m");

      // Tab goes from one name to the next, down the column.
      const names = page.locator(".ifig-column li.thing a");
      await names.first().focus();
      if ((await names.count()) > 1) {
        await page.keyboard.press("Tab");
        await expect(names.nth(1)).toBeFocused();
      }
    });

    for (const [setting, css] of [
      // WCAG 1.4.12, and a reader's smallest letter of 20 px.
      [
        "spaced text",
        "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important }",
      ],
      [
        "large text",
        ".ifig-column li, .ifig-column li * { font-size: 20px !important }",
      ],
    ]) {
      for (const width of [320, 390, 1440]) {
        test(`lays nothing over anything with ${setting} at ${width}`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 844 });
          await page.goto(address(figure));
          await live(page);
          await page.addStyleTag({ content: css });
          await expect.poll(() => overlaps(page)).toEqual([]);
          expect(await sideways(page)).toBe(false);
        });
      }
    }

    for (const [width, height] of [
      [390, 844],
      [1440, 900],
      [844, 390],
    ]) {
      test(`leaves no focused name under the bar at ${width}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height });
        await page.goto(address(figure));
        await live(page);
        const names = page.locator(
          ".ifig-column li.thing a, .ifig-column .floor a",
        );
        await names.first().focus();
        const covered = [];
        for (let i = 1; i < (await names.count()); i++) {
          await page.keyboard.press("Tab");
          const hidden = await page.evaluate(() => {
            const box = document.activeElement.getBoundingClientRect();
            const bar = document
              .querySelector(".ifig-column .bar")
              .getBoundingClientRect();
            const across = box.left < bar.right && box.right > bar.left;
            return across && box.bottom > bar.top + 1 && box.top < bar.bottom
              ? document.activeElement.textContent.trim()
              : null;
          });
          if (hidden) covered.push(hidden);
        }
        expect(covered).toEqual([]);
      });
    }

    test("reaches the controls past the list with one press and another", async ({
      page,
    }) => {
      await page.goto(address(figure));
      await live(page);
      const skip = page.getByRole("button", {
        name: "Skip to the depth controls",
      });
      await skip.focus();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("button", { name: "Go down" })).toBeFocused();
    });

    test("the short way leads to a control that can be pressed under reduced motion", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(address(figure));
      await live(page);
      await page
        .getByRole("button", { name: "Skip to the depth controls" })
        .focus();
      await page.keyboard.press("Enter");
      // A button that is off takes no focus: the next one does, or else the rail.
      await expect
        .poll(() =>
          page.evaluate(() =>
            document.activeElement.matches(
              ".ifig-column .buttons button:not(:disabled), .ifig-column input",
            ),
          ),
        )
        .toBe(true);
    });

    test("plays when asked, and only then", async ({ page }) => {
      await page.goto(address(figure));
      await live(page);
      const before = await scrolled(page);
      await page.waitForTimeout(500);
      expect(await scrolled(page)).toBe(before);

      await page.getByRole("button", { name: "Go down" }).click();
      await page.waitForTimeout(1500);
      // Pressed where it stands, as a reader presses it. A locator's click would first scroll the
      // button into view, and that scroll alone can carry a short column past its foot.
      const box = await page
        .getByRole("button", { name: "Stop" })
        .boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expect(page.getByRole("button", { name: "Go down" })).toBeVisible();
      const after = await scrolled(page);
      expect(after).toBeGreaterThan(before);
      await page.waitForTimeout(500);
      expect(await scrolled(page)).toBe(after);
    });

    test("steps and does not play under reduced motion", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(address(figure));
      await live(page);
      await expect(page.getByRole("button", { name: "Go down" })).toHaveCount(
        0,
      );
      const before = await scrolled(page);
      await page.getByRole("button", { name: "Next deeper" }).click();
      await expect.poll(() => scrolled(page)).toBeGreaterThan(before);
      await page.getByRole("button", { name: "Next shallower" }).click();
    });

    test.describe("without scripts", () => {
      test.use({
        javaScriptEnabled: false,
        viewport: { width: 390, height: 844 },
      });

      test("holds the whole list, and no control that would do nothing", async ({
        page,
      }) => {
        await page.goto(address(figure));
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
          figure.title,
        );
        for (const item of figure.items) {
          await expect(
            page.getByRole("link", { name: item.name, exact: true }),
          ).toHaveCount(1);
        }
        await expect(page.getByRole("slider")).toHaveCount(0);
        await expect(page.getByRole("button", { name: "Go down" })).toHaveCount(
          0,
        );
        expect(await sideways(page)).toBe(false);
        expect(await overlaps(page)).toEqual([]);
      });
    });
  });
}

// Every pair of words in the drawing that is shown that lies over another, or leaves the drawing.
const crowded = (page) =>
  page.evaluate(() => {
    const drawing = [
      ...document.querySelectorAll(".ifig-section svg.section"),
    ].find((svg) => svg.getBoundingClientRect().width);
    const edge = drawing.getBoundingClientRect();
    const boxes = [...drawing.querySelectorAll("text")].map((node) => ({
      text: node.textContent.trim(),
      ...node.getBoundingClientRect().toJSON(),
    }));
    const found = [];
    for (let i = 0; i < boxes.length; i++) {
      const a = boxes[i];
      if (a.left < edge.left - 1 || a.right > edge.right + 1)
        found.push(`${a.text} leaves the drawing`);
      for (const b of boxes.slice(i + 1)) {
        const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (across > 1 && down > 2) found.push(`${a.text} | ${b.text}`);
      }
    }
    return found;
  });

for (const figure of sections) {
  const time = (page) => page.getByRole("slider", { name: "Time of day" });
  const heading = (page) => page.locator(".ifig-section .panel h2");
  const last = figure.stops[figure.stops.length - 1];
  const open = async (page) => {
    await page.goto(address(figure));
    await expect(page.locator(".ifig-section .dl-player")).toHaveClass(
      /dl-live/,
    );
  };

  test.describe(figure.id, () => {
    for (const [width, height] of [
      [1440, 900],
      [960, 800],
      [390, 844],
      [320, 700],
    ]) {
      test(`stands whole and unmoving at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.addInitScript(() => {
          window.__shift = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              if (!entry.hadRecentInput) window.__shift += entry.value;
          }).observe({ type: "layout-shift", buffered: true });
        });
        const errors = watch(page);
        await open(page);
        for (let y = 0; y < 6; y++) await page.mouse.wheel(0, height);
        await page.waitForLoadState("networkidle");
        expect(await sideways(page)).toBe(false);
        expect(await crowded(page)).toEqual([]);
        expect(await page.evaluate(() => window.__shift)).toBeLessThan(0.02);
        expect(errors).toEqual([]);
      });
    }

    test("gives a phone the words of the stop on the screen that holds the controls", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page);
      await page
        .locator(".ifig-section .stage")
        .evaluate((node) => node.scrollIntoView());
      const next = await page
        .getByRole("button", { name: "Next stop" })
        .boundingBox();
      const title = await heading(page).boundingBox();
      expect(title.y).toBeGreaterThan(next.y + next.height);
      // Above the bar at the foot of a phone, with the first line of the caption under it.
      expect(title.y + title.height + 40).toBeLessThan(844 - 60);
    });

    test("goes from stop to stop by the keyboard", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page);
      await time(page).focus();
      await page.keyboard.press("Home");
      await expect(heading(page)).toHaveText(figure.stops[0].title);
      await page.keyboard.press("PageDown");
      await expect(heading(page)).toHaveText(figure.stops[1].title);
      await page.keyboard.press("End");
      await expect(heading(page)).toHaveText(last.title);
      await expect(time(page)).toHaveAttribute(
        "aria-valuetext",
        new RegExp(last.title),
      );
      await page.getByRole("button", { name: "Previous stop" }).press("Enter");
      await expect(heading(page)).toHaveText(
        figure.stops[figure.stops.length - 2].title,
      );
    });

    test("plays when asked, and only then", async ({ page }) => {
      await open(page);
      await time(page).focus();
      await page.keyboard.press("Home");
      await page.waitForTimeout(500);
      await expect(time(page)).toHaveValue("0");
      await page.getByRole("button", { name: "Play the day" }).click();
      await page.waitForTimeout(1500);
      await page.getByRole("button", { name: "Pause" }).click();
      const stood = await time(page).inputValue();
      expect(Number(stood)).toBeGreaterThan(0);
      await page.waitForTimeout(500);
      await expect(time(page)).toHaveValue(stood);
    });

    test("steps and does not play under reduced motion", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page);
      await expect(
        page.getByRole("button", { name: "Play the day" }),
      ).toHaveCount(0);
      await time(page).focus();
      await page.keyboard.press("Home");
      await page.getByRole("button", { name: "Next stop" }).click();
      await expect(heading(page)).toHaveText(figure.stops[1].title);
    });

    test.describe("without scripts", () => {
      test.use({
        javaScriptEnabled: false,
        viewport: { width: 390, height: 844 },
      });

      test("holds every stop, and no control that would do nothing", async ({
        page,
      }) => {
        await page.goto(address(figure));
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
          figure.title,
        );
        await page.locator(".ifig-section summary").click();
        await expect(page.locator(".ifig-section details li")).toHaveCount(
          figure.stops.length,
        );
        for (const stop of figure.stops) {
          await expect(
            page.getByRole("heading", { level: 3, name: stop.title }),
          ).toBeVisible();
        }
        await expect(page.getByRole("slider")).toHaveCount(0);
        await expect(
          page.getByRole("button", { name: "Next stop" }),
        ).toHaveCount(0);
        expect(await sideways(page)).toBe(false);
      });
    });
  });
}

// Two made-up years of every sea, as route 28 answers.
function madeUp() {
  const dates = [];
  for (
    let at = Date.UTC(1982, 0, 1);
    at <= Date.UTC(1983, 11, 31);
    at += 86_400_000
  ) {
    dates.push(new Date(at).toISOString().slice(0, 10));
  }
  const values = dates.map(
    (date, k) => 15 + Math.sin(k / 58) * 3 + (date < "1983" ? 0 : 1),
  );
  return {
    rev: "0123456789abcdef",
    data: {
      first: dates[0],
      last: dates.at(-1),
      dates,
      series: { ocean: values, med: values, coral: values },
      preliminary: [],
    },
    evidence: [
      {
        id: 1,
        credit_text: "Made-up data for a test",
        licence: "none",
        source_url: "https://example.org/",
      },
    ],
  };
}

for (const figure of charts) {
  // A sentence as the page shows it before the values are in, and after them in this test.
  // The made-up values name nothing, so a sentence says what the content states.
  const said = (one, to) => sentence(one, undefined, to);
  const route = `**/api/app/ocean/interactive/${figure.id}`;
  const open = async (page) => {
    await page.route(route, (request) => request.fulfill({ json: madeUp() }));
    await page.goto(address(figure));
    await expect(page.locator(".ifig-years svg").first()).toBeVisible();
  };
  const reader = (page) =>
    page.getByRole("slider", { name: "Day read from the chart" });
  const year = (page) =>
    page.getByRole("slider", { name: "Year", exact: true });

  test.describe(figure.id, () => {
    for (const [width, height] of [
      [1440, 900],
      [760, 900],
      [390, 844],
      [320, 700],
    ]) {
      test(`stands whole and unmoving at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.addInitScript(() => {
          window.__shift = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              if (!entry.hadRecentInput) window.__shift += entry.value;
          }).observe({ type: "layout-shift", buffered: true });
        });
        const errors = watch(page);
        await open(page);
        await page.waitForLoadState("networkidle");
        expect(await sideways(page)).toBe(false);
        expect(await page.evaluate(() => window.__shift)).toBeLessThan(0.02);
        expect(errors).toEqual([]);
      });
    }

    test("puts the chart before the sentences", async ({ page }) => {
      await open(page);
      const chart = await reader(page).boundingBox();
      const below = await page
        .getByText(said(figure.seas[0].says[0], "1983-12-31"))
        .first()
        .boundingBox();
      expect(chart.y).toBeLessThan(below.y);
    });

    test("is read day by day and sea by sea by the keyboard", async ({
      page,
    }) => {
      await open(page);
      await reader(page).focus();
      await page.keyboard.press("Home");
      await expect(reader(page)).toHaveAttribute(
        "aria-valuetext",
        /^1 January 1983/,
      );
      await page.keyboard.press("ArrowRight");
      await expect(reader(page)).toHaveAttribute(
        "aria-valuetext",
        /^2 January 1983/,
      );
      const tabs = page.getByRole("tab");
      await tabs.first().focus();
      await page.keyboard.press("ArrowRight");
      await expect(tabs.nth(1)).toBeFocused();
      await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
      await year(page).focus();
      await page.keyboard.press("Home");
      await expect(reader(page)).toHaveAttribute("aria-valuetext", /1982/);
    });

    test("plays the years when asked, and not under reduced motion", async ({
      page,
    }) => {
      await open(page);
      await page.getByRole("button", { name: "Year before" }).click();
      await expect(reader(page)).toHaveAttribute("aria-valuetext", /1982/);
      await page.getByRole("button", { name: "Play the years" }).click();
      await expect(reader(page)).toHaveAttribute("aria-valuetext", /1983/);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(
        page.getByRole("button", { name: /Play the years/ }),
      ).toHaveCount(0);
    });

    test("says so and keeps its shape when the values cannot be had", async ({
      page,
    }) => {
      await page.route(route, (request) =>
        request.fulfill({ status: 503, body: "" }),
      );
      await page.goto(address(figure));
      await expect(page.locator('.ifig-years [role="status"]')).toContainText(
        "could not be loaded",
      );
      // A build without pictures has no still to show; the chart's room is held either way.
      const room = await page.locator(".ifig-years .chart").boundingBox();
      expect(room.height).toBeGreaterThan(300);
      await expect(
        page.getByText(said(figure.seas[0].says[0], figure.to)).first(),
      ).toBeVisible();
      await expect(page.getByRole("slider")).toHaveCount(0);
    });

    test.describe("without scripts", () => {
      test.use({
        javaScriptEnabled: false,
        viewport: { width: 390, height: 844 },
      });

      test("holds the still and the sentences, and no control", async ({
        page,
      }) => {
        await page.goto(address(figure));
        for (const sea of figure.seas) {
          for (const one of sea.says) {
            await expect(
              page.getByText(said(one, figure.to)).first(),
            ).toBeVisible();
          }
        }
        await expect(page.getByRole("tab")).toHaveCount(0);
        await expect(page.getByRole("slider")).toHaveCount(0);
        expect(await sideways(page)).toBe(false);
      });
    });
  });
}

// A map's weeks come from the server, which the built site is tested without: both routes are answered
// here with made-up weeks of the figure's own years.
for (const figure of maps) {
  const columns = 24;
  const rows = 12;
  const dates = [];
  for (const { first, last } of [...figure.editions].sort(
    (a, b) => a.first - b.first,
  )) {
    for (
      let time = Date.UTC(first, 0, 1);
      time <= Date.UTC(last, 11, 31);
      time += 7 * 86400000
    ) {
      dates.push(new Date(time).toISOString().slice(0, 10));
    }
  }
  const frames = {};
  for (const date of dates) (frames[date.slice(0, 4)] ??= []).push(date);
  const answer = {
    rev: "0123456789abcdef",
    data: {
      dates,
      series: {
        peru: dates.map((date, k) => Math.round(Math.sin(k / 9) * 30) / 10),
      },
      last: dates.at(-1),
      preliminary: [],
      map: {
        west: -140,
        south: -22,
        east: -68,
        north: 12,
        columns,
        rows,
        frames,
      },
    },
    evidence: [
      {
        id: 1,
        credit_text: "A made-up credit",
        licence: "CC0",
        source_url: "https://example.org/",
      },
    ],
  };
  const route = `**/api/app/ocean/interactive/${figure.id}`;
  const open = async (page) => {
    await page.route(route, (request) => request.fulfill({ json: answer }));
    await page.route(`${route}/frames/*`, (request) => {
      const year = new URL(request.request().url()).pathname.split("/").pop();
      request.fulfill({
        body: Buffer.alloc(frames[year].length * columns * rows, 5),
        contentType: "application/octet-stream",
      });
    });
    await page.goto(address(figure));
  };
  const week = (page) => page.getByRole("slider", { name: "Week" });
  const shown = figure.editions[0];
  const newest = dates
    .filter((date) => date.slice(0, 4) <= `${shown.last}`)
    .at(-1);
  const named = (date) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));
  const sentence = (one) => one.text.replaceAll("{to}", named(figure.to));

  test.describe(figure.id, () => {
    for (const [width, height] of [
      [1440, 900],
      [760, 900],
      [390, 844],
      [320, 700],
    ]) {
      test(`stands whole and unmoving at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.addInitScript(() => {
          window.__shift = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              if (!entry.hadRecentInput) window.__shift += entry.value;
          }).observe({ type: "layout-shift", buffered: true });
        });
        const errors = watch(page);
        await open(page);
        await page.waitForLoadState("networkidle");
        await expect(page.locator(".ifig-map canvas")).toBeVisible();
        expect(await sideways(page)).toBe(false);
        expect(await page.evaluate(() => window.__shift)).toBeLessThan(0.02);
        expect(errors).toEqual([]);
      });
    }

    test("is read week by week and edition by edition by the keyboard", async ({
      page,
    }) => {
      await open(page);
      await expect(week(page)).toHaveAttribute(
        "aria-valuetext",
        new RegExp(`^${named(newest)}`),
      );
      await week(page).focus();
      await page.keyboard.press("Home");
      await expect(week(page)).toHaveAttribute(
        "aria-valuetext",
        new RegExp(`^1 January ${shown.first}`),
      );
      await page.keyboard.press("PageUp");
      await expect(week(page)).toHaveAttribute(
        "aria-valuetext",
        new RegExp(`^29 January ${shown.first}`),
      );
      const tabs = page.getByRole("tab");
      await tabs.first().focus();
      await page.keyboard.press("ArrowRight");
      await expect(tabs.nth(1)).toBeFocused();
      await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
      await week(page).focus();
      await page.keyboard.press("Home");
      await expect(week(page)).toHaveAttribute(
        "aria-valuetext",
        new RegExp(`^1 January ${figure.editions[1].first}`),
      );
    });

    test("plays the weeks when asked, and not under reduced motion", async ({
      page,
    }) => {
      await open(page);
      await week(page).focus();
      await page.keyboard.press("Home");
      const first = await week(page).getAttribute("aria-valuetext");
      await page.getByRole("button", { name: "Play the weeks" }).click();
      await expect(week(page)).not.toHaveAttribute("aria-valuetext", first);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(
        page.getByRole("button", { name: /Play the weeks/ }),
      ).toHaveCount(0);
    });

    test("says so and keeps its shape when the values cannot be had", async ({
      page,
    }) => {
      await page.route(route, (request) =>
        request.fulfill({ status: 503, body: "" }),
      );
      await page.goto(address(figure));
      await expect(page.locator('.ifig-map [role="status"]')).toContainText(
        "could not be loaded",
      );
      const room = await page.locator(".ifig-map .map-box").boundingBox();
      expect(room.height).toBeGreaterThan(150);
      await expect(
        page.getByText(sentence(figure.editions[0].says[0])).first(),
      ).toBeVisible();
      await expect(page.getByRole("slider")).toHaveCount(0);
    });

    test.describe("without scripts", () => {
      test.use({
        javaScriptEnabled: false,
        viewport: { width: 390, height: 844 },
      });

      test("holds the sentences, and no control", async ({ page }) => {
        await page.goto(address(figure));
        for (const edition of figure.editions) {
          for (const one of edition.says) {
            await expect(page.getByText(sentence(one)).first()).toBeVisible();
          }
        }
        await expect(page.getByRole("tab")).toHaveCount(0);
        await expect(page.getByRole("slider")).toHaveCount(0);
        expect(await sideways(page)).toBe(false);
      });
    });
  });
}

// The Pulse page's day comes from the server, so both its routes are answered with a made-up one;
// the other routes are left unanswered.
test.describe("pulse", () => {
  const answer = (underWay) => ({
    rev: "0123456789abcdef",
    data: pulseBundle(underWay),
    evidence: [
      {
        id: 1,
        credit_text: "A made-up credit",
        licence: "CC0",
        source_url: "https://example.org/",
      },
    ],
  });
  const series = {
    series_id: "sst_anomaly_global",
    variable: "anom",
    unit: "degC",
    climatology: "1971-2000",
    step: "day",
    state: "current",
    points: Array.from({ length: 40 }, (_, k) => ({
      day: new Date(Date.UTC(1984, 0, 1 + k)).toISOString().slice(0, 10),
      value: 0.5 + k / 100,
      err: null,
      product_state: "final",
      evidence_id: 1,
    })),
    evidence: [
      {
        id: 1,
        dataset_id: "noaa-oisst-v2.1-avhrr",
        credit_text: "A made-up credit",
        licence: "CC0",
        source_url: "https://example.org/",
        dataset_version: "v2.1",
        variables: ["anom"],
        file_name: "made-up.nc",
        product_state: "final",
      },
    ],
  };
  const open = async (page, underWay = true) => {
    await page.route("**/api/app/**", () => {});
    await page.route(
      "**/api/app/ocean/series/sst_anomaly_global**",
      (request) => request.fulfill({ json: series }),
    );
    await page.route("**/api/app/ocean/interactive/pulse", (request) =>
      request.fulfill({ json: answer(underWay) }),
    );
    await page.route("**/api/app/ocean/interactive/pulse/frames/*", (request) =>
      request.fulfill({
        body: Buffer.from(pulseGrid()),
        contentType: "application/octet-stream",
      }),
    );
    await page.goto("/pulse");
  };

  for (const [width, height] of [
    [1440, 900],
    [760, 900],
    [390, 844],
    [320, 700],
  ]) {
    test(`stands whole and unmoving at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(() => {
        window.__shift = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries())
            if (!entry.hadRecentInput) window.__shift += entry.value;
        }).observe({ type: "layout-shift", buffered: true });
      });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await open(page);
      await expect(page.locator(".pf-hero canvas")).toBeVisible();
      await expect(page.locator(".pf-strong svg")).toBeVisible();
      await page.waitForTimeout(500);
      expect(await sideways(page)).toBe(false);
      expect(await page.evaluate(() => window.__shift)).toBeLessThan(0.1);
      expect(errors).toEqual([]);
    });
  }

  // The widths between a phone and the frame's own 1,440: a small laptop, a tablet held sideways.
  for (const width of [900, 1024, 1280]) {
    test(`keeps the map and its names inside the page at ${width}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page);
      await expect(page.locator(".pf-hero canvas")).toBeVisible();
      await expect(page.locator(".pf-hero .callout")).toHaveCount(2);
      expect(await sideways(page)).toBe(false);
      // No name on the map is off the page or under the display, the key or the headline.
      const hidden = () =>
        page.evaluate(() => {
          const covers = [".hud", ".key", "h1"].map((part) =>
            document.querySelector(`.pf-hero ${part}`).getBoundingClientRect(),
          );
          return [...document.querySelectorAll(".pf-hero .callout text")]
            .filter((name) => {
              const box = name.getBoundingClientRect();
              return (
                box.left < 0 ||
                box.right > document.documentElement.clientWidth ||
                covers.some(
                  (over) =>
                    box.left < over.right &&
                    over.left < box.right &&
                    box.top < over.bottom &&
                    over.top < box.bottom,
                )
              );
            })
            .map((name) => name.textContent);
        });
      await expect.poll(hidden).toEqual([]);
    });
  }

  test("changes its views and reads its days by the keyboard", async ({
    page,
  }) => {
    await open(page);
    for (const [list, first] of [
      ["What the display shows", "El Niño"],
      ["How the year is shown", "Sea by sea"],
      ["How they are shown", "As they grew"],
    ]) {
      const tabs = page.getByRole("tablist", { name: list }).getByRole("tab");
      const chosen = tabs.filter({ hasText: first });
      await expect(chosen).toHaveAttribute("aria-selected", "true");
      await chosen.focus();
      await page.keyboard.press("Home");
      await expect(tabs.first()).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(tabs.nth(1)).toBeFocused();
      await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    }
    const day = page.getByRole("slider", { name: "Day read from the chart" });
    await day.focus();
    await page.keyboard.press("Home");
    await expect(day).toHaveAttribute("aria-valuetext", /^1 Jan 1984/);
    await page.keyboard.press("ArrowRight");
    await expect(day).toHaveAttribute("aria-valuetext", /^2 Jan 1984/);
  });

  test("opens on the strength, and says nothing of Peru first, with no El Niño under way", async ({
    page,
  }) => {
    await open(page, false);
    await expect(page.getByRole("tab", { name: "Strength" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(
      page.getByRole("heading", { name: "The year in five seas" }),
    ).toBeVisible();
    await expect(page.getByText("showed off Peru first")).toHaveCount(0);
  });

  test("says so when the day cannot be had, and keeps what stands below", async ({
    page,
  }) => {
    await page.route("**/api/app/**", (request) =>
      request.fulfill({ status: 503, body: "" }),
    );
    await page.goto("/pulse");
    await expect(page.locator('.pf-hero [role="status"]')).toContainText(
      "could not be loaded",
    );
    await expect(
      page.getByRole("heading", { name: "Where they are" }),
    ).toBeVisible();
  });

  test.describe("without scripts", () => {
    test.use({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });

    test("says its sentence and holds the foot, with no control of the day", async ({
      page,
    }) => {
      await page.goto("/pulse");
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        "ocean",
      );
      await expect(
        page.getByRole("heading", { name: "The method" }),
      ).toBeVisible();
      await expect(page.getByRole("tab")).toHaveCount(0);
      expect(await sideways(page)).toBe(false);
    });
  });
});

test("no other page fetches the code of a figure", async ({ page }) => {
  const scripts = [];
  page.on("response", async (response) => {
    if (response.url().endsWith(".js"))
      scripts.push(await response.text().catch(() => ""));
  });
  await page.goto("/science");
  await page.waitForLoadState("networkidle");
  expect(scripts.length).toBeGreaterThan(0);
  expect(scripts.filter((body) => body.includes("ifig-frame"))).toEqual([]);
});
