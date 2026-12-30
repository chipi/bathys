import { describe, expect, it } from 'vitest';
import {
	calledOut,
	fractionWords,
	headline,
	largerThan,
	seaWords,
	shareOfUsual,
	signed,
	yearsTitle,
	type PoleData,
	type Rank,
	type SeaYear
} from './ice.ts';
import { fieldsOf, place } from './paint.ts';

const rank = (least: number, most: number, tied = false): Rank => ({
	of: 47,
	'from-least': least,
	'from-most': most,
	tied,
	least: []
});
const pole = (share: number, held = rank(10, 38), history = {}): PoleData => ({
	extent: 10 * share,
	usual: 10,
	beyond: 0,
	rank: held,
	history: { falling: false, 'under-since': null, 'under-years': 0, ...history },
	minima: [],
	'lowest-summer': null,
	years: { days: [], lines: {}, end: [1, 1] },
	'usual-line': [],
	seas: {}
});
const day = '29 December';

describe('the headline', () => {
	it('speaks of the record only at the top or the foot of it', () => {
		expect(headline('N', pole(0.88, rank(1, 47)), day)).toBe(
			'Less Arctic ice than on any 29 December on record.'
		);
		expect(headline('N', pole(0.88, rank(1, 46, true)), day)).toBe(
			'As little Arctic ice as on the lowest 29 December on record.'
		);
		expect(headline('S', pole(1.2, rank(47, 1)), day)).toBe(
			'More Antarctic ice than on any 29 December on record.'
		);
		expect(headline('S', pole(1.2, rank(46, 1, true)), day)).toBe(
			'As much Antarctic ice as on the highest 29 December on record.'
		);
	});

	it('counts the second and third lowest, and only where the ice is under its usual', () => {
		expect(headline('N', pole(0.9, rank(2, 46)), day)).toBe(
			'Second least Arctic ice on any 29 December on record.'
		);
		expect(headline('N', pole(0.9, rank(3, 45)), day)).toBe(
			'Third least Arctic ice on any 29 December on record.'
		);
		expect(headline('N', pole(1.0, rank(3, 45)), day)).not.toContain('least');
		expect(headline('N', pole(0.9, rank(4, 44)), day)).not.toContain('record');
	});

	it('says how much is missing, over, or that little is', () => {
		expect(headline('S', pole(0.787), day)).toBe(
			'Antarctica is missing a fifth of its usual sea ice.'
		);
		expect(headline('N', pole(0.83), day)).toBe(
			'The Arctic is missing a sixth of its usual sea ice.'
		);
		expect(headline('N', pole(0.7), day)).toBe(
			'The Arctic is missing nearly a third of its usual sea ice.'
		);
		expect(headline('N', pole(0.86), day)).toBe(
			'The Arctic is missing nearly a sixth of its usual sea ice.'
		);
		expect(headline('N', pole(0.87), day)).toBe(
			'The Arctic is missing more than a tenth of its usual sea ice.'
		);
		expect(headline('S', pole(1.1), day)).toBe('Antarctica has a tenth more sea ice than usual.');
		for (const share of [0.96, 1, 1.04]) {
			expect(headline('S', pole(share), day)).toBe(
				'Antarctic sea ice is close to its usual for 29 December.'
			);
		}
	});

	it('never names a fraction further from the share than it says', () => {
		for (let share = 0.05; share <= 0.95; share += 0.001) {
			const words = fractionWords(share, 0.015);
			if (words.startsWith('nearly')) continue;
			const named = fractionWords(share, 0.015).replace('more than ', '');
			const value = {
				'a twentieth': 0.05,
				'a tenth': 0.1,
				'a sixth': 1 / 6,
				'a fifth': 0.2,
				'a quarter': 0.25,
				'a third': 1 / 3,
				'two fifths': 0.4,
				half: 0.5,
				'three fifths': 0.6,
				'two thirds': 2 / 3,
				'three quarters': 0.75,
				'four fifths': 0.8,
				'nine tenths': 0.9
			}[named]!;
			if (words.startsWith('more than')) expect(share).toBeGreaterThan(value);
			else expect(Math.abs(share - value)).toBeLessThanOrEqual(0.015);
		}
	});
});

describe('the heading over the years', () => {
	const falling = { falling: true, 'under-since': 2016, 'under-years': 10 };

	it('says decade by decade only of the Arctic, and only where each decade fell', () => {
		expect(yearsTitle('N', pole(0.9, rank(5, 43), falling))).toBe('Less ice, decade by decade');
		expect(yearsTitle('S', pole(0.9, rank(5, 43), falling))).toBe('Little ice since 2016');
	});

	it('says little ice since a year only after five years under the usual', () => {
		const four = { 'under-since': 2022, 'under-years': 4 };
		expect(yearsTitle('S', pole(0.9, rank(5, 43), four))).toBe('The ice, year by year');
		expect(yearsTitle('N', pole(0.9))).toBe('The ice, year by year');
		const ten = { 'under-since': 2016, 'under-years': 10 };
		expect(yearsTitle('S', pole(1.02, rank(30, 18), ten))).toBe('The ice, year by year');
	});
});

const sea = (now: number, usual: number): SeaYear => ({
	first: '2026-01-01',
	days: [1],
	now: [now],
	usual: [usual],
	'largest-usual': usual
});

describe('a sea in words', () => {
	it('names its share of the usual', () => {
		expect(seaWords('barents', 0.161)).toBe('a sixth of its usual ice');
		expect(seaWords('hudson', 0.678)).toBe('two thirds of its usual ice');
		expect(seaWords('bellingshausen', 0.495)).toBe('half their usual ice');
		expect(seaWords('weddell', 0.804)).toBe('four fifths of its usual ice');
		expect(seaWords('kara', 0.01)).toBe('almost none of its usual ice');
		expect(seaWords('kara', 1.0)).toBe('its usual ice');
		expect(seaWords('kara', 1.2)).toBe('20% more than its usual ice');
	});

	it('gives no share where there is hardly a usual, and names no such sea', () => {
		expect(shareOfUsual(sea(0.01, 0.01))).toBeNull();
		const held = {
			...pole(1),
			seas: {
				barents: sea(0.1, 0.6),
				kara: sea(0.0, 0.1),
				hudson: sea(0.8, 1.2),
				baffin: sea(0.9, 1)
			}
		};
		expect(calledOut(held).map((one) => one.key)).toEqual(['barents', 'hudson']);
	});
});

it('compares an area only with a country smaller than it', () => {
	expect(largerThan(1.57)).toBe(': an area larger than Peru');
	expect(largerThan(1.2)).toBe(': an area larger than Egypt');
	expect(largerThan(0.2)).toBe('');
});

it('signs a difference with a true minus', () => {
	expect(signed(-1.566)).toBe('−1.57');
	expect(signed(0.4)).toBe('+0.40');
});

it('reads the Arctic’s four fields first, then the other pole’s', () => {
	const grid = { columns: 2, rows: 1, x0: 0, y0: 0, cell: 25 };
	const bytes = Uint8Array.from({ length: 16 }, (_, i) => i);
	const south = fieldsOf(bytes, { N: grid, S: grid }, 'S');
	expect(south.map((field) => [...field])).toEqual([
		[8, 9],
		[10, 11],
		[12, 13],
		[14, 15]
	]);
	expect(place('N', 0, 0)).toEqual([575, 305]);
});
