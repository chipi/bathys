// Claude, the parrot of Starfish House, about 33 cm from beak to tail: green, with a yellowish cheek, a
// pale ring round the eye, a pale hooked bill and grey feet that grip. An amazon parrot by its build,
// as far as one photograph shows; the species is not claimed. In metres, its feet on the perch at the
// origin, facing +x. It is in the dry house, so the water takes nothing from its colours.
import * as THREE from 'three';
import { hide, levels, loft, paintTexture, sheet, swim, type Section, type Swim } from './beast.ts';
import { eyeShape, eyeSkin, eyeTexture, joined, mix, outline, rgb, step, type Rgb } from './creature.ts';
import { noise } from './noise.ts';

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

export const PERCH_RADIUS = 0.015;

const sections = (list: number[][]): Section[] =>
	list.map(([x, top, bottom, half]) => ({ x, top, bottom, half }));

// One unit is the body's length, from the root of the tail to the shoulders.
const BODY = sections([
	[-0.5, 0.03, -0.04, 0.035],
	[-0.38, 0.12, -0.13, 0.12],
	[-0.18, 0.2, -0.23, 0.2],
	[0.04, 0.23, -0.27, 0.235],
	[0.24, 0.22, -0.25, 0.22],
	[0.4, 0.18, -0.18, 0.175],
	[0.5, 0.11, -0.1, 0.11],
	[0.56, 0.01, -0.01, 0.005]
]);
const BODY_LONG = 0.17;
const BODY_AT = v(-0.006, 0.077, 0);
const BODY_PITCH = 0.86;

// The head about its own middle, one unit its length from the nape to the root of the bill.
const HEAD = sections([
	[-0.56, -0.02, -0.04, 0.005],
	[-0.5, 0.08, -0.14, 0.09],
	[-0.34, 0.3, -0.34, 0.27],
	[-0.08, 0.41, -0.39, 0.35],
	[0.18, 0.4, -0.37, 0.33],
	[0.36, 0.33, -0.31, 0.25],
	[0.5, 0.2, -0.2, 0.15],
	[0.52, 0.01, -0.01, 0.005]
]);
const HEAD_LONG = 0.07;
export const HEAD_AT = v(0.057, 0.163, 0);
export const CLAUDE_EYE = { x: 0.17, y: 0.09, r: 0.085 };

const GREEN = rgb('#4f7a2a');
const DARK = rgb('#24461f');
const LIGHT = rgb('#86a43c');

/** Rows of feathers, each with a dark rim on its lower end. */
function feathers(x: number, round: number, size: number) {
	const row = Math.floor(x / size);
	const at = round / size + (row % 2) * 0.5;
	const u = (((at % 1) + 1) % 1) - 0.5;
	const w = (((x / size) % 1) + 1) % 1;
	const rim = step(Math.hypot(u * 1.5, w - 0.75), 0.55, 0.8);
	return rim + (noise(Math.floor(at) * 3.7, row * 5.1, 1) - 0.5) * 0.8;
}

function shade(base: Rgb, amount: number): Rgb {
	return amount > 0 ? mix(base, DARK, amount * 0.75) : mix(base, LIGHT, -amount * 0.8);
}

function bodySkin(u: number, around: number): [number, number, number, number] {
	const belly = step(around, 0.45, 0.8);
	const base = mix(GREEN, LIGHT, belly * 0.7);
	return [...shade(base, feathers(u, around, 0.055)), 0];
}

