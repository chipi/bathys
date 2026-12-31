// A walk on the floor, for every model of whatever content is there that has one: the arm reaches the
// stalk and its jaws close round it, the water rests once nothing is left to move, and however the
// picture is turned by hand the camera stays out of the craft and above the floor.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { shaped } from '#lib/model/scene/craft.ts';
import { buildCopies } from '#lib/model/scene/geometry.ts';
import { createWalk } from '#lib/model/scene/walk/index.ts';
import { kit } from '#lib/model/scene/walk/kit.ts';
import type { ModelFile } from '#lib/model/types.ts';
import { all } from './body';

const walks = all<ModelFile>('model').filter((model) => model.scene?.coral);

/** The meshes past the near elbow, built and set as the viewer sets them. */
function arm(model: ModelFile) {
	const build = (which: RegExp) =>
		model.parts
			.filter((part) => which.test(part.id))
			.flatMap((part) => {
				if (!shaped(part)) return [];
				return buildCopies(part, model.parts)
					.filter(({ side }) => side > 0)
					.map(({ geometry }) => {
						geometry.computeBoundingBox();
						const home = geometry.boundingBox!.getCenter(new THREE.Vector3());
						geometry.translate(-home.x, -home.y, -home.z);
						const mesh = new THREE.Mesh(geometry);
						mesh.position.copy(home);
						return mesh;
					});
			});
	const meshes = build(/^(forearm|wrist|jaw|t-handle)/);
	const jaws = build(/^jaws$/);
	const [elbow] = build(/^elbow$/);
	return {
		meshes: [...meshes.filter((m) => !jaws.some((j) => j.id === m.id)), ...jaws],
		jaws,
		elbow
	};
}

const moment = (model: ModelFile, stop: string, clock: number) => ({
	stop,
	lit: true,
	water: new THREE.Color(),
	share: 0,
	particles: 'none' as const,
	rings: !!model.scene!.moments?.[stop]?.rings,
	clock
});

describe('a walk on the floor', () => {
	it('brings the jaws to the stalk the rings run along, and the arm hangs away from it first', () => {
		for (const model of walks) {
			const { meshes, jaws, elbow } = arm(model);
			if (!elbow) continue;
			const walk = createWalk(kit, model.scene!, false, false);
			walk.reach({ meshes, jaws, elbow: elbow.position });
			const tips = () => {
				const found: THREE.Vector3[] = [];
				let low = Infinity;
				const points = jaws.flatMap((jaw) => {
					jaw.updateMatrixWorld(true);
					const p = jaw.geometry.attributes.position;
					return Array.from({ length: p.count }, (_, i) =>
						new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(jaw.matrixWorld)
					);
				});
				for (const at of points) low = Math.min(low, at.y);
				for (const at of points) if (at.y < low + 0.03) found.push(at);
				return found
					.reduce((sum, at) => sum.add(at), new THREE.Vector3())
					.divideScalar(found.length);
			};
			walk.set(moment(model, 'coral', 0));
			const hanging = tips();
			walk.set(moment(model, 'coral', 4));
			const holding = tips();
			// the nearest rung of light to the jaws is at the jaws
			let nearest = Infinity;
			walk.group.updateMatrixWorld(true);
			walk.group.traverse((o) => {
				const rings = o as THREE.InstancedMesh;
				if (!rings.isInstancedMesh) return;
				const each = new THREE.Matrix4();
				for (let i = 0; i < rings.count; i++) {
					rings.getMatrixAt(i, each);
					const at = new THREE.Vector3().setFromMatrixPosition(each.premultiply(rings.matrixWorld));
					if (new THREE.Vector3().setFromMatrixScale(each).length() > 0.1)
						nearest = Math.min(nearest, at.distanceTo(holding));
				}
			});
			expect(hanging.distanceTo(holding), model.id).toBeGreaterThan(0.2);
			walk.set(moment(model, 'coral', 3));
			walk.group.traverse((o) => {
				const rings = o as THREE.InstancedMesh;
				if (!rings.isInstancedMesh) return;
				const each = new THREE.Matrix4();
				rings.getMatrixAt(0, each);
				const at = new THREE.Vector3().setFromMatrixPosition(each.premultiply(rings.matrixWorld));
				expect(at.distanceTo(tips()), `${model.id}: the first ring`).toBeLessThan(0.08);
			});
			expect(Number.isFinite(nearest), model.id).toBe(true);
			walk.dispose();
		}
	});

	it('rests once the rings have died and the animals have gone', () => {
		for (const model of walks) {
			const walk = createWalk(kit, model.scene!, false, false);
			for (const [stop, moving, resting] of [
				['coral', 170, 182],
				['others', 30, 34]
			] as const) {
				walk.set(moment(model, stop, 100));
				walk.set(moment(model, stop, 100 + moving));
				expect(walk.awake(stop), `${model.id}: ${stop} at ${moving} s`).toBe(true);
				walk.set(moment(model, stop, 100 + resting));
				expect(walk.awake(stop), `${model.id}: ${stop} at ${resting} s`).toBe(false);
			}
			walk.dispose();
		}
	});

	it('holds a camera turned by hand above the floor and out of the craft', () => {
		for (const model of walks) {
			const walk = createWalk(kit, model.scene!, false, false);
			for (const narrow of [false, true]) {
				for (const { id } of model.scene!.stops ?? []) {
					const { eye, aim } = walk.view({ stop: id }, narrow);
					const { azimuth, polar } = walk.limits(id, eye, aim, narrow);
					const offset = eye.clone().sub(aim);
					const far = offset.length();
					const turn = Math.atan2(offset.x, offset.z);
					const stands = Math.hypot(eye.x, eye.z);
					for (const by of [azimuth[0], 0, azimuth[1]]) {
						for (const lean of polar) {
							const at = new THREE.Vector3().setFromSphericalCoords(far, lean, turn + by).add(aim);
							const where = `${model.id}, ${id}, ${narrow ? 'upright' : 'wide'}`;
							expect(Math.hypot(at.x, at.z), where).toBeGreaterThan(Math.min(1.6, stands * 0.8));
							const kept = at.clone();
							walk.clear(kept);
							expect(kept.y - at.y, `${where}: under the floor`).toBeLessThan(0.06);
						}
					}
				}
			}
			walk.dispose();
		}
	});
});
