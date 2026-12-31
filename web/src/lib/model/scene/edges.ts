// The sharp edges of a solid, as THREE.EdgesGeometry finds them, line for line and in its order. That one
// names every corner and edge with text, which on a slow phone is most of the wait for a drawing.
import * as THREE from 'three';

// Corners nearer than this to one another are one corner.
const PRECISION = 1e4;

export function sharpEdges(geometry: THREE.BufferGeometry, degrees: number): number[] {
	const position = geometry.attributes.position.array;
	const index = geometry.index?.array;
	const count = index ? index.length : position.length / 3;
	const least = Math.cos(THREE.MathUtils.DEG2RAD * degrees);

	// Each corner's number: found by a number made of its place, and then by the place itself.
	const corners = new Map<number, number[]>();
	const places: number[] = [];
	const corner = (v: number) => {
		const x = Math.round(position[v * 3] * PRECISION);
		const y = Math.round(position[v * 3 + 1] * PRECISION);
		const z = Math.round(position[v * 3 + 2] * PRECISION);
		const near = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791);
		let found = corners.get(near);
		if (!found) corners.set(near, (found = []));
		for (const n of found)
			if (places[n * 3] === x && places[n * 3 + 1] === y && places[n * 3 + 2] === z) return n;
		const n = places.length / 3;
		places.push(x, y, z);
		found.push(n);
		return n;
	};

	// An edge waits under its two corners for the face on its other side: [from, to, normal].
	const open = new Map<number, [number, number, THREE.Vector3] | null>();
	const out: number[] = [];
	const keep = (from: number, to: number) => {
		for (const v of [from, to]) out.push(position[v * 3], position[v * 3 + 1], position[v * 3 + 2]);
	};
	const face = new THREE.Triangle();
	for (let i = 0; i < count; i += 3) {
		const at = index ? [index[i], index[i + 1], index[i + 2]] : [i, i + 1, i + 2];
		const ids = [corner(at[0]), corner(at[1]), corner(at[2])];
		if (ids[0] === ids[1] || ids[1] === ids[2] || ids[2] === ids[0]) continue;
		face.a.fromArray(position, at[0] * 3);
		face.b.fromArray(position, at[1] * 3);
		face.c.fromArray(position, at[2] * 3);
		const normal = face.getNormal(new THREE.Vector3());
		for (let j = 0; j < 3; j++) {
			const next = (j + 1) % 3;
			const here = ids[j] * 0x1000000 + ids[next];
			const there = ids[next] * 0x1000000 + ids[j];
			const other = open.get(there);
			if (other) {
				if (normal.dot(other[2]) <= least) keep(at[j], at[next]);
				open.set(there, null);
			} else if (!open.has(here)) open.set(here, [at[j], at[next], normal]);
		}
	}
	for (const left of open.values()) if (left) keep(left[0], left[1]);
	return out;
}
