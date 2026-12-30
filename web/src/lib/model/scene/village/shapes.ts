// The village's own shapes, beside the model's: an arm swept along its length, a slab, a dome in gores and
// bare faces. Metres, x east, y up, z south.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SitePart } from '#lib/site/types.ts';
import { buildCopies, type ShapedPart } from '../geometry.ts';

type V = [number, number, number];

function triangles(points: V[], index: number[][]): THREE.BufferGeometry {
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
}

function sweep({ section, from, to, closed, caps, round_end }: Sweep) {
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
	if (caps === 'end') {
		const last = (steps.length - 1) * n;
		const middle = points
			.slice(last)
			.reduce((sum, p) => sum.add(new THREE.Vector3(...p)), new THREE.Vector3())
			.divideScalar(n);
		points.push(middle.toArray() as V);
		for (let i = 0; i < n; i++) index.push([last + i, points.length - 1, last + ((i + 1) % n)]);
	}
	return triangles(points, index);
}

function prism({ outline, from, to }: { outline: [number, number][]; from: number; to: number }) {
	const n = outline.length;
	const points: V[] = [from, to].flatMap((y) => outline.map(([x, z]): V => [x, y, z]));
	const index: number[][] = [];
	join(index, 0, n, n, true);
	const flat = outline.map(([x, z]) => new THREE.Vector2(x, z));
	for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(flat, [])) {
		index.push([a, b, c], [a + n, c + n, b + n]);
	}
	return triangles(points, index);
}

interface Gores {
	// [radius, height] from the rim up.
	profile: [number, number][];
	count: number;
	bulge: number;
	// The arc drawn, in degrees from +x towards +z; whole where none is given.
	open: [number, number] | null;
}

function gores({ profile, count, bulge, open }: Gores, at: V) {
	const [from, to] = open ?? [0, 360];
	const around = Math.max(12, Math.round(((to - from) / 360) * Math.max(48, count * 6)));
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
	return triangles(points, index);
}

/** Every piece of a part, in the scene's frame. */
export function shapesOf(part: SitePart): THREE.BufferGeometry[] {
	const p = part.params;
	if (part.shape === 'sweep') return [sweep(p as unknown as Sweep)];
	if (part.shape === 'prism') return [prism(p as never)];
	if (part.shape === 'gores') return [gores(p as unknown as Gores, part.position as V)];
	if (part.shape === 'faces') {
		const { points, faces } = p as { points: V[]; faces: number[][] };
		return [triangles(points, faces)];
	}
	if (part.shape === 'torus') {
		// Coarser than a craft's, as a village has many rings; a wide one is seen close, as the rim of
		// the hangar from below, and is given the sides to stay round.
		const wide = (p.diameter as number) > 2;
		const ring = new THREE.TorusGeometry(
			(p.diameter as number) / 2,
			(p.tube as number) / 2,
			wide ? 12 : 6,
			wide ? 96 : 32
		);
		ring.applyQuaternion(
			new THREE.Quaternion().setFromUnitVectors(
				new THREE.Vector3(0, 0, 1),
				new THREE.Vector3(...((part.axis ?? [0, 0, 1]) as V)).normalize()
			)
		);
		return [ring.translate(...(part.position as V))];
	}
	const shaped = {
		...part,
		params: p,
		name: part.id,
		confidence: 'unknown',
		modelled: true,
		count: 1
	} as unknown as ShapedPart;
	return buildCopies(shaped, []).map(({ geometry }) => geometry);
}
