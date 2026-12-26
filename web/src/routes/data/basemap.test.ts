import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { readManifest } from '#lib/globe/base.ts';
import { globe } from '#lib/strings/index.ts';
import Sources from './+page.svelte';

const html = render(Sources, { props: { data: { snapshot: [] } } }).body;
const region = { box: [0, 1, 0, 1], imgMax: 13, s2: true };
const linked = readManifest({ img_global_max: 8, regions: [region] })!.credits;

describe('the base map of the Globe on the sources page', () => {
	it('gives every provider’s wording in full', () => {
		const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
		const { render: ours, gebco, nasa, eox, emodnet, osm } = globe.credits;

		for (const wording of [ours, gebco, nasa, eox, emodnet, osm]) {
			expect(text).toContain(wording);
		}
	});

	it('holds every place that a name on the Globe links to', () => {
		const anchors = linked.flatMap(({ href }) => href.match(/^\/data#(.+)/)?.[1] ?? []);

		expect(anchors).toHaveLength(4);
		for (const id of [...anchors, 'map-osm', 'map-cesium']) {
			expect(html).toContain(`id="${id}"`);
		}
	});
});
