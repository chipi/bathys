// The Model view in a browser, on the built site. A body of content with no craft model skips it.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { contentDir } from '../../web/scripts/roots.mjs';

const all = (folder) =>
  existsSync(join(contentDir(), folder))
    ? readdirSync(join(contentDir(), folder))
        .filter((file) => file.endsWith('.json'))
        .sort()
        .map((file) => JSON.parse(readFileSync(join(contentDir(), folder, file), 'utf8')))
    : [];

const model = all('model')[0];
const plain = all('asset').find((asset) => !asset.model);

test.skip(!model, 'the content holds no craft model');
// The graphics card of a test machine is software; the first frame takes its time.
test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });
test.setTimeout(180_000);

// Every request's address and body, to see what a page fetched and whether the engine was in it.
function watch(page) {
  const seen = { addresses: [], engine: [], errors: [] };
  page.on('request', (request) => seen.addresses.push(request.url()));
  page.on('response', async (response) => {
    if (!response.url().endsWith('.js')) return;
    const body = await response.text().catch(() => '');
    if (body.includes('__THREE__')) seen.engine.push(response.url());
  });
  page.on('console', (message) => message.type() === 'error' && seen.errors.push(message.text()));
  page.on('pageerror', (error) => seen.errors.push(error.message));
  return seen;
}

const address = () => `/atlas/asset/${model.id}/model`;
const stage = (page) => page.locator('.mv-stage');
const ready = (page) => expect(stage(page)).toHaveAttribute('data-state', 'ready', { timeout: 150_000 });

test('the model draws, from the own origin, within its budget and with no error', async ({ page, baseURL }) => {
  const seen = watch(page);
  await page.goto(address());
  await ready(page);

  expect(seen.engine.length).toBeGreaterThan(0);
  expect(seen.addresses.filter((url) => !url.startsWith(baseURL) && !/^(data|blob):/.test(url))).toEqual([]);
  expect(seen.errors).toEqual([]);
  // The craft turns by itself: after a few frames each one is a turning frame, shade included.
  const host = page.locator('.mv-host');
  const count = async (name) => Number(await host.getAttribute(name));
  await expect.poll(() => count('data-frames'), { timeout: 90_000 }).toBeGreaterThan(3);
  const [calls, triangles, dearest, most] = await Promise.all(
    ['data-calls', 'data-triangles', 'data-peak-calls', 'data-peak-triangles'].map(count)
  );
  console.log(`model: a turning frame is ${calls} draw calls and ${triangles} triangles; the dearest ${dearest} and ${most}`);
  expect(calls).toBeGreaterThan(0);
  expect(calls).toBeLessThanOrEqual(1000);
});

test('the keyboard reaches every camera preset and every part', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(address());
  await ready(page);

  for (const preset of model.presets) {
    const button = page.getByRole('button', { name: preset.label, exact: true });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
  }
  // Each system is a disclosure; inside it, each drawn part has a button.
  for (const summary of await page.locator('.mv-system summary').all()) {
    await summary.focus();
    await page.keyboard.press('Enter');
  }
  const buttons = page.locator('.mv-system li button');
  await expect(buttons).toHaveCount(model.parts.filter((part) => part.modelled).length);
  for (const button of await buttons.all()) {
    await button.focus();
    await expect(button).toBeFocused();
  }
  await buttons.first().focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('complementary', { name: 'Chosen part' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('complementary', { name: 'Chosen part' })).toHaveCount(0);
});

test('with reduced motion the model draws and stands still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(address());
  await ready(page);
  await page.waitForTimeout(1000);
  const host = page.locator('.mv-host');
  const drawn = await host.getAttribute('data-frames');
  await page.waitForTimeout(1500);
  await expect(host).toHaveAttribute('data-frames', drawn);
});

test('without it the craft turns by itself', async ({ page }) => {
  await page.goto(address());
  await ready(page);
  const host = page.locator('.mv-host');
  const drawn = Number(await host.getAttribute('data-frames'));
  await expect.poll(async () => Number(await host.getAttribute('data-frames')), { timeout: 60_000 }).toBeGreaterThan(drawn + 2);
});

test('with no WebGL 2 the picture and the parts stand, and the engine is never asked for', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
      return kind === 'webgl2' ? null : original.call(this, kind, ...rest);
    };
  });
  const seen = watch(page);
  await page.goto(address());
  await page.waitForLoadState('networkidle');

  await expect(stage(page)).toHaveAttribute('data-state', 'still');
  // A checkout that has not made its pictures has no still to show.
  const still = stage(page).locator('img');
  if (await still.count()) await expect(still).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Parts' })).toBeVisible();
  await expect(page.locator('.mv-state')).toContainText('WebGL 2');
  expect(seen.engine).toEqual([]);
  expect(seen.addresses.filter((url) => url.endsWith(`/model/${model.id}.json`))).toEqual([]);
});

test('an asset page fetches no engine, with a model or without', async ({ page }) => {
  const seen = watch(page);
  for (const asset of [plain.id, model.id]) {
    await page.goto(`/atlas/asset/${asset}`);
    await page.waitForLoadState('networkidle');
  }
  await page.getByRole('tab', { name: 'Model' }).click();
  await page.waitForLoadState('networkidle');
  expect(seen.engine).toEqual([]);
});
