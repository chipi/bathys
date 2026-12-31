// The small life of the floor, each a few dozen triangles, one metre long or across before it is sized.
import type * as Three from 'three';
import { kit, THREE } from './kit.ts';

/** An elpidiid sea cucumber lying along x, its mouth forward: a low soft body, warm pale grey, with an
 * uneven back, tube feet hidden under it and short feeding tentacles lying on the mud. No two kinds of
 * back are alike. */
export function cucumber(kind: 0 | 1) {
	const body = new THREE.SphereGeometry(0.5, 14, 9);
	const p = body.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
		const blunt = 1 + 0.5 * Math.abs(x) * (1 - 2 * Math.abs(x) * Math.abs(x));
		const lumps =
			Math.sin(x * (kind ? 17 : 23) + z * 9 + kind * 2) * Math.sin(z * 21 - x * (kind ? 11 : 7));
		const back = y > 0 ? 1 + 0.3 * lumps + 0.12 * Math.sin(x * (kind ? 7 : 12) + kind) : 1;
		p.setXYZ(
			i,
			x * 0.95,
			Math.max(-0.08, y * 0.34 * blunt * back),
			z * (kind ? 0.44 : 0.38) * blunt * (1 + 0.08 * lumps) + 0.03 * Math.sin(x * 5) * kind
		);
	}
	body.computeVertexNormals();
	body.translate(-0.06, 0.08, 0);
	const list = [kit.tinted(body, '#c6bfb2')];
	const up = new THREE.Vector3(0, 1, 0);
	for (const [z, reach] of [
		[-0.15, 0.17],
		[-0.08, 0.24],
		[-0.01, 0.19],
		[0.07, 0.25],
		[0.15, 0.16]
	]) {
		const from = new THREE.Vector3(0.36, 0.05, z * 0.7);
		const way = new THREE.Vector3(0.36 + reach, 0.01, z * 2).sub(from);
		const tentacle = new THREE.ConeGeometry(0.045, way.length(), 5, 1, true);
		tentacle.applyQuaternion(
			new THREE.Quaternion().setFromUnitVectors(up, way.clone().normalize())
		);
		tentacle.translate(...from.addScaledVector(way, 0.5).toArray());
		list.push(kit.tinted(tentacle, '#cbc4b4'));
	}
	// Paler than its mud: the side toward the eye stands away from the lamps.
	const whole = kit.mergeGeometries(list);
	const tint = whole.attributes.tint;
	for (let i = 0; i < tint.count; i++) {
		tint.setXYZ(i, tint.getX(i) * 2.5, tint.getY(i) * 1.9, tint.getZ(i) * 1.6);
	}
	return whole;
}

/** A xenophyophore: one cell, a test of its own mud, a flat unevenly frilled sheet or a low soft mound,
 * the colour of the floor a shade paler. */
export function xenophyophore(kind: 0 | 1 | 2, mud: Three.Color) {
	const random = kit.seeded(61 + kind);
	const colour = `#${mud
		.clone()
		.multiplyScalar(kind === 0 ? 0.86 : kind === 1 ? 1.35 : 1.2)
		.getHexString()}`;
	if (kind === 1) {
		// A low dome with smaller soft knobs grown on it, unevenly.
		const dome = (r: number, high: number, x: number, y: number, z: number) =>
			new THREE.SphereGeometry(r, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2)
				.scale(1, high, 0.85)
				.translate(x, y, z);
		const knobs = Array.from({ length: 9 }, (_, i) => {
			const a = i * 2.4;
			const out = 0.09 + 0.25 * Math.sqrt(i / 9);
			const r = 0.08 + 0.07 * random();
			return dome(r, 0.6, Math.cos(a) * out, 0.09 * (1 - out / 0.4), Math.sin(a) * out * 0.85);
		});
		return kit.tinted(kit.mergeGeometries([dome(0.42, 0.28, 0, 0, 0), ...knobs]), colour);
	}
	// A middle and two rings, joined, so that the light runs over it without ribs.
	const sides = 30;
	const position = [0, 0.05, 0];
	for (const ring of [0.55, 1]) {
		for (let i = 0; i < sides; i++) {
			const a = (i / sides) * Math.PI * 2;
			const wander = 0.14 * Math.sin(a * 3 + kind) + 0.05 * Math.sin(a * 5 + 2 * kind);
			const r = 0.5 * ring * (0.8 + wander * ring + 0.14 * (random() - 0.5) * ring);
			const y = ring < 1 ? 0.045 + 0.008 * random() : 0.008 + 0.025 * random();
			position.push(Math.cos(a) * r, y, Math.sin(a) * r);
		}
	}
	const index: number[] = [];
	for (let i = 0; i < sides; i++) {
		const [a, b] = [1 + i, 1 + ((i + 1) % sides)];
		index.push(0, b, a, a, b, a + sides, b, b + sides, a + sides);
	}
	const sheet = new THREE.BufferGeometry();
	sheet.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	sheet.setIndex(index);
	sheet.computeVertexNormals();
	return kit.tinted(sheet, colour);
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
