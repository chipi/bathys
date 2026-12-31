// A craft's creased normals are worked out without text. On every solid of whatever content is there
// they are the ones Three.js gives, to the last bit.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { describe, expect, it } from 'vitest';
import { shaped } from '#lib/model/scene/craft.ts';
import { creasedNormals } from '#lib/model/scene/creased.ts';
import { buildCopies } from '#lib/model/scene/geometry.ts';
import type { ModelFile } from '#lib/model/types.ts';
import { all } from './body';

const same = (geometry: THREE.BufferGeometry, degrees: number) => {
	const angle = THREE.MathUtils.degToRad(degrees);
	const theirs = toCreasedNormals(geometry.clone(), angle).attributes.normal.array;
	const ours = creasedNormals(geometry.clone(), angle).attributes.normal.array;
	return ours.length === theirs.length && ours.every((value, i) => Object.is(value, theirs[i]));
};

describe('the creased normals of a craft', () => {
	it('are those of THREE.toCreasedNormals on every solid of every model', () => {
		for (const model of all<ModelFile>('model')) {
			for (const part of model.parts) {
				if (!shaped(part) || part.params.ribbons) continue;
				for (const { geometry } of buildCopies(part, model.parts)) {
					expect(same(geometry, 35), `${model.id}/${part.id}`).toBe(true);
				}
			}
		}
	}, 600_000);

	it('are the same at a sharp and at a soft crease, with and without an index', () => {
		for (const geometry of [
			new THREE.BoxGeometry(1, 2, 3, 3, 3, 3),
			new THREE.IcosahedronGeometry(1, 3),
			new THREE.CylinderGeometry(0.2, 0.3, 1, 9, 2)
		]) {
			for (const degrees of [10, 26, 45, 90]) expect(same(geometry, degrees)).toBe(true);
		}
	});
});
