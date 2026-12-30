// What the film takes of the drawing library. The viewer hands it over, so that the film's own code, fetched
// when a film is started, brings no second copy of the library with it.
import type * as THREE from 'three';

export type Kit = Pick<
	typeof THREE,
	| 'AdditiveBlending'
	| 'BoxGeometry'
	| 'BufferAttribute'
	| 'BufferGeometry'
	| 'CircleGeometry'
	| 'Color'
	| 'ConeGeometry'
	| 'CylinderGeometry'
	| 'DoubleSide'
	| 'Group'
	| 'LatheGeometry'
	| 'Mesh'
	| 'MeshStandardMaterial'
	| 'PlaneGeometry'
	| 'Points'
	| 'Quaternion'
	| 'ShaderMaterial'
	| 'PointLight'
	| 'SphereGeometry'
	| 'Vector2'
	| 'Vector3'
> & { mergeGeometries: (list: THREE.BufferGeometry[]) => THREE.BufferGeometry };
