// The reef: the cut through it swept along its length and roughened, then coral set on it. Its depths
// are the site file's; its shape, its coral and their places are illustration, and the page says so.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { CoralKind, Reef } from '#lib/site/types.ts';
import { noise, seeded } from './noise.ts';

export interface Spot {
	at: THREE.Vector3;
	up: THREE.Vector3;
}

interface Station {
	x: number;
	y: number;
	// The profile's normal, out of the rock into the water.
	nx: number;
	ny: number;
}

function stations(profile: [number, number][]): Station[] {
	const out: Station[] = [];
	// From the lagoon to the deep, so that the normal to the left of the way looks into the water.
	for (let i = 1; i < profile.length; i++) {
		const [ax, ay] = profile[i - 1];
		const [bx, by] = profile[i];
		const length = Math.hypot(bx - ax, by - ay);
		const step = by < -55 ? 4 : 0.8;
		const count = Math.max(1, Math.ceil(length / step));
		for (let k = i === 1 ? 0 : 1; k <= count; k++) {
			const t = k / count;
			out.push({
				x: ax + (bx - ax) * t,
				y: ay + (by - ay) * t,
				nx: (by - ay) / length,
				ny: -(bx - ax) / length
			});
		}
	}
	return out;
}

/** How far the ground is level by the buildings, 1 on it and 0 well away. */
function level(reef: Reef, x: number, z: number) {
	let out = 0;
	for (const [cx, cz, hx, hz] of reef.clear) {
		const d = Math.max(Math.abs(x - cx) - hx, Math.abs(z - cz) - hz);
		out = Math.max(out, 1 - THREE.MathUtils.smoothstep(d, 0, 2.5));
	}
	return out;
}

export function createSurface(reef: Reef) {
	const rows = stations(reef.profile);
	const [z0, z1] = reef.width;

	// The ground at the profile's station `i` and at `z`.
	function point(i: number, z: number, out: THREE.Vector3) {
		const { x, y, nx, ny } = rows[i];
		const steep = 1 - Math.abs(ny);
		// Level by the buildings on top; on the wall, only the cabin's own perch is kept clear.
		const flat =
			y > -13
				? level(reef, x, z)
				: y > -29 && y < -20
					? 1 - THREE.MathUtils.smoothstep(Math.abs(z - 0.5), 1.2, 3.5)
					: 0;
		const big = (noise(x * 0.22, y * 0.22, z * 0.22) - 0.5) * 2;
		const rough = (noise(x * 0.6, y * 0.6, z * 0.6) - 0.5) * 2;
		const fine = (noise(x * 1.7, y * 1.7, z * 1.7) - 0.5) * 2;
		const amount = (0.14 + steep * 1.25) * (1 - flat) + 0.012;
		const push = (big * steep * 1.3 + rough + fine * 0.35) * amount;
		// Spurs and gullies, so that the edge of the ledge runs unevenly. The cabin's perch keeps its line.
		const edge = THREE.MathUtils.smoothstep(-y, 9, 12.5);
		const spur =
			edge *
			((noise(z * 0.11, y * 0.035, 3) - 0.5) * 6 + (noise(z * 0.33, y * 0.1, 8) - 0.5) * 2) *
			THREE.MathUtils.smoothstep(Math.abs(z - 0.5), 2.5, 11);
		return out.set(x + nx * push + spur, y + ny * push, z + fine * steep * 0.4);
	}

	// A station of the profile by the share of the way along it, down to `floor` metres.
	const within = (floor: number) =>
		rows.map((row, i) => [row, i] as const).filter(([r]) => r.y > floor);

	return { rows, z0, z1, point, within };
}

export type Surface = ReturnType<typeof createSurface>;

