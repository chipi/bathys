import { beforeAll, describe, expect, it } from 'vitest';
import { cellAt } from './cell';
import { decode, MISSING, type DayData } from './decode';
import { fixture } from './fixture';
import { paint } from './paint';
import { readValid } from './valid';

const COLS = 1440;
const at = (row: number, col: number) => row * COLS + col;
// The made-up day holds an anomaly of 200 degrees at row 500, column 100: no file may hold one.
const LAT = -89.875 + 500 * 0.25;
const LON = 0.125 + 100 * 0.25;

let day: DayData;
beforeAll(async () => {
	day = await decode(fixture());
});

describe('a value outside the range its file declares valid', () => {
	it('is read as missing, and the day as decoded stays as it was', () => {
		const read = readValid(day);

		expect(read.anom[at(500, 100)]).toBe(MISSING);
		expect(read.anom[at(500, 101)]).toBe(MISSING);
		expect(day.anom[at(500, 100)]).toBe(20000);
		expect(read.sst[at(360, 1439)]).toBe(3150);
	});

	it('is told apart from a value that is only missing', () => {
		const read = readValid(day);

		expect(cellAt(read, LAT, LON)).toMatchObject({ anom: null, outOfRange: { anom: true } });
		expect(cellAt(read, 10.1, 125.4).outOfRange).toBeUndefined();
		expect(cellAt(read, 10.1, 125.4).anom).toBeNull();
	});

	it('is left empty on the drawn world', () => {
		const { data } = paint(readValid(day), 'anom');
		// North up, from 180 degrees west.
		const pixel = 4 * ((day.rows - 1 - 500) * COLS + ((100 + COLS / 2) % COLS));

		expect(data[pixel + 3]).toBe(0);
		expect(paint(day, 'anom').data[pixel + 3]).toBe(255);
	});
});
