import { describe, expect, it } from 'vitest';
import { meets, parts, spot } from './spot.ts';

const room = { width: 400, height: 300 };
const size = { width: 100, height: 60 };

describe('where a reading stands', () => {
	it('is beside the line, on the side with room', () => {
		expect(spot(room, size, 50, 200, []).left).toBe(60);
		expect(spot(room, size, 380, 200, []).left).toBe(270);
	});

	it('moves off the words, and stays inside the drawing', () => {
		const words = [{ left: 0, top: 100, width: 400, height: 60 }];
		const found = spot(room, size, 50, 170, words);

		expect(meets({ ...found, ...size }, words[0])).toBe(false);
		expect(found.top).toBeGreaterThanOrEqual(0);
		expect(found.top + size.height).toBeLessThanOrEqual(room.height);
	});

	it('keeps to the part of the drawing the window shows', () => {
		const found = spot({ ...room, from: 150, to: 300 }, size, 50, 20, []);

		expect(found.top).toBe(150);
	});
});

describe('the upright line', () => {
	const word = (left: number, top: number) => ({ left, top, width: 80, height: 20 });

	it('is whole where it passes no word', () => {
		expect(parts(200, 100, [word(0, 40)])).toEqual([[0, 100]]);
	});

	it('leaves a gap for each word it would cross', () => {
		expect(parts(40, 100, [word(0, 80), word(0, 0)])).toEqual([[22, 78]]);
		expect(parts(40, 100, [word(0, 40)])).toEqual([
			[0, 38],
			[62, 100]
		]);
	});
});
