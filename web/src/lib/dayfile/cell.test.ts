import { beforeAll, describe, expect, it } from 'vitest';
import { cellAt } from './cell';
import { decode, type DayData } from './decode';
import { fixture } from './fixture';

let day: DayData;
beforeAll(async () => {
	day = await decode(fixture());
});

describe('cellAt', () => {
	it('reads the four corners of the world', () => {
		expect(cellAt(day, -90, 0)).toMatchObject({ lat: -89.875, lon: 0.125, sst: 1.01 });
		expect(cellAt(day, -90, -0.01)).toMatchObject({ lat: -89.875, lon: -0.125, sst: 1.02 });
		expect(cellAt(day, 90, 0)).toMatchObject({ lat: 89.875, lon: 0.125, sst: 1.03 });
		expect(cellAt(day, 90, 359.99)).toMatchObject({ lat: 89.875, lon: -0.125, sst: 1.04 });
	});

	it('crosses the antimeridian, whichever way the longitude is written', () => {
		for (const lon of [179.9, -180.1]) {
			expect(cellAt(day, 0.1, lon)).toMatchObject({ lon: 179.875, sst: 1.05, anom: -6.5 });
		}
		for (const lon of [180, -180, -179.9, 540]) {
			expect(cellAt(day, 0.1, lon)).toMatchObject({ lon: -179.875, sst: 1.06, anom: 7 });
		}
	});

	it('gives the same cell at 0 and at 360', () => {
		expect(cellAt(day, 0.1, 360)).toEqual(cellAt(day, 0.1, 0));
		expect(cellAt(day, 0.1, -1e-15).sst).not.toBeNull();
	});

	it('tells land, a missing value and ice apart', () => {
		expect(cellAt(day, -52.4, 62.6)).toEqual({
			lat: -52.375,
			lon: 62.625,
			sst: null,
			anom: null,
			err: null,
			ice: null,
			land: true
		});
		expect(cellAt(day, 10.1, 125.1)).toMatchObject({ land: false, sst: 10, err: null, ice: 0 });
		expect(cellAt(day, 10.1, 125.4)).toMatchObject({ land: false, anom: null, err: 0.25 });
		expect(cellAt(day, 87.6, 0.1)).toMatchObject({ land: false, ice: 57 });
	});
});
