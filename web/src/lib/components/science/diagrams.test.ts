import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import ColumnsDiagram from './ColumnsDiagram.svelte';
import CurvesDiagram from './CurvesDiagram.svelte';
import { depthWhere, left, WATERS } from './fade.ts';
import LampsDiagram from './LampsDiagram.svelte';
import { ASIDE, BESIDE, clip, inside, type Point, SUBJECT } from './lamps.ts';
import LayersDiagram from './LayersDiagram.svelte';
import Part from './Part.svelte';
import { series } from './profile.ts';
import { across, HALF, refracted } from './snell.ts';
import type { PartView } from './types.ts';
import WindowDiagram from './WindowDiagram.svelte';

const props = { alt: 'What it is.', caption: 'A caption.' };
const byPlace = {
	head: ['Place', 'Month', 'At the surface', 'At 50 m'],
	rows: [
		['A water (1°N, 2°E)', 'March', '21.0 °C', '20.0 °C'],
		['The same place', 'September', '24.5 °C', '−1.5 °C']
	]
};
const byDepth = {
	head: ['Depth', 'Warm', 'Cold'],
	rows: [
		['Surface', '22.0 °C', '−1.0 °C'],
		['1,000 m', '6.0 °C', '0.5 °C'],
		['4,000 m', '2.0 °C', '−0.4 °C']
	]
};

const label = (html: string) => html.match(/aria-label="([^"]*What it is\.[^"]*)"/)![1];
const count = (html: string, mark: RegExp) => [...html.matchAll(mark)].length;
const still = (html: string) => expect(html).not.toMatch(/<animate|animation|transition/);

describe('Snell’s window', () => {
	it('follows from the refractive index', () => {
		expect(HALF).toBeCloseTo(48.27, 2);
		expect(refracted(90)).toBeCloseTo(0, 10);
		expect(refracted(30)).toBeCloseTo(40.26, 2);
		expect(refracted(60)).toBeCloseTo(21.91, 2);
		expect(across(10)).toBeCloseTo(22.42, 2);
	});

	it('draws a ray from each side for each height, and says the angles', () => {
		const html = render(WindowDiagram, { props }).body;

		expect(count(html, /data-ray=/g)).toBe(7);
		expect(label(html)).toContain('refractive index of 1.34');
		expect(label(html)).toContain('about 97 degrees');
		expect(label(html)).toContain('2.2 times');
		expect(label(html)).toContain('0, 30, 60, 90 degrees');
		expect(label(html)).toContain('48.3, 40.3, 21.9, 0 degrees');
		expect(html).toContain('A caption.');
		still(html);
	});
});

describe('the fading of blue light', () => {
	it('decays by each water’s coefficient', () => {
		const ends = WATERS.map((w) => depthWhere(w.k, 0.01));

		expect(ends[0]).toBeCloseTo(250.28, 2);
		expect(ends[1]).toBeCloseTo(39.7, 2);
		expect(ends[2]).toBeCloseTo(27.09, 2);
		expect(left(0.0184, 0)).toBe(1);
		expect(left(0.116, ends[1])).toBeCloseTo(0.01, 10);
	});

	it('draws three lines and states where each ends', () => {
		const html = render(CurvesDiagram, { props }).body;

		expect(count(html, /data-curve=/g)).toBe(3);
		expect(label(html)).toContain('blue light only, at 475 nm');
		expect(label(html)).toContain('Open ocean type I: 83% is left at 10 m and 1% at 250 m.');
		expect(label(html)).toContain('Open ocean type III: 31% is left at 10 m and 1% at 40 m.');
		expect(label(html)).toContain('Coastal type 1: 18% is left at 10 m and 1% at 27 m.');
		still(html);
	});
});

