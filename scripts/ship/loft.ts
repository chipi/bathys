// A hull's surface from its traced body sections.
//
//   node scripts/ship/loft.ts sections.json > hull.json
//
// In:  { "points": 19, "stations": [ { "x": 9.9, "half": [[z, y], ...] }, ... ] }
//      one station to a drawn section, x along the hull, each section from the deck's edge to the keel.
//      The stem and the stern are stations too, drawn or judged, with a half breadth near zero at the stem.
// Out: { "rows": [...], "left_out": [...] }: rows are a `skin` part's rows for the starboard side, one to a
//      station; left_out says, for each inner station, how far the fairing lies from it when it is not given.

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

type Pair = number[];
export interface Station {
	x: number;
	half: Pair[];
}

/** A section as `count` points evenly spaced along its girth. */
export function resample(line: Pair[], count: number): Pair[] {
	const run = [0];
	for (let i = 1; i < line.length; i++)
		run.push(run[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
	return Array.from({ length: count }, (_, n) => {
		const at = (run[run.length - 1] * n) / (count - 1);
		let i = 1;
		while (i < run.length - 1 && run[i] < at) i++;
		const k = (at - run[i - 1]) / (run[i] - run[i - 1] || 1);
		return [0, 1].map((j) => line[i - 1][j] + (line[i][j] - line[i - 1][j]) * k);
	});
}

/** A curve through the points that never overshoots them (Fritsch and Carlson). */
export function curve(x: number[], y: number[]) {
	const d = y.slice(1).map((v, i) => (v - y[i]) / (x[i + 1] - x[i]));
	const m = y.map((_, i) => {
		if (i === 0) return d[0];
		if (i === y.length - 1) return d[d.length - 1];
		return d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
	});
	return (at: number) => {
		let i = 1;
		while (i < x.length - 1 && at > x[i]) i++;
		const h = x[i] - x[i - 1];
		const t = Math.min(1, Math.max(0, (at - x[i - 1]) / h));
		return (
			(2 * t ** 3 - 3 * t ** 2 + 1) * y[i - 1] +
			(t ** 3 - 2 * t ** 2 + t) * h * m[i - 1] +
			(-2 * t ** 3 + 3 * t ** 2) * y[i] +
			(t ** 3 - t ** 2) * h * m[i]
		);
	};
}

/** The fairing of the stations: at any x, the section's points as [z, y]. */
export function fair(stations: Station[], count: number) {
	const sorted = [...stations].sort((a, b) => a.x - b.x);
	const x = sorted.map((s) => s.x);
	const sections = sorted.map((s) => resample(s.half, count));
	const curves = Array.from({ length: count }, (_, j) =>
		[0, 1].map((k) =>
			curve(
				x,
				sections.map((s) => s[j][k])
			)
		)
	);
	return (at: number) => curves.map(([z, y]) => [Math.max(0, z(at)), y(at)]);
}

/** The distance from a point to a line of points. */
function off([pz, py]: Pair, line: Pair[]) {
	let best = Infinity;
	for (let i = 1; i < line.length; i++) {
		const [az, ay] = line[i - 1];
		const [dz, dy] = [line[i][0] - az, line[i][1] - ay];
		const t = Math.min(
			1,
			Math.max(0, ((pz - az) * dz + (py - ay) * dy) / (dz * dz + dy * dy || 1))
		);
		best = Math.min(best, Math.hypot(pz - az - t * dz, py - ay - t * dy));
	}
	return best;
}

export function loft({ points = 19, stations }: { points?: number; stations: Station[] }) {
	const sorted = [...stations].sort((a, b) => a.x - b.x);
	const whole = fair(sorted, points);
	const rows = sorted.map((s) => whole(s.x).map(([z, y]) => [s.x, y, z].map((v) => +v.toFixed(3))));
	const left_out = sorted.slice(1, -1).map((station, i) => {
		const rest = sorted.filter((_, k) => k !== i + 1);
		const far = fair(rest, points)(station.x).map((p) => off(p, station.half));
		return {
			x: station.x,
			mean_m: +(far.reduce((a, b) => a + b, 0) / far.length).toFixed(3),
			max_m: +Math.max(...far).toFixed(3)
		};
	});
	return { rows, left_out };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
	console.log(JSON.stringify(loft(JSON.parse(readFileSync(process.argv[2], 'utf8')))));
}
