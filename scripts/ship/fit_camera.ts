// The camera of a photograph, fitted on points whose places on the model are known.
//
//   node scripts/ship/fit_camera.ts picks.json
//
// In:  { "size": [width, height], "points": [ { "name": "...", "pixel": [u, v], "at": [x, y, z] } ],
//        "start": [x, y, z] }   — at least four points, not all in one plane; `start` is a rough camera place.
// Out: the camera (place, yaw, pitch, roll, focal length in pixels) and each point's miss in pixels.
//      With it, `seenAt` turns a pixel into a place on a plane of the model.

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export interface Picks {
	size: number[];
	points: { name: string; pixel: number[]; at: number[] }[];
	start: number[];
}

const sub = (a: number[], b: number[]) => a.map((v, i) => v - b[i]);
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: number[], b: number[]) => [
	a[1] * b[2] - a[2] * b[1],
	a[2] * b[0] - a[0] * b[2],
	a[0] * b[1] - a[1] * b[0]
];
const unit = (a: number[]) => a.map((v) => v / Math.hypot(...a));

function axes([, , , yaw, pitch, roll]: number[]) {
	const f = [Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch), Math.cos(pitch) * Math.sin(yaw)];
	const r = unit(cross(f, [0, 1, 0]));
	const u = cross(r, f);
	const [c, s] = [Math.cos(roll), Math.sin(roll)];
	return {
		f,
		r: r.map((v, i) => c * v + s * u[i]),
		u: u.map((v, i) => c * v - s * r[i])
	};
}

export function project(camera: number[], size: number[], at: number[]) {
	const { f, r, u } = axes(camera);
	const d = sub(at, camera.slice(0, 3));
	const z = Math.max(0.1, dot(d, f));
	return [size[0] / 2 + (camera[6] * dot(d, r)) / z, size[1] / 2 - (camera[6] * dot(d, u)) / z];
}

/** Where the ray of a pixel meets the plane on which one coordinate (0 x, 1 y, 2 z) has a value. */
export function seenAt(
	camera: number[],
	size: number[],
	pixel: number[],
	axis: number,
	value: number
) {
	const { f, r, u } = axes(camera);
	const d = f.map(
		(v, i) => v * camera[6] + r[i] * (pixel[0] - size[0] / 2) - u[i] * (pixel[1] - size[1] / 2)
	);
	const t = (value - camera[axis]) / d[axis];
	return camera.slice(0, 3).map((v, i) => v + d[i] * t);
}

function solve(A: number[][], b: number[]) {
	const n = b.length;
	for (let i = 0; i < n; i++) {
		let p = i;
		for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
		[A[i], A[p], b[i], b[p]] = [A[p], A[i], b[p], b[i]];
		for (let r = i + 1; r < n; r++) {
			const k = A[r][i] / A[i][i];
			for (let c = i; c < n; c++) A[r][c] -= k * A[i][c];
			b[r] -= k * b[i];
		}
	}
	const x = new Array(n).fill(0);
	for (let i = n - 1; i >= 0; i--)
		x[i] = (b[i] - A[i].slice(i + 1).reduce((s, v, k) => s + v * x[i + 1 + k], 0)) / A[i][i];
	return x;
}

/** Levenberg and Marquardt from several headings; the best of them. */
export function fitCamera({ size, points, start }: Picks) {
	const residuals = (c: number[]) => points.flatMap((p) => sub(project(c, size, p.at), p.pixel));
	const cost = (r: number[]) => r.reduce((s, v) => s + v * v, 0);
	const middle = [0, 1, 2].map((i) => points.reduce((s, p) => s + p.at[i], 0) / points.length);
	const d = sub(middle, start);
	let best: { v: number[]; r: number[] } | undefined;
	for (const turn of [0, -0.3, 0.3]) {
		let v = [
			...start,
			Math.atan2(d[2], d[0]) + turn,
			Math.atan2(d[1], Math.hypot(d[0], d[2])),
			0,
			Math.max(...size)
		];
		let r = residuals(v);
		let damp = 1e-2;
		for (let round = 0; round < 200 && damp < 1e9; round++) {
			const J = v.map((value, j) => {
				const w = [...v];
				w[j] = value + 1e-6;
				return residuals(w).map((e, i) => (e - r[i]) / 1e-6);
			});
			const A = J.map((a, i) =>
				J.map((b, j) => dot2(a, b) * (i === j ? 1 + damp : 1) + (i === j ? 1e-9 : 0))
			);
			const step = solve(
				A,
				J.map((a) => -dot2(a, r))
			);
			const next = v.map((x, i) => x + step[i]);
			const s = residuals(next);
			if (cost(s) < cost(r)) {
				[v, r, damp] = [next, s, damp / 4];
			} else damp *= 8;
		}
		if (!best || cost(r) < cost(best.r)) best = { v, r };
	}
	const { v, r } = best!;
	const misses = points.map((p, i) => ({
		name: p.name,
		px: Math.hypot(r[2 * i], r[2 * i + 1])
	}));
	return {
		camera: v,
		misses,
		rms_px: Math.sqrt(cost(r) / points.length)
	};
}

const dot2 = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
	console.log(
		JSON.stringify(fitCamera(JSON.parse(readFileSync(process.argv[2], 'utf8'))), null, 2)
	);
}
