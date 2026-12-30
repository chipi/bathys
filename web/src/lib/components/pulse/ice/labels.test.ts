import { describe, expect, it } from 'vitest';
import { labelWidth, placeLabels, type Wanted } from './labels.ts';

const frame = { width: 1024, height: 680 };
const display = { x: 620, y: 22, r: 992, b: 545 };
const sea = (at: [number, number], label: [number, number], key = 'a'): Wanted => ({
	key,
	at,
	label,
	width: 180
});

describe('the names on the map', () => {
	it('stand where they are drawn when there is room', () => {
		expect(placeLabels(frame, [display], [sea([500, 300], [100, 400])])[0].label).toEqual([
			100, 400
		]);
	});

	it('move clear of the display and stay in the frame', () => {
		const placed = placeLabels(frame, [display], [sea([500, 360], [700, 420])]);
		const [x, y] = placed[0].label;
		expect(x >= 8 && x + 180 <= display.x).toBe(true);
		expect(y - 30 >= 8 && y + 20 <= 672).toBe(true);
	});

	it('do not lie on each other', () => {
		const two = [sea([300, 300], [100, 400]), sea([320, 300], [100, 400], 'b')];
		const [a, b] = placeLabels(frame, [], two);
		expect(
			Math.abs(a.label[1] - b.label[1]) >= 50 || Math.abs(a.label[0] - b.label[0]) >= 180
		).toBe(true);
	});

	it('are left out where the sea is not seen or no room is left', () => {
		expect(placeLabels(frame, [display], [sea([700, 300], [100, 400])])).toEqual([]);
		expect(placeLabels(frame, [display], [sea([500, 900], [100, 400])])).toEqual([]);
		expect(placeLabels({ width: 200, height: 60 }, [], [sea([100, 30], [10, 40])])).toEqual([]);
	});

	it('take the room of the longer of their two lines', () => {
		expect(labelWidth('Bellingshausen and Amundsen seas', 'half their usual ice')).toBeGreaterThan(
			220
		);
		expect(labelWidth('Kara Sea', 'its usual ice')).toBe(178);
	});
});
