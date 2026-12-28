import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { oceanToday, type TodayFigure } from '#lib/api.ts';
import { today } from '../../../../tests/fixtures/ocean.ts';
import { floats, floatsRecord } from '../../../../tests/fixtures/floats.ts';
import LiveFigure from './LiveFigure.svelte';

afterEach(() => vi.unstubAllGlobals());

const AREA =
	'Argo floats that sent at least one profile in the 30 days to 10 Mar 1999, of every kind, ' +
	'worldwide, with or without a position.';
const LATE = 'Profiles that arrive late raise the count for past days.';

const text = (body: string) =>
	body
		.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

// The caption under the figure and the drawer, each as words.
function parts(figure: TodayFigure, evidence = [floatsRecord]) {
	const body = render(LiveFigure, {
		props: { phase: 'answered', label: 'Floats', figure, evidence, baseline: true }
	}).body;
	const [caption, drawer] = body.split(/<div[^>]*popover="auto"/);
	return [text(caption), text(drawer ?? '')];
}

describe('the count of Argo floats', () => {
	it('is a whole number with a thousands separator and no unit', () => {
		const [caption, drawer] = parts(floats);

		expect(caption).toMatch(/^4,421 /);
		expect(drawer).toContain('Floats: 4,421.');
		expect(caption + drawer).not.toContain('°C');
		expect(caption + drawer).not.toContain('%');
	});

	it('says what is counted, to which day, and that late profiles raise it', () => {
		const [caption, drawer] = parts(floats);

		expect(caption).toContain('current as of 10 Mar 1999 · Argo GDAC');
		for (const said of [caption, drawer]) {
			expect(said).toContain(AREA);
			expect(said).toContain(LATE);
			expect(said).not.toContain('60°S');
			expect(said).not.toContain('against');
			expect(said).not.toContain('preliminary');
			expect(said).not.toContain('week');
		}
	});

	it('gives the credit of its evidence record in the drawer', () => {
		const [, drawer] = parts(floats);

		expect(drawer).toContain(floatsRecord.credit_text);
		expect(drawer).toContain('Licence: CC BY 4.0');
	});

	it('shows no number without the evidence record', () => {
		const [caption] = parts(floats, today.evidence);

		expect(caption).not.toContain('4,421');
	});

	it('takes an answer that carries it', async () => {
		const answer = {
			...today,
			figures: [...today.figures, floats],
			evidence: [...today.evidence, floatsRecord]
		};
		vi.stubGlobal('fetch', async () => new Response(JSON.stringify(answer)));

		await expect(oceanToday(new AbortController().signal)).resolves.toEqual(answer);
	});
});
