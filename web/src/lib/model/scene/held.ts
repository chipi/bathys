import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SceneData } from '../types.ts';
import { buildCraft } from './craft.ts';
import { createMaterials } from './materials.ts';

// Another craft as its own model has it, standing in a scene: its pieces gathered by surface. Nothing of the
// model is changed, and none of its pieces can be chosen.
export function heldCraft(
	model: SceneData,
	leave: string[],
	renderer: THREE.WebGLRenderer,
	small: boolean
) {
	const materials = createMaterials(model);
	const craft = buildCraft(model, materials, renderer, small);
	craft.mounts(null);
	const by = new Map<THREE.Material, THREE.BufferGeometry[]>();
	const loose: THREE.Object3D[] = [];
	craft.group.updateMatrixWorld(true);
	for (const mesh of craft.meshes) {
		if (!mesh.visible || leave.includes(mesh.userData.part.id)) continue;
		const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
		for (const name of Object.keys(geometry.attributes)) {
			if (!['position', 'normal', 'aCraft'].includes(name)) geometry.deleteAttribute(name);
		}
		geometry.clearGroups();
		by.set(mesh.material, [...(by.get(mesh.material) ?? []), geometry]);
		for (const child of mesh.children) {
			const own = child.clone();
			child.matrixWorld.decompose(own.position, own.quaternion, own.scale);
			loose.push(own);
		}
	}
	const group = new THREE.Group();
	for (const [material, geometries] of by) {
		group.add(new THREE.Mesh(mergeGeometries(geometries), material));
		for (const one of geometries) one.dispose();
	}
	group.add(...loose);
	return {
		group,
		dispose() {
			craft.dispose();
			materials.dispose();
		}
	};
}

/** Fetches the model that `data` holds and stands it in `scene`; `done` is told once it is there. */
export function holdIn(
	scene: THREE.Scene,
	data: SceneData,
	renderer: THREE.WebGLRenderer,
	small: boolean,
	done: () => void
): () => void {
	const holds = data.holds;
	let held: ReturnType<typeof heldCraft> | undefined;
	let gone = false;
	if (holds) {
		fetch(holds.href)
			.then((response) => response.json() as Promise<SceneData>)
			.then((model) => {
				if (gone) return;
				held = heldCraft(model, holds.leave ?? [], renderer, small);
				held.group.position.set(...holds.position);
				held.group.rotation.y = holds.turn;
				scene.add(held.group);
				done();
			})
			// The page stands without what it holds.
			.catch((error: unknown) => console.warn(error));
	}
	return () => {
		gone = true;
		held?.dispose();
	};
}
