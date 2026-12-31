// Claude, the parrot of the house, about 30 cm from bill to tail: green, with a yellowish cheek, a
// pale ring round the eye, a short high pale bill and grey feet that grip. An amazon parrot by its
// build, as far as one photograph shows; the species is not claimed. He leans forward, as when he
// nibbled at his keeper's finger. In metres, his feet on the perch at the origin, facing +x. He is in
// the dry house, so the water takes nothing from his colours.
import * as THREE from './lent.ts';
import { hide, levels, monotone, paintTexture, sheet, swim, type Swim } from './beast.ts';
import { eyeShape, eyeSkin, eyeTexture, joined, mix, rgb, step, type Rgb } from './creature.ts';
import { noise } from './noise.ts';

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

// The perch is 3 cm thick. The bird is drawn a fifth under its size and then enlarged, to about 32 cm.
export const SCALE = 1.2;
export const PERCH_RADIUS = 0.015 / SCALE;
const SETTLE = 0.008;

// Head, neck and body are one skin, drawn round a single line from the root of the tail to the face:
// each row is how far along, the point of the line, the half height and the half width.
const SPINE: [number, number, number, number, number][] = [
	[0.0, -0.056, 0.042, 0.006, 0.006],
	[0.1, -0.038, 0.054, 0.025, 0.022],
	[0.3, -0.008, 0.074, 0.044, 0.038],
	[0.47, 0.018, 0.099, 0.048, 0.042],
	[0.62, 0.038, 0.125, 0.04, 0.035],
	[0.74, 0.051, 0.145, 0.037, 0.033],
	[0.85, 0.064, 0.155, 0.038, 0.034],
	[0.94, 0.077, 0.154, 0.031, 0.028],
	[1.0, 0.089, 0.149, 0.012, 0.012]
];
const along = (column: number) =>
	monotone(
		SPINE.map((r) => r[0]),
		SPINE.map((r) => r[column])
	);
const [spineX, spineY, tall, wide] = [along(1), along(2), along(3), along(4)];

/** The point of the skin at `t` along the bird and `a` round it: 0 on the back, half a turn below. */
export function skinPoint(t: number, a: number, out = new THREE.Vector3()) {
	const e = 0.01;
	const [t0, t1] = [Math.max(0, t - e), Math.min(1, t + e)];
	const way = v(spineX(t1) - spineX(t0), spineY(t1) - spineY(t0)).normalize();
	// Square to the line, towards the back.
	const c = Math.cos(a) * tall(t);
	return out.set(spineX(t) - way.y * c, spineY(t) + way.x * c, Math.sin(a) * wide(t));
}

// Plain numbers: nothing of the engine is made as a file loads.
export const CLAUDE_EYE = { x: 0.07, y: 0.165, z: 0 };
// Where the head turns and nods, and how far along the bird it begins to.
export const NECK = { x: 0.04, y: 0.132, z: 0 };
const NECK_FROM = 0.54;
const NECK_TO = 0.78;

const GREEN = rgb('#4f7a2a');
const DARK = rgb('#24461f');
const LIGHT = rgb('#88a63e');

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
	return amount > 0 ? mix(base, DARK, amount * 0.7) : mix(base, LIGHT, -amount * 0.8);
}

/** The colour of the skin at a point of it. */
export function claudeSkin(t: number, a: number): [number, number, number, number] {
	const p = skinPoint(t, a);
	const below = step(-Math.cos(a), -0.3, 0.6);
	// Small feathers on the head, larger ones down the body, with no seam between.
	const size = 0.0046 + (1 - step(t, 0.35, 0.8)) * 0.0042;
	const arc = a * (tall(t) + wide(t)) * 0.5;
	let c = shade(mix(GREEN, LIGHT, below * 0.55), feathers(t * 0.2, arc, size) * 0.8);
	// The yellowish cheek below and behind the eye.
	const cheek = Math.hypot((p.x - 0.072) / 1.3, p.y - 0.147);
	c = mix(c, rgb('#c2bd48'), (1 - step(cheek, 0.008, 0.019)) * 0.92);
	// A little orange-yellow above the bill, and the bare pale skin at its root.
	c = mix(c, rgb('#d9a43a'), 1 - step(Math.hypot(p.x - 0.086, p.y - 0.17), 0.007, 0.014));
	c = mix(c, rgb('#cdc3b0'), step(t, 0.955, 0.975));
	// The pale ring round the eye.
	const ring = Math.hypot(p.x - CLAUDE_EYE.x, p.y - CLAUDE_EYE.y);
	c = mix(c, rgb('#d3d0c0'), 1 - step(ring, 0.006, 0.0075));
	return [...c, 0];
}

