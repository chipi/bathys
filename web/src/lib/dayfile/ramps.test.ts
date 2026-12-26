import { describe, expect, it } from 'vitest';
import { colourAt, gradient, SCALES, type Scale } from './ramps';

type Triple = [number, number, number];

// Machado, Oliveira and Fernandes (2009), severity 1, on linear RGB.
const VISION: Record<string, Triple[]> = {
	normal: [
		[1, 0, 0],
		[0, 1, 0],
		[0, 0, 1]
	],
	protan: [
		[0.152286, 1.052583, -0.204868],
		[0.114503, 0.786281, 0.099216],
		[-0.003882, -0.048116, 1.051998]
	],
	deutan: [
		[0.367322, 0.860646, -0.227968],
		[0.280085, 0.672501, 0.047413],
		[-0.01182, 0.04294, 0.968881]
	],
	tritan: [
		[1.255528, -0.076749, -0.178779],
		[-0.078411, 0.930809, 0.147602],
		[0.004733, 0.691367, 0.3039]
	]
};

function lab(rgb: readonly number[], matrix: Triple[]): Triple {
	const linear = rgb.map((v) => {
		const c = v / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	const [r, g, b] = matrix.map((row) =>
		Math.min(1, Math.max(0, row[0] * linear[0] + row[1] * linear[1] + row[2] * linear[2]))
	);
	const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
	const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
	const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
	const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
	return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

function samples(scale: Scale, from: number, to: number): number[] {
	return Array.from({ length: 23 }, (_, i) => from + ((to - from) * i) / 22);
}

const lightness = (scale: Scale, values: number[], matrix: Triple[]) =>
	values.map((v) => lab(colourAt(scale, v), matrix)[0]);

const rising = (values: number[]) => values.every((v, i) => i === 0 || v > values[i - 1]);

describe('the scales', () => {
	it.each(Object.values(SCALES))('$title has stops in order from end to end', (scale) => {
		const values = scale.stops.map(([value]) => value);

		expect(rising(values)).toBe(true);
		expect([values[0], values.at(-1)]).toEqual(scale.range);
	});

	it('name the measure, the years of normal and what the clipped ends mean', () => {
		expect(SCALES.sst.range).toEqual([-2, 32]);
		expect(SCALES.anom.range).toEqual([-5, 5]);
		expect(SCALES.anom.title).toContain('1971-2000');
		expect(SCALES.anom.ticks.map((t) => t.label)).toEqual(['-5 or less', '0', '+5 or more']);
		expect(SCALES.sst.ticks.map((t) => t.label)).toEqual(['-2 or less', '15', '32 or more']);
		expect(SCALES.sst.colourCredit).toContain('cmocean');
		expect(SCALES.anom.colourCredit).toContain('ColorBrewer');
	});

	it('draw the legend bar from the stops the map is painted with', () => {
		for (const scale of Object.values(SCALES)) {
			const parts = [...gradient(scale).matchAll(/(#[0-9a-f]{6}) ([\d.]+)%/g)];
			const [min, max] = scale.range;

			expect(parts.map((p) => p[1])).toEqual(scale.stops.map(([, hex]) => hex));
			parts.forEach((p, i) => {
				expect(Number(p[2])).toBeCloseTo(((scale.stops[i][0] - min) / (max - min)) * 100, 2);
			});
		}
	});

	it('clip at both ends', () => {
		expect(colourAt(SCALES.anom, -40)).toEqual(colourAt(SCALES.anom, -5));
		expect(colourAt(SCALES.anom, 40)).toEqual(colourAt(SCALES.anom, 5));
	});
});

describe.each(Object.entries(VISION))('seen with %s vision', (_, matrix) => {
	it('temperature gets lighter all the way up', () => {
		const light = lightness(SCALES.sst, samples(SCALES.sst, -2, 32), matrix);

		expect(rising(light)).toBe(true);
	});

	it('the difference darkens on both sides of a light middle', () => {
		const { anom } = SCALES;

		expect(rising(lightness(anom, samples(anom, -5, -0.3), matrix))).toBe(true);
		expect(rising(lightness(anom, samples(anom, 5, 0.3), matrix))).toBe(true);
		expect(lab(colourAt(anom, 0), matrix)[0]).toBeGreaterThan(80);
	});

	it('the difference keeps colder and warmer apart', () => {
		for (const degrees of [1, 2, 3, 4, 5]) {
			const cold = lab(colourAt(SCALES.anom, -degrees), matrix);
			const warm = lab(colourAt(SCALES.anom, degrees), matrix);

			expect(Math.hypot(...cold.map((v, i) => v - warm[i]))).toBeGreaterThan(20);
		}
	});
});
