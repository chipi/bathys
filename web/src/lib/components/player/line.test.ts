import { describe, expect, it } from 'vitest';
import { depthAt, downAt, nearest, path, type Profile } from './line.ts';

const DIVE: Profile = [
	[0, 0],
	[50, 100],
	[60, 100],
	[100, 0]
];

describe('the line of a player', () => {
	it('stands at the depth between its points, and level outside them', () => {
		expect(depthAt(DIVE, 25)).toBe(50);
		expect(depthAt(DIVE, 55)).toBe(100);
		expect(depthAt(DIVE, -5)).toBe(0);
		expect(depthAt(DIVE, 200)).toBe(0);
	});

	it('is level half way down where there is no depth', () => {
		expect(downAt(undefined, 10)).toBe(0.5);
		expect(downAt([[0, 0]], 10)).toBe(0.5);
		expect(path(undefined, 100, 100)).toBe('M0.0 50.00 L1000.0 50.00');
	});

	it('is drawn from the start to the time reached, through the points passed', () => {
		expect(path(DIVE, 100, 55)).toBe('M0.0 0.00 L500.0 100.00 L550.0 100.00');
		expect(path(DIVE, 100, 0)).toBe('M0.0 0.00 L0.0 0.00');
		expect(path(DIVE, 100, 400)).toBe('M0.0 0.00 L500.0 100.00 L600.0 100.00 L1000.0 0.00');
	});

	it('names the stop nearest a place along it', () => {
		expect(nearest([0, 10, 90], 100, 0.02)).toBe(0);
		expect(nearest([0, 10, 90], 100, 0.3)).toBe(1);
		expect(nearest([0, 10, 90], 100, 1)).toBe(2);
	});
});
