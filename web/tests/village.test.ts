// Nothing on the reef of a visit hangs free: each coral and rock sits on the surface that is drawn.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { corals, ground, seats } from '../src/lib/model/scene/village/reef.ts';
import type { Reef } from '../src/lib/site/types.ts';

// A made-up reef: a ledge, a drop and a sandy floor.
const reef: Reef = {
	seed: 7,
	profile: [
		[20, -4],
		[8, -12],
		[-6, -12],
		[-8, -30],
		[-20, -55]
	],
	width: [-15, 15],
	clear: [[0, 0, 3, 3]],
	corals: {
		table: 30,
		branching: 60,
		soft: 40,
		brain: 30,
		fan: 20,
		fire: 20,
		black: 10,
		crust: 60,
		sponge: 30,
		whip: 20
	},
	grottoes: [[9, -11, 6]],
	close: [[-7, -24, 0]],
	placed: [{ kind: 'brain', at: [-4, -12, 8], size: 1.5 }],
	trigger: [4, -11, -4]
};

describe('the reef of a visit', () => {
	const surface = ground(reef, true);
	const triangle = new THREE.Triangle();
	const near = new THREE.Vector3();

	// How far a point stands from the nearest of the triangles that come within two metres of it.
	function gap(at: THREE.Vector3) {
		let found = Infinity;
		for (let i = 0; i < surface.index.length; i += 3) {
			triangle.a.fromArray(surface.position, surface.index[i] * 3);
			if (Math.abs(triangle.a.y - at.y) > 6 || Math.abs(triangle.a.z - at.z) > 6) continue;
			triangle.b.fromArray(surface.position, surface.index[i + 1] * 3);
			triangle.c.fromArray(surface.position, surface.index[i + 2] * 3);
			found = Math.min(found, triangle.closestPointToPoint(at, near).distanceTo(at));
		}
		return found;
	}

	it('sets every coral and rock on its surface', () => {
		const all = seats(reef, surface, true);
		expect(all.length).toBeGreaterThan(100);
		const free = all.filter(({ at }) => gap(at) > 1e-3);
		expect(free).toEqual([]);
	});

	it('draws each coral from its own root, not above it', () => {
		const group = corals(reef, [], surface, true);
		for (const mesh of group.children as THREE.InstancedMesh[]) {
			mesh.geometry.computeBoundingBox();
			expect(mesh.geometry.boundingBox!.min.y).toBeLessThanOrEqual(0.02);
		}
	});

	it('turns the level ground of the ledge upward', () => {
		for (let i = 0; i < surface.position.length; i += 3) {
			const [x, y, z] = surface.position.slice(i, i + 3);
			if (Math.abs(x) < 2 && Math.abs(y + 12) < 0.5 && Math.abs(z) < 2) {
				expect(surface.normal[i + 1]).toBeGreaterThan(0.5);
			}
		}
	});
});
