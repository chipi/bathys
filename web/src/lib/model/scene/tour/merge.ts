// What never moves on its own, gathered by surface so that it is drawn in few calls. The pieces are read
// and left as they are: what comes back is a copy that stands where they stood.
import type * as T from 'three';
import type { TourKit } from './kit.ts';

export function gather(kit: TourKit, roots: T.Object3D[]) {
	const { three } = kit;
	const group = new three.Group();
	const made: T.BufferGeometry[] = [];
	const together = new Map<string, { like: T.Mesh; geometries: T.BufferGeometry[] }>();
	for (const root of roots) {
		root.updateWorldMatrix(true, true);
		root.traverseVisible((object) => {
			const mesh = object as T.Mesh;
			if (!mesh.isMesh) return;
			const { geometry, material } = mesh;
			// Clear surfaces are drawn in the order of their distance, and a mirrored piece turns its
			// faces inside out: both stay apart.
			if (Array.isArray(material) || material.transparent || mesh.matrixWorld.determinant() < 0) {
				const apart = mesh.clone(false);
				mesh.matrixWorld.decompose(apart.position, apart.quaternion, apart.scale);
				group.add(apart);
				return;
			}
			const names = Object.keys(geometry.attributes).sort();
			const key = [
				material.uuid,
				mesh.castShadow,
				mesh.receiveShadow,
				!!geometry.index,
				...names.map((name) => `${name}${geometry.attributes[name].itemSize}`)
			].join(' ');
			const copy = geometry.clone().applyMatrix4(mesh.matrixWorld);
			copy.clearGroups();
			const into = together.get(key) ?? { like: mesh, geometries: [] };
			into.geometries.push(copy);
			together.set(key, into);
		});
	}
	for (const { like, geometries } of together.values()) {
		const one = three.mergeGeometries(geometries)!;
		for (const each of geometries) each.dispose();
		made.push(one);
		const mesh = new three.Mesh(one, like.material);
		mesh.castShadow = like.castShadow;
		mesh.receiveShadow = like.receiveShadow;
		group.add(mesh);
	}
	return {
		group,
		dispose() {
			for (const one of made) one.dispose();
		}
	};
}
