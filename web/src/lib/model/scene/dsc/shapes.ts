// The small life of the floor, each a few dozen triangles, one metre long or across before it is sized.
import { kit, THREE } from './kit.ts';

/** An elpidiid sea cucumber lying along x, its mouth forward: a soft, wrinkled grey body on short tube
 * feet, small points along its back, and feeding tentacles spread on the mud. */
export function cucumber() {
	const body = new THREE.SphereGeometry(0.5, 11, 7);
	const p = body.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
		// Wrinkled, blunt at both ends, flat underneath.
		const wrinkle = 1 + 0.13 * Math.sin(x * 33) + 0.07 * Math.sin((y + z) * 41);
		const blunt = 1 + 0.45 * Math.abs(x) * (1 - 2 * Math.abs(x) * Math.abs(x));
		p.setXYZ(i, x, Math.max(-0.11, y * 0.29 * wrinkle * blunt), z * 0.3 * wrinkle * blunt);
	}
	body.computeVertexNormals();
	body.translate(-0.08, 0.16, 0);
	const list = [kit.tinted(body, '#a6a7a2')];
	const limb = (from: number[], to: number[], thick: number, colour: string) => {
		const a = new THREE.Vector3(...from);
		const way = new THREE.Vector3(...to).sub(a);
		const geometry = new THREE.ConeGeometry(thick, way.length(), 4, 1, true);
		geometry.applyQuaternion(
			new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize())
		);
		geometry.translate(...a.addScaledVector(way, 0.5).toArray());
		return kit.tinted(geometry, colour);
	};
	for (const side of [-1, 1]) {
		for (const x of [-0.34, -0.17, 0, 0.17]) {
			list.push(limb([x, 0.09, 0.1 * side], [x, 0, 0.17 * side], 0.05, '#83847f'));
		}
		for (const x of [-0.3, -0.05]) {
			list.push(limb([x, 0.26, 0.07 * side], [x - 0.05, 0.4, 0.12 * side], 0.035, '#a2a39e'));
		}
	}
	// Short thick tentacles ending in little pads, on the mud round the mouth.
	for (const z of [-0.2, -0.08, 0.05, 0.19]) {
		const end = [0.55 - Math.abs(z) * 0.3, 0.02, z * 1.4];
		list.push(limb([0.34, 0.14, z * 0.4], end, 0.045, '#b3b1a8'));
		const pad = new THREE.CircleGeometry(0.055, 5).rotateX(-Math.PI / 2);
		pad.translate(end[0], end[1] + 0.012, end[2]);
		list.push(kit.tinted(pad, '#c1beb3'));
	}
	return kit.mergeGeometries(list);
}

/** A xenophyophore: one cell, a test of its own mud, flat and frilled or a low lump. */
export function xenophyophore(kind: 0 | 1 | 2) {
	const random = kit.seeded(61 + kind);
	if (kind === 1) {
		const lump = new THREE.IcosahedronGeometry(0.5, 1);
		const p = lump.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const v = new THREE.Vector3().fromBufferAttribute(p, i);
			const k = 1 + 0.35 * Math.sin(v.x * 17 + v.y * 11 + v.z * 13);
			p.setXYZ(i, v.x * k, Math.max(0, v.y * k * 0.55 + 0.14), v.z * k);
		}
		lump.computeVertexNormals();
		return kit.tinted(lump, '#a8946c');
	}
	const sides = 22;
	const position: number[] = [];
	const rim = Array.from({ length: sides }, (_, i) => {
		const a = (i / sides) * Math.PI * 2;
		const r = 0.5 * (0.75 + random() * 0.25) * (i % 2 ? 0.9 : 1);
		return [Math.cos(a) * r, (kind === 2 ? 0.14 : 0.05) * (0.4 + random()), Math.sin(a) * r];
	});
	for (let i = 0; i < sides; i++) {
		const a = rim[i];
		const b = rim[(i + 1) % sides];
		position.push(0, 0.1, 0, ...b, ...a);
		position.push(0, 0.02, 0, a[0] * 0.55, 0.14, a[2] * 0.55, b[0] * 0.55, 0.14, b[2] * 0.55);
	}
	const disc = new THREE.BufferGeometry();
	disc.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	disc.computeVertexNormals();
	return kit.tinted(disc, kind ? '#bfb092' : '#9c8a66');
}

/** A small pale amphipod, one metre from head to tail before it is sized. */
export function amphipod() {
	const geometry = kit.shrimp();
	const tint = geometry.attributes.tint;
	for (let i = 0; i < tint.count; i++) {
		tint.setXYZ(i, 0.45 + tint.getX(i) * 0.9, 0.43 + tint.getY(i) * 0.9, 0.38 + tint.getZ(i) * 0.9);
	}
	return geometry.scale(1 / 0.045, 1 / 0.045, 1 / 0.045);
}