describe('the lamp and the lens', () => {
	it('shares between two shapes only what lies in both', () => {
		const square = (at: number): Point[] => [
			[at, at],
			[at + 2, at],
			[at + 2, at + 2],
			[at, at + 2]
		];
		const both = clip(square(0), square(1));

		expect(inside([1.5, 1.5], both)).toBe(true);
		expect(inside([0.5, 0.5], both)).toBe(false);
		expect(inside([2.5, 2.5], both)).toBe(false);
	});

	it('begins the overlap at the lens, or farther out with the lamp to the side', () => {
		expect(BESIDE.from).toBeLessThan(SUBJECT * 0.1);
		expect(ASIDE.from).toBeGreaterThan(SUBJECT * 0.3);
	});

	it('brightens only the specks that are both lit and seen', () => {
		const near = (from: typeof BESIDE) =>
			from.specks.filter((s) => s.bright && s.ahead < 50).length;

		for (const panel of [BESIDE, ASIDE]) {
			for (const s of panel.specks) {
				expect(s.bright).toBe(inside(s.at, panel.lit) && inside(s.at, panel.seen));
			}
		}
		expect(near(BESIDE)).toBeGreaterThan(0);
		expect(near(ASIDE)).toBe(0);
	});

	it('draws two overlaps and says it is not measured', () => {
		const html = render(LampsDiagram, { props }).body;

		expect(count(html, /data-overlap/g)).toBe(2);
		expect(label(html)).toContain('not measured and not to scale');
		still(html);
	});
});

describe('the temperature of a table', () => {
	it('reads places and months down the side', () => {
		const found = series(byPlace);

		expect(found.map((s) => [s.place, s.month])).toEqual([
			['A water (1°N, 2°E)', 'March'],
			['A water (1°N, 2°E)', 'September']
		]);
		expect(found[1].readings.map((r) => [r.depth, r.temperature])).toEqual([
			[0, 24.5],
			[50, -1.5]
		]);
	});

	it('reads depths down the side', () => {
		const found = series(byDepth);

		expect(found.map((s) => s.place)).toEqual(['Warm', 'Cold']);
		expect(found[1].readings.map((r) => [r.depth, r.temperature])).toEqual([
			[0, -1],
			[1000, 0.5],
			[4000, -0.4]
		]);
	});

	it('refuses a table it cannot read, and a part without one', () => {
		expect(() => series(null)).toThrow('needs a part with a table');
		expect(() => series({ head: ['Depth', 'A'], rows: [['10 m', 'about 3']] })).toThrow('about 3');
		expect(() => series({ head: ['Depth', 'A'], rows: [['deep', '3.0 °C']] })).toThrow('deep');
	});

	it('draws a line a place and month, a dot a figure, and states every figure', () => {
		const html = render(LayersDiagram, { props: { ...props, table: byPlace } }).body;

		expect(count(html, /data-series=/g)).toBe(2);
		expect(count(html, /data-reading=/g)).toBe(4);
		expect(label(html)).toContain('Drawn from the table');
		expect(label(html)).toContain('March: surface 21.0 °C, 50 m 20.0 °C.');
		expect(label(html)).toContain('September: surface 24.5 °C, 50 m −1.5 °C.');
		still(html);
	});

	it('reaches 4,000 m and holds water below zero', () => {
		const html = render(ColumnsDiagram, { props: { ...props, table: byDepth } }).body;

		expect(count(html, /data-series=/g)).toBe(2);
		expect(count(html, /data-reading=/g)).toBe(6);
		expect(label(html)).toContain('Cold: surface −1.0 °C, 1,000 m 0.5 °C, 4,000 m −0.4 °C.');
		// The axis starts left of nothing, so that water below zero stays inside it.
		const at = (stated: string) =>
			Number(new RegExp(`data-reading="${stated}" cx="([\\d.]+)"`).exec(html)![1]);
		expect(at('−1.0 °C')).toBeGreaterThan(50);
		expect(at('−1.0 °C')).toBeLessThan(at('0.5 °C'));
		still(html);
	});
});

describe('a part’s diagram', () => {
	const part = (figure: PartView['figure']): PartView => ({
		h: 'A part',
		ps: [],
		quote: null,
		quoteAfter: null,
		list: null,
		table: byDepth,
		figure
	});

	it.each(['window', 'curves', 'lamps', 'layers', 'columns'] as const)(
		'is %s where that is named, and no other',
		(type) => {
			const html = render(Part, { props: { part: part({ type, ...props }) } }).body;

			expect([...html.matchAll(/data-diagram="(\w+)"/g)].map((m) => m[1])).toEqual([type]);
		}
	);

	it('is not there where the part names none', () => {
		expect(render(Part, { props: { part: part(null) } }).body).not.toContain('data-diagram');
	});
});
