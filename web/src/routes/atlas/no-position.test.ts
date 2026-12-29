import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
import { atlas, here } from '#lib/strings/index.ts';
import { all } from '../../../tests/body';
import { entryView } from './views.server';

vi.mock('$app/env', () => ({ building: true }));

interface Place {
	id: string;
	position?: { lon: number; lat: number };
	no_position?: string;
}

function panel(id: string) {
	const view = entryView('place', id);
	return render(EntryPanel, {
		props: { entry: view.entry, links: view.links, pictures: view.pictures, closeHref: '/atlas' }
	}).body;
}

describe('a place with no position', () => {
	const places = all<Place>('place');

	it('says that nothing is measured for it, under the record’s own reason', () => {
		const withheld = places.filter((place) => !place.position && place.no_position);
		expect(withheld.length).toBeGreaterThan(0);

		for (const place of withheld) {
			const html = panel(place.id);
			expect(html, place.id).toContain(here.noPosition);
			expect(html.indexOf(here.noPosition), place.id).toBeGreaterThan(
				html.indexOf(atlas.panel.noPosition)
			);
		}
	});

	it('is the only kind of place that says so', () => {
		for (const place of places.filter((one) => one.position)) {
			expect(panel(place.id), place.id).not.toContain(here.noPosition);
		}
	});
});
