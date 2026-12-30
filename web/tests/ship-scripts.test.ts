// The maker's tools for a ship: the fairing of a hull from sections, and the camera of a photograph.
import { describe, expect, it } from 'vitest';
import { fitCamera, project, seenAt } from '../../scripts/ship/fit_camera.ts';
import { loft } from '../../scripts/ship/loft.ts';

const section = (half: number) => [
	[half, 3],
	[half * 0.9, 1],
	[0, 0]
];

describe('lofting a hull', () => {
	const stations = [0, 5, 10, 15].map((x) => ({ x, half: section(2 + x / 10 - (x * x) / 200) }));

	it('passes through every section it is given, a row to a station', () => {
		const { rows } = loft({ points: 5, stations });

		expect(rows).toHaveLength(4);
		expect(rows[1][0]).toEqual([5, 3, 2.375]);
		expect(rows[1].at(-1)).toEqual([5, 0, 0]);
	});

	it('says how far off it is where a section is left out', () => {
		const { left_out } = loft({ points: 5, stations });

		expect(left_out.map((one) => one.x)).toEqual([5, 10]);
		for (const one of left_out) expect(one.max_m).toBeLessThan(0.3);
	});
});

describe('the camera of a photograph', () => {
	const camera = [-30, 8, 20, -0.6, -0.1, 0, 900];
	const size = [800, 600];
	const at = [
		[0, 0, 0],
		[10, 3, 0],
		[-10, 4, -3],
		[-10, 4, 3],
		[5, 8, 1],
		[-15, 0, 2]
	];
	const points = at.map((p, i) => ({ name: `${i}`, at: p, pixel: project(camera, size, p) }));

	it('is found again from the points it saw', () => {
		const found = fitCamera({ size, points, start: [-25, 10, 25] });

		expect(found.rms_px).toBeLessThan(0.01);
		expect(found.camera[6]).toBeCloseTo(900, 0);
	});

	it('turns a pixel back into its place on a plane', () => {
		const place = seenAt(camera, size, project(camera, size, [10, 3, 0]), 1, 3);

		place.forEach((v: number, i: number) => expect(v).toBeCloseTo([10, 3, 0][i]));
	});
});
