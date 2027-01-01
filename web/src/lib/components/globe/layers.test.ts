import { render } from 'svelte/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { decode, type DayData } from '#lib/dayfile/decode.ts';
import { fixture } from '#lib/dayfile/fixture.ts';
import { SCALES, gradient } from '#lib/dayfile/ramps.ts';
import type { DayLayer } from '#lib/globe/daylayer.ts';
import LayerPanel from './LayerPanel.svelte';
import Legend from './Legend.svelte';
import Readout from './Readout.svelte';

let day: DayData;
beforeAll(async () => {
	day = await decode(fixture());
});

const record = {
	id: 7,
	credit_text: 'TEST CREDIT',
	licence: 'TEST LICENCE',
	source_url: 'https://example.org/a.nc',
	dataset_id: 'test-oisst',
	file_name: 'a.nc'
} as Extract<DayLayer, { phase: 'shown' }>['record'];

const shown = (more: object = {}): DayLayer => ({
	phase: 'shown',
	variable: 'sst',
	day,
	state: 'current',
	productState: 'final',
	record,
	...more
});

const text = (body: string) =>
	body
		.replace(/<!--.*?-->/gs, '')
		.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

const legend = (layer: DayLayer) => render(Legend, { props: { layer } }).body;
const readout = (layer: DayLayer, at: { lat: number; lon: number } | null) =>
	render(Readout, { props: { layer, at } }).body;

describe('the layer switches', () => {
	const panel = (chosen: 'sst' | 'anom' | null) =>
		render(LayerPanel, { props: { chosen, onchoose: () => {} } }).body;

	it('are two, both off at start, each with its source', () => {
		const body = panel(null);

		expect(body.match(/type="checkbox"/g)).toHaveLength(2);
		expect(body).not.toMatch(/\schecked/);
		expect(text(body)).toContain('Sea temperature');
		expect(text(body)).toContain('Difference from normal (1971 to 2000)');
		expect(text(body).match(/OISST v2\.1/g)).toHaveLength(2);
	});

	it('tick only the chosen one', () => {
		expect(panel('anom').match(/\schecked/g)).toHaveLength(1);
	});
});

describe('the legend', () => {
	it('draws the bar from the stops the map is painted with', () => {
		for (const variable of ['sst', 'anom'] as const) {
			const body = legend(shown({ variable }));

			expect(body).toContain(gradient(SCALES[variable]));
			for (const { label } of SCALES[variable].ticks) expect(text(body)).toContain(label);
			expect(text(body)).toContain(SCALES[variable].colourCredit);
		}
	});

	it('says the day, the state and the source', () => {
		const words = text(legend(shown({ variable: 'anom' })));

		expect(words).toContain('Difference from normal (1971–2000)');
		expect(words).toContain('°C');
		expect(words).toContain('As of 4 Mar 1999');
		expect(words).not.toMatch(/\b(current|late) As of/);
		expect(words).toContain('test-oisst : citation and licence TEST CREDIT');
		expect(legend(shown())).toContain('href="https://example.org/a.nc"');
	});

	it('dates a late day without saying so', () => {
		const body = legend(shown({ state: 'late' }));

		expect(body).not.toContain('st-late');
		expect(text(body)).toContain('As of 4 Mar 1999');
		expect(text(body)).not.toMatch(/\b(current|late) As of/);
	});

	it.each([
		['failed', 'Data unavailable'],
		['notServed', 'No value is served.'],
		['noValue', 'No value is held.']
	] as const)('marks "%s" unavailable, with no scale and no date', (phase, words) => {
		const body = legend({ phase, variable: 'sst' });

		expect(body).toContain('st-down');
		expect(text(body)).toContain(words);
		expect(body).not.toContain('linear-gradient');
		expect(text(body)).not.toMatch(/\d{4}|°C/);
		expect(body.includes('<button')).toBe(phase === 'failed');
	});

	it('says that it is loading, and is nothing when off', () => {
		expect(legend({ phase: 'asking', variable: 'sst' })).toContain('aria-busy="true"');
		expect(text(legend({ phase: 'off' }))).toBe('');
	});
});

describe('the read-out', () => {
	it('gives a sea square its values, its centre and the source', () => {
		const words = text(readout(shown(), { lat: 0.1, lon: 179.9 }));

		expect(words).toContain('Sea surface temperature 1.1 °C');
		expect(words).toContain('Difference from normal (1971–2000) −6.5 °C');
		expect(words).toContain('0.125° N, 179.875° E');
		expect(words).toContain('As of 4 Mar 1999');
		expect(words).not.toMatch(/\b(current|late) As of/);
		expect(words).toContain('As of 4 Mar 1999 · test-oisst');
		expect(words).not.toContain('Ice');
	});

	it('signs a warm difference and names the ice', () => {
		const words = text(readout(shown(), { lat: 87.6, lon: -0.1 }));

		expect(words).toContain('+0.5 °C');
		expect(words).toContain('Ice cover 57%');
		expect(words).toContain('87.625° N, 0.125° W');
	});

	it('says that a tap was on land', () => {
		const words = text(readout(shown(), { lat: -52.4, lon: 62.6 }));

		expect(words).toContain('Land');
		expect(words).not.toContain('°C');
	});

	it('says where a sea square has no value', () => {
		const words = text(readout(shown(), { lat: 10.1, lon: 125.4 }));

		expect(words).toContain('Sea surface temperature 10.0 °C');
		expect(words).toContain('Difference from normal (1971–2000) No value is held.');
	});

	it('invites a tap before one, and shows nothing without a drawn day', () => {
		expect(text(readout(shown(), null))).toContain('Tap the sea');
		for (const layer of [{ phase: 'off' }, { phase: 'failed', variable: 'sst' }] as DayLayer[]) {
			expect(text(readout(layer, { lat: 0, lon: 0 }))).toBe('');
		}
	});
});
