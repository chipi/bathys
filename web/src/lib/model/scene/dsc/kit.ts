// What this floor's code is built with, handed to it by the viewer. It is fetched apart from the viewer
// and may not load Three.js of its own, so it imports nothing but types.
import type * as Three from 'three';
import type { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { createLight } from '../abyss/light.ts';
import type { noise, seeded, step } from '../abyss/noise.ts';
import type { shrimp, tinted } from '../abyss/shapes.ts';
import type { sparks } from '../abyss/water.ts';
import type { waterAt } from '../../water.ts';

export interface Kit {
	THREE: Pick<
		typeof Three,
		| 'AdditiveBlending'
		| 'BufferAttribute'
		| 'BufferGeometry'
		| 'CanvasTexture'
		| 'CircleGeometry'
		| 'Color'
		| 'ConeGeometry'
		| 'DepthTexture'
		| 'Float32BufferAttribute'
		| 'FramebufferTexture'
		| 'Group'
		| 'IcosahedronGeometry'
		| 'InstancedBufferAttribute'
		| 'InstancedBufferGeometry'
		| 'InstancedMesh'
		| 'MathUtils'
		| 'Matrix4'
		| 'Mesh'
		| 'MeshBasicMaterial'
		| 'PerspectiveCamera'
		| 'PlaneGeometry'
		| 'PointLight'
		| 'Quaternion'
		| 'Scene'
		| 'ShaderMaterial'
		| 'SphereGeometry'
		| 'Sprite'
		| 'SpriteMaterial'
		| 'Vector2'
		| 'Vector3'
		| 'WebGLRenderTarget'
	>;
	mergeGeometries: typeof mergeGeometries;
	createLight: typeof createLight;
	noise: typeof noise;
	seeded: typeof seeded;
	step: typeof step;
	shrimp: typeof shrimp;
	tinted: typeof tinted;
	sparks: typeof sparks;
	waterAt: typeof waterAt;
}

export let kit: Kit;
export let THREE: Kit['THREE'];

export function use(handed: Kit) {
	kit = handed;
	THREE = handed.THREE;
}
