// Jules, the great barracuda that hung under a support ship at Conshelf Two: built from measured
// sections, painted in code, at two levels of detail, and alive in small ways.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Life } from '#lib/site/types.ts';
import { hide, levels, loft, paintTexture, sheet, swim, type Swim } from './beast.ts';
import { seeded } from './noise.ts';
import { BODY, CORNER, EYE, FINS, gillAt, HINGE, JAW, outline, type Point } from './jules-shape.ts';
import { skins, type Fin } from './jules-skin.ts';
import { julesAt, yawnAt } from './jules-way.ts';

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const upper = outline(BODY);
const lower = outline(JAW);

// Rings evenly along, closer on the head.
function stations(from: number, to: number, count: number, head: number) {
	const list = [from];
	const weight = (x: number) => (x > head ? 2.4 : 1);
	const steps = 400;
	const sum: number[] = [0];
	for (let i = 0; i < steps; i++) {
		sum.push(sum[i] + weight(from + ((to - from) * (i + 0.5)) / steps));
	}
	let at = 0;
	for (let i = 1; i < count; i++) {
		const goal = (sum[steps] * i) / count;
		while (sum[at + 1] < goal) at++;
		const share = (goal - sum[at]) / (sum[at + 1] - sum[at]);
		list.push(from + ((to - from) * (at + share)) / steps);
	}
	list.push(to);
	return list;
}

// The gill cover stands a little proud of the shoulder behind it.
function raiseGill(body: THREE.BufferGeometry) {
	const P = body.attributes.position;
	for (let i = 0; i < P.count; i++) {
		const [x, y, z] = [P.getX(i), P.getY(i), P.getZ(i)];
		const ahead = x - gillAt(y);
		if (ahead < -0.012 || ahead > 0.05 || Math.abs(z) < 1e-4) continue;
		const lift =
			ahead > 0 ? 1 - THREE.MathUtils.smoothstep(ahead, 0.012, 0.05) : -0.6 * (1 + ahead / 0.012);
		const up = 1 - THREE.MathUtils.smoothstep(y, 0.035, 0.066);
		P.setZ(i, z * (1 + 0.055 * lift * up));
	}
	body.computeVertexNormals();
}

// Gives each flank its own half of the picture, so that the two are not alike: the back stays at the
// middle of it, and the belly is split so that one side ends at 0 and the other at 1.
export function twoSided(body: THREE.BufferGeometry) {
	const names = ['position', 'normal', 'uv'] as const;
	const data = names.map((name) => Array.from(body.attributes[name].array as Float32Array));
	const [position, , uv] = data;
	const index = Array.from(body.index!.array);
	const count = position.length / 3;
	for (let i = 0; i < count; i++) {
		const side = position[i * 3 + 2] < -1e-6 ? 1 : -1;
		uv[i * 2 + 1] = 0.5 + side * uv[i * 2 + 1] * 0.5;
	}
	// The belly's points lie on the seam: the faces of the far side get their own.
	const twin = new Map<number, number>();
	for (let f = 0; f < index.length; f += 3) {
		const face = index.slice(f, f + 3);
		if (!face.some((i) => position[i * 3 + 2] < -1e-6)) continue;
		for (let k = 0; k < 3; k++) {
			const i = face[k];
			if (Math.abs(position[i * 3 + 2]) > 1e-6 || uv[i * 2 + 1] > 0.25) continue;
			if (!twin.has(i)) {
				twin.set(i, position.length / 3);
				for (const [a, size] of [
					[0, 3],
					[1, 3],
					[2, 2]
				]) {
					for (let c = 0; c < size; c++) data[a].push(data[a][i * size + c]);
				}
				uv[uv.length - 1] = 1;
			}
			index[f + k] = twin.get(i)!;
		}
	}
	names.forEach((name, a) => {
		body.setAttribute(name, new THREE.Float32BufferAttribute(data[a], name === 'uv' ? 2 : 3));
	});
	body.setIndex(index);
	return body;
}

function gaping(g: THREE.BufferGeometry) {
	g.setAttribute(
		'gape',
		new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)
	);
	return g;
}