export function reefMesh(reef: Reef, surface: Surface, small: boolean) {
	const { rows, z0, z1, point } = surface;
	const across = Math.round((z1 - z0) / (small ? 1.6 : 1.05));
	const position = new Float32Array(rows.length * (across + 1) * 3);
	const v = new THREE.Vector3();
	rows.forEach((_, i) => {
		for (let k = 0; k <= across; k++) {
			point(i, z0 + ((z1 - z0) * k) / across, v);
			v.toArray(position, (i * (across + 1) + k) * 3);
		}
	});
	const index: number[] = [];
	for (let i = 1; i < rows.length; i++) {
		for (let k = 0; k < across; k++) {
			const a = (i - 1) * (across + 1) + k;
			const b = i * (across + 1) + k;
			index.push(a, a + 1, b, a + 1, b + 1, b);
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
	geometry.setIndex(index);
	geometry.computeVertexNormals();
	const normal = geometry.attributes.normal;
	const colour = new Float32Array(position.length);
	const sand = new THREE.Color('#b3a27e');
	const rock = new THREE.Color('#645a4c');
	const pink = new THREE.Color('#8a6472');
	const green = new THREE.Color('#596344');
	const c = new THREE.Color();
	for (let i = 0; i < normal.count; i++) {
		const [x, y, z] = [position[i * 3], position[i * 3 + 1], position[i * 3 + 2]];
		const up = Math.abs(normal.getY(i));
		c.copy(rock)
			.lerp(pink, THREE.MathUtils.smoothstep(noise(x * 0.9, y * 0.9, z * 0.9), 0.55, 0.75))
			.lerp(green, THREE.MathUtils.smoothstep(noise(x * 0.5 + 9, y * 0.5, z * 0.5), 0.55, 0.75));
		const sandy =
			THREE.MathUtils.smoothstep(up, 0.72, 0.9) *
			Math.max(
				level(reef, x, z),
				THREE.MathUtils.smoothstep(noise(x * 0.17, 1, z * 0.17), 0.34, 0.5)
			);
		c.lerp(sand, sandy).multiplyScalar(
			0.6 + noise(x * 3, y * 3, z * 3) * 0.3 + noise(x * 0.8 + 3, y * 0.8, z * 0.8) * 0.45
		);
		c.toArray(colour, i * 3);
	}
	geometry.setAttribute('color', new THREE.BufferAttribute(colour, 3));
	const time = { value: 0 };
	const material = new THREE.MeshStandardMaterial({
		vertexColors: true,
		roughness: 1,
		metalness: 0,
		side: THREE.DoubleSide
	});
	// The sun's moving net of light on the shallow ground.
	material.onBeforeCompile = (shader) => {
		shader.uniforms.uTime = time;
		shader.vertexShader = shader.vertexShader
			.replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
			.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;');
		shader.fragmentShader = shader.fragmentShader
			.replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying vec3 vAt;')
			.replace(
				'#include <color_fragment>',
				`#include <color_fragment>
        {
          vec2 p = vAt.xz * 1.9;
          float a = sin(p.x + sin(p.y * 1.3 + uTime * 0.7)) + sin(p.y * 1.1 + sin(p.x * 0.9 - uTime * 0.6));
          float b = sin(p.x * 0.7 - p.y * 0.8 + uTime * 0.5);
          float net = pow(max(0.0, 1.0 - abs(a + b * 0.5) * 0.9), 3.0);
          diffuseColor.rgb *= 1.0 + net * 0.22 * smoothstep(-22.0, -9.0, vAt.y);
        }`
			);
	};
	return { mesh: new THREE.Mesh(geometry, material), time };
}

// --- coral -----------------------------------------------------------------------------------------

function lumpy(geometry: THREE.BufferGeometry, amount: number, scale: number) {
	const P = geometry.attributes.position;
	const v = new THREE.Vector3();
	for (let i = 0; i < P.count; i++) {
		v.fromBufferAttribute(P, i);
		const k = 1 + (noise(v.x * scale, v.y * scale, v.z * scale) - 0.5) * amount;
		P.setXYZ(i, v.x * k, v.y * k, v.z * k);
	}
	geometry.computeVertexNormals();
	return geometry;
}

const plain = (list: THREE.BufferGeometry[]) =>
	mergeGeometries(
		list.map((g) => {
			const out = g.index ? g.toNonIndexed() : g;
			out.deleteAttribute('uv');
			return out;
		})
	);

// A stick from `a` to `b`, thinner at its end.
function stick(a: THREE.Vector3, b: THREE.Vector3, thick: number) {
	const way = b.clone().sub(a);
	const g = new THREE.CylinderGeometry(thick * 0.55, thick, way.length(), 4, 1, true);
	g.translate(0, way.length() / 2, 0);
	g.applyQuaternion(
		new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize())
	);
	return g.translate(a.x, a.y, a.z);
}

function bush(random: () => number, arms: number, height: number, spread: number, thick: number) {
	const out: THREE.BufferGeometry[] = [];
	for (let i = 0; i < arms; i++) {
		const a = (i / arms) * Math.PI * 2 + random();
		const mid = new THREE.Vector3(
			Math.cos(a) * spread * 0.55 * random(),
			height * (0.4 + random() * 0.25),
			Math.sin(a) * spread * 0.55 * random()
		);
		const tip = mid
			.clone()
			.add(
				new THREE.Vector3(
					(random() - 0.5) * spread,
					height * (0.3 + random() * 0.3),
					(random() - 0.5) * spread
				)
			);
		out.push(stick(new THREE.Vector3(), mid, thick), stick(mid, tip, thick * 0.7));
		out.push(
			stick(
				mid,
				mid
					.clone()
					.add(
						new THREE.Vector3((random() - 0.5) * spread, height * 0.28, (random() - 0.5) * spread)
					),
				thick * 0.6
			)
		);
	}
	return plain(out);
}

function shapes(): Record<CoralKind, THREE.BufferGeometry> {
	const random = seeded(77);
	const table = plain([
		new THREE.CylinderGeometry(0.07, 0.11, 0.35, 5, 1, true).translate(0, 0.17, 0),
		lumpy(new THREE.CylinderGeometry(0.62, 0.42, 0.09, 13, 1), 0.35, 4).translate(0, 0.38, 0)
	]);
	const soft = plain([
		new THREE.CylinderGeometry(0.06, 0.09, 0.22, 5, 1, true).translate(0, 0.1, 0),
		...Array.from({ length: 7 }, () =>
			lumpy(new THREE.IcosahedronGeometry(0.1 + random() * 0.09, 0), 0.7, 14).translate(
				(random() - 0.5) * 0.36,
				0.24 + random() * 0.32,
				(random() - 0.5) * 0.36
			)
		)
	]);
	const brain = lumpy(
		new THREE.SphereGeometry(0.34, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2),
		0.3,
		9
	).scale(1, 0.75, 1);
	const fan: THREE.BufferGeometry[] = [];
	const branch = (from: THREE.Vector3, angle: number, length: number, depth: number) => {
		const to = from
			.clone()
			.add(new THREE.Vector3(Math.sin(angle) * length, Math.cos(angle) * length, 0));
		fan.push(stick(from, to, 0.006 + depth * 0.006));
		if (depth) {
			branch(to, angle - 0.35 - random() * 0.2, length * 0.8, depth - 1);
			branch(to, angle + 0.35 + random() * 0.2, length * 0.8, depth - 1);
		}
	};
	branch(new THREE.Vector3(), 0, 0.3, 3);
	return {
		table,
		soft,
		brain,
		fan: plain(fan),
		branching: bush(random, 6, 0.55, 0.45, 0.04),
		fire: plain([
			bush(random, 5, 0.4, 0.3, 0.05),
			new THREE.BoxGeometry(0.34, 0.3, 0.04).translate(0, 0.28, 0)
		]),
		black: bush(random, 9, 1.1, 0.75, 0.018)
	};
}

const COLOURS: Record<CoralKind, string[]> = {
	table: ['#8f8a5e', '#7c6f55', '#a39572'],
	branching: ['#b98a5e', '#c4a15c', '#8d7fae', '#b96f6a', '#9aa06a'],
	soft: ['#d0748c', '#c95f4a', '#d9a0b8', '#b06fb0', '#d8b06a'],
	brain: ['#8b8c62', '#94795c', '#7d8a78'],
	fan: ['#b4473c', '#a04f7a', '#c4713a'],
	fire: ['#b88a3c', '#a97a34'],
	black: ['#2a302a', '#383a2c']
};

// Where each kind grows: depths in metres, and how level the ground it takes.
const HOME: Record<CoralKind, { from: number; to: number; up: [number, number] }> = {
	table: { from: -15, to: -2, up: [0.75, 1] },
	branching: { from: -30, to: -1.5, up: [0.3, 1] },
	soft: { from: -48, to: -5, up: [-1, 0.8] },
	brain: { from: -20, to: -2, up: [0.6, 1] },
	fan: { from: -55, to: -13, up: [-1, 0.6] },
	fire: { from: -13, to: -1.2, up: [0.3, 1] },
	black: { from: -62, to: -46, up: [-1, 1] }
};

export function corals(reef: Reef, surface: Surface, small: boolean) {
	const random = seeded(reef.seed);
	const group = new THREE.Group();
	const geometries = shapes();
	const material = new THREE.MeshStandardMaterial({
		roughness: 0.9,
		metalness: 0,
		flatShading: true,
		side: THREE.DoubleSide
	});
	const { rows, point } = surface;
	const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
	const dummy = new THREE.Object3D();
	const UP = new THREE.Vector3(0, 1, 0);
	for (const kind of Object.keys(reef.corals) as CoralKind[]) {
		const home = HOME[kind];
		const found = surface.within(home.from).filter(([r]) => r.y <= home.to && r.x < 36);
		const wanted = Math.round(reef.corals[kind] * (small ? 0.65 : 1));
		const mesh = new THREE.InstancedMesh(geometries[kind], material, wanted);
		let made = 0;
		for (let tries = 0; made < wanted && tries < wanted * 30; tries++) {
			const [, i] = found[Math.floor(random() * found.length)];
			const [lo, hi] = reef.width;
			// Thickest near the village, thinning to the ends.
			const z = THREE.MathUtils.clamp(
				(random() + random() + random() - 1.5) * (hi - lo) * 0.55,
				lo,
				hi
			);
			point(i, z, a);
			if (level(reef, a.x, a.z) > 0.05) continue;
			// Coral grows in patches, with sand between.
			if (noise(a.x * 0.17, 1, a.z * 0.17) < (rows[i].ny > 0.9 ? 0.45 : 0.2)) continue;
			point(Math.max(0, i - 1), z, b).sub(a);
			point(i, z + 0.4, c).sub(a);
			const normal = c.clone().cross(b).normalize();
			if (normal.x * rows[i].nx + normal.y * rows[i].ny < 0) normal.negate();
			if (normal.y < home.up[0] || normal.y > home.up[1]) continue;
			dummy.position.copy(a).addScaledVector(normal, -0.05);
			dummy.quaternion.setFromUnitVectors(UP, normal.clone().lerp(UP, 0.45).normalize());
			dummy.rotateY(random() * Math.PI * 2);
			dummy.scale.setScalar(0.6 + random() ** 2 * 1.5);
			dummy.updateMatrix();
			mesh.setMatrixAt(made, dummy.matrix);
			const tints = COLOURS[kind];
			mesh.setColorAt(made, new THREE.Color(tints[Math.floor(random() * tints.length)]));
			made++;
		}
		mesh.count = made;
		group.add(mesh);
	}
	// Rocks: along the reef's shoulder, and heaped over the hollows where the parrotfish sleep.
	const rock = lumpy(new THREE.IcosahedronGeometry(1, 1), 0.7, 2.2);
	const rocks = new THREE.InstancedMesh(
		rock,
		new THREE.MeshStandardMaterial({ roughness: 1, color: '#6b604f', flatShading: true }),
		350 + reef.grottoes.length * 9
	);
	let made = 0;
	const set = (x: number, y: number, z: number, sx: number, sy: number) => {
		dummy.position.set(x, y, z);
		dummy.rotation.set(random() * 3, random() * 3, random() * 3);
		dummy.scale.set(sx, sy, sx * (0.7 + random() * 0.6));
		dummy.updateMatrix();
		rocks.setMatrixAt(made++, dummy.matrix);
	};
	const shoulder = surface.within(-14).filter(([r]) => r.x < 36);
	for (let tries = 0; made < 130 && tries < 2000; tries++) {
		const [, i] = shoulder[Math.floor(random() * shoulder.length)];
		point(i, reef.width[0] + random() * (reef.width[1] - reef.width[0]), a);
		if (level(reef, a.x, a.z) > 0.01) continue;
		const size = 0.2 + random() ** 3 * 1.2;
		set(a.x, a.y - size * 0.3, a.z, size, size * (0.5 + random() * 0.5));
	}
	for (const [x, y, z] of reef.grottoes) {
		for (let k = 0; k < 9; k++) {
			const t = (k / 8) * Math.PI;
			set(
				x + 0.7 + random() * 0.4,
				y - 0.4 + Math.sin(t) * 1.25,
				z + Math.cos(t) * 1.4,
				0.55 + random() * 0.3,
				0.45
			);
		}
	}
	// And out of the wall, flattened, so that its face is broken.
	const wall = surface.within(-62).filter(([r]) => r.y < -13 && Math.abs(r.nx) > 0.7);
	for (let tries = 0, n = 0; n < 220 && tries < 3000; tries++) {
		const [, i] = wall[Math.floor(random() * wall.length)];
		const z = (random() + random() - 1) * reef.width[1];
		point(i, z, a);
		if (Math.abs(z - 0.5) < 3.5 && a.y < -19) continue;
		const size = 0.3 + random() ** 2 * 1.1;
		set(a.x + 0.15, a.y, a.z, size * 0.8, size * 0.55);
		n++;
	}
	rocks.count = made;
	rocks.computeBoundingSphere();
	group.add(rocks);
	return group;
}
