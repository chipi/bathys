import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { bandOf } from '#lib/components/atlas/depth.ts';
import { atlas } from '#lib/strings/index.ts';
import Page from './+page.svelte';
import { load } from './+page.server';

vi.mock('$app/env', () => ({ building: true }));

// On a phone the places run down one column, in order of depth and not to scale (UXS-010).
describe('the view by depth on a phone', () => {
	const data = load({} as Parameters<typeof load>[0]) as Parameters<typeof render>[1]['data'];
	const html = render(Page, { props: { data } }).body;
	const places = (data as { places: { band: number }[] }).places;

	it('puts a depth in the band its scale names', () => {
		expect([0, 200, 201, 4000, 6001, 20000].map(bandOf)).toEqual([0, 0, 1, 2, 4, 4]);
	});

	it('names each band of the scale once, before its first place', () => {
		const bands = places.map((place) => place.band);
		expect(bands).toEqual([...bands].sort());
		const named = [...html.matchAll(/class="dz-scale[^"]*"[^>]*>([^<]*)</g)].map(
			([, name]) => name
		);
		expect(named).toEqual([...new Set(bands)].map((band) => atlas.bands[band]));
	});

	it('says that the spacing is not the depth', () => {
		expect(html).toContain(atlas.depthStampOrder);
		const own = readFileSync('src/routes/atlas/+page.svelte', 'utf8');
		expect(own).toMatch(/max-width: 640px[\s\S]*\.dz-p \{[^}]*position: relative/);
	});
});
