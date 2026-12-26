import { beforeAll, describe, expect, it } from 'vitest';
import { decode, type DayData } from './decode';
import { fixture } from './fixture';
import { paint, type Pixels } from './paint';
import { colourAt, SCALES } from './ramps';

let day: DayData;
beforeAll(async () => {
	day = await decode(fixture());
});

// Rows from the north, columns eastward from 180 degrees west.
function pixel(image: Pixels, x: number, y: number): number[] {
	const i = (y * image.width + x) * 4;
	return [...image.data.slice(i, i + 4)];
}

describe('paint', () => {
	it('draws the whole world north up from 180 degrees west', () => {
		const image = paint(day, 'sst');

		expect([image.width, image.height, image.data.length]).toEqual([1440, 720, 1440 * 720 * 4]);
		const colour = (value: number) => [...colourAt(SCALES.sst, value), 255];
		expect(pixel(image, 720, 0)).toEqual(colour(1.03));
		expect(pixel(image, 719, 719)).toEqual(colour(1.02));
		expect(pixel(image, 1439, 359)).toEqual(colour(1.05));
		expect(pixel(image, 0, 359)).toEqual(colour(1.06));
		expect(pixel(image, 720, 359)).toEqual(colour(-1.8));
		expect(pixel(image, 719, 359)).toEqual(colour(31.5));
	});

	it('paints each stop of the legend as the legend has it', () => {
		for (const scale of Object.values(SCALES)) {
			for (const [value, hex] of scale.stops) {
				const one = {
					...day,
					cols: 1,
					rows: 1,
					sst: Int16Array.of(Math.round(value * 100)),
					anom: Int16Array.of(Math.round(value * 100)),
					mask: Uint8Array.of(0)
				};
				const got = pixel(paint(one, scale.variable), 0, 0);
				const want = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));

				// A stop between two hundredths is off by a shade at most.
				got.slice(0, 3).forEach((v, i) => expect(Math.abs(v - want[i])).toBeLessThanOrEqual(1));
			}
		}
	});

	// Cell (row 150, column 250) is land, (400, 501) is sea with no difference.
	const land = [(250 + 720) % 1440, 719 - 150] as const;
	const gap = [(501 + 720) % 1440, 719 - 400] as const;

	it('leaves land and missing cells transparent', () => {
		const image = paint(day, 'anom');

		expect(pixel(image, ...land)[3]).toBe(0);
		expect(pixel(image, ...gap)[3]).toBe(0);
		expect(pixel(paint(day, 'sst'), ...gap)[3]).toBe(255);
	});

	it('paints land from the mask when asked, and still no missing sea cell', () => {
		const image = paint(day, 'anom', { land: '#3a4a55' });

		expect(pixel(image, ...land)).toEqual([0x3a, 0x4a, 0x55, 255]);
		expect(pixel(image, ...gap)[3]).toBe(0);
	});
});
