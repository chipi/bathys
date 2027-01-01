import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { contentDir } from '../../web/scripts/roots.mjs';

// The records these tests open are taken from the body of content the site was built from.
const read = (name) => JSON.parse(readFileSync(join(contentDir(), `${name}.json`), 'utf8'));
const all = (folder) =>
  readdirSync(join(contentDir(), folder))
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => read(`${folder}/${file.slice(0, -5)}`));

const asset = all('asset')[0];
const pictured = { ...read('pictures'), ...read('graphics') };
const place = all('place').find((one) => pictured[one.pic]).id;

const engineFile = '/cesium/1.148.1/Assets/approximateTerrainHeights.json';

test('an Atlas entry page renders its summary', async ({ page }) => {
  await page.goto(`/atlas/asset/${asset.id}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(asset.name);
  await expect(page.getByText(asset.curio, { exact: true })).toBeVisible();
});

test('closing a panel by its button leaves the list as it was', async ({ page }) => {
  await page.goto('/atlas/mission?view=timeline', { waitUntil: 'networkidle' });
  await page.locator('.cat-view a[data-id]').first().click();
  await page.locator('.cp-close').click();
  await expect(page).toHaveURL(/\/atlas\/mission\?view=timeline$/);
  await expect(page.getByRole('button', { name: 'Timeline' })).toHaveAttribute('aria-pressed', 'true');
});

test('the event shell says an unknown id is no event', async ({ page }) => {
  await page.goto('/atlas/event/no-such-event');
  await expect(page.getByText('No such event.')).toBeVisible();
});

test('the event shell without an event is no page', async ({ request }) => {
  for (const path of ['/atlas/event', '/atlas/event/', '/atlas/event.html']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  expect((await request.get('/atlas/event/no-such-event')).status()).toBe(200);
});

test('an /api/ path that is not ours answers 404', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.status()).toBe(404);
});

const short = 'public, max-age=3600, stale-while-revalidate=86400';
const forever = 'public, max-age=31536000, immutable';

test('each kind of file says how long it may be kept', async ({ request }) => {
  const header = async (path) => (await request.get(path)).headers()['cache-control'];
  const home = await (await request.get('/')).text();
  const chunk = home.match(/\/_app\/immutable\/[^"]+\.js/)[0];
  const names = await (await request.get('/search/names.json')).json();
  const atlas = await (await request.get('/atlas')).text();

  // The engine's files sit under their version, so a path never changes what it serves.
  for (const path of [chunk, `/search/words/${names.words[0]}`, engineFile]) {
    expect(await header(path), path).toBe(forever);
  }
  // A checkout that has not made its pictures has none to ask for.
  for (const path of [
    ...(atlas.match(/\/media\/[^" ]+\.(?:jpg|png|webp)/) ?? []),
    '/fonts/figtree-var.woff2'
  ]) {
    expect(await header(path), path).toBe(short);
  }
  for (const path of [
    '/',
    `/atlas/asset/${asset.id}`,
    '/atlas/event/no-such-event',
    '/search/names.json',
    '/index/place.json',
    '/release.json'
  ]) {
    expect(await header(path), path).toBe('no-cache');
  }
});

test("the API's own cache headers pass through unchanged", async ({ request }) => {
  for (const path of ['/api/app/ocean/today', '/api/app/ocean/events/no-such-event']) {
    const edge = await request.get(path);
    const server = await request.get(`http://127.0.0.1:18770${path}`);
    expect(edge.headers()['cache-control'], path).toBe(server.headers()['cache-control']);
  }
});

test('an unknown address answers 404 with the not-found page', async ({ request }) => {
  const made = await (await request.get('/404.html')).text();
  for (const path of ['/no-such-page', '/_app/immutable/no-such-file.js']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(response.headers()['cache-control'], path).toBe('no-cache');
    expect(await response.text(), path).toBe(made);
  }
});

test('text files are served as the build compressed them', async ({ request }) => {
  const home = await (await request.get('/')).text();
  const chunk = home.match(/\/_app\/immutable\/[^"]+\/app\.[^"]+\.js/)[0];
  const encoding = async (path, accept) =>
    (await request.get(path, { headers: { 'accept-encoding': accept } })).headers()[
      'content-encoding'
    ];

  for (const path of ['/', chunk, engineFile]) {
    expect(await encoding(path, 'gzip, br, zstd'), path).toBe('br');
    expect(await encoding(path, 'gzip'), path).toBe('gzip');
  }
  expect(await encoding(chunk, 'zstd')).toBe('zstd');
});

