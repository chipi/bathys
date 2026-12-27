import { describe, expect, it } from 'vitest';
import { cut, scrubbed } from './scrub.ts';

describe('cutting addresses', () => {
	it('drops everything after "?" and "#" in an address, wherever it stands', () => {
		expect(cut('https://x.test/a?q=word#top')).toBe('https://x.test/a');
		expect(cut('https://x.test/a#top')).toBe('https://x.test/a');
		expect(cut('GET /index/a.json?q=word failed')).toBe('GET /index/a.json failed');
		expect(cut('at (https://x.test/app.js?v=1) and https://y.test/?q=2')).toBe(
			'at (https://x.test/app.js) and https://y.test/'
		);
	});

	it('leaves other text as it is', () => {
		for (const text of ['Why? Because.', 'a # b', '/plain/path', 'x?.y is undefined']) {
			expect(cut(text)).toBe(text);
		}
	});

	it('cuts every string of a structure', () => {
		expect(scrubbed({ a: ['https://x.test/?q=1'], b: { c: '/p#h' }, n: 2, z: null })).toEqual({
			a: ['https://x.test/'],
			b: { c: '/p' },
			n: 2,
			z: null
		});
	});
});
