// The day's ice painted from the bundle's grids, in the provider's own projection, to lie on the
// relief picture of the pole (scripts/paint_polar_relief.py, whose frame these constants are).
import type { GridData, Pole } from './ice.ts';
import { EDGE_RGB, MISSING_RGB } from './missing.ts';

export const FRAME = { width: 1440, height: 680 };
// Where the pole stands in the frame, and how many km one pixel of it covers.
export const POLE_AT: Record<Pole, { x: number; y: number; km: number }> = {
	N: { x: 575, y: 305, km: 8.2 },
	S: { x: 575, y: 332.5, km: 8.5 }
};
const FIELDS = 4;

// A point of the projection, in km from the pole, as a point of the frame.
export const place = (pole: Pole, x: number, y: number): [number, number] => [
	POLE_AT[pole].x + x / POLE_AT[pole].km,
	POLE_AT[pole].y - y / POLE_AT[pole].km
];

// The four fields of one pole out of the frames file, which holds the Arctic's, then the other's.
export function fieldsOf(bytes: Uint8Array, map: Record<Pole, GridData>, pole: Pole): Uint8Array[] {
	const cells = (p: Pole) => map[p].columns * map[p].rows;
	const start = pole === 'N' ? 0 : FIELDS * cells('N');
	return Array.from({ length: FIELDS }, (_, k) =>
		bytes.subarray(start + k * cells(pole), start + (k + 1) * cells(pole))
	);
}

const clip = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

// A repeatable grain, so that thin ice reads as floes and not as a flat wash.
function grain(x: number, y: number, size: number): number {
	const at = (i: number, j: number) => {
		const h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263);
		return ((Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) / 4294967295) * 2 - 1;
	};
	const [u, v] = [x / size, y / size];
	const [i, j] = [Math.floor(u), Math.floor(v)];
	const [a, b] = [u - i, v - j];
	return (
		(at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) +
		(at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b
	);
}

export function paintIce(
	bytes: Uint8Array,
	map: Record<Pole, GridData>,
	pole: Pole
): Uint8ClampedArray<ArrayBuffer> {
	const grid = map[pole];
	const [concentration, usual, today, land] = fieldsOf(bytes, map, pole);
	const { width, height } = FRAME;
	const at = POLE_AT[pole];
	const out = new Uint8ClampedArray(width * height * 4);
	const sample = (field: Uint8Array, gx: number, gy: number) => {
		const i = Math.floor(gx);
		const j = Math.floor(gy);
		if (i < 0 || j < 0 || i >= grid.columns - 1 || j >= grid.rows - 1) return 0;
		const a = gx - i;
		const b = gy - j;
		const k = j * grid.columns + i;
		return (
			((field[k] * (1 - a) + field[k + 1] * a) * (1 - b) +
				(field[k + grid.columns] * (1 - a) + field[k + grid.columns + 1] * a) * b) /
			255
		);
	};
	const fade = pole === 'N' ? 47 : 40;
	for (let py = 0; py < height; py++) {
		const y = -(py + 0.5 - at.y) * at.km;
		const gy = (grid.y0 - y) / grid.cell - 0.5;
		for (let px = 0; px < width; px++) {
			const x = (px + 0.5 - at.x) * at.km;
			const gx = (x - grid.x0) / grid.cell - 0.5;
			const C = sample(concentration, gx, gy);
			const U = sample(usual, gx, gy);
			const I = sample(today, gx, gy);
			const shelf = clip((sample(land, gx, gy) - 0.5) * 4 + 0.5);
			const missing = clip((U - 0.5) * 6 + 0.5) * clip((0.5 - I) * 4 + 0.5);
			let ice = clip((C - 0.13) / 0.6) ** 0.8;
			let speck = 0;
			if (C > 0.13) {
				speck = grain(px, py, 3) * 0.6 + grain(px, py, 9);
				ice = clip(ice + speck * 0.07 * (1 - C));
			}
			// The line of the usual edge, one pixel wide wherever the field crosses a half.
			let line = 0;
			if (Math.abs(U - 0.5) < 0.3) {
				const slope = Math.hypot(
					sample(usual, gx + at.km / grid.cell, gy) - U,
					sample(usual, gx, gy + at.km / grid.cell) - U
				);
				line = clip(1.5 - Math.abs(U - 0.5) / (slope + 1e-6));
			}
			let r = 0;
			let g = 0;
			let b = 0;
			let a = 0;
			const over = (cr: number, cg: number, cb: number, ca: number) => {
				if (ca <= 0) return;
				const whole = ca + a * (1 - ca);
				r = (cr * ca + r * a * (1 - ca)) / whole;
				g = (cg * ca + g * a * (1 - ca)) / whole;
				b = (cb * ca + b * a * (1 - ca)) / whole;
				a = whole;
			};
			over(...MISSING_RGB, missing * 0.82);
			const white = 0.8 + 0.2 * C;
			over(221 * white + speck * 3, 236 * white + speck * 3, 244 * white + speck * 3, ice * 0.975);
			over(...EDGE_RGB, line * 0.9);
			over(46, 56, 65, shelf);
			if (a === 0) continue;
			const latitude = 90 - (2 * Math.atan(Math.hypot(x, y) / 12510) * 180) / Math.PI;
			const near = 0.3 + 0.7 * clip((latitude - fade) / 16) ** 0.8;
			const k = (py * width + px) * 4;
			out[k] = r * near + 5 * (1 - near);
			out[k + 1] = g * near + 11 * (1 - near);
			out[k + 2] = b * near + 20 * (1 - near);
			out[k + 3] = a * 255;
		}
	}
	return out;
}
