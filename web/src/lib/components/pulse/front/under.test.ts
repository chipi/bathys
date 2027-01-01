import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { EvidenceRecord } from '#lib/api.ts';
import { pulseBundle } from '../../../../../tests/fixtures/pulse-bundle.mjs';
import { underBundle, underFrames } from '../../../../../tests/fixtures/under-bundle.mjs';
import type { PulseData } from './front.ts';
import NinoYear from './NinoYear.svelte';
import {
	across,
	down,
	late,
	lead,
	shortMonth,
	longitude,
	easedSince,
	movedEast,
	named,
	slope,
	slopeWords,
	type Line,
	type UnderData,
	type UnderMonth
} from './under.ts';
import { colour, CONTOURS, cut, values, ZERO } from './underPaint.ts';
import UnderView from './UnderView.svelte';

const data = () => underBundle() as UnderData;

const edge = (drop: number): Line =>
	Array.from({ length: 150 }, (_, k) => [130.5 + k, 100 + (k < 75 ? drop / 2 : -drop / 2)]);
const one = (drop: number, month = '1984-11'): UnderMonth => ({
	month,
	now: edge(drop),
	usual: edge(100),
	peak: [200, 100, 3],
	cool: [160, 100, -1],
	middle: 0
});

describe('the slope of the edge of the warm water', () => {
	it('is how much deeper it lies in the west than in the east', () => {
		expect(slope(edge(100))).toBe(100);
		expect(slope(edge(-20))).toBe(-20);
	});

	it.each([
		[140, 'In November it slopes more steeply than usual.'],
		[100, 'In November it slopes much as usual.'],
		[50, 'In November it slopes less than usual.'],
		[10, 'In November it lies nearly level.'],
		[-60, 'In November it slopes the other way, deeper in the east.']
	])('%d m beside a usual of 100 m', (drop, said) => {
		expect(slopeWords([one(drop)])).toBe(said);
	});

	it('has "nearly gone" only where an earlier month held it', () => {
		expect(slopeWords([one(100, '1984-05'), one(2)])).toBe(
			'By November its slope has nearly gone.'
		);
		expect(slopeWords([one(20, '1984-05'), one(2)])).toBe('In November it lies nearly level.');
	});

	it('says nothing of it where the usual has no slope', () => {
		expect(slopeWords([{ ...one(50), usual: edge(0) }])).toBe('');
	});
});

describe('water moving east', () => {
	const at = (lon: number, depth: number, value: number, month: string): UnderMonth => ({
		...one(100, month),
		peak: [lon, depth, value]
	});

	it('is said of far warmer water well east of an earlier warm patch', () => {
		expect(movedEast(data().months)).toBe(true);
		expect(lead(data())).toContain('has built up from west to east.');
		expect(lead(data())).toContain('than usual for the month, the average of 1971 to 1980.');
	});

	it.each([
		['not far warmer', [at(170, 150, 4.5, '1984-01'), at(250, 100, 5.9, '1984-11')]],
		['not below the surface', [at(170, 150, 4.5, '1984-01'), at(250, 20, 9, '1984-11')]],
		['not moved', [at(230, 150, 4.5, '1984-01'), at(250, 100, 9, '1984-11')]],
		['nothing warm before', [at(170, 150, 2, '1984-01'), at(250, 100, 9, '1984-11')]]
	])('and not where it is %s', (_, months) => {
		expect(movedEast(months)).toBe(false);
		expect(lead({ months, baseline: [1971, 1980] })).not.toContain('built up');
	});
});

describe('the point a month names', () => {
	const month = (peak: number, cool: number) =>
		({ ...one(100), peak: [246.5, 120, peak], cool: [210.5, 150, cool] }) as UnderMonth;

	it('is the warmest by its value and depth, metres first', () => {
		expect(named(month(13.3, -6.2)).said).toBe('13.3 °C warmer than usual, 120 m (390 ft) down');
		expect(named(month(3, -3)).point[0]).toBe(246.5);
	});

	// The shape of a La Niña, as November 2010 was: a small warm patch, far colder water.
	it('is the coolest where that lies further from usual', () => {
		expect(named(month(2.4, -5.1))).toEqual({
			point: [210.5, 150, -5.1],
			said: '5.1 °C cooler than usual, 150 m (490 ft) down'
		});
	});

	it('is neither where nothing is half a degree from usual', () => {
		expect(named(month(0.4, -0.2)).said).toBe('Nowhere more than 0.5 °C warmer than usual');
		expect(named(month(-0.2, 0.1)).said).toBe('Nowhere more than 0.5 °C warmer than usual');
	});
});

