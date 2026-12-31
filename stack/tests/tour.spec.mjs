// The tour of a ship in a browser, on the built site, for every tour of the content the site was built
// from. A body of content with no tour skips it.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { contentDir } from '../../web/scripts/roots.mjs';

const folder = join(contentDir(), 'site');
const tours = (existsSync(folder) ? readdirSync(folder) : [])
  .filter((file) => file.endsWith('.json'))
  .map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')))
  .filter((site) => site.tour);
const WIDTHS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 }
];

test.skip(!tours.length, 'the content holds no tour');
test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });
test.setTimeout(600_000);

const address = (site) => `/atlas/asset/${site.tour}/model/tour`;
const stage = (page) => page.locator('.mv-stage');
const ready = (page) => expect(stage(page)).toHaveAttribute('data-state', 'ready', { timeout: 150_000 });
const range = (page) => stage(page).locator('input[type="range"]');

// Every pair of lines on the stage that lie over one another, each as the two texts.
function collisions() {
  const root = document.querySelector('.mv-stage');
  const lines = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const owner = node.parentElement;
    if (!node.textContent.trim() || !owner.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (owner.closest('[role="tooltip"], .visually-hidden, .sr-only')) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const found of range.getClientRects()) {
      let box = { left: found.left, right: found.right, top: found.top + 2, bottom: found.bottom - 2 };
      // What a scrolling box hides is not on the screen.
      for (let up = owner; up && up !== root.parentElement; up = up.parentElement) {
        if (getComputedStyle(up).overflow === 'visible') continue;
        const within = up.getBoundingClientRect();
        box = {
          left: Math.max(box.left, within.left),
          right: Math.min(box.right, within.right),
          top: Math.max(box.top, within.top),
          bottom: Math.min(box.bottom, within.bottom)
        };
      }
      if (box.right - box.left > 1 && box.bottom - box.top > 1) lines.push({ owner, text: node.textContent.trim().slice(0, 40), ...box });
    }
  }
  const found = [];
  for (const [at, a] of lines.entries()) {
    for (const b of lines.slice(at + 1)) {
      if (a.owner === b.owner) continue;
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) {
        found.push(`${a.text} | ${b.text}`);
      }
    }
  }
  return found;
}

// Whether the first line of a stop's opened text stands whole: no box that scrolls or clips cuts it.
function whole(start) {
  const root = document.querySelector('.mv-stage');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.textContent.includes(start) || !node.parentElement.checkVisibility()) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const line = range.getClientRects()[0];
    for (let up = node.parentElement; up && up !== root.parentElement; up = up.parentElement) {
      if (getComputedStyle(up).overflow === 'visible') continue;
      const within = up.getBoundingClientRect();
      // A pixel or two of a line box is leading, not letters.
      if (line.top < within.top - 3 || line.bottom > within.bottom + 3) return false;
    }
    return true;
  }
  return false;
}

// The pixels of the opened text that are out of sight.
function unsaid() {
  const box = document.querySelector('.mv-stage .mv-full');
  return box.scrollHeight - box.clientHeight > 1 ? box.scrollHeight - box.clientHeight : 0;
}

for (const site of tours) {
  test(`${site.id} on a short screen: a text cut short says that there is more`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 568 });
    await page.goto(address(site));
    await ready(page);
    for (const [at, stop] of site.stops.entries()) {
      await range(page).focus();
      if (at) await page.keyboard.press('PageDown');
      await expect(stage(page).locator('.dl-title')).toHaveText(stop.title);
      const more = stage(page).getByRole('button', { name: 'More' });
      if (!(await more.count())) continue;
      await more.click();
      await expect(stage(page).getByRole('button', { name: 'Less' })).toBeVisible();
      if (await page.evaluate(unsaid)) {
        const sign = stage(page).locator('[data-below]');
        await expect(sign, `${stop.id}: cut, and nothing says so`).toBeVisible();
        await stage(page).locator('.mv-full').evaluate((box) => (box.scrollTop = box.scrollHeight));
        await expect(sign).toBeHidden();
      }
      await stage(page).getByRole('button', { name: 'Less' }).click();
    }
  });

  for (const size of WIDTHS) {
    test(`${site.id} at ${size.width}: no line lies over another, closed or opened`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto(address(site));
      await ready(page);
      await stage(page).scrollIntoViewIfNeeded();
      const outline = stage(page).locator('.mv-outline img');
      if (await outline.count()) await expect.poll(() => outline.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
      for (const [at, stop] of site.stops.entries()) {
        await range(page).focus();
        if (at) await page.keyboard.press('PageDown');
        await expect(stage(page).locator('.dl-title')).toHaveText(stop.title);
        expect(await page.evaluate(collisions), `${stop.id}, closed`).toEqual([]);
        const more = stage(page).getByRole('button', { name: 'More' });
        if (await more.count()) {
          await more.click();
          await expect(stage(page).getByRole('button', { name: 'Less' })).toBeVisible();
          expect(await page.evaluate(whole, stop.text.slice(0, 24)), `${stop.id}, its first line opened`).toBe(true);
          expect(await page.evaluate(collisions), `${stop.id}, opened`).toEqual([]);
          expect(await page.evaluate(unsaid), `${stop.id}, opened: nothing cut at this size`).toBe(0);
          await stage(page).getByRole('button', { name: 'Less' }).click();
        }
      }
    });
  }

  test(`${site.id}: worked by keyboard with focus in sight, and still under reduced motion`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(address(site));
    await ready(page);
    const ringed = () => page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none');
    await range(page).focus();
    await page.keyboard.press('PageDown');
    await expect(stage(page).locator('.dl-title')).toHaveText(site.stops[1].title);
    await page.keyboard.press('Home');
    await expect(stage(page).locator('.dl-title')).toHaveText(site.stops[0].title);
    await stage(page).getByRole('button', { name: 'Next stop' }).focus();
    await page.keyboard.press('Enter');
    await expect(stage(page).locator('.dl-title')).toHaveText(site.stops[1].title);
    await stage(page).getByRole('button', { name: 'Previous stop' }).focus();
    await page.keyboard.press('Enter');
    await expect(stage(page).locator('.dl-title')).toHaveText(site.stops[0].title);
    const more = stage(page).getByRole('button', { name: /^(More|Less)$/ });
    if (await more.count()) {
      // Come to the button by Tab, so that the ring is the one a keyboard gives.
      await more.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      await expect(more).toBeFocused();
      expect(await ringed()).toBe(true);
      await page.keyboard.press('Enter');
      await expect(more).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Shift+Tab');
      await expect(stage(page).locator('.mv-full')).toBeFocused();
      expect(await ringed()).toBe(true);
    }
    const host = page.locator('.mv-host');
    await page.waitForTimeout(1500);
    const drawn = await host.getAttribute('data-frames');
    await page.waitForTimeout(3000);
    await expect(host).toHaveAttribute('data-frames', drawn);
    expect(errors).toEqual([]);
  });

  test(`${site.id}: with no WebGL 2 the tour stands in words`, async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
        return kind === 'webgl2' ? null : original.call(this, kind, ...rest);
      };
    });
    await page.goto(address(site));
    await expect(stage(page).getByRole('status')).toContainText('WebGL');
    await expect(stage(page).locator('canvas')).toHaveCount(0);
    for (const stop of site.stops) {
      await expect(page.getByRole('heading', { name: stop.title, exact: true })).toBeVisible();
    }
  });
}
