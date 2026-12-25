import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const alvin = JSON.parse(
  readFileSync(new URL('../../content/asset/alvin.json', import.meta.url), 'utf8')
);

test('an Atlas entry page renders its summary', async ({ page }) => {
  await page.goto('/atlas/asset/alvin');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(alvin.name);
  await expect(page.getByText(alvin.curio, { exact: true })).toBeVisible();
});

test('the event shell says an unknown id is no event', async ({ page }) => {
  await page.goto('/atlas/event/no-such-event');
  await expect(page.getByText('No such event.')).toBeVisible();
});

test('an /api/ path that is not ours answers 404', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.status()).toBe(404);
});