describe('the easing in the middle of the ocean', () => {
	const pair = (before: number, now: number): UnderMonth[] => [
		{ ...one(100, '1984-10'), peak: [170, 150, 4.5], middle: before },
		{ ...one(100, '1984-11'), peak: [250, 100, 9], middle: now }
	];
	const said = (months: UnderMonth[]) => lead({ months, baseline: [1971, 1980] });

	it('is said with the month before, from a fall of 0.3 °C', () => {
		expect(said(pair(3.39, 2.74))).toContain(
			'Since October it has eased in the middle of the ocean.'
		);
		expect(easedSince(pair(3, 2.7))).toBe('1984-10');
	});

	it.each([
		['a smaller fall', pair(3, 2.71)],
		['a rise', pair(2.74, 3.39)],
		['no warmth before', pair(-0.2, -1)],
		['one month alone', pair(3, 2).slice(1)]
	])('is not said of %s', (_, months) => {
		expect(said(months)).not.toContain('eased');
	});

	it('is not said where the warmth was not said to have built up', () => {
		const months = pair(3.39, 2.74);
		months[0].peak = [250, 150, 4.5];
		expect(said(months)).not.toContain('eased');
	});
});

it('writes a longitude east and west', () => {
	expect([171.5, 180, 224.5].map(longitude)).toEqual(['171.5° E', '180°', '135.5° W']);
});

it('places the box from 131° E to 80° W and 0 to 400 m', () => {
	expect([across(131), across(280), down(0), down(400)]).toEqual([0, 100, 0, 100]);
});

it('calls the data late nineteen days after the month that should follow', () => {
	expect(late('1984-11', Date.parse('1985-01-18T12:00:00Z'))).toBe(false);
	expect(late('1984-11', Date.parse('1985-01-20T12:00:00Z'))).toBe(true);
	expect(late('1984-12', Date.parse('1985-02-10T00:00:00Z'))).toBe(false);
});

it('says the year on the first small picture and on January', () => {
	const { months } = data();
	expect([0, 1, 2].map((k) => shortMonth(months, k))).toEqual(['Dec 1983', 'Jan 1984', 'Feb']);
});

it('draws its contours at values the key names, the highest the boldest', () => {
	expect(CONTOURS.map(([at]) => at)).toEqual([-4, 4, 7, 10]);
	const [, strength, half] = CONTOURS.at(-1)!;
	expect(strength).toBe(1);
	expect(half).toBeGreaterThan(CONTOURS[0][2]);
});

describe('the painted cut', () => {
	it('fills an empty cell from its neighbour and reads a byte as degrees', () => {
		expect([...values(Uint8Array.of(ZERO + 8, 0, 0, ZERO - 16), 2, 2)]).toEqual([1, 1, 1, -2]);
	});

	it('holds its colours at both ends', () => {
		expect(colour(-20)).toEqual(colour(-7));
		expect(colour(20)).toEqual(colour(13.5));
	});

	it('paints the warm patch of a month where the frame holds it', () => {
		const { grid, months } = data();
		const frame = underFrames().subarray(11 * grid.depth.length * grid.lon.length);
		const pixels = cut(frame, grid, 149, 100);
		const [lon, depth] = months[11].peak;
		const at = (x: number, y: number) => pixels[(Math.round(y) * 149 + Math.round(x)) * 4];
		expect(at(lon - 131, down(depth))).toBeGreaterThan(at(5, 90) + 100);
	});
});

describe('the tab and its page', () => {
	const tabs = (underWay: boolean, served = true) =>
		render(NinoYear, {
			props: {
				data: { ...pulseBundle(underWay), 'sea-under': served || undefined } as unknown as PulseData
			}
		}).body;

	it('has the tab only while the section is El Niño’s year', () => {
		expect(tabs(true)).toContain('Under the surface');
		expect(tabs(false)).not.toContain('Under the surface');
	});

	it('has no tab where the day’s bundle does not say the cut is served', () => {
		expect(tabs(true, false)).not.toContain('Under the surface');
	});

	const evidence = {
		dataset_doi: '10.0/made-up',
		credit_text: 'A made-up citation.'
	} as EvidenceRecord;
	const body = render(UnderView, { props: { data: data(), frames: underFrames(), evidence } }).body;

	it('prints the citation the provider asks for, with its link', () => {
		expect(body).toMatch(/href="https:\/\/doi.org\/10.0\/made-up"[^>]*>A made-up citation\.</);
	});

	it('keys both lines and announces the chosen month', () => {
		expect(body).toContain('edge of the warm water');
		expect(body).toContain('where it usually lies');
		expect(body).toMatch(/aria-live="polite">November 1984: /);
	});

	it('opens on the newest month, with a picture to press for each of the twelve', () => {
		expect(body).toContain('November 1984');
		expect(body.match(/aria-pressed="/g)).toHaveLength(12);
		expect(body).toMatch(/aria-pressed="true"[^>]*aria-label="November 1984"/);
		expect(body).toMatch(/aria-label="December 1983"/);
	});

	it('offers nothing that moves before the browser says motion is welcome', () => {
		expect(body).not.toContain('Play the months');
	});

	it('has its words for a reader who does not see the drawing, and its source', () => {
		expect(body).toContain('furthest from its usual in each month');
		expect(body).toContain('Depths are hugely exaggerated');
		expect(body).toContain('New Guinea');
		expect(body).toContain('1971 to 1980');
		expect(body).toContain('https://www.pmel.noaa.gov/elnino/what-is-el-nino');
	});
});