/** The head's skin, by place on it: `x`, `y` in the head's own units. */
export function headSkin(x: number, y: number, h: number): [number, number, number, number] {
	let c = shade(GREEN, feathers(x, Math.acos(THREE.MathUtils.clamp(h, -1, 1)) * 0.4, 0.085) * 0.7);
	// The yellowish cheek below and behind the eye.
	const cheek = Math.hypot((x - 0.16) / 1.25, y + 0.14);
	c = mix(c, rgb('#b9bd4a'), (1 - step(cheek, 0.13, 0.27)) * 0.9);
	// A little orange-yellow above the bill, and the bare pale skin at its root.
	const lore = Math.hypot(x - 0.42, y - 0.2);
	c = mix(c, rgb('#d9a43a'), 1 - step(lore, 0.07, 0.15));
	c = mix(c, rgb('#cdc3b0'), step(x, 0.45, 0.48));
	// The pale ring round the eye.
	const ring = Math.hypot(x - CLAUDE_EYE.x, y - CLAUDE_EYE.y);
	c = mix(c, rgb('#e8e4d6'), 1 - step(ring, 0.125, 0.16));
	return [...c, 0];
}

/** The folded wing: u from the shoulder to the tip, v from the upper edge to the lower. */
export function wingSkin(u: number, w: number): [number, number, number, number] {
	const flight = step(u + w * 0.35, 0.66, 0.74);
	let c = shade(mix(GREEN, DARK, 0.25), feathers(u * 1.4, w * 0.55, 0.11));
	const quill = Math.abs(((w * 7 + u * 0.4) % 1) - 0.5) < 0.1;
	const long = mix(mix(rgb('#1f3d28'), rgb('#1c2c44'), step(u, 0.8, 0.95)), LIGHT, quill ? 0.3 : 0);
	c = mix(c, long, flight);
	// The pale edge at the bend of the wing, and the small red patch on its lower side.
	c = mix(c, rgb('#d8c878'), 1 - step(Math.hypot((u - 0.13) * 1.5, (w - 0.82) * 1.1), 0.1, 0.17));
	const red = Math.hypot((u - 0.56) * 1.6, (w - 0.86) * 1.3);
	c = mix(c, rgb('#8e3128'), 1 - step(red, 0.12, 0.19));
	return [...c, 0];
}

function tailSkin(u: number, w: number): [number, number, number, number] {
	let c = mix(GREEN, rgb('#2f5a2c'), step(w, 0.1, 0.45));
	c = mix(c, rgb('#a9b84a'), step(w, 0.68, 0.84));
	if (Math.abs(u - 0.5) < 0.05) c = mix(c, DARK, 0.7);
	return [...c, 0];
}

