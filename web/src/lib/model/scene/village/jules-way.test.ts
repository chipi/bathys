import { expect, it } from 'vitest';
import { DASH, julesAt, YAWN, yawnAt } from './jules-way.ts';

const home: [number, number, number] = [1, -3, 2];
const from = (clock: number) =>
	Math.hypot(julesAt(home, 1.25, clock).at[0] - 1, julesAt(home, 1.25, clock).at[2] - 2);

it('hangs near one place', () => {
	expect(from(5)).toBeLessThan(0.1);
	expect(julesAt(home, 1.25, 5).effort).toBe(0);
});

it('dashes once in a while and comes back', () => {
	expect(from(DASH.first + DASH.lasts)).toBeGreaterThan(1.1);
	expect(from(DASH.first + DASH.lasts + DASH.back + 1)).toBeLessThan(0.1);
	expect(from(DASH.first + DASH.every + DASH.lasts)).toBeGreaterThan(1.1);
});

it('never jumps', () => {
	for (let t = 0; t < 120; t += 1 / 30)
		expect(Math.abs(from(t + 1 / 30) - from(t))).toBeLessThan(0.2);
});

it('stands still with reduced motion', () => {
	expect(julesAt(home, 1.25, 20, true)).toEqual({ at: home, pitch: 0.06, effort: 0 });
});

it('yawns soon, then now and then, and wide', () => {
	expect(yawnAt(0)).toBe(0);
	expect(yawnAt(YAWN.first + YAWN.lasts / 2)).toBeCloseTo(0.4);
	expect(yawnAt(YAWN.first + YAWN.lasts + 5)).toBe(0);
	expect(yawnAt(YAWN.first + YAWN.every + YAWN.lasts / 2)).toBeCloseTo(0.4);
});
