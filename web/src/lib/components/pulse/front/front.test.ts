import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { pulseBundle, pulseGrid } from '../../../../../tests/fixtures/pulse-bundle.mjs';
import Display from './Display.svelte';
import { countWords, late, opening, peruFirst, shareWords, type PulseData } from './front.ts';
import NinoYear from './NinoYear.svelte';
import { heat, LAND } from './paint.ts';
import Streams from './Streams.svelte';

const bundle = (underWay: boolean) => pulseBundle(underWay) as unknown as PulseData;
const said = (html: string) =>
	html
		.replace(/<!--.*?-->/gs, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ');

describe('the share in words', () => {
	it.each([
		[47.8, 'Nearly half'],
		[50.9, 'About half'],
		[54, 'More than half'],
		[56, 'Nearly three fifths of'],
		[33, 'About a third of'],
		[21, 'About a fifth of'],
		[37, 'Nearly two fifths of'],
		[16, 'Nearly a fifth of'],
		[13, 'More than a tenth of'],
		[1, 'Almost none of'],
		[97, 'Nearly all of']
	])('%d per cent is "%s"', (percent, words) => {
		expect(shareWords(percent)).toBe(words);
	});

	it('writes the count of the areas out', () => {
		expect([0, 7, 19, 20, 62, 99, 100].map(countWords)).toEqual([
			'zero',
			'seven',
			'nineteen',
			'twenty',
			'sixty-two',
			'ninety-nine',
			'100'
		]);
	});
});

describe('a year with an El Niño under way, and one without', () => {
	it('opens the display on the El Niño only while one is under way', () => {
		expect(opening(bundle(true))).toBe('nino');
		expect(opening(bundle(false))).toBe('strength');
		const chosen = (data: PulseData) =>
			/aria-selected="true"[^>]*>(.*?)<\/button>/s.exec(
				render(Display, { props: { data } }).body
			)![1];
		expect(said(chosen(bundle(true))).trim()).toBe('El Niño');
		expect(said(chosen(bundle(false))).trim()).toBe('Strength');
	});

	it('says Peru came first only of a year in which it did', () => {
		expect(peruFirst(bundle(true))).toEqual({ peru: '1984-05-12', equator: '1984-07-06' });
		expect(peruFirst(bundle(false))).toBeNull();
		const later = bundle(true);
		later['first-warm'] = { peru: '1984-08-01', nino34: '1984-07-06' };
		expect(peruFirst(later)).toBeNull();
		const year = (data: PulseData) => said(render(NinoYear, { props: { data } }).body);
		expect(year(bundle(true))).toContain('El Niño’s year');
		expect(year(bundle(true))).toContain('This year it showed off Peru first');
		expect(year(bundle(false))).toContain('The year in five seas');
		expect(year(bundle(false))).not.toMatch(/El Niño’s year|showed off Peru/);
	});
});

it('names the count of the areas and keeps a link to each', () => {
	const body = render(Streams, { props: { data: bundle(true) } }).body;
	expect(said(body)).toContain('All three');
	expect(body.match(/href="\/atlas\/event\/mhw-test-\d"/g)).toHaveLength(3);
});

it('calls data late after eleven days', () => {
	const now = Date.parse('2026-12-30T12:00:00Z');
	expect(late('2026-12-20', now)).toBe(false);
	expect(late('2026-12-17', now)).toBe(true);
});

describe('the painted map', () => {
	const pixels = heat(pulseGrid(), 72, 24, 2);
	const at = (x: number, y: number) => [...pixels.slice((y * 144 + x) * 4, (y * 144 + x) * 4 + 4)];

	it('is clear over land and where there is no heatwave', () => {
		expect(pulseGrid()[0]).toBe(LAND);
		expect(at(2, 2)[3]).toBe(0);
		expect(at(130, 24)[3]).toBe(0);
	});

	it('has the strongest colour at the heart of a shape, and soft pixels at its edge', () => {
		expect(at(80, 24)[0]).toBeLessThan(160);
		expect(at(80, 24)[3]).toBeGreaterThan(200);
		const alphas = new Set(pixels.filter((_, k) => k % 4 === 3));
		expect(alphas.size).toBeGreaterThan(20);
	});
});
