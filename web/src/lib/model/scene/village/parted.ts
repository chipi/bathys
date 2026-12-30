// A craft of the content drawn so that some of its parts can move: each named set of parts is a group of its
// own, with its own surfaces, and all that is not named is the body. Its small fittings are marked, to be
// drawn only from close by.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SceneData } from '../../types.ts';
import { buildCraft } from '../craft.ts';
import { createMaterials } from '../materials.ts';

export function partedCraft(
	model: SceneData,
	sets: Record<string, string[]>,
	leave: string[],
	renderer: THREE.WebGLRenderer,
	small: boolean,
	wetten: (material: THREE.MeshStandardMaterial) => void
) {
	const materials = createMaterials(model);
	const craft = buildCraft(model, materials, renderer, small);
	craft.mounts(null);
	const names = ['body', ...Object.keys(sets)];
	const held = new Map<string, Map<THREE.Material, THREE.BufferGeometry[]>>(
		names.flatMap((name) => [name, `${name}|fine`]).map((name) => [name, new Map()])
	);
	craft.group.updateMatrixWorld(true);
	for (const mesh of craft.meshes) {
		const id = mesh.userData.part.id;
		if (!mesh.visible || leave.includes(id)) continue;
		const name = Object.keys(sets).find((one) => sets[one].includes(id)) ?? 'body';
		const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
		for (const attribute of Object.keys(geometry.attributes)) {
			if (!['position', 'normal', 'aCraft'].includes(attribute))
				geometry.deleteAttribute(attribute);
		}
		geometry.clearGroups();
		geometry.computeBoundingSphere();
		const little = geometry.boundingSphere!.radius < 0.3;
		const into = held.get(little ? `${name}|fine` : name)!;
		const material = mesh.material as THREE.Material;
		into.set(material, [...(into.get(material) ?? []), geometry]);
	}
	const made: THREE.Material[] = [];
	const groups = new Map<string, THREE.Group>(names.map((name) => [name, new THREE.Group()]));
	const fine: THREE.Object3D[] = [];
	for (const [key, surfaces] of held) {
		const [name, little] = key.split('|');
		const group = groups.get(name)!;
		for (const [shared, geometries] of surfaces) {
			const material = shared.clone() as THREE.MeshStandardMaterial;
			material.onBeforeCompile = shared.onBeforeCompile;
			if (Object.hasOwn(shared, 'customProgramCacheKey')) {
				material.customProgramCacheKey = shared.customProgramCacheKey;
			}
			wetten(material);
			made.push(material);
			const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
			group.add(mesh);
			if (little) fine.push(mesh);
			for (const one of geometries) one.dispose();
		}
	}
	return {
		groups,
		fine,
		dispose() {
			for (const group of groups.values()) {
				for (const mesh of group.children) (mesh as THREE.Mesh).geometry.dispose();
			}
			for (const material of made) material.dispose();
			craft.dispose();
			materials.dispose();
		}
	};
}

export type Parted = ReturnType<typeof partedCraft>;
