import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { headFaults, imageSize, readPages, robots, sitemap } from '../scripts/pages.mjs';
import { writeShareCard } from '../scripts/share-card.mjs';
import { CARD } from '../scripts/share-facts.mjs';

const SITE = 'https://example.org';
const folder = mkdtempSync(join(tmpdir(), 'share-build-'));
afterAll(() => rmSync(folder, { recursive: true }));

interface Said {
	title?: string;
	description?: string;
	canonical?: string;
	image?: string;
	noindex?: boolean;
	more?: string;
}

function html({ title = 'A page', description, canonical, image, noindex, more = '' }: Said) {
	const line = description ?? 'A made-up page about a made-up reef & its fish.';
	return `<!doctype html><html><head><title>${title}</title>
<meta name="description" content="${line.replaceAll('&', '&amp;')}"/>
${noindex ? '<meta name="robots" content="noindex"/>' : ''}
${canonical ? `<link rel="canonical" href="${canonical}"/><meta property="og:url" content="${canonical}"/>` : ''}
${image ? `<meta property="og:image" content="${image}"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/>` : ''}
${more}</head><body><svg><title>not the page’s</title></svg></body></html>`;
}

let builds = 0;
function build(pages: Record<string, Said>) {
	const at = join(folder, `${builds++}`);
	writeShareCard(join(at, CARD.path));
	for (const [file, said] of Object.entries(pages)) {
		mkdirSync(dirname(join(at, file)), { recursive: true });
		writeFileSync(join(at, file), html(said));
	}
	writeFileSync(join(at, '404.html'), '<html><head></head></html>');
	return at;
}

const good = (path: string): Said => ({
	canonical: new URL(path, SITE).href,
	image: `${SITE}${CARD.path}`
});
const site = {
	'index.html': good('/'),
	'atlas/place.html': good('/atlas/place'),
	'atlas/event.html': { noindex: true, image: `${SITE}${CARD.path}` }
};

describe('the default share card', () => {
	it('is a PNG of the size the head says', () => {
		const at = build({});
		expect(imageSize(readFileSync(join(at, CARD.path)))).toEqual([CARD.width, CARD.height]);
	});
});

describe('the check of the built pages', () => {
	const faults = (pages: Record<string, Said>, origin = SITE) => {
		const at = build(pages);
		return headFaults(readPages(at), origin, at);
	};

	it('passes a build whose pages name themselves and a picture that is there', () => {
		expect(faults(site)).toEqual([]);
	});

	it('passes a build with no address that holds none', () => {
		expect(faults({ 'index.html': {}, 'atlas/place.html': {} }, '')).toEqual([]);
	});

	const root = good('/');
	it.each<[string, Said, string]>([
		['a second title', { ...root, more: '<title>Another</title>' }, 'not one title'],
		['a description too short', { ...root, description: 'Short.' }, 'not one description'],
		['another page’s address', { ...root, canonical: `${SITE}/atlas/species` }, 'canonical'],
		['no address of its own', { image: root.image }, 'canonical'],
		['a picture that is not there', { ...root, image: `${SITE}/media/gone.jpg` }, 'not in the'],
		['no picture', { canonical: root.canonical }, 'not one share picture']
	])('fails on %s', (_, said, why) => {
		expect(faults({ 'index.html': said }).join('\n')).toContain(why);
	});

	it('fails on an address or a picture where none is set', () => {
		expect(faults({ 'index.html': good('/') }, '')).toHaveLength(3);
	});
});

describe('the sitemap and the robots file', () => {
	it('lists every indexable page once, and no other', () => {
		const at = build(site);
		const listed = [...sitemap(readPages(at), SITE).matchAll(/<loc>(.*?)<\/loc>/g)].map(
			(m) => m[1]
		);
		expect(listed).toEqual([`${SITE}/atlas/place`, `${SITE}/`]);
		expect(robots(SITE)).toContain(`Sitemap: ${SITE}/sitemap.xml`);
	});

	it('keeps every robot out of a site that asks not to be indexed, and names no sitemap', () => {
		expect(robots(SITE, true)).toBe('User-agent: *\nDisallow: /\n');
	});
});
