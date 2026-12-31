// The viewer's own tools, handed to the rift floor's code, which is fetched apart from the viewer.
import {
	BufferAttribute,
	BufferGeometry,
	CatmullRomCurve3,
	CircleGeometry,
	Color,
	CylinderGeometry,
	DoubleSide,
	Euler,
	Float32BufferAttribute,
	FramebufferTexture,
	Group,
	IcosahedronGeometry,
	InstancedBufferAttribute,
	InstancedBufferGeometry,
	InstancedMesh,
	MathUtils,
	Matrix4,
	Mesh,
	Object3D,
	OctahedronGeometry,
	PlaneGeometry,
	PointLight,
	Quaternion,
	Scene,
	ShaderMaterial,
	SphereGeometry,
	TubeGeometry,
	Vector2,
	Vector3
} from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { createLight } from '../abyss/light.ts';
import { noise, seeded, step } from '../abyss/noise.ts';
import { tinted } from '../abyss/shapes.ts';
import { snow } from '../abyss/water.ts';

export const kit = {
	BufferAttribute,
	BufferGeometry,
	CatmullRomCurve3,
	CircleGeometry,
	Color,
	CylinderGeometry,
	DoubleSide,
	Euler,
	Float32BufferAttribute,
	FramebufferTexture,
	Group,
	IcosahedronGeometry,
	InstancedBufferAttribute,
	InstancedBufferGeometry,
	InstancedMesh,
	MathUtils,
	Matrix4,
	Mesh,
	Object3D,
	OctahedronGeometry,
	PlaneGeometry,
	PointLight,
	Quaternion,
	Scene,
	ShaderMaterial,
	SphereGeometry,
	TubeGeometry,
	Vector2,
	Vector3,
	mergeGeometries,
	mergeVertices,
	createLight,
	noise,
	seeded,
	step,
	snow,
	tinted
};

export type Kit = typeof kit;
