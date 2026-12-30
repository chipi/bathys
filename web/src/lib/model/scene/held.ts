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
	small: boolean,
	// What a scene does to the surfaces it takes, as a sea does.
	wetten?: (material: THREE.MeshStandardMaterial) => void
) {
	const materials = createMaterials(model);
	const craft = buildCraft(model, materials, renderer, small);
	craft.mounts(null);
	// Its small fittings are kept apart, and drawn only from close by.
	const by = new Map<THREE.Material, THREE.BufferGeometry[]>();
	const little = new Map<THREE.Material, THREE.BufferGeometry[]>();
	const loose: THREE.Object3D[] = [];
	craft.group.updateMatrixWorld(true);
	for (const mesh of craft.meshes) {
		if (!mesh.visible || leave.includes(mesh.userData.part.id)) continue;
		const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
		for (const name of Object.keys(geometry.attributes)) {
			if (!['position', 'normal', 'aCraft'].includes(name)) geometry.deleteAttribute(name);
		}
		geometry.clearGroups();
		geometry.computeBoundingSphere();
		const into = geometry.boundingSphere!.radius < 0.3 ? little : by;
		into.set(mesh.material, [...(into.get(mesh.material) ?? []), geometry]);
		for (const child of mesh.children) {
			const own = child.clone();
			child.matrixWorld.decompose(own.position, own.quaternion, own.scale);
			loose.push(own);
		}
	}
	for (const material of new Set([...by.keys(), ...little.keys()])) {
		wetten?.(material as THREE.MeshStandardMaterial);
	}
	const group = new THREE.Group();
	const fine = new THREE.Group();
	for (const [into, held] of [
		[group, by],
		[fine, little]
	] as const) {
		for (const [material, geometries] of held) {
			into.add(new THREE.Mesh(mergeGeometries(geometries), material));
			for (const one of geometries) one.dispose();
		}
	}
	if (loose.length) fine.add(...loose);
	group.add(fine);
	return {
		group,
		fine,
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
