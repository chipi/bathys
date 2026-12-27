import { afterEach, describe, expect, it } from 'vitest';
import { imageAttrs, sizes } from '#lib/pictures.ts';

// Chrome starts a picture it already knows the moment a script sets its address; `loading` set after
// that comes too late, and a picture the list behind a panel holds is asked for. The attributes are
// applied in the order of the keys.
describe('a lazy picture made by a script', () => {
	const src = '/media/img/made-up.jpg';

	afterEach(() => {
		delete sizes[src];
	});

	it('is told it is lazy before it is told where to look', () => {
		sizes[src] = [800, 600, [320]];
		const keys = Object.keys(imageAttrs(src, '96px'));

		expect(keys.indexOf('loading')).toBeGreaterThanOrEqual(0);
		for (const address of ['srcset', 'sizes']) {
			expect(keys.indexOf('loading'), address).toBeLessThan(keys.indexOf(address));
		}
	});
});
