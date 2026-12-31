// The Model view in a browser, on the built site, for every craft model of the content the site was
// built from. A body of content with no craft model skips it.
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

const models = all('model');
const plain = all('asset').find((asset) => !asset.model);
// What any one frame may cost, every pass of it (RFC-021).
const LIMITS = { calls: 1000, triangles: 800_000 };

test.skip(!models.length, 'the content holds no craft model');
// The graphics card of a test machine is software; the first frame takes its time.
test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });
test.setTimeout(600_000);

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

// Counts at the graphics context, so that nothing a frame draws is left out: every draw call and
// triangle between one animation frame and the next.
function countFrames() {
  const context = WebGL2RenderingContext.prototype;
  const now = { calls: 0, triangles: 0 };
  window.__frames = [];
  const draws = [['drawElements', 1], ['drawArrays', 2], ['drawElementsInstanced', 1, 4], ['drawArraysInstanced', 2, 3]];
  for (const [name, at, instances] of draws) {
    const real = context[name];
    context[name] = function (...args) {
      now.calls++;
      if (args[0] === this.TRIANGLES) now.triangles += (args[at] / 3) * (instances ? args[instances] : 1);
      return real.apply(this, args);
    };
  }
  const tick = () => {
    if (now.calls) window.__frames.push({ ...now });
    now.calls = now.triangles = 0;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const address = (model) => `/atlas/asset/${model.id}/model`;
const stage = (page) => page.locator('.mv-stage');
const card = (page) => page.getByRole('complementary', { name: 'Chosen part' });
const ready = (page) => expect(stage(page)).toHaveAttribute('data-state', 'ready', { timeout: 150_000 });
// The order the keyboard steps in: system by system, as the systems first appear.
const ordered = (model) =>
  [...new Set(model.parts.map((part) => part.system))].flatMap((system) =>
    model.parts.filter((part) => part.system === system)
  );

// The frames drawn since the last call, once the picture has come to rest.
async function frames(page) {
  await page.evaluate(() => (window.__frames ??= []));
  const host = page.locator('.mv-host');
  // The viewer says when nothing moves any more: a drag eases out over many frames.
  await expect(host).toHaveAttribute('data-rest', 'true', { timeout: 180_000 });
  let before;
  await expect
    .poll(
      async () => {
        const now = await host.getAttribute('data-frames');
        const same = now === before;
        before = now;
        return same;
      },
      { timeout: 120_000, intervals: [1500] }
    )
    .toBe(true);
  return page.evaluate(() => window.__frames.splice(0));
}

function dearest(model, step, drawn) {
  const most = (name) => Math.max(0, ...drawn.map((frame) => frame[name]));
  const [calls, triangles] = [most('calls'), most('triangles')];
  console.log(`${model.id} | ${step} | ${drawn.length} frames | ${calls} draw calls | ${triangles} triangles`);
  expect(calls, `${model.id}, ${step}: draw calls`).toBeLessThanOrEqual(LIMITS.calls);
  expect(triangles, `${model.id}, ${step}: triangles`).toBeLessThanOrEqual(LIMITS.triangles);
  return drawn.length;
}

// Whether the canvas has a picture on it: hiding it must change what the stage shows.
async function pictured(page) {
  const canvas = stage(page).locator('canvas');
  const shown = await stage(page).screenshot();
  await canvas.evaluate((element) => (element.style.visibility = 'hidden'));
  const hidden = await stage(page).screenshot();
  await canvas.evaluate((element) => (element.style.visibility = ''));
  return Buffer.compare(shown, hidden) !== 0;
}

for (const model of models) {
  test(`${model.id}: the craft is on the screen, first and after each kind of change`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(address(model));
    await ready(page);
    await frames(page);
    expect(await pictured(page), 'first').toBe(true);
    for (const preset of model.presets) {
      await page.getByRole('button', { name: preset.label, exact: true }).click();
      await frames(page);
      expect(await pictured(page), `preset ${preset.id}`).toBe(true);
    }
    await stage(page).focus();
    await page.keyboard.press('Home');
    await frames(page);
    expect(await pictured(page), 'a chosen part').toBe(true);
  });

  test(`${model.id}: a resized window keeps the camera where the reader put it`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(address(model));
    await ready(page);
    await frames(page);
    const host = page.locator('.mv-host');
    const box = await stage(page).boundingBox();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 220, y + 60, { steps: 8 });
    await page.mouse.up();
    await frames(page);
    const turned = await host.getAttribute('data-camera');

    await page.setViewportSize({ width: 1000, height: 700 });
    await frames(page);
    // To a few centimetres: what is left of the drag's easing may still be paid out.
    const at = (text) => text.split(' ').map(Number);
    for (const [k, value] of at(await host.getAttribute('data-camera')).entries()) {
      expect(value).toBeCloseTo(at(turned)[k], 1);
    }
  });

  test(`${model.id} draws, from the own origin, with no error`, async ({ page, baseURL }) => {
    const seen = watch(page);
    await page.goto(address(model));
    await ready(page);

    expect(seen.engine.length).toBeGreaterThan(0);
    expect(seen.addresses.filter((url) => !url.startsWith(baseURL) && !/^(data|blob):/.test(url))).toEqual([]);
    expect(seen.errors).toEqual([]);
  });

  test(`${model.id}: every frame is within its limits, after each kind of change and while turning`, async ({ page }) => {
    await page.addInitScript(countFrames);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(address(model));
    await ready(page);
    expect(dearest(model, 'first frames', await frames(page))).toBeGreaterThan(0);

    for (const preset of model.presets) {
      await page.getByRole('button', { name: preset.label, exact: true }).click();
      dearest(model, `preset ${preset.id}`, await frames(page));
    }
    // A part inside a shell is the dearest choice: the shell is drawn through.
    const order = ordered(model);
    const inside = order.findIndex((part) => part.hidden_inside && part.modelled);
    await stage(page).focus();
    await page.keyboard.press('Home');
    for (let i = 0; i < inside; i++) await page.keyboard.press('ArrowRight');
    dearest(model, 'a chosen part', await frames(page));
    await page.keyboard.press('ArrowRight');
    dearest(model, 'the next part', await frames(page));
    await page.keyboard.press('Escape');
    dearest(model, 'card closed', await frames(page));
    await page.setViewportSize({ width: 1100, height: 760 });
    dearest(model, 'resized', await frames(page));

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.reload();
    await ready(page);
    await page.waitForTimeout(3000);
    await page.evaluate(() => window.__frames.splice(0));
    await expect.poll(() => page.evaluate(() => window.__frames.length), { timeout: 120_000 }).toBeGreaterThan(5);
    dearest(model, 'turning', await page.evaluate(() => window.__frames.splice(0)));
  });

  test(`${model.id}: the keyboard reaches every camera preset and every part`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(address(model));
    await ready(page);

    for (const preset of model.presets) {
      const button = page.getByRole('button', { name: preset.label, exact: true });
      await button.focus();
      await page.keyboard.press('Enter');
      // Drawn in software, the largest craft's first picture can still be on its way after the model
      // says it is ready, and holds the next frame for some 14 s: nothing that asks the page answers.
      await frames(page);
      await expect(button).toHaveAttribute('aria-pressed', 'true');
    }

    await expect(stage(page)).toHaveAttribute('tabindex', '0');
    await expect(stage(page)).toHaveAccessibleDescription(/arrow keys step through its parts/);
    // The line on the keys is described to every reader and seen only with the keyboard on the model.
    const keys = page.locator('.mv-keys');
    await expect.poll(async () => (await keys.boundingBox()).width).toBeLessThanOrEqual(1);
    await page.keyboard.press('Shift');
    await stage(page).focus();
    await expect.poll(async () => (await keys.boundingBox()).width).toBeGreaterThan(100);
    const order = ordered(model);
    const said = page.locator('[data-announce]');
    for (const [at, part] of order.entries()) {
      await page.keyboard.press(at ? 'ArrowRight' : 'Home');
      await expect(card(page).getByRole('heading')).toHaveText(part.name);
      await expect(said).toContainText(`${part.name}, part ${at + 1} of ${order.length}.`);
      await expect(said).toContainText(part.does);
    }
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowLeft');
    await expect(card(page).getByRole('heading')).toHaveText(order.at(-1).name);
    await page.keyboard.press('End');
    await expect(card(page).getByRole('heading')).toHaveText(order.at(-1).name);

    await page.keyboard.press('Escape');
    await expect(card(page)).toHaveCount(0);
    await expect(stage(page)).toBeFocused();

    // Closing by the card's own button gives the focus back too.
    await page.keyboard.press('Home');
    await card(page).getByRole('button', { name: 'Close the part card' }).focus();
    await page.keyboard.press('Enter');
    await expect(card(page)).toHaveCount(0);
    await expect(stage(page)).toBeFocused();
  });

  test(`${model.id}: with reduced motion it stands still, and without it turns`, async ({ page }) => {
    const host = page.locator('.mv-host');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(address(model));
    await ready(page);
    await page.waitForTimeout(1500);
    const drawn = await host.getAttribute('data-frames');
    await page.waitForTimeout(1500);
    await expect(host).toHaveAttribute('data-frames', drawn);

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.reload();
    await ready(page);
    const first = Number(await host.getAttribute('data-frames'));
    await expect.poll(async () => Number(await host.getAttribute('data-frames')), { timeout: 90_000 }).toBeGreaterThan(first + 2);
  });

  test(`${model.id}: with no WebGL 2 the picture, the disclosure and the sources stand, and the engine is never asked for`, async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
        return kind === 'webgl2' ? null : original.call(this, kind, ...rest);
      };
    });
    const seen = watch(page);
    await page.goto(address(model));
    await page.waitForLoadState('networkidle');

    await expect(stage(page)).toHaveAttribute('data-state', 'still');
    // A checkout that has not made its pictures has no still to show.
    const still = stage(page).locator('img');
    if (await still.count()) await expect(still).toBeVisible();
    await expect(page.getByRole('heading', { name: model.disclosure.about_title })).toBeVisible();
    await expect(page.getByText(model.disclosure.note)).toBeVisible();
    // The list is a link away, and the link needs no script and no 3D.
    await expect(page.getByRole('heading', { name: 'Sources' })).toHaveCount(0);
    await page.getByRole('link', { name: `Sources (${model.sources.length})` }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Sources' })).toBeVisible();
    await expect(page.locator('li[id^="src-"]')).toHaveCount(model.sources.length);
    await page.goBack();
    await expect(page.locator('.mv-parts')).toHaveCount(0);
    // The main parts in words, at most a dozen.
    const terms = page.locator('.mv-summary dt');
    await expect(terms).toHaveCount(model.principal.length);
    for (const [at, id] of model.principal.entries()) {
      await expect(terms.nth(at)).toHaveText(model.parts.find((part) => part.id === id).name);
    }
    await expect(page.locator('.mv-state')).toContainText('WebGL 2');
    expect(seen.engine).toEqual([]);
    expect(seen.addresses.filter((url) => url.endsWith(`/model/${model.id}.json`))).toEqual([]);
  });

  test(`${model.id}: a part's source opens by keyboard at its entry, and the model keeps its state`, async ({ page, context }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(address(model));
    await ready(page);
    const order = ordered(model);
    const at = order.findIndex((part) => part.citations.length);
    await stage(page).focus();
    await page.keyboard.press('Home');
    for (let i = 0; i < at; i++) await page.keyboard.press('ArrowRight');
    await frames(page);
    const camera = await page.locator('.mv-host').getAttribute('data-camera');

    // The card's sources are folded away until the reader asks for them.
    const fold = card(page).locator('details');
    await expect(fold).not.toHaveAttribute('open', /.*/);
    await fold.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(fold).toHaveAttribute('open', '');

    const source = model.sources.find((one) => one.id === order[at].citations[0].key);
    const link = card(page).getByRole('link', { name: new RegExp(source.short.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).first();
    await link.focus();
    const opened = context.waitForEvent('page');
    await page.keyboard.press('Enter');
    const sources = await opened;
    await sources.waitForLoadState();

    expect(new URL(sources.url()).pathname).toBe(`${address(model)}/sources`);
    await expect(sources.locator(`[id="src-${source.id}"]:target`)).toContainText(source.short);
    await sources.close();
    await expect(card(page).getByRole('heading')).toHaveText(order[at].name);
    expect(await page.locator('.mv-host').getAttribute('data-camera')).toBe(camera);
  });

  test(`${model.id}: a reader is shown no parts list and offered no colouring by confidence`, async ({ page }) => {
    await page.goto(address(model));
    await ready(page);
    await expect(page.locator('.mv-parts')).toHaveCount(0);
    await expect(page.locator('.mv-summary')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Parts', exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Show on the model/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Colour by confidence' })).toHaveCount(0);
  });
}

