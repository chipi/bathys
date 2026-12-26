import { render } from 'svelte/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { sizes } from '#lib/pictures.ts';
import { globe } from '#lib/strings/index.ts';
import { load } from '../../../routes/atlas/[kind]/[id]/+page.server';
import Card from './Card.svelte';
import Panel from './Panel.svelte';
import { all, first } from '../../../../tests/body';

vi.mock('$app/env', () => ({ building: true }));
vi.mock('$app/state', () => ({ page: { url: new URL('https://x.test/globe'), state: {} } }));

const PLACE = first(
	'wreck',
	all<{ id: string; name: string; kind: string }>('place'),
	(one) => one.kind === 'wreck'
);

let data: Parameters<typeof Panel>[1]['data'];
beforeAll(async () => {
	data = (await load({
		params: { kind: 'place', id: PLACE.id }
	} as unknown as Parameters<typeof load>[0])) as typeof data;
}, 60_000);

describe('the panel over the Globe', () => {
	const html = () => render(Panel, { props: { data, onclose: () => {} } }).body;

	it('is the entry panel of the Atlas, with the data of the entry page', () => {
		const body = html();

		expect(body).toContain('class="cat-panel"');
		expect(body).toContain(data.entry.name);
		expect(body).toMatch(new RegExp(`<h2[^>]*>${PLACE.name}(<!---->)?</h2>`));
		expect(body).toContain('class="cat-scrim"');
		expect(body).toContain('p-places');
	});

	it('keeps a plain link to the full page, which leaves a way back', () => {
		expect(html()).toMatch(
			new RegExp(`<a[^>]*href="/atlas/place/${PLACE.id}"[^>]*data-sveltekit-replacestate="false"`)
		);
		expect(html()).toContain(globe.fullPage);
	});

	it('closes to the Globe', () => {
		expect(html()).toMatch(/<a[^>]*class="cp-close[^"]*"[^>]*href="\/globe"/);
	});
});

describe('the picture of a card', () => {
	it('asks for a copy of its size', () => {
		sizes['/media/test-reef.jpg'] = [1600, 900, [400, 800]];
		const point = {
			id: 'reef',
			name: 'A reef',
			kind: 'reef',
			kindName: 'reef',
			lon: 0,
			lat: 0,
			line: 'A line.',
			href: '/atlas/place/reef',
			picture: { src: '/media/test-reef.jpg', alt: 'A reef' }
		};

		const body = render(Card, { props: { point, onclose: () => {} } }).body;

		expect(body).toContain('/media/test-reef.jpg.400.webp 400w');
		expect(body).toContain('sizes="(max-width: 699px) 100vw, 360px"');
		delete sizes['/media/test-reef.jpg'];
	});
});
