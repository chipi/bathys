// Where each part goes as the craft comes apart, and how one of each is turned to be seen alone.
import * as THREE from 'three';
import type { Piece } from '../laid.ts';
import type { Point, SceneData } from '../types.ts';
import type { PartMesh } from './craft.ts';
import { vec } from './geometry.ts';

export type Layout = 'exploded' | 'laid';

/** One of a part, turned to face the reader. */
export interface Turned {
	meshes: PartMesh[];
	centre: THREE.Vector3;
	turn: THREE.Quaternion;
	w: number;
	h: number;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

export function createPlaces(
	data: SceneData,
	group: THREE.Group,
	meshes: PartMesh[],
	// The size of the craft as a share of a large one, which scales the gaps between parts.
	k: number
) {
	const plan = data.apart!;
	const parts = new Map(data.parts.map((part) => [part.id, part]));
	// Read while every mesh still stands where it was built.
	const homes = new Map(meshes.map((mesh) => [mesh, mesh.position.clone()]));
	const unguided = new Set(plan.unguided);

	const lines = new THREE.BufferGeometry();
	lines.setAttribute('position', new THREE.BufferAttribute(new Float32Array(meshes.length * 6), 3));
	const guides = new THREE.LineSegments(
		lines,
		new THREE.LineBasicMaterial({
			color: '#8fa6b4',
			transparent: true,
			opacity: 0.11,
			depthWrite: false
		})
	);
	guides.frustumCulled = false;
	guides.visible = false;
	// Not picked and not measured: it is no part of the craft.
	group.add(guides);

	const stageAt = (e: number, order: number) =>
		smooth(THREE.MathUtils.clamp(e * plan.stages.length - (order - 1), 0, 1));

	const offsetOf = (mesh: PartMesh, offset: Point) => {
		const out = vec(offset);
		if (parts.get(mesh.userData.part.id)!.explode?.mirror_z) out.z *= mesh.userData.side || 1;
		return out;
	};

	/** Puts every mesh where it is at take-apart value `e`, from 0 assembled to 1 fully apart. */
	function explode(e: number) {
		const position = lines.attributes.position;
		let n = 0;
		for (const mesh of meshes) {
			const home = homes.get(mesh)!;
			const own = mesh.userData.part.explode;
			mesh.position.copy(home);
			mesh.quaternion.identity();
			mesh.scale.setScalar(1);
			if (!own) continue;
			const offset = offsetOf(mesh, own.offset);
			if (own.spread) offset.addScaledVector(vec(own.spread), mesh.userData.step);
			// What is in or on a carrier first goes with it, then comes apart in its own stage.
			const carrier = plan.carriers[own.follows ?? ''];
			if (carrier) {
				const along = offsetOf(mesh, carrier.offset);
				mesh.position.addScaledVector(along, stageAt(e, carrier.order));
				offset.sub(along);
			}
			mesh.position.addScaledVector(offset, stageAt(e, own.order));
			const { id } = mesh.userData.part;
			if (mesh.position.distanceTo(home) < 0.3 * k || unguided.has(id)) continue;
			position.setXYZ(n++, home.x, home.y, home.z);
			position.setXYZ(n++, mesh.position.x, mesh.position.y, mesh.position.z);
		}
		lines.setDrawRange(0, n);
		position.needsUpdate = true;
		guides.visible = n > 0;
	}

	/** One of each part that has a row, turned to face the reader. */
	function turned(): Map<string, Turned> {
		explode(0);
		const found = new Map<string, Turned>();
		for (const id of plan.rows.flatMap((row) => row.ids)) {
			const own = meshes.filter((mesh) => mesh.userData.part.id === id);
			if (!own.length) continue;
			// Both halves of an opened shell, the rings of one limb, or the first of several copies.
			const { side } = own[0].userData;
			const chosen = data.halves?.parts.includes(id)
				? own
				: parts.get(id)!.shape === 'limb'
					? own.filter((mesh) => mesh.userData.side === side)
					: [own[0]];
			const box = new THREE.Box3();
			for (const mesh of chosen) {
				mesh.geometry.computeBoundingBox();
				box.union(mesh.geometry.boundingBox!.clone().translate(homes.get(mesh)!));
			}
			const size = box.getSize(new THREE.Vector3());
			const turn = new THREE.Quaternion();
			const about = (axis: Point) =>
				new THREE.Quaternion().setFromAxisAngle(vec(axis), Math.PI / 2);
			let [w, h] = [size.x, size.y];
			if (size.z > size.x * 1.25) {
				turn.copy(about([0, 1, 0]));
				w = size.z;
				if (size.y < size.x * 0.4) {
					turn.premultiply(about([1, 0, 0]));
					h = size.x;
				}
			} else if (size.y < size.z * 0.4) {
				turn.copy(about([1, 0, 0]));
				h = size.z;
			}
			const centre = box.getCenter(new THREE.Vector3());
			found.set(id, { meshes: chosen, centre, turn, w, h });
		}
		return found;
	}

	/** Each system's parts with their sizes as turned. */
	function pieces(all: Map<string, Turned>): { name: string; pieces: Piece[] }[] {
		return plan.rows.map(({ name, ids }) => ({
			name,
			pieces: ids.flatMap((id) => {
				const found = all.get(id);
				return found ? [{ id, w: found.w, h: found.h }] : [];
			})
		}));
	}

	return {
		home: (mesh: PartMesh) => homes.get(mesh)!,
		explode,
		turned,
		pieces,
		dispose() {
			lines.dispose();
			guides.material.dispose();
		}
	};
}
