// Every animal of every visit is in the water: none above the sea, under the ground or inside the rock.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { contentDir } from '#roots';
import { animals } from '../src/lib/model/scene/village/fauna.ts';
import { ground, type Ground } from '../src/lib/model/scene/village/reef.ts';
import type { SiteFile } from '../src/lib/site/types.ts';

const folder = join(contentDir(), 'site');
const sites = existsSync(folder)
	? readdirSync(folder)
			.filter((file) => file.endsWith('.json'))
			.map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')) as SiteFile)
			// A tour through a ship has no reef and no animals.
			.filter((site) => !site.tour)
	: [];

// How deep a point lies in the rock, in metres: by the nearest triangle's way out, or 0 in the water.
function depthInRock(surface: Ground) {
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

// A body of content may hold no visit; a file with no test in it fails.
it('looks at every visit the content holds', () => {
	expect(sites.length > 0).toBe(existsSync(folder));
});

describe.skipIf(!sites.length).each(sites)('the animals of $id', (site) => {
	it.each([false, true])(
		'stay in the water for a minute (small screen: %s)',
		(small) => {
			const surface = ground(site.reef, small);
			const buried = depthInRock(surface);
			const { group, move } = animals(site.life, small, surface);
			const faults: string[] = [];
			const matrix = new THREE.Matrix4();
			const at = new THREE.Vector3();
			for (let clock = 0; clock < 60; clock += 3) {
				move(clock);
				group.children.forEach((child, k) => {
					const mesh = child as THREE.InstancedMesh;
					const { kind } = site.life[k];
					// A moray lives in its hole, and eggs lie in a hollow of the sand.
					if (kind === 'moray' || kind === 'eggs') return;
					for (let i = 0; i < mesh.count; i++) {
						mesh.getMatrixAt(i, matrix);
						at.setFromMatrixPosition(matrix);
						const deep = buried(at);
						if (at.y > -0.2) faults.push(`${kind} ${k}: above the water at ${clock} s`);
						if (deep > 0.1) faults.push(`${kind} ${k}: ${deep.toFixed(2)} m in the rock`);
					}
				});
			}
			expect([...new Set(faults)].slice(0, 12)).toEqual([]);
		},
		60_000
	);
});
