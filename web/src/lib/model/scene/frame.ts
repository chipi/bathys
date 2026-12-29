// A camera that fills the picture with what is drawn, and not with one box round it.
import * as THREE from 'three';

/** The corners of every mesh's own box: a far closer outline than one box round them all. */
export function corners(meshes: THREE.Mesh[]): THREE.Vector3[] {
	return meshes
		.filter((mesh) => mesh.visible)
		.flatMap((mesh) => {
			mesh.updateWorldMatrix(true, false);
			mesh.geometry.computeBoundingBox();
			const { min, max } = mesh.geometry.boundingBox!;
			return [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
				new THREE.Vector3(
					i & 1 ? max.x : min.x,
					i & 2 ? max.y : min.y,
					i & 4 ? max.z : min.z
				).applyMatrix4(mesh.matrixWorld)
			);
		});
}

/** Where the camera stands, looking from `dir`, so that the points fill the picture. */
export function tight(camera: THREE.PerspectiveCamera, points: THREE.Vector3[], dir: number[]) {
	const d = new THREE.Vector3().fromArray(dir).normalize();
	const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), d).normalize();
	const up = new THREE.Vector3().crossVectors(d, right);
	const tanY = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
	const tanX = tanY * camera.aspect;
	const target = new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3());
	let distance = 0;
	for (let pass = 0; pass < 4; pass++) {
		distance = Math.max(
			...points.map((point) => {
				const at = point.clone().sub(target);
				const across = Math.max(Math.abs(at.dot(right)) / tanX, Math.abs(at.dot(up)) / tanY);
				return at.dot(d) + across * 1.04;
			})
		);
		// Centred on what is seen, which perspective puts off the middle of the box.
		const seen = points.map((point) => {
			const at = point.clone().sub(target);
			const depth = distance - at.dot(d);
			return [at.dot(right) / depth / tanX, at.dot(up) / depth / tanY];
		});
		const middle = (axis: number) => {
			const all = seen.map((one) => one[axis]);
			return (Math.min(...all) + Math.max(...all)) / 2;
		};
		target
			.addScaledVector(right, middle(0) * tanX * distance)
			.addScaledVector(up, middle(1) * tanY * distance);
	}
	return { position: target.clone().addScaledVector(d, distance), target, distance };
}
