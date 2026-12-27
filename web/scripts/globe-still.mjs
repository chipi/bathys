// Makes Home's still picture of the Globe: the engine's canvas alone, with the sea surface
// temperature of a stated day, seen from a stated side, on a transparent ground. It reads a running
// site that holds that day and the base map, and writes a square WebP outside this repository.
//
//   node web/scripts/globe-still.mjs --day 2026-01-31 --out /path/to/globe-still.webp \
//     [--view atlantic] [--size 1600] [--url http://127.0.0.1:8480]

import { writeFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { REPO } from './roots.mjs';

const { values } = parseArgs({
	options: {
		day: { type: 'string' },
		out: { type: 'string' },
		view: { type: 'string', default: 'atlantic' },
		size: { type: 'string', default: '1600' },
		url: { type: 'string', default: 'http://127.0.0.1:8480' }
	}
});
const size = Number(values.size);
if (!/^\d{4}-\d{2}-\d{2}$/.test(values.day ?? '') || !values.out || !(size > 0 && size % 2 === 0)) {
	throw new Error('usage: globe-still.mjs --day YYYY-MM-DD --out FILE [--view ID] [--size EVEN]');
}
const out = resolve(values.out);
if (out.startsWith(REPO + sep))
	throw new Error('globe-still: a picture is not kept in this folder');

// The views as the Globe's buttons name them.
const VIEWS = {
	atlantic: 'Atlantic',
	americas: 'Americas',
	northpacific: 'North Pacific',
	southpacific: 'South Pacific',
	indopacific: 'Indo-Pacific',
	africa: 'Africa'
};
if (!(values.view in VIEWS)) throw new Error(`globe-still: views are ${Object.keys(VIEWS)}`);

const browser = await chromium.launch({
	args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
try {
	// The engine draws two pixels to the point, so the box is half the picture's side.
	const page = await browser.newPage({
		viewport: { width: size / 2 + 400, height: size / 2 + 400 },
		deviceScaleFactor: 2,
		reducedMotion: 'reduce'
	});
	const drawn = page.waitForResponse(
		(r) => r.url().includes(`/day-files/${values.day}?`) && r.ok(),
		{
			timeout: 60_000
		}
	);
	await page.goto(`${values.url}/globe?date=${values.day}`);
	await page.addStyleTag({
		content: `.g-wrap { width: ${size / 2}px !important; height: ${size / 2}px !important; }`
	});
	await drawn;
	const tiles = await page.request.get(`${values.url}/tiles/manifest.json`);
	if (!tiles.ok()) throw new Error('globe-still: this site holds no base map');
	if (values.view !== 'atlantic') {
		await page.getByRole('button', { name: VIEWS[values.view], exact: true }).click();
	}
	await page.waitForLoadState('networkidle', { timeout: 120_000 });
	await page.waitForTimeout(8000);
	await page.addStyleTag({
		content: `*, *::before, *::after { visibility: hidden !important; }
			.g-wrap canvas { visibility: visible !important; }
			html, body { background: transparent !important; }`
	});
	const box = await page.locator('.g-wrap canvas').boundingBox();
	const png = await page.screenshot({ clip: box, omitBackground: true });
	const webp = await page.evaluate(async (data) => {
		const image = new Image();
		image.src = `data:image/png;base64,${data}`;
		await image.decode();
		const canvas = document.createElement('canvas');
		canvas.width = image.width;
		canvas.height = image.height;
		canvas.getContext('2d').drawImage(image, 0, 0);
		return { width: image.width, url: canvas.toDataURL('image/webp', 0.9) };
	}, png.toString('base64'));
	if (webp.width !== size) throw new Error(`globe-still: drew ${webp.width}px, not ${size}px`);
	const bytes = Buffer.from(webp.url.split(',')[1], 'base64');
	writeFileSync(out, bytes);
	console.log(`globe-still: ${values.day}, ${values.view}, ${size}px, ${bytes.length} bytes`);
} finally {
	await browser.close();
}
