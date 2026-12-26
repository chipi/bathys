import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { decode, LAND, MISSING } from './decode';
import { fixture } from './fixture';

const COLS = 1440;
const at = (row: number, col: number) => row * COLS + col;

describe('decode', () => {
	it('reads the day and the grid', async () => {
		const day = await decode(fixture());

		expect(day).toMatchObject({ day: '1999-03-04', cols: 1440, rows: 720, scale: 100 });
		expect([day.lat0, day.lon0, day.step]).toEqual([-89.875, 0.125, 0.25]);
		expect([day.sst.length, day.anom.length, day.err.length, day.mask.length]).toEqual(
			Array(4).fill(720 * COLS)
		);
	});

	it('reads the corners and both sides of the seam and of the antimeridian', async () => {
		const { sst } = await decode(fixture());

		const cells = [
			[0, 0],
			[0, 1439],
			[719, 0],
			[719, 1439],
			[360, 719],
			[360, 720],
			[360, 0],
			[360, 1439],
			[360, 1],
			[361, 0]
		];
		expect(cells.map(([row, col]) => sst[at(row, col)])).toEqual([
			101, 102, 103, 104, 105, 106, -180, 3150, 1000, 1000
		]);
	});

	it('follows a residual that wraps past int16', async () => {
		const { anom } = await decode(fixture());

		expect([
			anom[at(500, 100)],
			anom[at(500, 101)],
			anom[at(501, 100)],
			anom[at(501, 101)],
			anom[at(719, 1439)]
		]).toEqual([20000, -20000, -20000, 50, 50]);
	});

	it('tells land from a sea cell with no value', async () => {
		const day = await decode(fixture());

		for (const land of [at(150, 250), at(200, 0)]) {
			expect(day.mask[land]).toBe(LAND);
			expect([day.sst[land], day.anom[land], day.err[land]]).toEqual(Array(3).fill(MISSING));
		}
		expect([day.sst[at(400, 500)], day.err[at(400, 500)]]).toEqual([1000, MISSING]);
		expect([day.anom[at(400, 501)], day.err[at(400, 501)]]).toEqual([MISSING, 25]);
		expect(day.mask[at(400, 500)]).toBe(0);
		expect(day.mask[at(710, 0)]).toBe(57);
	});

	it('reads a file the server has already decompressed', async () => {
		const plain = new Uint8Array(gunzipSync(new Uint8Array(fixture()))).buffer;

		expect((await decode(plain)).sst).toEqual((await decode(fixture())).sst);
	});

	it('refuses another format, another version and a cut file', async () => {
		const plain = new Uint8Array(gunzipSync(new Uint8Array(fixture())));
		const other = plain.slice();
		other[4] = 2;

		await expect(decode(other.buffer)).rejects.toThrow('day file');
		await expect(decode(plain.slice(0, -1).buffer)).rejects.toThrow('day file');
		await expect(decode(new TextEncoder().encode('<!doctype html>').buffer)).rejects.toThrow(
			'day file'
		);
	});
});
