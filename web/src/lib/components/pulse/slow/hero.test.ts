// What the picture says comes from what is drawn, never from what was pressed.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import SlowHero from './SlowHero.svelte';
import type { CutName, Loaded, Point, SlicesData, View } from './slow.ts';

const LINES = Object.fromEntries(
	['world', 'atlantic', 'pacific', 'indian', 'equator'].map((name) => [
		name,
		[
			[40, -30],
			[-40, -30]
		]
	])
) as Record<CutName, Point[]>;
const data: SlicesData = {
	id: 'sea-slices',
	edition: 2023,
	years: { oxygen: [1965, 2022], temperature: [1955, 2022], salt: [1955, 2022] },
	levels: [0, 1000],
	encode: {
		oxygen: { off: 0, step: 1.6 },
		temperature: { off: -2, step: 0.13 },
		salt: { off: 26, step: 0.06 },
		change: { off: -2.5, step: 0.02 }
	},
	'floor-max': 11000,
	'measured-from': 0.14,
	lines: LINES,
	'low-share-400': 0.17,
	deep: { greenland: 274, alaska: 90 },
	layers: {}
};
const atlantic = { name: 'atlantic' as const, line: LINES.atlantic };
// An oxygen grid of 200 bytes, 320 micromoles, is drawn; the floor is 4,000 m all over.
const drawn: Loaded = {
	layer: 'oxygen',
	cut: atlantic,
	arrays: { oxygen: new Uint8Array(2 * 64800).fill(200) },
	floor: new Uint8Array(1800 * 3600).fill(154),
	full: false
};

function said(view: View, over: { loaded?: Loaded; failed?: boolean } = {}) {
	return render(SlowHero, {
		props: {
			data,
			month: null,
			view,
			loaded: drawn,
			inset: null,
			places: [],
			failed: false,
			onview: () => {},
			onretry: () => {},
			...over
		}
	}).body;
}

const sentence = (html: string) => /id="ps-about"[^>]*>([\s\S]*?)<\/p>/.exec(html)![1];

describe('while another colour is on its way', () => {
	const view: View = { cut: atlantic, layer: 'temperature', upper: false };

	it('speaks of the oxygen that is drawn, and says it is loading', () => {
		const html = said(view);

		expect(sentence(html)).toContain('least oxygen');
		expect(sentence(html)).not.toContain('°C');
		expect(html).toContain('The colour is oxygen');
		expect(html).not.toContain('The colour is temperature');
		expect(html).toContain('Loading.');
	});

	it('says it failed, with a way to try again, when it does not come', () => {
		const html = said(view, { failed: true });

		expect(html).toContain('could not be loaded');
		expect(html).toContain('Try again');
		expect(sentence(html)).not.toContain('°C');
	});
});

describe('a value that no sea can hold', () => {
	it('is never printed', () => {
		// Read as temperature, these bytes would be 349 °C and more.
		const wrong: Loaded = {
			...drawn,
			layer: 'temperature',
			arrays: { temperature: new Uint8Array(2 * 64800).fill(255) }
		};
		const scale = { ...data.encode, temperature: { off: 100, step: 1 } };
		const html = render(SlowHero, {
			props: {
				data: { ...data, encode: scale },
				month: null,
				view: { cut: atlantic, layer: 'temperature', upper: false },
				loaded: wrong,
				inset: null,
				places: [],
				failed: false,
				onview: () => {},
				onretry: () => {}
			}
		}).body;

		expect(sentence(html)).not.toMatch(/\d{3} °C/);
	});
});
