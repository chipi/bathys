// July 1963: after some weeks in the sea the buildings carry a thin film of green on their shady sides and
// at their feet, with a few tufts. The crew scrubbed it off again and again, so how much there was on an
// evening is our estimate.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SiteBuilding, SiteData } from '#lib/site/types.ts';
import { buildCopies, type ShapedPart } from '../geometry.ts';
import { noise, seeded } from './noise.ts';
import { underwater } from './reef.ts';

const UP = new THREE.Vector3(0, 1, 0);
// The steel and paint that stand in the water.
const OUTSIDE = /^(yellow|steel|trim|lead)/;
const TINTS = ['#44582a', '#506030', '#3a5026', '#5a5c2c'];

interface Spot {
	at: THREE.Vector3;
	normal: THREE.Vector3;
	foot: boolean;
}

export function algae(buildings: SiteBuilding[], lamps: SiteData['lights'], small: boolean) {
	const random = seeded(41);
	const spots: Spot[] = [];
	const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
	for (const { data, position, turn } of buildings) {
		if (!data) continue;
		const place = new THREE.Matrix4()
			.makeRotationY(turn)
			.setPosition(position[0], position[1], position[2]);
		for (const part of data.parts) {
			if (!part.modelled || part.shape === 'paint' || part.mount || part.hidden_inside) continue;
			if (!OUTSIDE.test(part.finish)) continue;
			for (const { geometry } of buildCopies(part as ShapedPart, data.parts)) {
				geometry.applyMatrix4(place);
				const P = geometry.attributes.position;
				const n = geometry.index ? geometry.index.count : P.count;
				for (let i = 0; i < n; i += 3) {
					[a, b, c].forEach((u, k) =>
						u.fromBufferAttribute(P, geometry.index ? geometry.index.getX(i + k) : i + k)
					);
					const normal = b.clone().sub(a).cross(c.clone().sub(a));
					const area = normal.length() / 2;
					if (!area) continue;
					normal.normalize();
					const foot = Math.min(a.y, b.y, c.y) < position[1] + 0.45;
					if (normal.y > -0.15 && !foot) continue;
					for (let k = area * (foot ? 160 : 90); k > random(); k--) {
						const root = Math.sqrt(random());
						const share = random();
						const at = a
							.clone()
							.multiplyScalar(1 - root)
							.addScaledVector(b, root * (1 - share))
							.addScaledVector(c, root * share);
						// It comes in patches, not evenly.
						if (noise(at.x * 2.3, at.y * 2.3, at.z * 2.3) < 0.52) continue;
						spots.push({ at, normal: normal.clone(), foot });
					}
				}
				geometry.dispose();
			}
		}
	}
	const material = () => {
		const made = new THREE.MeshStandardMaterial({
			roughness: 1,
			side: THREE.DoubleSide,
			transparent: true,
			opacity: 0.6,
			depthWrite: false
		});
		underwater(made, lamps);
		return made;
	};
	const limit = Math.min(small ? 1400 : 3200, spots.length);
	const chosen = Array.from(
		{ length: limit },
		(_, i) => spots[Math.floor((i * spots.length) / limit)]
	);
	const tufted = chosen.filter((s, i) => s.foot && i % 12 === 0);
	const blade = (turned: number) =>
		new THREE.PlaneGeometry(0.22, 1).translate(0, 0.5, 0).rotateY(turned);
	const films = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 7), material(), chosen.length);
	const tufts = new THREE.InstancedMesh(
		mergeGeometries([blade(0), blade(1.05), blade(2.1)]),
		material(),
		tufted.length
	);
	const dummy = new THREE.Object3D();
	const forward = new THREE.Vector3(0, 0, 1);
	const tint = () => new THREE.Color(TINTS[Math.floor(random() * TINTS.length)]);
	chosen.forEach(({ at, normal }, i) => {
		dummy.position.copy(at).addScaledVector(normal, 0.006);
		dummy.quaternion.setFromUnitVectors(forward, normal);
		dummy.rotateZ(random() * 6);
		const size = 0.016 + random() * 0.034;
		dummy.scale.set(size, size * (0.5 + random() * 0.6), 1);
		dummy.updateMatrix();
		films.setMatrixAt(i, dummy.matrix);
		films.setColorAt(i, tint());
	});
	tufted.forEach(({ at, normal }, i) => {
		dummy.position.copy(at);
		dummy.quaternion.setFromUnitVectors(UP, UP.clone().lerp(normal, 0.6).normalize());
		dummy.rotateY(random() * 6);
		dummy.scale.setScalar(0.03 + random() * 0.05);
		dummy.updateMatrix();
		tufts.setMatrixAt(i, dummy.matrix);
		tufts.setColorAt(i, tint());
	});
	const group = new THREE.Group();
	films.name = 'algae-film';
	tufts.name = 'algae-tufts';
	films.computeBoundingSphere();
	tufts.computeBoundingSphere();
	group.add(films, tufts);
	return group;
}
