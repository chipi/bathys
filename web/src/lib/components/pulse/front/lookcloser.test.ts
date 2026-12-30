// Look closer says which baseline its note speaks of, and its reading line passes no word.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { Baseline, SeriesPoint } from '#lib/api.ts';
import LookCloser from './LookCloser.svelte';

const points: SeriesPoint[] = Array.from({ length: 40 }, (_, k) => ({
	day: new Date(Date.UTC(2026, 10, 1 + k)).toISOString().slice(0, 10),
	value: 0.9 - k / 1000,
	err: null,
	product_state: k < 30 ? 'final' : 'preliminary',
	evidence_id: 1
}));

const draw = (kind: 'anomaly' | 'share', baseline: Baseline = '1982-2011') =>
	render(LookCloser, {
		props: { kind, baseline, range: '1y', ready: false, initial: points }
	}).body.replace(/\s+/g, ' ');

describe('the note under the share in a heatwave', () => {
	it('says that it speaks of the other baseline while 1982 to 2011 is chosen', () => {
		const html = draw('share', '1982-2011');

		expect(html).toContain('Chosen instead, 1991 to 2020 is warmer, and less of the ocean counts.');
		expect(html).not.toContain('Against the warmer years');
	});

	it('describes the warmer years while they are chosen', () => {
		const html = draw('share', '1991-2020');

		expect(html).toContain('Against the warmer years 1991 to 2020, less of the ocean counts.');
		expect(html).not.toContain('Chosen instead');
	});
});

describe('the line at the day read', () => {
	it('breaks off where it would cross "preliminary" at the right edge', () => {
		const html = draw('anomaly');
		const baseline = Number(
			/<text class="tk end[^"]*" x="[^"]*" y="([^"]*)">preliminary/.exec(html)![1]
		);
		const line = /<path class="now[^"]*" d="([^"]*)"/.exec(html)![1];
		const stretches = [...line.matchAll(/M[\d.]+ ([\d.]+)V([\d.]+)/g)].map((m) => [+m[1], +m[2]]);

		expect(stretches.length).toBeGreaterThan(0);
		// The word stands from about 10px above its baseline to 3px below it.
		for (const [from, to] of stretches) {
			expect(to <= baseline - 10 || from >= baseline + 3).toBe(true);
		}
	});
});
