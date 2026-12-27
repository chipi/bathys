import { describe as group, expect, it } from 'vitest';
import { CARD, DESCRIPTION } from '../../scripts/share-facts.mjs';
import { describe, headOf } from './head';
import { head as words } from './strings/head';

const SITE = 'https://example.org';
const piece = { title: 'A reef · Bathys', description: 'A made-up reef, seen from above.' };
const of = (list: [string, string][]) => Object.fromEntries(list);

group('the description', () => {
	it("is the piece's own line, its spaces collapsed", () => {
		expect(describe('  A made-up reef,\n seen from above. ')).toBe(piece.description);
	});

	it("is the site's line where there is none, or one too short to say anything", () => {
		expect(describe()).toBe(words.line);
		expect(describe('Short.')).toBe(words.line);
	});

	it('is cut at a word where it runs past the longest', () => {
		const long = `${'deep water, '.repeat(40)}end`;
		const cut = describe(long);
		expect(cut.length).toBeLessThanOrEqual(DESCRIPTION.max);
		expect(cut.endsWith('…')).toBe(true);
		expect(long.startsWith(cut.slice(0, -1))).toBe(true);
		expect(long[cut.length - 1]).toMatch(/[ ,]/);
	});
});

group('with no address set', () => {
	const head = headOf({ ...piece, image: { path: '/media/a.jpg', alt: 'A reef' } }, '', '/x');

	it('writes the words and nothing that needs an address', () => {
		expect(head.canonical).toBeUndefined();
		expect(of(head.og)).toEqual({
			'og:site_name': 'Bathys',
			'og:type': 'website',
			'og:title': 'A reef',
			'og:description': piece.description
		});
		expect(of(head.twitter)).toEqual({
			'twitter:card': 'summary',
			'twitter:title': 'A reef',
			'twitter:description': piece.description
		});
	});
});

group('with an address set', () => {
	it("names the page's own address and the card where the piece offers no picture", () => {
		const head = headOf(piece, SITE, '/atlas/place/a-reef');
		expect(head.canonical).toBe(`${SITE}/atlas/place/a-reef`);
		expect(of(head.og)).toMatchObject({
			'og:url': `${SITE}/atlas/place/a-reef`,
			'og:image': `${SITE}${CARD.path}`,
			'og:image:width': '1200',
			'og:image:height': '630'
		});
		expect(of(head.twitter)['twitter:card']).toBe('summary_large_image');
	});

	it('shows an upright picture as a thumbnail, and dates an article that has a day', () => {
		const image = { path: '/media/a b.jpg', alt: 'A reef', width: 600, height: 900 };
		const head = headOf(
			{ ...piece, type: 'article', published: '2026-12-25', image },
			SITE,
			'/stories/a'
		);
		expect(of(head.og)).toMatchObject({
			'og:type': 'article',
			'og:image': `${SITE}/media/a%20b.jpg`,
			'article:published_time': '2026-12-25'
		});
		expect(of(head.twitter)['twitter:card']).toBe('summary');
	});

	it('gives a page kept out of search engines no address of its own', () => {
		const head = headOf({ ...piece, index: false }, SITE, '/atlas/event');
		expect(head.noindex).toBe(true);
		expect(head.canonical).toBeUndefined();
		expect(of(head.og)['og:url']).toBeUndefined();
	});
});
