import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import LineChart from './LineChart.svelte';
import {
	dateSaid,
	figuresOf,
	keyTime,
	nearest,
	ticks,
	windowOf,
	within,
	type Point
} from './series.ts';

const rising: Point[] = Array.from({ length: 31 }, (_, i) => [
	1995.5 + i,
	i < 20 ? i : 20 + 3 * (i - 20)
]);

describe('the time a reader chooses', () => {
	it('ends with the newest moment held, also early in a January', () => {
		expect(windowOf('10', 1955, 2027.01)).toEqual([2017.01, 2027.01]);
		expect(windowOf('all', 1955, 2027.01)).toEqual([1955, 2027.01]);
		expect(windowOf('1993', 1955, 2026)[0]).toBe(1993);
	});

	it('leaves out what lies before it', () => {
		expect(within(rising, [2016, 2026])).toHaveLength(10);
	});
});

describe('the value at a moment', () => {
	it('is the nearest one, and none where the series is not there', () => {
		expect(nearest(rising, 1998.4, 0.6)).toEqual([1998.5, 3]);
		expect(nearest(rising, 1980, 0.6)).toBeNull();
	});

	it('is walked point by point by the arrow keys', () => {
		expect(keyTime(rising, 1998.5, 'ArrowLeft')).toBe(1997.5);
		expect(keyTime(rising, 1998.5, 'ArrowRight')).toBe(1999.5);
		expect(keyTime(rising, 1998.5, 'PageUp')).toBe(2008.5);
		expect(keyTime(rising, 2025.5, 'ArrowRight')).toBe(2025.5);
		expect(keyTime(rising, 1998.5, 'a')).toBeNull();
	});
});

describe('the figures of a stretch', () => {
	it('are its ends, its extremes, its pace and its fastest ten years', () => {
		const f = figuresOf(rising)!;

		expect([f.first[1], f.last[1], f.low[1], f.high[1]]).toEqual([0, 50, 0, 50]);
		expect(f.fastest).toMatchObject({ from: 2015.5, to: 2025.5, change: 30 });
		expect(f.decade).toBeGreaterThan(10);
	});

	it('name no fastest ten years where there is nothing to choose among', () => {
		expect(figuresOf(within(rising, [2016, 2026]))!.fastest).toBeNull();
		expect(figuresOf(rising.slice(0, 1))).toBeNull();
	});

	it('are drawn against round values', () => {
		expect(ticks(0, 11.4).map((t) => t.value)).toEqual([0, 5, 10]);
		expect(ticks(8.02, 8.14)[0].digits).toBe(2);
	});
});

describe('a moment in words', () => {
	it('is as fine as its source and no finer', () => {
		expect(dateSaid(1998.5, 'year')).toBe('1998');
		expect(dateSaid(1998.375, 'quarter')).toBe('April to June 1998');
		expect(dateSaid(2026.9423, 'day')).toBe('11 December 2026');
		expect(dateSaid(2024.969, 'month')).toBe('December 2024');
	});
});

describe('the chart', () => {
	it('is a slider with the value in words, and a filled one stands on its zero', () => {
		const html = render(LineChart, {
			props: {
				points: rising,
				span: [1995, 2026],
				domain: [0, 50],
				height: 100,
				label: 'Sea level',
				valuetext: '1998: 3 cm',
				zero: 0,
				colour: '#fff',
				onread: () => {}
			}
		}).body;

		expect(html).toMatch(/role="slider"[^>]*tabindex="0"/);
		expect(html).toContain('aria-valuetext="1998: 3 cm"');
		expect(html).toContain('class="zero');
	});
});

describe('the fastest ten years', () => {
	// Twelve points a year, so that a single one swings far from its year.
	const monthly: Point[] = Array.from({ length: 360 }, (_, i) => [
		1995 + i / 12,
		(i < 240 ? i / 120 : 2 + (i - 240) / 40) + (i % 12 === 0 ? 5 : 0)
	]);

	it('are chosen from year averages, not from single points', () => {
		const { fastest } = figuresOf(monthly)!;

		expect(fastest).toMatchObject({ from: 2014.5, to: 2024.5 });
		expect(fastest!.change).toBeLessThan(5);
	});

	it('are of the greatest fall where the whole falls', () => {
		const falling: Point[] = monthly.map(([t, v]) => [t, -v]);

		expect(figuresOf(falling)!.fastest!.change).toBeLessThan(0);
	});
});

describe('what the chart draws beside its line', () => {
	const points: Point[] = [
		[2020, 1],
		[2021, 2]
	];
	const draw = (extra: object) =>
		render(LineChart, {
			props: {
				points,
				span: [2020, 2021],
				domain: [0, 4],
				height: 100,
				label: 'A made-up series',
				valuetext: '2',
				colour: '#abc',
				onread: () => {},
				...extra
			}
		}).body;

	it('draws further lines, one dashed, and a band closed between its two lines', () => {
		const body = draw({
			more: [{ points, colour: '#123', dash: '2 3' }],
			band: { top: points, foot: points, colour: '#456' }
		});

		expect(body).toContain('stroke-dasharray="2 3"');
		expect(body).toMatch(/d="M[^"]+L[^"]+Z" fill="#456"/);
	});

	it('leaves its own line unstroked where the lines beside it say which days are firm', () => {
		expect(draw({ stroke: 'none' })).toMatch(/class="line[^"]*" d="M[^"]+" style="stroke: none;/);
	});
});