/** The one skin from tail to face. */
export function skinShape(rings: number, around: number) {
	const position: number[] = [];
	const uv: number[] = [];
	const index: number[] = [];
	const p = new THREE.Vector3();
	for (let i = 0; i <= rings; i++) {
		const t = i / rings;
		for (let j = 0; j <= around; j++) {
			const a = (j / around) * Math.PI * 2;
			skinPoint(t, a, p);
			position.push(p.x, p.y, p.z);
			uv.push(t, j / around <= 0.5 ? (j / around) * 2 : 2 - (j / around) * 2);
		}
	}
	for (let i = 0; i < rings; i++) {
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

/** A tapering, flattened tube along a curve: a mandible, a toe, a claw, a leg. */
export function horn(
	points: THREE.Vector3[],
	radii: number[],
	long: number,
	around: number,
	flat = 1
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
	for (let i = 0; i <= long; i++) {
		const t = i / long;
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
				.addScaledVector(across, Math.sin(a) * r * flat);
			position.push(q.x, q.y, q.z);
			uv.push(t, j / around);
		}
	}
	for (let i = 0; i < long; i++) {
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

// The three rows of a folded wing, the outermost last: the long flight feathers, the row over them and
// the small ones at the shoulder. Each is its root line, its lower edge and how many feathers its edge
// shows.
type Point = [number, number, number];
type Row = { root: Point[]; edge: Point[]; feathers: number };
const FOLDED: Row[] = [
	{
		root: [
			[0.022, 0.116, 0.039],
			[-0.028, 0.096, 0.044],
			[-0.074, 0.054, 0.022]
		],
		edge: [
			[0.028, 0.07, 0.04],
			[-0.03, 0.044, 0.042],
			[-0.092, 0.03, 0.014]
		],
		feathers: 6
	},
	{
		root: [
			[0.032, 0.128, 0.034],
			[-0.012, 0.114, 0.047],
			[-0.05, 0.078, 0.033]
		],
		edge: [
			[0.036, 0.083, 0.043],
			[-0.014, 0.064, 0.048],
			[-0.064, 0.046, 0.03]
		],
		feathers: 8
	},
	{
		root: [
			[0.038, 0.135, 0.028],
			[0.008, 0.133, 0.038],
			[-0.024, 0.104, 0.042]
		],
		edge: [
			[0.043, 0.102, 0.042],
			[0.008, 0.087, 0.049],
			[-0.03, 0.074, 0.043]
		],
		feathers: 9
	}
];
const OPEN: Row[] = FOLDED.map((row, k) => ({
	root: row.root.map(([x, y, z], i): Point => [x - i * 0.004, y, z + i * 0.006]),
	edge: row.edge.map(([x, y, z], i): Point => [
		x - i * 0.022 * (1 - k * 0.2),
		y - 0.012 - i * 0.008,
		z + 0.012 + i * 0.022 * (1 - k * 0.2)
	]),
	feathers: row.feathers
}));

/**
 * One row of a wing, folded along the flank or stretched out, on the side `side`. Both have the same
 * points in the same order, so that one can ease into the other.
 */
export function wingShape(row: number, side: 1 | -1, open: boolean, long: number, across: number) {
	const made = (open ? OPEN : FOLDED)[row];
	const at = (p: Point) => v(p[0], p[1], p[2] * side);
	const curved = (points: Point[]) =>
		new THREE.CatmullRomCurve3(points.map(at), false, 'centripetal').getPoints(24);
	const g = sheet(curved(made.root), curved(made.edge), long, across);
	const P = g.attributes.position;
	const uv = g.attributes.uv;
	for (let i = 0; i < P.count; i++) {
		const [u, w] = [uv.getX(i), uv.getY(i)];
		P.setZ(i, P.getZ(i) + side * Math.sin(Math.PI * (0.15 + w * 0.7)) * 0.006);
		// Each feather of the row ends in its own round tip.
		if (w > 0.7) {
			const tip = Math.abs(Math.sin(u * made.feathers * Math.PI));
			P.setY(i, P.getY(i) + (1 - tip ** 0.5) * 0.008 * step(w, 0.7, 1));
		}
		uv.setY(i, (row + w) / 3);
	}
	g.computeVertexNormals();
	return g;
}

/** The wing's picture: the three rows one above the other, the flight feathers first. */
export function wingSkin(u: number, rows: number): [number, number, number, number] {
	const row = Math.min(2, Math.floor(rows * 3));
	const w = rows * 3 - row;
	const count = FOLDED[row].feathers;
	const quill = Math.abs(((u * count) % 1) - 0.5);
	let c: Rgb = row === 0 ? mix(rgb('#2f5a2c'), rgb('#1c2c44'), step(u, 0.5, 0.85)) : GREEN;
	c = mix(c, row === 2 ? DARK : LIGHT, row === 2 ? step(w, 0.6, 0.95) * 0.5 : 0);
	c = mix(c, DARK, step(quill, 0.38, 0.5) * 0.7);
	c = mix(c, row === 0 ? rgb('#6f8a3a') : LIGHT, (1 - step(quill, 0.02, 0.07)) * 0.55);
	c = mix(c, DARK, step(w, 0.86, 0.98) * 0.55);
	// The small red patch low on the flight feathers, and the pale edge at the bend.
	if (row === 0)
		c = mix(c, rgb('#8e3128'), 1 - step(Math.hypot((u - 0.3) * 1.6, w - 0.55), 0.14, 0.24));
	if (row === 2)
		c = mix(c, rgb('#d8c878'), 1 - step(Math.hypot((u - 0.1) * 1.4, w - 0.75), 0.12, 0.2));
	return [...c, 0];
}

function tailSkin(u: number, w: number): [number, number, number, number] {
	let c = mix(GREEN, rgb('#2f5a2c'), step(w, 0.1, 0.45));
	c = mix(c, rgb('#b6c255'), step(w, 0.52, 0.7));
	if (Math.abs(u - 0.5) < 0.05) c = mix(c, DARK, 0.7);
	return [...c, 0];
}

function textures() {
	return {
		skin: paintTexture(512, 256, (u, w) => claudeSkin(u, w * Math.PI)),
		wing: paintTexture(256, 384, wingSkin),
		tail: paintTexture(64, 128, tailSkin),
		upper: paintTexture(128, 16, (u) => [
			...mix(rgb('#ded2b8'), rgb('#6d665a'), step(u, 0.35, 0.8)),
			0
		]),
		lower: paintTexture(16, 16, () => [...rgb('#cbbd9d'), 0]),
		leg: paintTexture(64, 64, (u, w) => [
			...mix(rgb('#8f8c88'), rgb('#5c5955'), Math.abs(((u * 9 + w) % 1) - 0.5) < 0.12 ? 1 : 0),
			0
		]),
		claw: paintTexture(2, 2, () => [...rgb('#3a3732'), 0]),
		eye: eyeTexture(rgb('#6a2a12'), rgb('#22150d'), rgb('#bdb9a6'))
	};
}

/** Turns what belongs to the head about the neck, each point by its own share. */
export function turnHead(
	still: Float32Array,
	share: Float32Array,
	out: Float32Array,
	turn: THREE.Quaternion
) {
	const p = new THREE.Vector3();
	const q = new THREE.Quaternion();
	for (let i = 0; i < share.length; i++) {
		p.fromArray(still, i * 3).sub(NECK);
		if (share[i] > 0) p.applyQuaternion(q.identity().slerp(turn, share[i]));
		p.add(NECK).toArray(out, i * 3);
	}
}

function make(paint: ReturnType<typeof textures>, moves: Swim, fine: boolean) {
	const n = (value: number, least = 3) => Math.max(least, Math.round(value * (fine ? 1 : 0.34)));
	const skin = (map: THREE.Texture, rough = 0.7) =>
		hide({ map, swim: moves, rough, metal: 0, glow: 0.03 });
	const materials = {
		skin: skin(paint.skin),
		wing: skin(paint.wing),
		tail: skin(paint.tail),
		upper: skin(paint.upper, 0.35),
		lower: skin(paint.lower, 0.4),
		leg: skin(paint.leg, 0.6),
		claw: skin(paint.claw, 0.3),
		eye: eyeSkin(paint.eye, moves)
	};
	const group = new THREE.Group();
	const turning: { mesh: THREE.Mesh; still: Float32Array; share: Float32Array }[] = [];
	const onHead = (
		geometry: THREE.BufferGeometry,
		material: THREE.MeshStandardMaterial,
		share: (i: number) => number = () => 1
	) => {
		const mesh = new THREE.Mesh(geometry, material);
		const count = geometry.attributes.position.count;
		turning.push({
			mesh,
			still: Float32Array.from(geometry.attributes.position.array),
			share: Float32Array.from({ length: count }, (_, i) => share(i))
		});
		group.add(mesh);
		return mesh;
	};

	const body = skinShape(n(50, 12), n(30, 10));
	onHead(body, materials.skin, (i) => step(body.attributes.uv.getX(i), NECK_FROM, NECK_TO));
	// The upper mandible, short and high, hooks down over the lower one close to the face.
	onHead(
		horn(
			[v(0.079, 0.157), v(0.0916, 0.1591), v(0.1007, 0.1507), v(0.1, 0.1402), v(0.0958, 0.136)],
			[0.0107, 0.01, 0.0074, 0.0036, 0.0004],
			n(18, 6),
			n(16, 6),
			0.66
		),
		materials.upper
	);
	const lower = horn(
		[v(0.078, 0.1435), v(0.0871, 0.1365), v(0.0941, 0.1386), v(0.0955, 0.1435)],
		[0.0068, 0.006, 0.0032, 0.0006],
		n(12, 4),
		n(14, 6),
		0.74
	);
	const jaw = onHead(lower, materials.lower);
	const eyes = ([1, -1] as const).map((side) => {
		// Where the skin stands out furthest at the eye's height.
		let at = v(0, 0, 0);
		let best = Infinity;
		for (let t = 0.75; t <= 0.98; t += 0.005) {
			for (let a = 0.2; a < 2.9; a += 0.02) {
				const p = skinPoint(t, a * side);
				const off = Math.hypot(p.x - CLAUDE_EYE.x, p.y - CLAUDE_EYE.y);
				if (off < best) [best, at] = [off, p];
			}
		}
		const out = v(0.3, 0.1, side).normalize();
		at.addScaledVector(out, -0.0019);
		return eyeShape(at, out, 0.0048, v(1, 0), n(18, 6), fine);
	});
	onHead(joined(eyes), materials.eye);
	// The nostrils, two dark pits in the pale skin at the bill's root.
	const pits = ([1, -1] as const).map((side) =>
		new THREE.SphereGeometry(0.0021, n(6), n(5)).translate(0.086, 0.1665, side * 0.0085)
	);
	onHead(joined(pits), materials.claw);

	// The wings: three rows of feathers on each side. The near one can stretch.
	const long = n(36, 12);
	const side = (way: 1 | -1, open: boolean) =>
		joined([0, 1, 2].map((r) => wingShape(r, way, open, long, n(5, 3))));
	group.add(new THREE.Mesh(side(-1, false), materials.wing));
	const folded = side(1, false);
	const spread = side(1, true);
	const wing = new THREE.Mesh(folded.clone(), materials.wing);
	group.add(wing);

	// The tail: a broad fan of overlapping feathers, a little past the wing tips and square at the end.
	const tail: THREE.BufferGeometry[] = [];
	for (let i = -2; i <= 2; i++) {
		const from = v(-0.047, 0.05 - Math.abs(i) * 0.0008, i * 0.006);
		const to = v(-0.128, -0.016 - Math.abs(i) * 0.0006, i * 0.0098);
		const half = v(-0.0085, 0.0108, 0.0062 * (i < 0 ? -1 : 1));
		const g = sheet(
			[from.clone().sub(half), to.clone().sub(half)],
			[from.clone().add(half), to.clone().add(half)],
			n(8),
			2
		);
		const uv = g.attributes.uv;
		for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getY(k), uv.getX(k));
		tail.push(g);
	}
	group.add(new THREE.Mesh(joined(tail), materials.tail));

	// Feathered thighs, short grey legs, and two toes forward and two back closed round the perch.
	const thighs: THREE.BufferGeometry[] = [];
	const legs: THREE.BufferGeometry[] = [];
	const claws: THREE.BufferGeometry[] = [];
	const round = (a: number, z: number, r = PERCH_RADIUS + 0.003) =>
		v(Math.sin(a) * r, Math.cos(a) * r - PERCH_RADIUS, z);
	for (const way of [1, -1]) {
		const z = way * 0.016;
		const thigh = horn(
			[v(-0.008, 0.05, z * 0.7), v(0.0, 0.028, z), v(0.003, 0.014, z)],
			[0.02, 0.014, 0.0062],
			n(8, 3),
			n(14, 6)
		);
		// The thigh wears the belly's feathers.
		const uv = thigh.attributes.uv;
		for (let k = 0; k < uv.count; k++) {
			uv.setXY(k, 0.3 + uv.getX(k) * 0.08, 0.55 + uv.getY(k) * 0.4);
		}
		thighs.push(thigh);
		legs.push(
			horn(
				[v(0.002, 0.015, z), v(0.003, 0.008, z), v(0.001, 0.002, z)],
				[0.005, 0.0046, 0.0048],
				n(6, 3),
				n(12, 5)
			)
		);
		for (const [forward, turn, far] of [
			[1, 0.12, 2.1],
			[1, -0.28, 1.75],
			[-1, 0.3, 2.0],
			[-1, -0.1, 1.5]
		]) {
			const dz = (k: number) => z + way * turn * 0.03 * k;
			const toe = [0, 0.33, 0.66, 1].map((k) => round(forward * far * k, dz(k)));
			legs.push(horn(toe, [0.0043, 0.0036, 0.0031, 0.0024], n(10, 4), n(8, 5)));
			claws.push(
				horn(
					[
						round(forward * far, dz(1)),
						round(forward * (far + 0.28), dz(1.1)),
						round(forward * (far + 0.5), dz(1.15), PERCH_RADIUS + 0.0008)
					],
					[0.0021, 0.0013, 0.0002],
					n(8, 3),
					n(8, 4)
				)
			);
		}
	}
	const feet = [
		new THREE.Mesh(joined(legs), materials.leg),
		new THREE.Mesh(joined(claws), materials.claw)
	];
	for (const mesh of feet) mesh.name = 'feet';
	group.add(new THREE.Mesh(joined(thighs), materials.skin), ...feet);
	// All but the feet settles low over the perch.
	for (const mesh of group.children) {
		mesh.frustumCulled = false;
		if (mesh.name !== 'feet') mesh.position.y = -SETTLE;
	}

	const turn = new THREE.Quaternion();
	const open = new THREE.Quaternion();
	const hinge = v(0.08, 0.14, 0);
	const stillJaw = Float32Array.from(lower.attributes.position.array);
	const jawPart = turning.find((part) => part.mesh === jaw)!;
	const p = new THREE.Vector3();
	return {
		group,
		pose(pose: ReturnType<typeof claudePose>) {
			turn.setFromEuler(new THREE.Euler(pose.tilt, pose.turn, pose.nod, 'YZX'));
			// The jaw drops about its own hinge before the head carries it.
			open.setFromAxisAngle(v(0, 0, 1), -pose.open);
			for (let i = 0; i < jawPart.share.length; i++) {
				p.fromArray(stillJaw, i * 3)
					.sub(hinge)
					.applyQuaternion(open)
					.add(hinge);
				p.toArray(jawPart.still, i * 3);
			}
			for (const part of turning) {
				const position = part.mesh.geometry.attributes.position;
				turnHead(part.still, part.share, position.array as Float32Array, turn);
				position.needsUpdate = true;
				part.mesh.geometry.computeVertexNormals();
			}
			const P = wing.geometry.attributes.position.array as Float32Array;
			const a = folded.attributes.position.array;
			const b = spread.attributes.position.array;
			for (let i = 0; i < P.length; i++) P[i] = a[i] + (b[i] - a[i]) * pose.stretch;
			wing.geometry.attributes.position.needsUpdate = true;
			wing.geometry.computeVertexNormals();
		}
	};
}

/**
 * What he does at a moment: looks about in small quick turns and holds, tilts his head, reaches down to
 * nibble, and now and then, seldom, stretches the one wing.
 */
export function claudePose(clock: number) {
	// A bird's head jumps to a new pose and rests there.
	const held = (every: number, lasts: number, salt: number) => {
		const at = Math.floor(clock / every);
		const share = step((clock / every - at) * every, 0, lasts);
		const of = (k: number) => noise(k * 1.73, salt, 0.37) * 2 - 1;
		return of(at - 1) + (of(at) - of(at - 1)) * share;
	};
	const since = (of: number, every: number) => (((clock - of) % every) + every) % every;
	const s = since(14, 41);
	const stretch = clock >= 14 && s < 4 ? step(s, 0, 1.1) * (1 - step(s, 2.6, 4)) : 0;
	const m = since(6, 17);
	const nibble = clock >= 6 && m < 3.2 ? step(m, 0, 0.6) * (1 - step(m, 2.5, 3.2)) : 0;
	const free = 1 - nibble;
	return {
		tilt: held(4.3, 0.35, 2) * 0.45 * free + nibble * 0.25,
		turn: held(3.1, 0.3, 9) * 0.6 * free,
		nod: held(5.7, 0.5, 5) * 0.18 * free - nibble * 0.38 - stretch * 0.12,
		stretch,
		open: nibble * (0.12 + 0.16 * Math.abs(Math.sin(clock * 9)))
	};
}

export function claude({ far = 6 } = {}) {
	const moves = swim();
	const paint = textures();
	const near = make(paint, moves, true);
	const distant = make(paint, moves, false);
	near.group.scale.setScalar(SCALE);
	distant.group.scale.setScalar(SCALE);
	const object = levels(near.group, distant.group, far);
	let last = -1;
	const move = (clock: number) => {
		if (clock === last) return;
		last = clock;
		(object.getCurrentLevel() === 0 ? near : distant).pose(claudePose(clock));
	};
	move(0);
	distant.pose(claudePose(0));
	return { object, near: near.group, far: distant.group, move };
}

/** The bird as a building's model takes it in: its feet at the group's origin, facing +x. */
export function parrot() {
	const made = claude();
	return {
		group: made.object as THREE.Object3D,
		move: made.move,
		dispose() {
			made.object.traverse((o) => {
				const mesh = o as THREE.Mesh;
				if (!mesh.isMesh) return;
				mesh.geometry.dispose();
				const material = mesh.material as THREE.MeshStandardMaterial;
				material.map?.dispose();
				material.dispose();
			});
		}
	};
}
