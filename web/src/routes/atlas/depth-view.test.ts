import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { bandOf, firstDepth } from '#lib/components/atlas/depth.ts';
import { atlas } from '#lib/strings/index.ts';
import Page from './+page.svelte';
import { load } from './+page.server';

vi.mock('$app/env', () => ({ building: true }));

// At every width the places stand in their band of depth, in order and not to scale (UXS-010).
describe('the view by depth', () => {
	const data = load({} as Parameters<typeof load>[0]) as Parameters<typeof render>[1]['data'];
	const html = render(Page, { props: { data } }).body;
	const figure = html.slice(html.indexOf('<figure class="descent'), html.indexOf('</figure>'));
	const bands = figure.split('<section').slice(1);

	it('takes the first depth that an entry gives', () => {
		const worded = [
			'surface',
			'about 50 m; reported as 40 to 50 m',
			'found in two layers, 123 to 107 m and 94 to 85 m',
			'5,551 ± 14 m',
			'less than 10 m in places, to about 350 m',
			'more than 3,800 m by an announcement of 2015; a dive logged 3,656 m',
			'shallow'
		];

		expect(worded.map(firstDepth)).toEqual([0, 50, 123, 5551, 10, 3800, null]);
		expect([0, 200, 201, 4000, 6001, 20000].map(bandOf)).toEqual([0, 0, 1, 2, 4, 4]);
	});

	it('holds each place inside the section of its own band', () => {
		expect(bands.length).toBeGreaterThan(0);
		for (const section of bands) {
			const name = section.match(/<p class="dz-scale[^"]*"[^>]*>([^<]*)<\/p>/)![1];
			const depths = [...section.matchAll(/<span class="mono[^"]*">([^<]*)<\/span>/g)].map(
				([, words]) => firstDepth(words)!
			);

			expect(depths.length, name).toBeGreaterThan(0);
			expect(depths, name).toEqual([...depths].sort((a, b) => a - b));
			for (const depth of depths) expect(atlas.bands[bandOf(depth)], String(depth)).toBe(name);
		}
	});

	it('says once that the spacing is not the depth', () => {
		expect(html.split('not to scale').length).toBe(2);
		expect(figure).not.toContain('--y');
	});
});