const figure = (id) => all('interactive').find((one) => one.id === id);

for (const model of models.filter((one) => one.scene)) {
  // A scene's own stops with no times stand ten apart on the line, and are not played.
  const stops = (model.scene.stops ?? figure(model.scene.figure).stops).map((stop, at) => ({ ...stop, minute: stop.minute ?? at * 10 }));
  const timed = !model.scene.stops || model.scene.stops[0].clock !== undefined;
  const dive = `${address(model)}/dive`;
  const range = (page) => stage(page).locator('input[type="range"]');
  const seek = (page, minute) =>
    range(page).evaluate((element, to) => {
      element.value = String(to);
      element.dispatchEvent(new Event('input', { bubbles: true }));
    }, minute);

  test(`${model.id}: the dive is drawn at every stop, within the limits, still and playing`, async ({ page, baseURL }) => {
    await page.addInitScript(countFrames);
    const seen = watch(page);
    await page.goto(dive);
    await ready(page);
    expect(await pictured(page), 'first').toBe(true);
    dearest(model, 'dive, first frames', await frames(page));
    for (const stop of stops) {
      await seek(page, stop.minute);
      const drawn = await frames(page);
      if (drawn.length) dearest(model, `dive, ${stop.id}`, drawn);
      await expect(stage(page).locator('.dl-title')).toHaveText(stop.title);
    }
    if (timed) {
      await seek(page, 0);
      await page.evaluate(() => window.__frames.splice(0));
      await stage(page).getByRole('button', { name: 'Play the day' }).click();
      await expect.poll(() => page.evaluate(() => window.__frames.length), { timeout: 120_000 }).toBeGreaterThan(5);
      dearest(model, 'dive, playing', await page.evaluate(() => window.__frames.splice(0)));
    } else {
      await expect(stage(page).getByRole('button', { name: 'Play the day' })).toHaveCount(0);
    }
    expect(seen.engine.length).toBeGreaterThan(0);
    expect(seen.addresses.filter((url) => !url.startsWith(baseURL) && !/^(data|blob):/.test(url))).toEqual([]);
    expect(seen.errors).toEqual([]);
  });

  if (model.scene.window && model.scene.cabin) {
    test(`${model.id}: from the sphere there is the window, the cabin and the hatch, within the limits`, async ({ page }) => {
      await page.addInitScript(countFrames);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const seen = watch(page);
      await page.goto(dive);
      await ready(page);
      await frames(page);
      const side = (name) => stage(page).getByRole('button', { name, exact: true });
      const hatch = Object.entries(model.scene.moments ?? {}).find(([, moment]) => moment.view === 'hatch');
      const open = stops.find((stop) => stop.id !== hatch?.[0]);
      await seek(page, open.minute);
      await side('From the sphere').click();
      expect(dearest(model, 'dive, window', await frames(page))).toBeGreaterThan(0);
      await expect(stage(page).locator('.mv-porthole')).toBeVisible();
      await stage(page).locator('.mv-look').focus();
      await page.keyboard.press('ArrowLeft');
      await frames(page);
      await side('Cabin').click();
      expect(dearest(model, 'dive, cabin', await frames(page))).toBeGreaterThan(0);
      expect(await pictured(page), 'cabin').toBe(true);
      await expect(stage(page).locator('.mv-label').first()).toBeVisible();
      if (hatch) {
        await seek(page, stops.find((stop) => stop.id === hatch[0]).minute);
        await expect(stage(page).locator('.mv-porthole img')).toBeVisible();
      }
      await side('From outside').click();
      await frames(page);
      await expect(stage(page).locator('.mv-porthole')).toHaveCount(0);
      expect(await pictured(page), 'outside again').toBe(true);
      expect(seen.errors).toEqual([]);
    });
  }

  test(`${model.id}: the dive is worked by keyboard, and with reduced motion offers steps and no play`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(dive);
    await ready(page);
    await expect(stage(page).getByRole('button', { name: 'Play the day' })).toHaveCount(0);
    await range(page).focus();
    await page.keyboard.press('Home');
    await expect(stage(page).locator('.dl-title')).toHaveText(stops[0].title);
    await page.keyboard.press('PageDown');
    await expect(stage(page).locator('.dl-title')).toHaveText(stops[1].title);
    await stage(page).getByRole('button', { name: 'Next stop' }).focus();
    await page.keyboard.press('Enter');
    await expect(stage(page).locator('.dl-title')).toHaveText(stops[2].title);
    await stage(page).getByRole('button', { name: 'Previous stop' }).focus();
    await page.keyboard.press('Enter');
    await expect(stage(page).locator('.dl-title')).toHaveText(stops[1].title);
    await frames(page);
    const host = page.locator('.mv-host');
    const drawn = await host.getAttribute('data-frames');
    await page.waitForTimeout(1500);
    await expect(host).toHaveAttribute('data-frames', drawn);
  });

  test(`${model.id}: on a phone no bubble or stop name leaves the stage`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(dive);
    await ready(page);
    const past = () =>
      stage(page).evaluate((root) => {
        const box = root.getBoundingClientRect();
        return [...root.querySelectorAll('.dl-title, .dl-tip')]
          .filter((one) => getComputedStyle(one).visibility === 'visible')
          .filter((one) => {
            const own = one.getBoundingClientRect();
            return own.left < box.left - 0.5 || own.right > box.right + 0.5 || one.scrollWidth > one.clientWidth + 1;
          })
          .map((one) => one.textContent.trim());
      });
    const previous = stage(page).getByRole('button', { name: 'Previous stop' });
    for (const stop of stops) {
      await seek(page, stop.minute);
      await previous.hover({ force: true });
      expect(await past(), `${stop.id}, the step before under the pointer`).toEqual([]);
    }
    // The pointer on each stop of the line names it.
    const marks = stage(page).locator('.dl-stop');
    for (let at = 0; at < (await marks.count()); at++) {
      const mark = await marks.nth(at).boundingBox();
      await range(page).dispatchEvent('pointermove', { clientX: mark.x + mark.width / 2, clientY: mark.y });
      await expect(stage(page).locator('.dl-stop-tip')).toBeVisible();
      expect(await past(), `the name of stop ${at + 1}`).toEqual([]);
    }
  });

  test(`${model.id}: with no WebGL 2 the day stands in words, and the engine is never asked for`, async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
        return kind === 'webgl2' ? null : original.call(this, kind, ...rest);
      };
    });
    const seen = watch(page);
    await page.goto(dive);
    await page.waitForLoadState('networkidle');
    await expect(stage(page)).toHaveAttribute('data-state', 'still');
    for (const stop of stops) await expect(page.getByRole('heading', { name: stop.title, exact: true })).toBeVisible();
    await expect(stage(page).locator('.mv-state')).toContainText('WebGL 2');
    expect(seen.engine).toEqual([]);
  });
}

test('an asset page fetches no engine, with a model or without', async ({ page }) => {
  const seen = watch(page);
  for (const asset of [plain.id, models[0].id]) {
    await page.goto(`/atlas/asset/${asset}`);
    await page.waitForLoadState('networkidle');
  }
  await page.getByRole('tab', { name: 'Model' }).click();
  await page.waitForLoadState('networkidle');
  expect(seen.engine).toEqual([]);
});
