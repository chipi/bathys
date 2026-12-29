import { describe, expect, it } from 'vitest';
import { across, down, pixels } from './timemap';

describe('a map of weeks', () => {
	it('leaves the usual sea clear and colours the rest by its class', () => {
		const found = pixels(new Uint8Array([0, 1, 9]));

		expect([...found]).toEqual([0, 0, 0, 0, 95, 143, 181, 190, 150, 40, 31, 205]);
	});

	it('places a longitude and a latitude on the box', () => {
		const box = { west: -140, south: -22, east: -68, north: 12 };

		expect([across(box, -140), across(box, -104), down(box, 12), down(box, -5)]).toEqual([
			0, 50, 0, 50
		]);
	});
});
