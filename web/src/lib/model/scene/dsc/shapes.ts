// The small life of the floor, each a few dozen triangles, one metre long or across before it is sized.
import type * as Three from 'three';
import { kit, THREE } from './kit.ts';

/** An elpidiid sea cucumber lying along x, its mouth forward: a soft body of pale grey skin with the dark
 * loop of its gut showing through, a fringe of fine tube feet round its foot, a few small soft points on
 * its back and short feeding tentacles on the mud. */
export function cucumber(kind: 0 | 1) {
	const body = new THREE.SphereGeometry(0.5, 14, 10);
	const p = body.attributes.position;
	const shade = new Float32Array(p.count * 3);
	const skin = new THREE.Color('#d8d3c8');
	const gut = new THREE.Color('#665743');
	const colour = new THREE.Color();
	for (let i = 0; i < p.count; i++) {
		const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
		const blunt = 1 + 0.5 * Math.abs(x) * (1 - 2 * Math.abs(x) * Math.abs(x));
		const soft =
			1 + 0.09 * Math.sin(x * (kind ? 11 : 15) + z * 6) * Math.sin(z * 9 - x * 4 + kind * 2);
		p.setXYZ(
			i,
			x * 0.95,
			Math.max(-0.09, y * 0.38 * blunt * soft),
			z * (kind ? 0.44 : 0.4) * blunt * soft + 0.035 * Math.sin(x * 5) * kind
		);
		// The gut winds from mouth to tail, and is seen through the thin skin of the flank.
		const loop = Math.max(0, 1 - Math.abs(y - 0.06 - 0.13 * Math.sin(x * 14 + kind * 3)) * 7);
		colour.copy(skin).lerp(gut, Math.abs(x) < 0.38 ? loop * 0.7 : 0);
		colour.toArray(shade, i * 3);
	}
	body.computeVertexNormals();
	body.translate(-0.06, 0.1, 0);
	body.deleteAttribute('uv');
	body.setAttribute('tint', new THREE.BufferAttribute(shade, 3));
	const list: Three.BufferGeometry[] = [body.toNonIndexed()];
	const up = new THREE.Vector3(0, 1, 0);
	// Soft points: rounded at the tip, as nothing of hers is sharp.
	const point = (from: number[], to: number[], thick: number, shade: string) => {
		const a = new THREE.Vector3(...from);
		const way = new THREE.Vector3(...to).sub(a);
		const stalk = new THREE.ConeGeometry(thick, way.length() * 1.5, 5, 1, true);
		stalk.translate(0, way.length() * 0.25, 0);
		stalk.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, way.clone().normalize()));
		stalk.translate(...a.clone().addScaledVector(way, 0.5).toArray());
		const tip = new THREE.SphereGeometry(thick * 0.42, 5, 3).translate(
			...(to as [number, number, number])
		);
		return [kit.tinted(stalk, shade), kit.tinted(tip, shade)];
	};
	// The fringe: a thin ruffled skirt of tube feet joined, spread on the mud round the foot.
	const sides = 40;
	const skirt: number[] = [];
	const foot = (i: number, wide: number): [number, number, number] => {
		const a = (i / sides) * Math.PI * 2;
		const ruffle = wide ? 1 + 0.16 * (i % 2) : 0;
		return [
			Math.cos(a) * (0.42 + wide * ruffle) - 0.06,
			wide ? 0.006 + 0.012 * (i % 2) : 0.07,
			Math.sin(a) * ((kind ? 0.17 : 0.15) + wide * ruffle)
		];
	};
	for (let i = 0; i < sides; i++) {
		const [a, b, c, d] = [foot(i, 0), foot(i + 1, 0), foot(i + 1, 0.065), foot(i, 0.065)];
		skirt.push(...a, ...b, ...c, ...a, ...c, ...d);
	}
	const fringe = new THREE.BufferGeometry();
	fringe.setAttribute('position', new THREE.Float32BufferAttribute(skirt, 3));
	fringe.computeVertexNormals();
	list.push(kit.tinted(fringe, '#bdb6a8'));
	for (const side of [-1, 1]) {
		list.push(...point([-0.2, 0.22, 0.08 * side], [-0.24, 0.33, 0.11 * side], 0.035, '#ddd7cb'));
		list.push(...point([0.1, 0.23, 0.07 * side], [0.09, 0.31, 0.1 * side], 0.03, '#ddd7cb'));
	}
	for (const [z, reach] of [
		[-0.13, 0.15],
		[-0.05, 0.2],
		[0.04, 0.17],
		[0.13, 0.14]
	]) {
		list.push(...point([0.36, 0.07, z * 0.7], [0.36 + reach, 0.014, z * 1.8], 0.038, '#d6cfbf'));
	}
	// Paler than its mud: the side toward the eye stands away from the lamps.
	const whole = kit.mergeGeometries(list);
	const tint = whole.attributes.tint;
	for (let i = 0; i < tint.count; i++) {
		tint.setXYZ(i, tint.getX(i) * 1.3, tint.getY(i) * 1.3, tint.getZ(i) * 1.3);
	}
	return whole;
}

/** A xenophyophore: one cell, a test of its own mud, soft folds with pits between them. A lacy mound, a
 * folded cushion, or a flat fan with a frilled edge. */
export function xenophyophore(kind: 0 | 1 | 2, mud: Three.Color) {
	const [across, high, folds] = [
		[0.4, 0.24, 17],
		[0.48, 0.13, 13],
		[0.55, 0.035, 15]
	][kind];
	const pit = mud.clone().multiplyScalar(0.55);
	const ridge = mud.clone().multiplyScalar(1.22);
	const [rings, sides] = [10, 34];
	const position: number[] = [];
	const tint: number[] = [];
	const index: number[] = [];
	const colour = new THREE.Color();
	for (let j = 0; j <= rings; j++) {
		const out = j / rings;
		for (let i = 0; i < sides; i++) {
			const a = (i / sides) * Math.PI * 2;
			const edge = 1 + 0.17 * Math.sin(a * 3 + kind * 2) + 0.09 * Math.sin(a * 7 + kind);
			const r = across * out * edge;
			const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
			// Where two sets of wandering lines cross there is a pit, and a wall between the pits.
			const fold =
				Math.abs(Math.sin(x * folds + 2 * Math.sin(z * folds * 0.7 + kind))) *
				Math.abs(Math.sin(z * folds + 2 * Math.sin(x * folds * 0.8 + 1)));
			const dome = Math.sqrt(Math.max(0, 1 - out * out));
			const frill = kind === 2 ? 0.05 * out ** 4 * Math.max(0, Math.sin(a * 9)) : 0;
			const y = j === rings ? 0.004 + frill : high * dome * (0.45 + 0.75 * fold) + 0.01 + frill;
			position.push(x, y, z);
			colour.copy(pit).lerp(ridge, Math.min(1, 0.25 + fold * 1.3));
			tint.push(colour.r, colour.g, colour.b);
			if (j < rings) {
				const p = j * sides + i;
				const q = j * sides + ((i + 1) % sides);
				index.push(p, q, p + sides, q, q + sides, p + sides);
			}
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	geometry.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 3));
	geometry.setIndex(index);
	geometry.computeVertexNormals();
	return geometry;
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