test('hovering a link fetches its page and asks the API for nothing', async ({ page }) => {
  const asked = [];
  await page.goto('/atlas/place', { waitUntil: 'networkidle' });
  page.on('request', (request) => asked.push(new URL(request.url()).pathname));
  await page.locator(`.cat-card[data-id="${place}"]`).hover();
  await expect.poll(() => asked).toContain(`/atlas/place/${place}/__data.json`);
  await page.waitForLoadState('networkidle');
  expect(asked.filter((path) => path.startsWith('/api/'))).toEqual([]);
});

// The pictures of the list behind an entry's panel that the browser has asked for, the panel's own apart.
async function listPictures(page, asked) {
  const [list, hero] = await page.evaluate(() => {
    const paths = (selector) =>
      [...document.querySelectorAll(selector)].flatMap(
        (img) => `${img.getAttribute('src')} ${img.srcset}`.match(/\/media\/[^\s,]+/g) ?? []
      );
    return [paths('.cat-tiles img, .cat-grid img'), paths('.cp-fig img')];
  });
  return list.filter((path) => asked.has(path) && !hero.includes(path)).length;
}

// The two tests below need a build made with its pictures (web/scripts/pictures.mjs).
async function needsPictures(request) {
  const html = await (await request.get(`/atlas/place/${place}`)).text();
  test.skip(!/<img[^>]*class="cp-img/.test(html), 'this build holds no pictures');
  return html;
}

function watch(page) {
  const asked = new Set();
  page.on('request', (request) => asked.add(new URL(request.url()).pathname));
  return asked;
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('an entry reached directly asks for no list picture until it closes', async ({
    page,
    request
  }) => {
    await needsPictures(request);
    const asked = watch(page);
    await page.goto(`/atlas/place/${place}`, { waitUntil: 'networkidle' });
    await expect(page.locator(`.cat-grid a[data-id="${place}"]`)).toBeAttached();
    expect(await listPictures(page, asked)).toBe(0);

    await page.locator('.cp-close').click();
    await expect.poll(() => listPictures(page, asked)).toBeGreaterThan(0);
  });
});

test('on a wide screen the list behind a panel gets its pictures after the panel', async ({
  page,
  request
}) => {
  const html = await needsPictures(request);
  const hero = html.match(/<img[^>]*class="cp-img[^>]*>/)[0].match(/\/media\/[^\s",]+/g);
  let release;
  const held = new Promise((done) => (release = done));
  await page.route(
    (url) => hero.includes(url.pathname),
    async (route) => {
      await held;
      await route.continue();
    }
  );
  const asked = watch(page);
  await page.goto(`/atlas/place/${place}`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator(`.cat-grid a[data-id="${place}"]`)).toBeAttached();
  await page.waitForTimeout(1000);
  expect(await listPictures(page, asked)).toBe(0);

  release();
  await expect.poll(() => listPictures(page, asked)).toBeGreaterThan(0);
});

test('Pulse holds the room of its figures and chart while it asks', async ({ page }) => {
  await page.route('**/api/app/ocean/**', () => {});
  await page.goto('/pulse');
  const height = async (selector) => (await page.locator(selector).first().boundingBox()).height;

  await expect.poll(() => height('.pf-look .room')).toBeGreaterThanOrEqual(260);
  await expect.poll(() => height('.areas-block')).toBeGreaterThanOrEqual(700);
});

// Every page the build wrote, as the address a visitor types.
function builtPages() {
  const root = fileURLToPath(new URL('../../web/build/', import.meta.url));
  return readdirSync(root, { recursive: true })
    .map(String)
    .filter((file) => file.endsWith('.html'))
    .map((file) => '/' + file.replace(/\\/g, '/').replace(/(^|\/)index\.html$|\.html$/, ''))
    .filter((path) => !/^\/(globe|404|200)(\/|$)/.test(path))
    .sort();
}

test('every built page still stands after its scripts have run', async ({ page }) => {
  test.setTimeout(300_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`));
  // SvelteKit catches a script's failure, logs it and swaps in the failure page.
  page.on('console', (message) => {
    if (message.type() === 'error' && message.text().includes('svelte.dev/e/')) {
      errors.push(`${page.url()}: ${message.text().split('\n')[0]}`);
    }
  });
  const pages = builtPages();
  expect(pages.length).toBeGreaterThan(read('checks').web.built_pages_over);

  for (const path of pages) {
    await page.goto(path, { waitUntil: 'load' });
    await expect(page, path).not.toHaveTitle(/^Something went wrong/);
  }
  expect(errors).toEqual([]);
});

test('with no collector named, a fault report goes nowhere and the counter is not there', async ({ request }) => {
  expect((await request.post('/e/', { data: 'a report' })).status()).toBe(204);
  expect((await request.get('/s/script.js')).status()).toBe(404);
  expect((await request.post('/s/api/send', { data: {} })).status()).toBe(404);
});
