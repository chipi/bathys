// What the tour draws with. The viewer hands it over, so that the tour's own file loads with its page and
// brings no second door to Three.js (RFC-021).
import {
	BackSide,
	BoxGeometry,
	BufferAttribute,
	BufferGeometry,
	CircleGeometry,
	Color,
	ConeGeometry,
	CylinderGeometry,
	DoubleSide,
	Group,
	LatheGeometry,
	MathUtils,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	Plane,
	PlaneGeometry,
	PointLight,
	Points,
	Quaternion,
	ShaderMaterial,
	SphereGeometry,
	TorusGeometry,
	Vector2,
	Vector3
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildCraft } from '../craft.ts';
import { heldCraft } from '../held.ts';
import { createMaterials } from '../materials.ts';
import { createStage } from '../stage.ts';
import { createSurface } from '../surface.ts';
import { createPeople } from '../village/people.ts';

export const kit = {
	buildCraft,
	createMaterials,
	createPeople,
	createStage,
	createSurface,
	heldCraft,
	// The classes the people and the tour's own shapes are made of, named one by one: handing over the
	// whole library would put all of it into the viewer.
	three: {
		BackSide,
		BoxGeometry,
		BufferAttribute,
		BufferGeometry,
		CircleGeometry,
		Color,
		ConeGeometry,
		CylinderGeometry,
		DoubleSide,
		Group,
		LatheGeometry,
		MathUtils,
		Mesh,
		MeshBasicMaterial,
		MeshStandardMaterial,
		Plane,
		PlaneGeometry,
		PointLight,
		Points,
		Quaternion,
		ShaderMaterial,
		SphereGeometry,
		TorusGeometry,
		Vector2,
		Vector3,
		mergeGeometries
	}
};

export type TourKit = typeof kit;
