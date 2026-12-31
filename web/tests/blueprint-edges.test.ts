// The drawing finds its own sharp edges. On every solid of whatever content is there they are the
// ones Three.js finds, in the same order.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { shaped } from '#lib/model/scene/craft.ts';
import { sharpEdges } from '#lib/model/scene/edges.ts';
import { buildCopies } from '#lib/model/scene/geometry.ts';
import type { ModelFile } from '#lib/model/types.ts';
import { all } from './body';

const models = all<ModelFile>('model').filter((model) => model.blueprint);

describe('the sharp edges of a drawing', () => {
	it('are those of THREE.EdgesGeometry on every solid of every drawn model', () => {
		for (const model of models) {
			for (const part of model.parts) {
				if (!shaped(part) || part.params.ribbons) continue;
				for (const { geometry } of buildCopies(part, model.parts)) {
					const theirs = new THREE.EdgesGeometry(geometry, 16);
					const found = new Float32Array(sharpEdges(geometry, 16));
					const expected = theirs.attributes.position.array as Float32Array;
					const where = `${model.id}/${part.id}`;
					expect(found.length, where).toBe(expected.length);
					expect(
						found.every((value, i) => value === expected[i]),
						where
					).toBe(true);
					theirs.dispose();
				}
			}
		}
	}, 300_000);
});
