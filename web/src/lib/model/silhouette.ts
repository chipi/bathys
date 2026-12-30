// A craft seen from one side as a flat outline, worked out from the same shapes the model is drawn
// with, so that the two cannot differ. Every triangle is filled into a grid and the edge of what is
// filled is traced.
import { buildCopies, type ShapedPart } from './scene/geometry.ts';
import type { ModelFile } from './types.ts';

// Cells along the longer side.
const FINE = 1400;

type Point = [number, number];

function triangles(parts: ModelFile['parts'], leaveOut: string[], turn: number): Point[][] {
	const angle = (turn * Math.PI) / 180;
	const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
	const found: Point[][] = [];
	for (const part of parts) {
		// A fitting whose mount is not documented is not drawn standing.
		if (!part.modelled || !part.shape || part.shape === 'paint' || part.mount || part.aside)
			continue;
		if (leaveOut.includes(part.system)) continue;
		for (const { geometry } of buildCopies(part as ShapedPart, parts)) {
			const at = geometry.attributes.position;
			const index = geometry.index;
			const count = index ? index.count : at.count;
			for (let i = 0; i < count; i += 3) {
				found.push(
					[0, 1, 2].map((k) => {
						const v = index ? index.getX(i + k) : i + k;
						return [at.getX(v) * cos + at.getZ(v) * sin, at.getY(v)];
					})
				);
			}
		}
	}
	return found;
}

/** Fills the cells whose middle a triangle covers, and those its edges cross, so that thin rods stay. */
function fill(grid: Uint8Array, width: number, height: number, [a, b, c]: Point[]) {
	const set = (x: number, y: number) => {
		if (x >= 0 && y >= 0 && x < width && y < height) grid[y * width + x] = 1;
	};
	const side = (p: Point, q: Point, x: number, y: number) =>
		(q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
	const xs = [a[0], b[0], c[0]];
	const ys = [a[1], b[1], c[1]];
	const [left, right] = [
		Math.max(0, Math.floor(Math.min(...xs))),
		Math.min(width - 1, Math.max(...xs))
	];
	const [top, bottom] = [
		Math.max(0, Math.floor(Math.min(...ys))),
		Math.min(height - 1, Math.max(...ys))
	];
	for (let y = top; y <= bottom; y++) {
		for (let x = left; x <= right; x++) {
			// A craft's surfaces lie over each other, so most cells are filled long before the last triangle.
			if (grid[y * width + x]) continue;
			// Three numbers, not a list of them: this runs for every cell of every triangle's box.
			const ab = side(a, b, x + 0.5, y + 0.5);
			const bc = side(b, c, x + 0.5, y + 0.5);
			const ca = side(c, a, x + 0.5, y + 0.5);
			if ((ab >= 0 && bc >= 0 && ca >= 0) || (ab <= 0 && bc <= 0 && ca <= 0))
				grid[y * width + x] = 1;
		}
	}
	for (const [p, q] of [
		[a, b],
		[b, c],
		[c, a]
	]) {
		const steps = Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))) || 1;
		for (let i = 0; i <= steps; i++) {
			set(
				Math.floor(p[0] + ((q[0] - p[0]) * i) / steps),
				Math.floor(p[1] + ((q[1] - p[1]) * i) / steps)
			);
		}
	}
}

/** The closed lines round the filled cells, along their sides. Holes come out as lines of their own. */
function trace(grid: Uint8Array, width: number, height: number): Point[][] {
	const on = (x: number, y: number) =>
		x >= 0 && y >= 0 && x < width && y < height && grid[y * width + x] === 1;
	const key = (x: number, y: number) => y * (width + 1) + x;
	// Sides of filled cells that face an empty one, walked with the filled cell on the right.
	const next = new Map<number, Point[]>();
	const add = (from: Point, to: Point) => {
		const at = key(...from);
		next.set(at, [...(next.get(at) ?? []), to]);
	};
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (!on(x, y)) continue;
			if (!on(x, y - 1)) add([x, y], [x + 1, y]);
			if (!on(x + 1, y)) add([x + 1, y], [x + 1, y + 1]);
			if (!on(x, y + 1)) add([x + 1, y + 1], [x, y + 1]);
			if (!on(x - 1, y)) add([x, y + 1], [x, y]);
		}
	}
	const lines: Point[][] = [];
	for (const [start, ends] of next) {
		while (ends.length) {
			const first: Point = [start % (width + 1), Math.floor(start / (width + 1))];
			const line = [first];
			let at = ends.pop()!;
			while (key(...at) !== start) {
				line.push(at);
				at = next.get(key(...at))!.pop()!;
			}
			lines.push(line);
		}
	}
	return lines;
}

/** The corners that matter: the rest lie within `slack` cells of the line between them. */
function simpler(line: Point[], slack: number): Point[] {
	if (line.length < 3) return line;
	const [[ax, ay], [bx, by]] = [line[0], line[line.length - 1]];
	const length = Math.hypot(bx - ax, by - ay);
	let far = 0;
	let at = 0;
	for (let i = 1; i < line.length - 1; i++) {
		const [x, y] = line[i];
		const off = length
			? Math.abs((by - ay) * (x - ax) - (bx - ax) * (y - ay)) / length
			: Math.hypot(x - ax, y - ay);
		if (off > far) [far, at] = [off, i];
	}
	if (far <= slack) return [line[0], line[line.length - 1]];
	return [...simpler(line.slice(0, at + 1), slack).slice(0, -1), ...simpler(line.slice(at), slack)];
}

// Outlines already traced. One is half a second of work and depends on nothing but what is asked for,
// so each is traced once for a craft as it was read; a model read again is a new list of parts.
const traced = new WeakMap<ModelFile['parts'], Map<string, string>>();

/** The outline as an SVG path in metres, y downward, to be filled by the even-odd rule. */
export function silhouette(parts: ModelFile['parts'], leaveOut: string[], turn: number): string {
	const asked = JSON.stringify([leaveOut, turn]);
	let made = traced.get(parts);
	if (!made) traced.set(parts, (made = new Map()));
	let path = made.get(asked);
	if (path === undefined) made.set(asked, (path = drawOutline(parts, leaveOut, turn)));
	return path;
}

function drawOutline(parts: ModelFile['parts'], leaveOut: string[], turn: number): string {
	const found = triangles(parts, leaveOut, turn);
	if (!found.length) return '';
	let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
	for (const [x, y] of found.flat()) {
		[x0, x1] = [Math.min(x0, x), Math.max(x1, x)];
		[y0, y1] = [Math.min(y0, y), Math.max(y1, y)];
	}
	const cell = Math.max(x1 - x0, y1 - y0) / FINE;
	const width = Math.ceil((x1 - x0) / cell) + 1;
	const height = Math.ceil((y1 - y0) / cell) + 1;
	const grid = new Uint8Array(width * height);
	for (const corners of found) {
		// Downward from the top, as SVG counts.
		fill(
			grid,
			width,
			height,
			corners.map(([x, y]) => [(x - x0) / cell, (y1 - y) / cell])
		);
	}
	const number = (v: number) => Math.round(v * 1000) / 1000;
	return trace(grid, width, height)
		.map((line) => simpler([...line, line[0]], 0.9).slice(0, -1))
		.filter((line) => line.length > 2)
		.map(
			(line) =>
				`M${line.map(([x, y]) => `${number(x0 + x * cell)} ${number(y * cell - y1)}`).join('L')}Z`
		)
		.join('');
}