// A fin in the middle plane, or (with a splay) standing off a flank.
function fin(name: Fin, along: number, rows: number, z = 0, splay = 0) {
	const { root, edge } = FINS[name];
	const [ax, ay] = root[0] as Point;
	const point = ([x, y]: Point, out: number) => v(x, y, z + out);
	return sheet(
		(root as Point[]).map((p) => point(p, 0)),
		(edge as Point[]).map((p) => point(p, Math.hypot(p[0] - ax, p[1] - ay) * splay)),
		along,
		rows
	);
}

// One tooth: a flat-sided cone from its foot, pointing up or down, a little back.
function tooth(x: number, y: number, z: number, long: number, up: 1 | -1, sides: number) {
	const g = new THREE.ConeGeometry(long * 0.24, long, sides, 1, true);
	g.scale(1, 1, 0.6).translate(0, long / 2, 0);
	if (up < 0) g.rotateX(Math.PI);
	g.rotateZ(up * 0.16);
	return g.translate(x, y, z);
}

// The large uneven teeth along both lips, two fangs at the front of each jaw.
function teeth(sides: number) {
	const random = seeded(63);
	const above: THREE.BufferGeometry[] = [];
	const below: THREE.BufferGeometry[] = [];
	for (const s of [-1, 1]) {
		// Uneven: mostly small, here and there a long one, with gaps between.
		for (let x = 0.458; x > CORNER[0] + 0.022; x -= 0.012 + random() * 0.015) {
			const size = random() < 0.3 ? 0.0085 + random() * 0.0035 : 0.0025 + random() * 0.0025;
			const a = upper.bottom(x);
			above.push(tooth(x, a + 0.0022, upper.half(x) * 0.74 * s, size + 0.001, -1, sides));
			const xl = x + 0.005;
			below.push(tooth(xl, lower.top(xl) - 0.002, lower.half(xl) * 0.7 * s, size, 1, sides));
		}
		above.push(tooth(0.466, upper.bottom(0.466) + 0.002, 0.0036 * s, 0.0145, -1, sides));
		below.push(tooth(0.479, lower.top(0.479) - 0.002, 0.0028 * s, 0.014, 1, sides));
	}
	below.forEach(gaping);
	above.forEach((g) =>
		g.setAttribute(
			'gape',
			new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)
		)
	);
	return mergeGeometries([...above, ...below]);
}

// The inside of the mouth: a skin on each side from the upper lip to the lower, which stretches as
// the jaw drops. It stops half way out, so that a yawn opens as a wedge.
function gullet(along: number) {
	const walls = [-1, 1].map((s) => {
		const from = CORNER[0] - 0.022;
		const position: number[] = [];
		const gape: number[] = [];
		const uv: number[] = [];
		const index: number[] = [];
		for (let i = 0; i <= along; i++) {
			const x = from + ((0.44 - from) * i) / along;
			const z = Math.min(upper.half(x), lower.half(x)) * 0.62 * s;
			const up = Math.max(upper.bottom(x), lower.top(x)) + 0.0025;
			position.push(x, up, z, x, lower.top(x) - 0.0025, z);
			gape.push(0, 1);
			uv.push(i / along, 0, i / along, 1);
			if (i < along) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
		}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
		g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
		g.setAttribute('gape', new THREE.Float32BufferAttribute(gape, 1));
		g.setIndex(index);
		g.computeVertexNormals();
		return g;
	});
	return mergeGeometries(walls);
}

// The eye's ball, shallow, looking out and a little forward, set in the head with no rim.
function eyes(round: number) {
	const balls = [-1, 1].map((s) =>
		new THREE.SphereGeometry(EYE.r, round, Math.round(round * 0.75))
			.rotateX(Math.PI / 2)
			.scale(1, 1, 0.62)
			.rotateY(0.19)
			.rotateX(-0.12)
			.scale(1, 1, s)
			.translate(EYE.x, EYE.y, EYE.z * s)
	);
	return mergeGeometries(balls);
}

interface Detail {
	along: number;
	around: number;
	jaw: [number, number];
	fin: [number, number];
	tooth: number;
	eye: number;
}

