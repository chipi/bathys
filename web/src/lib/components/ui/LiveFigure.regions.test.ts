import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { oceanToday, type TodayFigure } from '#lib/api.ts';
import { anomaly, record, sst, today } from '../../../../tests/fixtures/ocean.ts';
import LiveFigure from './LiveFigure.svelte';

afterEach(() => vi.unstubAllGlobals());

const california: TodayFigure = { ...sst, key: 'sst_california_coast', value: 12.34 };
const peru: TodayFigure = { ...anomaly, key: 'sst_anomaly_peru_coast', value: 1.26 };
const COAST =
	'The coast is taken as the 0.25° grid draws it, so the distance is good to about one square, ' +
	'roughly 25 km; satellite analyses are less exact near a coast and smooth the narrow cold ' +
	'strip there.';
const NOT_NINO = 'This box is not NOAA’s Niño 1+2 region.';

const text = (body: string) =>
	body
		.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

// The caption under the figure and the drawer, each as words.
function parts(figure: TodayFigure, evidence = today.evidence) {
	const body = render(LiveFigure, {
		props: { phase: 'answered', label: 'Coast', figure, evidence, baseline: true }
	}).body;
	const [caption, drawer] = body.split(/<div[^>]*popover="auto"/);
	return [text(caption), text(drawer)];
}

describe('a figure of a coast', () => {
	it('says the dataset, the day, that it is preliminary, the area and how the coast is taken', () => {
		const [caption, drawer] = parts(california);

		expect(caption).toContain('12.3 °C');
		expect(caption).toContain('As of 10 Mar 1999 · preliminary · NOAA OISST v2.1');
		for (const said of [caption, drawer]) {
			expect(said).toContain('off northern California, 38°N to 42°N, within 100 km of the coast');
			expect(said).toContain('weighted by area');
			expect(said).toContain(COAST);
			expect(said).not.toContain('60°S');
			expect(said).not.toContain('Niño');
			expect(said).not.toContain('against');
		}
		expect(drawer).toContain('10 Mar 1999 · preliminary');
	});

	it('names NOAA’s climatology for the anomaly off Peru and what the box is not', () => {
		const [caption, drawer] = parts(peru);

		expect(caption).toContain('+1.3 °C');
		expect(caption).toContain('against NOAA’s 1971–2000 climatology');
		expect(drawer).toContain('against NOAA’s 1971–2000 climatology');
		for (const said of [caption, drawer]) {
			expect(said).toContain('off central Peru, 10°S to 15°S, within 200 km of the coast');
			expect(said).toContain(COAST);
			expect(said).toContain(NOT_NINO);
			expect(said).not.toContain('60°S');
		}
	});

	it('does not call a final day preliminary', () => {
		const [caption] = parts(california, [record(2, '1999-03-10'), record(1, '1999-03-03')]);

		expect(caption).toContain('As of 10 Mar 1999 · NOAA OISST v2.1');
		expect(caption).not.toContain('preliminary');
	});

	it('leaves the global figures with the global area and none of these words', () => {
		const [caption, drawer] = parts(sst);

		expect(drawer).toContain('Mean of the ocean from 60°S to 60°N, weighted by area.');
		expect(caption + drawer).not.toContain('grid draws it');
		expect(caption).not.toContain('preliminary');
	});

	it('takes an answer that carries them', async () => {
		const answer = { ...today, figures: [...today.figures, california, peru] };
		vi.stubGlobal('fetch', async () => new Response(JSON.stringify(answer)));

		await expect(oceanToday(new AbortController().signal)).resolves.toEqual(answer);
	});
});
