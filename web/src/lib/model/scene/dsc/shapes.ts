// The small life of the floor, each a few dozen triangles, one metre long or across before it is sized.
import type * as Three from 'three';
import { kit, THREE } from './kit.ts';

/** An elpidiid sea cucumber lying along x, its mouth forward: a plump soft body, pale grey, on tube feet
 * mostly hidden under it, a few blunt soft points on its back and short feeding tentacles on the mud. */
export function cucumber() {
	const body = new THREE.SphereGeometry(0.5, 12, 8);
	const p = body.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
		const blunt = 1 + 0.5 * Math.abs(x) * (1 - 2 * Math.abs(x) * Math.abs(x));
		const soft = 1 + 0.04 * Math.sin(x * 21);
		p.setXYZ(i, x * 0.95, Math.max(-0.13, y * 0.46 * blunt * soft), z * 0.46 * blunt * soft);
	}
	body.computeVertexNormals();
	body.translate(-0.06, 0.14, 0);
	const list = [kit.tinted(body, '#c9cac6')];
	const knob = (x: number, y: number, z: number, r: number, colour: string) =>
		kit.tinted(new THREE.SphereGeometry(r, 5, 4).translate(x, y, z), colour);
	for (const side of [-1, 1]) {
		for (const x of [-0.26, -0.04, 0.18]) {
			list.push(knob(x, 0.025, 0.14 * side, 0.045, '#b9bab5'));
		}
		list.push(knob(-0.2, 0.34, 0.08 * side, 0.055, '#d2d3cf'));
		list.push(knob(0.08, 0.35, 0.07 * side, 0.045, '#d2d3cf'));
	}
	for (const z of [-0.15, -0.05, 0.05, 0.15]) {
		list.push(knob(0.46, 0.07, z * 0.8, 0.06, '#cfcdc4'));
		list.push(knob(0.54 - Math.abs(z) * 0.2, 0.035, z * 1.2, 0.042, '#dcd9ce'));
	}
	// Paler than its mud: the side toward the eye stands away from the lamps.
	const whole = kit.mergeGeometries(list);
	const tint = whole.attributes.tint;
	for (let i = 0; i < tint.count * 3; i++) tint.array[i] *= 1.9;
	return whole;
}

/** A xenophyophore: one cell, a test of its own mud, a flat finely frilled fan or a low lump, the
 * colour of the floor a shade paler. */
export function xenophyophore(kind: 0 | 1 | 2, mud: Three.Color) {
	const random = kit.seeded(61 + kind);
	const colour = `#${mud
		.clone()
		.multiplyScalar(kind === 0 ? 1.08 : 1.18)
		.getHexString()}`;
	if (kind === 1) {
		const lump = new THREE.IcosahedronGeometry(0.4, 1);
		const p = lump.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const v = new THREE.Vector3().fromBufferAttribute(p, i);
			const k = 1 + 0.2 * Math.sin(v.x * 17 + v.y * 11 + v.z * 13);
			p.setXYZ(i, v.x * k, Math.max(0, v.y * k * 0.35 + 0.05), v.z * k);
		}
		lump.computeVertexNormals();
		return kit.tinted(lump, colour);
	}
	const sides = 48;
	const position: number[] = [];
	const rim = Array.from({ length: sides }, (_, i) => {
		const a = (i / sides) * Math.PI * 2;
		const r = 0.5 * (0.8 + 0.1 * Math.sin(a * 3 + kind) + 0.06 * random()) * (i % 2 ? 0.9 : 1);
		return [Math.cos(a) * r, i % 2 ? 0.012 : 0.04, Math.sin(a) * r];
	});
	for (let i = 0; i < sides; i++) {
		position.push(0, 0.07, 0, ...rim[(i + 1) % sides], ...rim[i]);
	}
	const disc = new THREE.BufferGeometry();
	disc.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	disc.computeVertexNormals();
	return kit.tinted(disc, colour);
}

/** A small pale amphipod, one metre from head to tail before it is sized. */
export function amphipod() {
	const geometry = kit.shrimp();
	const tint = geometry.attributes.tint;
	for (let i = 0; i < tint.count; i++) {
		tint.setXYZ(i, 1.5 + tint.getX(i), 1.52 + tint.getY(i), 1.48 + tint.getZ(i));
	}
	return geometry.scale(1 / 0.045, 1 / 0.045, 1 / 0.045);
}
