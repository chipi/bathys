import { render } from 'svelte/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { decode, type DayData } from '#lib/dayfile/decode.ts';
import { fixture } from '#lib/dayfile/fixture.ts';
import type { DayLayer } from '#lib/globe/daylayer.ts';
import { globe } from '#lib/strings/index.ts';
import Fallback from './Fallback.svelte';
import Legend from './Legend.svelte';
import Readout from './Readout.svelte';
import Stage from './Stage.svelte';

let day: DayData;
beforeAll(async () => {
	day = await decode(fixture());
});

const point = (id: string, lon: number, lat: number) => ({
	id,
	name: `The ${id}`,
	kind: 'reef',
	kindName: 'reef',
	lon,
	lat,
	line: 'A line.',
	href: `/atlas/place/${id}`
});
const points = [point('cayman', -80, 19), point('raja', 130, -1), point('sharm', 34, -20)];
const off: DayLayer = { phase: 'off' };
const fallback = (problem: 'noWebgl' | 'failed' | 'lost', layer: DayLayer = off) =>
	render(Fallback, { props: { problem, points, layer, onretry: () => {}, ontap: () => {} } }).body;

describe('the Globe that cannot be drawn', () => {
	it.each(['noWebgl', 'failed', 'lost'] as const)('says why: %s', (problem) => {
		expect(fallback(problem)).toContain(globe[problem]);
	});

	it('lists the places by side of the globe, each with a link to its page', () => {
		const body = fallback('failed');

		for (const name of ['Americas', 'Indo-Pacific', 'Africa']) {
			expect(body).toMatch(new RegExp(`<h2[^>]*>${name}</h2>`));
		}
		for (const { href, name } of points) {
			expect(body).toMatch(new RegExp(`<a[^>]*href="${href}"[^>]*>${name}</a>`));
		}
		expect(body).not.toContain('<h2>Atlantic');
	});

	it('draws the day as a flat map where a layer is on', () => {
		expect(fallback('failed')).not.toContain('<canvas');
		const body = fallback('failed', {
			phase: 'shown',
			variable: 'sst',
			day,
			state: 'current',
			productState: null,
			record: {} as never
		});

		expect(body).toMatch(/role="img"[^>]*aria-label="Sea surface temperature[^>]*>.*<canvas/s);
	});

	it('offers to try again only where that can help', () => {
		expect(fallback('lost')).toContain('<button');
		expect(fallback('noWebgl')).not.toContain('<button');
	});

	it('leaves no dead control behind', () => {
		const body = render(Stage, { props: { problem: 'failed' } }).body;

		expect(body).not.toContain('role="application" tabindex="0"');
		expect(body).toMatch(/class="globe-area[^"]*gone/);
		expect(body).toMatch(/class="globe-viewing[^"]*gone/);
		expect(body).not.toContain('#map-cesium');
	});
});

describe('the state mark of a day', () => {
	const shown: DayLayer = {
		phase: 'shown',
		variable: 'sst',
		get day() {
			return day;
		},
		state: 'current',
		productState: null,
		record: { dataset_id: 'd', credit_text: 'c' } as never
	};

	it('stands on the newest day and on no other', () => {
		for (const past of [false, true]) {
			const bodies = [
				render(Legend, { props: { layer: shown, past } }).body,
				render(Readout, { props: { layer: shown, at: { lat: 0.1, lon: 0.1 }, past } }).body
			];
			for (const body of bodies) {
				expect(body.includes('st-current'), String(past)).toBe(!past);
				expect(body).toContain('as of 4 Mar 1999');
			}
		}
	});
});

describe('the ways to About and Privacy', () => {
	it('end the line of credits, drawn or not', () => {
		for (const props of [{}, { problem: 'failed' as const }]) {
			const credit = render(Stage, { props }).body.match(/<p class="globe-credit.*?<\/p>/s)![0];

			expect(credit).toMatch(/href="\/about"[^>]*>About<\/a>.*href="\/privacy"[^>]*>Privacy</s);
		}
	});
});
