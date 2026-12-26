import { render } from 'svelte/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import Card from '#lib/components/globe/Card.svelte';
import Points from '#lib/components/globe/Points.svelte';
import { globe } from '#lib/strings/index.ts';
import { load } from './+page.server';
import { all, first } from '../../../tests/body';

vi.mock('$app/env', () => ({ building: true }));

type Place = {
	id: string;
	name: string;
	kind: string;
	curio: string;
	position?: { lon: number; lat: number };
};
const places = all<Place>('place');

type Data = { points: import('#lib/globe/labels.ts').PlacePoint[] };
let points: Data['points'];

beforeAll(async () => {
	points = ((await load({} as Parameters<typeof load>[0])) as Data).points;
}, 60_000);

describe('the places of the Globe', () => {
	it('are every place with a position, and none without', () => {
		const positioned = places.filter((place) => place.position);

		expect(points.map((p) => p.id).sort()).toEqual(positioned.map((p) => p.id).sort());
		expect(positioned.length).toBeLessThan(places.length);
	});

	it('carry their position, their kind in words, their one line and their page', () => {
		const record = first('wreck with a position', places, (p) => p.kind === 'wreck' && p.position);
		const wreck = points.find((p) => p.id === record.id)!;

		expect(wreck).toMatchObject({
			name: record.name,
			kind: 'wreck',
			kindName: 'wreck',
			lon: record.position!.lon,
			lat: record.position!.lat,
			href: `/atlas/place/${record.id}`
		});
		expect(wreck.line).toBe(record.curio);
	});
});

const point = (id: string, lon: number) => ({
	id,
	name: `The ${id}`,
	kind: 'reef',
	kindName: 'Reef',
	lon,
	lat: 0,
	line: `A line about the ${id}.`,
	href: `/atlas/place/${id}`
});

// Faces the eastern half: what lies west is behind the horizon.
const handle = {
	project: (lon: number) => (lon < 0 ? null : { x: 300 + lon, y: 300 }),
	onChange: () => () => {}
} as never;

describe('the points over the globe', () => {
	const two = [point('near', 10), point('far', -100)];
	const html = render(Points, { props: { points: two, handle, width: 600 } }).body;
	const button = (id: string) => html.match(new RegExp(`<button[^>]*data-id="${id}"[^>]*>`))![0];

	it('are buttons named with the place and its kind', () => {
		expect(button('near')).toContain(`aria-label="${globe.pointName('The near', 'Reef')}"`);
		expect(button('near')).not.toMatch(/\shidden[\s=>]/);
	});

	it('cannot be reached behind the horizon', () => {
		expect(button('far')).toMatch(/\shidden[\s=>]/);
	});

	it('open no card until one is chosen, and then that one', () => {
		expect(html).not.toContain('role="dialog"');

		const open = render(Points, { props: { points: two, handle, width: 600, open: 'near' } }).body;

		expect(open).toContain('role="dialog"');
		expect(open).toContain('A line about the near.');
	});
});

describe('a card', () => {
	const picture = { src: '/media/a.webp', alt: 'A reef' };
	const html = render(Card, {
		props: { point: { ...point('near', 10), picture }, onclose: () => {} }
	}).body;

	it('has one picture, the kind, the name, one line and one link', () => {
		expect(html.match(/<img/g)).toHaveLength(1);
		expect(html.match(/<a /g)).toHaveLength(1);
		expect(html).toContain('href="/atlas/place/near"');
		expect(html).toContain(globe.card.open);
		for (const words of ['Reef', 'The near', 'A line about the near.']) {
			expect(html).toContain(words);
		}
		expect(html).toContain(`aria-label="${globe.card.close}"`);
	});

	it('draws no stand-in where the entry has no picture', () => {
		const bare = render(Card, { props: { point: point('bare', 10), onclose: () => {} } }).body;

		expect(bare).not.toContain('<img');
	});
});
