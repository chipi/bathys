// The rock of a visit's reef, for the tests that keep living things and the eye out of it.
import * as THREE from 'three';
import type { Ground } from '../src/lib/model/scene/village/reef.ts';

// How deep a point lies in the rock, in metres: by the nearest triangle's way out, or 0 in the water.
export function depthInRock(surface: Ground) {
	const cell = 2;
	const cells = new Map<string, number[]>();
	const key = (x: number, y: number, z: number) =>
		`${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
	const { position, index, normal } = surface;
	for (let i = 0; i < index.length; i += 3) {
		const at = index[i] * 3;
		const name = key(position[at], position[at + 1], position[at + 2]);
		const held = cells.get(name);
		if (held) held.push(i);
		else cells.set(name, [i]);
	}
	const triangle = new THREE.Triangle();
	const near = new THREE.Vector3();
	const out = new THREE.Vector3();
	return (p: THREE.Vector3) => {
		let best = Infinity;
		let found = -1;
		const closest = new THREE.Vector3();
		for (let dx = -1; dx <= 1; dx++) {
			for (let dy = -1; dy <= 1; dy++) {
				for (let dz = -1; dz <= 1; dz++) {
					for (const i of cells.get(key(p.x + dx * cell, p.y + dy * cell, p.z + dz * cell)) ?? []) {
						triangle.a.fromArray(position, index[i] * 3);
						triangle.b.fromArray(position, index[i + 1] * 3);
						triangle.c.fromArray(position, index[i + 2] * 3);
						const d = triangle.closestPointToPoint(p, near).distanceToSquared(p);
						if (d < best) {
							[best, found] = [d, i];
							closest.copy(near);
						}
					}
				}
			}
		}
		if (found < 0) return 0;
		out.fromArray(normal, index[found] * 3);
		return out.dot(p.clone().sub(closest)) < 0 ? Math.sqrt(best) : 0;
	};
}