/** A tapering, flattened tube along a curve: a mandible, a toe, a claw, a leg. */
export function horn(
	points: THREE.Vector3[],
	radii: number[],
	along: number,
	around: number,
	wide = 1
) {
	const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
	const radius = (t: number) => {
		const at = t * (radii.length - 1);
		const k = Math.min(radii.length - 2, Math.floor(at));
		return radii[k] + (radii[k + 1] - radii[k]) * (at - k);
	};
	const position: number[] = [];
	const uv: number[] = [];
	const index: number[] = [];
	const side = v(0, 0, 1);
	for (let i = 0; i <= along; i++) {
		const t = i / along;
		const p = curve.getPoint(t);
		const way = curve.getTangent(t);
		const across = side.clone().addScaledVector(way, -side.dot(way)).normalize();
		const up = across.clone().cross(way);
		for (let j = 0; j <= around; j++) {
			const a = (j / around) * Math.PI * 2;
			const r = radius(t);
			const q = p
				.clone()
				.addScaledVector(up, Math.cos(a) * r)
				.addScaledVector(across, Math.sin(a) * r * wide);
			position.push(q.x, q.y, q.z);
			uv.push(t, j / around);
		}
	}
	for (let i = 0; i < along; i++) {
		for (let j = 0; j < around; j++) {
			const a = i * (around + 1) + j;
			const b = a + around + 1;
			index.push(a, a + 1, b, a + 1, b + 1, b);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
	g.setIndex(index);
	g.computeVertexNormals();
	return g;
}

/**
 * One wing's sheet, folded along the flank or stretched out and down, on the side `side`. Both have the
 * same points in the same order, so that one can ease into the other.
 */
export function wingShape(side: 1 | -1, open: boolean, along: number, rows: number) {
	const z = (value: number) => value * side;
	const root = open
		? [v(0.038, 0.14, z(0.034)), v(-0.01, 0.15, z(0.1)), v(-0.085, 0.13, z(0.2))]
		: [v(0.038, 0.142, z(0.03)), v(-0.022, 0.112, z(0.043)), v(-0.108, 0.012, z(0.012))];
	const edge = open
		? [v(0.028, 0.075, z(0.035)), v(-0.055, 0.02, z(0.1)), v(-0.16, 0.035, z(0.205))]
		: [v(0.05, 0.095, z(0.032)), v(-0.002, 0.042, z(0.042)), v(-0.118, -0.008, z(0.008))];
	const g = sheet(root, edge, along, rows);
	const P = g.attributes.position;
	const uv = g.attributes.uv;
	for (let i = 0; i < P.count; i++) {
		const bulge = Math.sin(Math.PI * (0.12 + uv.getY(i) * 0.76)) * Math.sin(Math.PI * uv.getX(i));
		P.setZ(i, P.getZ(i) + z(bulge * (open ? 0.006 : 0.017)));
	}
	g.computeVertexNormals();
	return g;
}

function textures() {
	return {
		body: paintTexture(256, 256, bodySkin),
		head: paintTexture(512, 512, (u, w) => {
			const line = outline(HEAD);
			const x = u - 0.5;
			const h = Math.cos(w * Math.PI);
			return headSkin(x, (line.top(x) + line.bottom(x)) / 2 + ((line.top(x) - line.bottom(x)) / 2) * h, h);
		}),
		wing: paintTexture(512, 256, wingSkin),
		tail: paintTexture(64, 128, tailSkin),
		upper: paintTexture(128, 16, (u) => [
			...mix(rgb('#e3d7bd'), rgb('#6e6354'), step(u, 0.62, 0.9)),
			0
		]),
		lower: paintTexture(16, 16, () => [...rgb('#cbbd9d'), 0]),
		leg: paintTexture(64, 64, (u, w) => [
			...mix(rgb('#8f8c88'), rgb('#5c5955'), Math.abs(((u * 9 + w) % 1) - 0.5) < 0.12 ? 1 : 0),
			0
		]),
		claw: paintTexture(2, 2, () => [...rgb('#3a3732'), 0]),
		eye: eyeTexture(rgb('#a4481f'), rgb('#3a2416'), rgb('#ded9c8'))
	};
}

function make(paint: ReturnType<typeof textures>, moves: Swim, fine: boolean) {
	const n = (value: number, least = 3) => Math.max(least, Math.round(value * (fine ? 1 : 0.34)));
	const skin = (map: THREE.Texture, rough = 0.7) =>
		hide({ map, swim: moves, rough, metal: 0, glow: 0.03 });
	const materials = {
		body: skin(paint.body),
		head: skin(paint.head),
		wing: skin(paint.wing),
		tail: skin(paint.tail),
		upper: skin(paint.upper, 0.35),
		lower: skin(paint.lower, 0.4),
		leg: skin(paint.leg, 0.6),
		claw: skin(paint.claw, 0.3),
		eye: eyeSkin(paint.eye, moves)
	};
	const group = new THREE.Group();

	const body = loft(BODY, { along: n(30), around: n(32, 8) });
	body.scale(BODY_LONG, BODY_LONG, BODY_LONG).rotateZ(BODY_PITCH);
	body.translate(BODY_AT.x, BODY_AT.y, BODY_AT.z);
	group.add(new THREE.Mesh(body, materials.body));

	// The neck, thick with feathers, from the shoulders up into the head.
	const neck = horn(
		[v(0.022, 0.122, 0), v(0.042, 0.146, 0), HEAD_AT.clone().add(v(-0.004, 0.001, 0))],
		[0.035, 0.03, 0.025],
		n(10, 4),
		n(24, 8),
		0.92
	);
	group.add(new THREE.Mesh(neck, materials.body));

	// The head turns and tilts about the top of the neck.
	const head = new THREE.Group();
	head.position.copy(HEAD_AT);
	const skull = loft(HEAD, { along: n(22, 6), around: n(30, 8) }).scale(HEAD_LONG, HEAD_LONG, HEAD_LONG);
	head.add(new THREE.Mesh(skull, materials.head));
	const u = (x: number, y: number) => v(x * HEAD_LONG, y * HEAD_LONG);
	// The upper mandible hooks down over the lower one.
	const upper = horn(
		[u(0.4, 0.06), u(0.62, 0.08), u(0.8, -0.07), u(0.8, -0.32), u(0.72, -0.42)],
		[0.0165, 0.0145, 0.0105, 0.005, 0.0004],
		n(18, 6),
		n(14, 6),
		0.72
	);
	head.add(new THREE.Mesh(upper, materials.upper));
	const lower = new THREE.Mesh(
		horn(
			[u(0.34, -0.2), u(0.52, -0.33), u(0.66, -0.31), u(0.7, -0.24)],
			[0.012, 0.0095, 0.005, 0.0008],
			n(12, 4),
			n(14, 6),
			0.8
		),
		materials.lower
	);
	head.add(lower);
	const line = outline(HEAD);
	const eyes = ([1, -1] as const).map((side) => {
		const { at, out } = line.flank(CLAUDE_EYE.x, CLAUDE_EYE.y, side);
		at.multiplyScalar(HEAD_LONG).addScaledVector(out, -0.0008);
		return eyeShape(at, out, CLAUDE_EYE.r * HEAD_LONG * 0.8, v(1, 0), n(18, 6), fine);
	});
	head.add(new THREE.Mesh(joined(eyes), materials.eye));
	// The nostrils, two dark pits in the pale skin at the bill's root.
	const pits = ([1, -1] as const).map((side) =>
		new THREE.SphereGeometry(0.0022, n(8), n(6)).translate(0.033, 0.0075, side * 0.0075)
	);
	head.add(new THREE.Mesh(joined(pits), materials.claw));
	group.add(head);

	const still = new THREE.Mesh(wingShape(-1, false, n(22), n(8)), materials.wing);
	const folded = wingShape(1, false, n(22), n(8));
	const spread = wingShape(1, true, n(22), n(8));
	const wing = new THREE.Mesh(folded.clone(), materials.wing);
	group.add(still, wing);

	// The tail: a short rounded fan of long feathers.
	const tail: THREE.BufferGeometry[] = [];
	for (let i = -2; i <= 2; i++) {
		const from = v(-0.052, 0.035 - Math.abs(i) * 0.001, i * 0.006);
		const to = v(-0.155 + Math.abs(i) * 0.008, -0.07 + Math.abs(i) * 0.006, i * 0.016);
		const mid = from.clone().lerp(to, 0.6);
		const half = v(-0.0065, 0.0055, 0.0085 * (i < 0 ? -1 : 1));
		tail.push(
			sheet(
				[from.clone().sub(half), mid.clone().addScaledVector(half, -1.15), to.clone().sub(half.clone().multiplyScalar(0.3))],
				[from.clone().add(half), mid.clone().addScaledVector(half, 1.15), to.clone().add(half.clone().multiplyScalar(0.3))],
				n(10),
				2
			)
		);
	}
	// On a tail sheet u runs from its root to its tip, so the picture is turned to match.
	for (const g of tail) {
		const uv = g.attributes.uv;
		for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
	}
	group.add(new THREE.Mesh(joined(tail), materials.tail));

	// Grey feet: two toes forward and two back, closed round the perch.
	const legs: THREE.BufferGeometry[] = [];
	const claws: THREE.BufferGeometry[] = [];
	const round = (a: number, z: number, r = PERCH_RADIUS + 0.0042) =>
		v(Math.sin(a) * r, Math.cos(a) * r - PERCH_RADIUS, z);
	for (const side of [1, -1]) {
		const z = side * 0.022;
		legs.push(
			horn(
				[v(0.006, 0.032, z * 0.9), v(0.01, 0.019, z), v(0.001, 0.004, z)],
				[0.0068, 0.0062, 0.0062],
				n(10, 3),
				n(12, 5)
			)
		);
		for (const [way, turn, far] of [
			[1, 0.12, 2.1],
			[1, -0.28, 1.75],
			[-1, 0.3, 2.0],
			[-1, -0.1, 1.5]
		]) {
			const dz = (k: number) => z + side * turn * 0.03 * k;
			const toe = [0, 0.33, 0.66, 1].map((k) => round(way * far * k, dz(k)));
			legs.push(horn(toe, [0.0058, 0.0048, 0.0042, 0.0032], n(10, 4), n(8, 5)));
			claws.push(
				horn(
					[round(way * far, dz(1)), round(way * (far + 0.28), dz(1.1)), round(way * (far + 0.5), dz(1.15), PERCH_RADIUS + 0.0008)],
					[0.0028, 0.0017, 0.0002],
					n(8, 3),
					n(8, 4)
				)
			);
		}
	}
	// The feathered thighs, from the belly down to where the bare grey foot begins.
	const thighs = [1, -1].map((side) =>
		horn(
			[v(-0.006, 0.062, side * 0.018), v(0.003, 0.043, side * 0.02), v(0.007, 0.028, side * 0.021)],
			[0.019, 0.013, 0.006],
			n(8, 3),
			n(12, 6)
		)
	);
	group.add(new THREE.Mesh(joined(thighs), materials.body));
	group.add(new THREE.Mesh(joined(legs), materials.leg), new THREE.Mesh(joined(claws), materials.claw));

	return {
		group,
		pose({ tilt, turn, nod, stretch, open }: ReturnType<typeof claudePose>) {
			head.rotation.set(tilt, turn, nod, 'YZX');
			lower.rotation.z = -open;
			const P = wing.geometry.attributes.position.array as Float32Array;
			const a = folded.attributes.position.array;
			const b = spread.attributes.position.array;
			for (let i = 0; i < P.length; i++) P[i] = a[i] + (b[i] - a[i]) * stretch;
			wing.geometry.attributes.position.needsUpdate = true;
			wing.geometry.computeVertexNormals();
		}
	};
}

/**
 * What it does at a moment: it looks about in small quick turns and holds, tilts its head, and now and
 * then, seldom, stretches the one wing.
 */
export function claudePose(clock: number) {
	// A bird's head jumps to a new pose and rests there.
	const held = (every: number, lasts: number, salt: number) => {
		const at = Math.floor(clock / every);
		const share = step((clock / every - at) * every, 0, lasts);
		const of = (k: number) => noise(k * 1.73, salt, 0.37) * 2 - 1;
		return of(at - 1) + (of(at) - of(at - 1)) * share;
	};
	const since = (((clock - 14) % 41) + 41) % 41;
	const stretch = clock >= 14 && since < 4 ? step(since, 0, 1.1) * (1 - step(since, 2.6, 4)) : 0;
	return {
		tilt: held(4.3, 0.35, 2) * 0.55,
		turn: held(3.1, 0.3, 9) * 0.7,
		nod: held(5.7, 0.5, 5) * 0.22 - stretch * 0.15,
		stretch,
		open: Math.max(0, held(7.9, 0.25, 4) - 0.35) * 0.45
	};
}

export function claude({ far = 6 } = {}) {
	const moves = swim();
	const paint = textures();
	const near = make(paint, moves, true);
	const distant = make(paint, moves, false);
	const object = levels(near.group, distant.group, far);
	const move = (clock: number) => {
		const pose = claudePose(clock);
		(object.getCurrentLevel() === 0 ? near : distant).pose(pose);
	};
	move(0);
	return { object, near: near.group, far: distant.group, move };
}
