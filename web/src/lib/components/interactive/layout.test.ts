import { describe, expect, it } from 'vitest';
import {
	bandHeight,
	boxes,
	depthAt,
	isPale,
	labelHeight,
	lines,
	place,
	positionOf,
	type BandInput,
	type Label
} from './layout';
import type { Layout } from './types';

const item = (depth: number, name = `Thing at ${depth}`): Label & { depth: number } => ({
	depth,
	name,
	line: `seen at ${depth} m, and said again at some length so that it wraps`
});

// Crowded at the top and at the foot, as a real column is.
const things = [
	...[10, 10, 13, 19, 27, 30, 30, 30, 30, 50, 52, 60, 73].map((d) => item(d)),
	...[600, 600, 1000, 1000, 6000, 6500, 6500, 10900, 10910, 10920].map((d) => item(d))
];
const bands: BandInput[] = [
	{ type: 'zone', depth: 200, text: 'A made-up zone begins.', tighter: 'Tighter from here.' },
	{ type: 'fact', depth: 30, text: 'A made-up fact at a crowded depth.' },
	{ type: 'scale', depth: 8300, text: 'Tighter from here.' }
];

const LAYOUTS: Layout[] = ['narrow', 'wide'];

describe.each(LAYOUTS)('the %s column', (layout) => {
	const laid = place(boxes(things, bands, layout), 10935);
	const stood = laid.items.map((placed, k) => ({
		...placed,
		bottom: placed.top + labelHeight(things[k], layout)
	}));

	it('lays no label over another on its side', () => {
		for (const side of [1, -1]) {
			const column = stood.filter((box) => box.side === side).sort((a, b) => a.top - b.top);
			column.slice(1).forEach((box, k) => expect(box.top).toBeGreaterThan(column[k].bottom));
		}
	});

	it('keeps every label and band inside the water', () => {
		for (const box of stood) {
			expect(box.top).toBeGreaterThanOrEqual(0);
			expect(box.bottom).toBeLessThanOrEqual(laid.stage.height);
		}
		for (const band of laid.bands) expect(band.top).toBeLessThan(laid.stage.height);
	});

	it('lays no band of a zone or a change of scale over a deeper mark', () => {
		bands.forEach((band, k) => {
			if (band.type === 'fact') return;
			const foot = laid.bands[k].top + bandHeight(band, layout);
			things.forEach((thing, i) => {
				if (thing.depth > band.depth) expect(laid.items[i].y).toBeGreaterThan(foot);
			});
		});
	});

	it('marks a deeper thing no higher, and the floor at the foot', () => {
		const marks = laid.items.map((placed) => placed.y);
		expect(marks).toEqual([...marks].sort((a, b) => a - b));
		expect(positionOf(10935, laid.stage.points)).toBe(laid.stage.height);
	});

	it('reads a depth back from a position', () => {
		for (const depth of [0, 50, 200, 1000, 4000, 10935]) {
			const found = depthAt(positionOf(depth, laid.stage.points), laid.stage.points);
			expect(Math.abs(found - depth)).toBeLessThan(10);
		}
	});
});

describe('a label taller than its estimate', () => {
	it('pushes what is under it down, and nothing lies over anything', () => {
		const made = boxes(things, bands, 'narrow');
		made.items.forEach((item) => (item.height *= 2));
		const laid = place(made, 10935);
		for (const side of [1, -1]) {
			const column = laid.items.filter((box) => box.side === side).sort((a, b) => a.top - b.top);
			column
				.slice(1)
				.forEach((box, k) => expect(box.top).toBeGreaterThan(column[k].top + column[k].height));
		}
		expect(laid.stage.height).toBeGreaterThanOrEqual(
			Math.max(...laid.items.map((box) => box.top + box.height))
		);
	});
});

describe('a label', () => {
	it('takes more lines as it has more words, and breaks one long word', () => {
		expect(lines('one', 12, 120)).toBe(1);
		expect(lines('one two three four five six seven eight', 12, 120)).toBeGreaterThan(1);
		expect(lines('x'.repeat(100), 12, 120)).toBeGreaterThan(4);
	});

	it('is in pale ink on dark water only', () => {
		expect([0, 200, 1000].map(isPale)).toEqual([false, false, false]);
		expect([2000, 6000, 10935].map(isPale)).toEqual([true, true, true]);
	});
});
