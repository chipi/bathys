// Normals smoothed up to a crease, as THREE's toCreasedNormals gives them, number for number. That one
// names every corner with text, which on a slow phone is a long part of building a craft.
import * as THREE from 'three';

export function creasedNormals(geometry: THREE.BufferGeometry, creaseAngle: number) {
	const least = Math.cos(creaseAngle);
	const fine = (1 + 1e-10) * 1e2;
	const result = geometry.index ? geometry.toNonIndexed() : geometry;
	const position = result.attributes.position;
	const count = position.count;

	// Each corner's number: found by a number made of its place, and then by the place itself.
	const found = new Map<number, number[]>();
	const places: number[] = [];
	// The faces that meet at each corner, in the order they come.
	const meeting: number[][] = [];
	const corner = new Int32Array(count);
	for (let v = 0; v < count; v++) {
		const x = ~~(position.getX(v) * fine);
		const y = ~~(position.getY(v) * fine);
		const z = ~~(position.getZ(v) * fine);
		const near = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791);
		let list = found.get(near);
		if (!list) found.set(near, (list = []));
		let id = -1;
		for (const n of list) {
			if (places[n * 3] === x && places[n * 3 + 1] === y && places[n * 3 + 2] === z) {
				id = n;
				break;
			}
		}
		if (id < 0) {
			id = meeting.length;
			places.push(x, y, z);
			meeting.push([]);
			list.push(id);
		}
		corner[v] = id;
	}

	const faces = count / 3;
	const own = new Float64Array(Math.floor(faces) * 3);
	for (let f = 0; f < faces; f++) {
		const i = f * 3;
		const [bx, by, bz] = [position.getX(i + 1), position.getY(i + 1), position.getZ(i + 1)];
		const ux = position.getX(i + 2) - bx;
		const uy = position.getY(i + 2) - by;
		const uz = position.getZ(i + 2) - bz;
		const vx = position.getX(i) - bx;
		const vy = position.getY(i) - by;
		const vz = position.getZ(i) - bz;
		const x = uy * vz - uz * vy;
		const y = uz * vx - ux * vz;
		const z = ux * vy - uy * vx;
		const by_length = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
		own[i] = x * by_length;
		own[i + 1] = y * by_length;
		own[i + 2] = z * by_length;
		for (let n = 0; n < 3; n++) meeting[corner[i + n]].push(i);
	}

	const normals = new Float32Array(count * 3);
	for (let v = 0; v < count; v++) {
		const face = v - (v % 3);
		const [fx, fy, fz] = [own[face], own[face + 1], own[face + 2]];
		let x = 0;
		let y = 0;
		let z = 0;
		for (const other of meeting[corner[v]]) {
			const ox = own[other];
			const oy = own[other + 1];
			const oz = own[other + 2];
			if (fx * ox + fy * oy + fz * oz > least) {
				x += ox;
				y += oy;
				z += oz;
			}
		}
		const by_length = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
		normals[v * 3] = x * by_length;
		normals[v * 3 + 1] = y * by_length;
		normals[v * 3 + 2] = z * by_length;
	}
	result.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
	return result;
}
