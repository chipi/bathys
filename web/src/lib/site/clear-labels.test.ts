import { describe, expect, it } from 'vitest';
import { clearOf, type Box } from './clear-labels.ts';

const view = { left: 0, top: 0, right: 300, bottom: 300 };
const box = (left: number, top: number, width = 80, height = 20): Box => ({
	left,
	top,
	right: left + width,
	bottom: top + height
});

describe('names over a view', () => {
	it('stay where nothing lies under them', () => {
		expect(clearOf([box(10, 200)], [box(0, 0, 300, 50)], view)).toEqual([0]);
	});

	it('move clear of a button, the shorter way', () => {
		expect(clearOf([box(10, 40)], [box(0, 0, 300, 50)], view)).toEqual([14]);
	});

	it('keep off each other', () => {
		const [first, second] = clearOf([box(10, 100), box(20, 105)], [], view);
		expect(first).toBe(0);
		expect(second).toBe(19);
	});

	it('are left out where there is no room', () => {
		expect(clearOf([box(10, 100)], [box(0, 0, 300, 300)], view)).toEqual([null]);
	});
});