export const NEAR: Detail = {
	along: 132,
	around: 56,
	jaw: [40, 32],
	fin: [36, 8],
	tooth: 5,
	eye: 24
};
export const FAR: Detail = { along: 30, around: 16, jaw: [8, 10], fin: [8, 2], tooth: 0, eye: 8 };

// The meshes of one level of detail, and its two pectoral fins, which move by themselves.
function model(
	detail: Detail,
	look: Record<'body' | 'jaw' | 'mouth' | 'eye' | 'tooth', THREE.Material> &
		Record<Fin, THREE.Material>,
	stroke: THREE.Material
) {
	const group = new THREE.Group();
	const add = (name: string, geometry: THREE.BufferGeometry, material: THREE.Material) => {
		const mesh = new THREE.Mesh(geometry, material);
		mesh.name = name;
		group.add(mesh);
		return mesh;
	};
	const body = loft(BODY, {
		along: stations(BODY[0].x, BODY[BODY.length - 1].x, detail.along, 0.22),
		around: detail.around
	});
	raiseGill(body);
	add('body', twoSided(body), look.body);
	add(
		'jaw',
		gaping(
			loft(JAW, {
				along: stations(JAW[0].x, JAW[JAW.length - 1].x, detail.jaw[0], 0.44),
				around: detail.jaw[1]
			})
		),
		look.jaw
	);
	const [along, rows] = detail.fin;
	for (const name of ['first', 'second', 'anal'] as const) {
		add(name, fin(name, along, rows), look[name]);
	}
	add('tail', fin('tail', Math.round(along * 1.4), rows + (rows > 4 ? 4 : 1)), look.tail);
	add(
		'pelvic',
		mergeGeometries([
			fin('pelvic', along / 2, rows, 0.014, 0.2),
			fin('pelvic', along / 2, rows, -0.014, -0.2)
		]),
		look.pelvic
	);
	const pectorals = [-1, 1].map((s) => {
		// Built about its own root, so that it can beat.
		const root = v(FINS.pectoral.root[0][0], FINS.pectoral.root[0][1], 0.0475 * s);
		const g = fin('pectoral', along / 2, rows, 0.0475 * s, 0.1 * s).translate(
			-root.x,
			-root.y,
			-root.z
		);
		const mesh = add('pectoral', g, stroke);
		mesh.position.copy(root);
		mesh.userData.side = s;
		return mesh;
	});
	add('mouth', gullet(Math.round(detail.jaw[0] / 2)), look.mouth);
	add('eyes', eyes(detail.eye), look.eye);
	if (detail.tooth) add('teeth', teeth(detail.tooth), look.tooth);
	return { group, pectorals };
}

export function triangles(object: THREE.Object3D) {
	let total = 0;
	object.traverse((o) => {
		const mesh = o as THREE.Mesh;
		if (!mesh.isMesh) return;
		const g = mesh.geometry;
		total += (g.index ? g.index.count : g.attributes.position.count) / 3;
	});
	return total;
}

const flat = (colour: string, amount = 0) => {
	const c = new THREE.Color(colour).convertLinearToSRGB();
	return paintTexture(2, 2, () => [c.r, c.g, c.b, amount]);
};

// How much of the skylight his colours give back.
const TONE: [number, number, number] = [0.45, 0.49, 0.52];

// Metres from the eye past which the far model is drawn.
export const SWAP = 14;

