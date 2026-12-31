// The shapes of a building, beside a craft's: an arm swept along its length, a slab, a dome in gores and
// bare faces. Metres, y up.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

type V = [number, number, number];

export function faceted(points: V[], index: number[][]): THREE.BufferGeometry {
	const position = new Float32Array(index.length * 9);
	index.forEach((face, i) => face.forEach((at, k) => position.set(points[at], i * 9 + k * 3)));
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
	return toCreasedNormals(geometry, THREE.MathUtils.degToRad(35));
}

// Quads between two rings of equal length.
function join(index: number[][], a: number, b: number, n: number, closed: boolean) {
	for (let i = 0; i < n - (closed ? 0 : 1); i++) {
		const j = (i + 1) % n;
		index.push([a + i, b + i, a + j], [a + j, b + i, b + j]);
	}
}

interface Sweep {
	// The cross-section as [across, up] points.
	section: [number, number][];
	from: V;
	to: V;
	closed: boolean;
	caps: 'none' | 'end';
	// The far end drawn in over this length, as a barrel's is.
	round_end: number;
	// Or closed by a dome that runs this far beyond `to`, in one curve with the sides.
	dome?: number;
	// Or closed by two flat faces that run this far beyond `to` and meet in an upright ridge.
	wedge?: number;
	// A round opening through the underside: where it is in plan, and its radius.
	hole?: V;
}

export function sweep({ section, from, to, closed, caps, round_end, dome, wedge, hole }: Sweep) {
	const start = new THREE.Vector3(...from);
	const along = new THREE.Vector3(...to).sub(start);
	const length = along.length();
	along.normalize();
	const across = new THREE.Vector3(-along.z, 0, along.x);
	const half = Math.max(...section.map(([u]) => Math.abs(u)));
	const steps: [number, number, number][] = [[0, 1, 1]];
	if (round_end) {
		for (let k = 0; k <= 7; k++) {
			const a = (k / 7) * Math.PI * 0.49;
			const cos = Math.cos(a);
			steps.push([
				length - round_end + round_end * Math.sin(a),
				(half - round_end + round_end * cos) / half,
				1 - 0.22 * (1 - cos)
			]);
		}
	} else steps.push([length, 1, 1]);
	if (dome) {
		// One curve from the straight side to the crown of the end: full for long, then closing quickly.
		const [, wide, high] = steps[steps.length - 1];
		for (let k = 1; k <= 12; k++) {
			const a = (k / 12) * Math.PI * 0.495;
			const hold = Math.cos(a) ** 0.55;
			steps.push([length + dome * Math.sin(a), wide * hold, high * hold]);
		}
	}
	const points: V[] = [];
	const index: number[][] = [];
	const n = section.length;
	steps.forEach(([t, wide, high], s) => {
		for (const [u, v] of section) {
			const p = start
				.clone()
				.addScaledVector(along, t)
				.addScaledVector(across, u * wide);
			p.y += 1.2 + (v - 1.2) * high;
			points.push(p.toArray() as V);
		}
		if (s) join(index, (s - 1) * n, s * n, n, closed);
	});
	if (wedge) {
		// Each point runs on to the two planes, and from there the planes run flat to the ridge.
		const first = points.length;
		const reach = (u: number) => length + wedge * (1 - Math.abs(u) / half);
		for (const [ridge, v] of [false, true].flatMap((r) => section.map((_, i) => [r, i] as const))) {
			const [u, up] = section[v];
			const across_ = ridge ? 0 : u;
			points.push(
				start
					.clone()
					.addScaledVector(along, reach(across_))
					.addScaledVector(across, across_)
					.setY(start.y + up)
					.toArray() as V
			);
		}
		join(index, (steps.length - 1) * n, first, n, closed);
		join(index, first, first + n, n, closed);
	}
	if (caps === 'end' && !wedge) {
		const last = (steps.length - 1) * n;
		const middle = points
			.slice(last)
			.reduce((sum, p) => sum.add(new THREE.Vector3(...p)), new THREE.Vector3())
			.divideScalar(n);
		points.push(middle.toArray() as V);
		for (let i = 0; i < n; i++) index.push([last + i, points.length - 1, last + ((i + 1) % n)]);
	}
	if (!hole) return faceted(points, index);
	const below = start.y + section.reduce((sum, [, v]) => sum + v, 0) / n;
	return faceted(points, pierced(points, index, hole, below));
}

// The faces of an underside with a round opening cut through them: those that reach it are halved until
// small, and those whose middle lies inside it are left out.
function pierced(points: V[], index: number[][], [x, z, radius]: V, below: number) {
	const centre = new THREE.Vector3(x, 0, z);
	const near = new THREE.Vector3();
	const flat = new THREE.Triangle();
	const kept: number[][] = [];
	const waiting = [...index];
	while (waiting.length) {
		const face = waiting.pop()!;
		const [a, b, c] = face.map((at) => points[at]);
		flat.a.set(a[0], 0, a[2]);
		flat.b.set(b[0], 0, b[2]);
		flat.c.set(c[0], 0, c[2]);
		const low = Math.min(a[1], b[1], c[1]) < below;
		if (!low || flat.closestPointToPoint(centre, near).distanceTo(centre) >= radius) {
			kept.push(face);
			continue;
		}
		const long = [0, 1, 2].map((i) => {
			const [p, q] = [points[face[i]], points[face[(i + 1) % 3]]];
			return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
		});
		const worst = long.indexOf(Math.max(...long));
		if (long[worst] > 0.08) {
			const [p, q, r] = [face[worst], face[(worst + 1) % 3], face[(worst + 2) % 3]];
			const middle = points.push(points[p].map((v, k) => (v + points[q][k]) / 2) as V) - 1;
			waiting.push([p, middle, r], [middle, q, r]);
		} else if (Math.hypot((a[0] + b[0] + c[0]) / 3 - x, (a[2] + b[2] + c[2]) / 3 - z) >= radius) {
			kept.push(face);
		}
	}
	return kept;
}

export function prism({
	outline,
	from,
	to
}: {
	outline: [number, number][];
	from: number;
	to: number;
}) {
	const n = outline.length;
	const points: V[] = [from, to].flatMap((y) => outline.map(([x, z]): V => [x, y, z]));
	const index: number[][] = [];
	join(index, 0, n, n, true);
	const flat = outline.map(([x, z]) => new THREE.Vector2(x, z));
	for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(flat, [])) {
		index.push([a, b, c], [a + n, c + n, b + n]);
	}
	return faceted(points, index);
}

interface Gores {
	// [radius, height] from the rim up.
	profile: [number, number][];
	count: number;
	bulge: number;
	// The arc drawn, in degrees from +x towards +z; whole where none is given.
	open: [number, number] | null;
}

export function gores({ profile, count, bulge, open }: Gores, at: V) {
	const [from, to] = open ?? [0, 360];
	const around = Math.max(12, Math.round(((to - from) / 360) * Math.max(72, count * 6)));
	const points: V[] = [];
	const index: number[][] = [];
	const n = profile.length;
	for (let s = 0; s <= around; s++) {
		const a = THREE.MathUtils.degToRad(from + ((to - from) * s) / around);
		const within = ((((a / (Math.PI * 2)) * count) % 1) + 1) % 1;
		const swell = 1 + bulge * (Math.sin(Math.PI * within) - 0.5);
		for (const [r, y] of profile) {
			points.push([at[0] + Math.cos(a) * r * swell, at[1] + y, at[2] + Math.sin(a) * r * swell]);
		}
		if (s) join(index, (s - 1) * n, s * n, n, false);
	}
	return faceted(points, index);
}