export function jules(
	kind: Pick<Life, 'at' | 'size' | 'heading'>,
	{
		wetten = () => {},
		small = false,
		grey = false
	}: {
		wetten?: (material: THREE.MeshStandardMaterial) => void;
		small?: boolean;
		grey?: boolean;
	} = {}
) {
	const moves: Swim = swim();
	const still = swim();
	// The body bends from behind the gills; the head ahead of them can turn.
	moves.uFrom.value = 0.14;
	moves.uWaves.value = 6.5;
	moves.uPivot.value = 0.17;
	moves.uHinge.value.set(...HINGE);
	const paint = grey ? null : skins(small);
	const clay = grey ? flat('#8d9296') : null;
	const material = (
		map: THREE.Texture,
		options: Partial<Parameters<typeof hide>[0]> = {},
		by = moves
	) => {
		const made = hide({ map: clay ?? map, swim: by, ...options, ...(grey ? { see: false } : {}) });
		// The scene's skylight is strong; a silver skin takes its brightness from what it mirrors.
		if (!grey) made.color.setRGB(...TONE);
		wetten(made);
		return made;
	};
	const none = flat('#000000');
	const sheetOf = (name: Fin, by = moves) =>
		material(paint?.fins[name] ?? none, { see: true, rough: 0.45, glow: 0.05 }, by);
	const look = {
		body: material(paint?.body ?? none, {
			mirror: 0.8,
			glint: 0.9,
			glintTo: 0.72,
			belly: 0.3,
			scales: [230, 62],
			rough: 0.28,
			metal: 0.28
		}),
		jaw: material(paint?.jaw ?? none, { mirror: 0.7, rough: 0.28, metal: 0.24 }),
		mouth: material(flat('#8a5257'), { rough: 0.8, metal: 0, glow: 0.1 }),
		eye: material(paint?.eye ?? none, { rough: 0.08, metal: 0, glow: 0.14 }),
		tooth: material(flat('#d9d5c4'), { rough: 0.4, metal: 0, glow: 0.07 }),
		first: sheetOf('first'),
		second: sheetOf('second'),
		anal: sheetOf('anal'),
		tail: sheetOf('tail'),
		pelvic: sheetOf('pelvic'),
		pectoral: sheetOf('pectoral')
	};
	const stroke = sheetOf('pectoral', still);
	const near = model(NEAR, look, stroke);
	const far = model(FAR, look, stroke);
	const group = levels(near.group, far.group, SWAP);
	group.name = 'jules';

	const heading = kind.heading ?? 0;
	const eye = new THREE.Vector3();
	let watched = false;
	// Who comes is seen by the camera that draws him.
	for (const level of [near, far]) {
		level.group.children[0].onBeforeRender = (_r, _s, camera) => {
			camera.getWorldPosition(eye);
			watched = true;
		};
	}
	let last = 0;
	let turned = 0;
	const local = new THREE.Vector3();
	function move(clock: number) {
		const dt = THREE.MathUtils.clamp(clock - last, 0, 0.1);
		last = clock;
		const now = julesAt(kind.at, heading, clock, clock === 0);
		group.position.set(...now.at);
		group.rotation.set(0, heading, now.pitch, 'YZX');
		group.scale.setScalar(kind.size);
		// His tail: slow small strokes while he hangs, hard ones in a dash.
		moves.uPhase.value += dt * (2.2 + now.effort * 17);
		moves.uAmp.value = clock === 0 ? 0 : 0.009 + now.effort * 0.05;
		// He breathes: the mouth never quite shuts.
		moves.uGape.value =
			0.032 + (clock === 0 ? 0 : 0.036 * Math.sin(clock * 1.9) ** 4 + yawnAt(clock));
		let turn = 0;
		let round = 0;
		if (watched && clock > 0) {
			group.updateMatrixWorld();
			local.copy(eye);
			group.worldToLocal(local);
			// Whoever is within a few metres and not behind him, he turns his head a little towards.
			if (local.length() * kind.size < 9 && local.x > -0.6) {
				const bearing = Math.atan2(local.z, Math.max(0.2, local.x - 0.17));
				turn = THREE.MathUtils.clamp(bearing * 0.14, -0.1, 0.1);
				// The body follows, about the other way round from x to z.
				round = THREE.MathUtils.clamp(bearing * 0.2, -0.2, 0.2);
			}
		}
		moves.uTurn.value += (turn - moves.uTurn.value) * Math.min(1, dt * 0.7);
		// `bearing` is measured from where he is now heading, so the body closes on it slowly.
		turned += (round - turned * 0.5) * Math.min(1, dt * 0.35);
		group.rotation.y = heading - turned;
		for (const level of [near, far]) {
			for (const flap of level.pectorals) {
				// Outwards from the flank and back against it, never into it.
				const beat = clock === 0 ? 0 : (1 + Math.sin(clock * 3.1 + flap.userData.side)) * 0.07;
				flap.rotation.y = flap.userData.side * beat * (1 - now.effort);
			}
		}
	}
	move(0);
	return { group, move };
}
