// What sixty years of the sea make of steel: one thick ragged crust over the hull, corals grown into each
// other, and single ones standing out of it. The shapes follow photographs of the remains; which grows
// where is our drawing.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SiteData } from '#lib/site/types.ts';
import { noise, seeded } from './noise.ts';
import { underwater } from './reef.ts';

type V = THREE.Vector3;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = v(0, 1, 0);
type Lamps = SiteData['lights'];

const fbm = (x: number, y: number, z: number) =>
	noise(x, y, z) * 0.57 +
	noise(x * 2.1 + 5, y * 2.1, z * 2.1) * 0.29 +
	noise(x * 4.3, y * 4.3 + 9, z * 4.3) * 0.14;

// The colour of the crust at a place: olive, ochre, brown and grey-green, with a few accents, mostly in
// the shade.
export function crustColour(at: V, shade: number, out = new THREE.Color()) {
	const patch = fbm(at.x * 1.3, at.y * 1.3, at.z * 1.3);
	const other = fbm(at.x * 2 + 31, at.y * 2, at.z * 2);
	const ease = THREE.MathUtils.smoothstep;
	out
		.set('#676432')
		.lerp(new THREE.Color('#887438'), ease(patch, 0.5, 0.68))
		.lerp(new THREE.Color('#61503a'), ease(0.5 - patch, 0.06, 0.2))
		.lerp(new THREE.Color('#6b745a'), ease(other, 0.52, 0.7) * 0.8);
	// Small spots of red and violet, mostly where the light is weak.
	const accent = noise(at.x * 9 + 3, at.y * 9, at.z * 9);
	if (accent > 0.83 - shade * 0.08) out.set(other > 0.55 ? '#94565c' : '#8c4e32');
	else if (accent < 0.13 && shade > 0.45) out.set('#635478');
	const fine = noise(at.x * 13, at.y * 13, at.z * 13);
	return out.multiplyScalar(0.72 + fine * 0.55);
}

// Polyps: a small repeating bump, so that a body near the eye is not smooth.
function polyps() {
	const size = 64;
	const random = seeded(8);
	const data = new Uint8Array(size * size * 4).fill(110);
	for (let k = 0; k < 150; k++) {
		const [cx, cy] = [random() * size, random() * size];
		const r = 1.6 + random() * 2;
		for (let dx = -4; dx <= 4; dx++) {
			for (let dy = -4; dy <= 4; dy++) {
				const d = Math.hypot(dx, dy) / r;
				if (d > 1) continue;
				const i =
					(((Math.round(cy) + dy + size) % size) * size + ((Math.round(cx) + dx + size) % size)) *
					4;
				const up = d > 0.45 ? 225 : 60;
				data.fill(up, i, i + 3);
			}
		}
	}
	const texture = new THREE.DataTexture(data, size, size);
	texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
	texture.magFilter = THREE.LinearFilter;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.generateMipmaps = true;
	texture.needsUpdate = true;
	return texture;
}

export function reefSkin(lamps: Lamps, repeat: number, side: THREE.Side = THREE.FrontSide) {
	const bumpMap = polyps();
	bumpMap.repeat.set(repeat, repeat);
	const material = new THREE.MeshStandardMaterial({
		vertexColors: true,
		roughness: 0.95,
		bumpMap,
		bumpScale: 1.6,
		side
	});
	underwater(material, lamps, 0.1);
	return material;
}

export interface Dome {
	middle: V;
	// How far the hull is from the middle, by angle round and angle from the top.
	radius(round: number, from: number): number;
	// The lowest angle from the top that the hull reaches.
	foot: number;
}

const ROUND = 120;
const DOWN = 48;

/** The hull's form, read off its own faces: the furthest of it in every direction from its middle. */
export function domeOf(hull: THREE.BufferGeometry[], middle: V, low: number): Dome {
	const found = new Float32Array(ROUND * DOWN);
	const foot = Math.PI / 2 + Math.atan2(middle.y - low, 2.2);
	const put = (p: V) => {
		if (p.y < low) return;
		const d = p.clone().sub(middle);
		const r = d.length();
		const i =
			((Math.round((Math.atan2(d.z, d.x) / (Math.PI * 2)) * ROUND) % ROUND) + ROUND) % ROUND;
		const j = Math.min(DOWN - 1, Math.round((Math.acos(d.y / r) / foot) * (DOWN - 1)));
		found[j * ROUND + i] = Math.max(found[j * ROUND + i], r);
	};
	const random = seeded(12);
	const [a, b, c] = [v(0, 0, 0), v(0, 0, 0), v(0, 0, 0)];
	for (const g of hull) {
		const P = g.attributes.position;
		const n = g.index ? g.index.count : P.count;
		for (let i = 0; i < n; i += 3) {
			[a, b, c].forEach((u, k) => u.fromBufferAttribute(P, g.index ? g.index.getX(i + k) : i + k));
			const area = b.clone().sub(a).cross(c.clone().sub(a)).length() / 2;
			for (let s = Math.ceil(area * 140); s > 0; s--) {
				const root = Math.sqrt(random());
				const share = random();
				put(
					a
						.clone()
						.multiplyScalar(1 - root)
						.addScaledVector(b, root * (1 - share))
						.addScaledVector(c, root * share)
				);
			}
		}
	}
	// Directions nothing fell into take their neighbours'.
	for (let pass = 0; pass < 12; pass++) {
		for (let j = 0; j < DOWN; j++) {
			for (let i = 0; i < ROUND; i++) {
				if (found[j * ROUND + i]) continue;
				const near = [
					found[j * ROUND + ((i + 1) % ROUND)],
					found[j * ROUND + ((i + ROUND - 1) % ROUND)],
					found[Math.max(0, j - 1) * ROUND + i],
					found[Math.min(DOWN - 1, j + 1) * ROUND + i]
				].filter(Boolean);
				if (near.length) found[j * ROUND + i] = near.reduce((s, x) => s + x) / near.length;
			}
		}
	}
	return {
		middle,
		foot,
		radius(round, from) {
			const i = ((round / (Math.PI * 2)) * ROUND + ROUND * 2) % ROUND;
			const j = THREE.MathUtils.clamp((from / foot) * (DOWN - 1), 0, DOWN - 1);
			const [i0, j0] = [Math.floor(i), Math.floor(j)];
			const [i1, j1] = [(i0 + 1) % ROUND, Math.min(DOWN - 1, j0 + 1)];
			const [fi, fj] = [i - i0, j - j0];
			const top = found[j0 * ROUND + i0] * (1 - fi) + found[j0 * ROUND + i1] * fi;
			const bottom = found[j1 * ROUND + i0] * (1 - fi) + found[j1 * ROUND + i1] * fi;
			return top * (1 - fj) + bottom * fj;
		}
	};
}

const way = (round: number, from: number) =>
	v(Math.sin(from) * Math.cos(round), Math.cos(from), Math.sin(from) * Math.sin(round));

/**
 * The crust over the dome: up to half a metre of knobs, ledges and hollows, thickest on the top and the
 * shoulders, ragged at its hem, thinned to nothing round the portholes so that they stay holes.
 */
export function crust(dome: Dome, ports: V[], lamps: Lamps, small: boolean) {
	const [round, down] = small ? [110, 60] : [150, 80];
	const points: number[] = [];
	const colours: number[] = [];
	const uvs: number[] = [];
	const index: number[] = [];
	const colour = new THREE.Color();
	// The thickness at a direction, and the point on the outside there.
	const outside = (a: number, b: number) => {
		const out = way(a, b);
		const hull = dome.radius(a, b);
		const at = dome.middle.clone().addScaledVector(out, hull);
		const top = 1 - THREE.MathUtils.smoothstep(b, 0.7, 1.9);
		const body = fbm(at.x * 1.25, at.y * 1.25, at.z * 1.25);
		const knob = Math.max(0, noise(at.x * 3.4 + 2, at.y * 3.4, at.z * 3.4) - 0.42) * 1.7;
		// Ledges: the growth steps out level by level.
		const ledge = Math.max(0, Math.sin(at.y * 7 + body * 5)) * 0.07;
		let thick = 0.07 + top * 0.12 + body * body * (0.36 + top * 0.3) + knob * 0.19 + ledge - 0.05;
		for (const port of ports) {
			const d = at.distanceTo(port);
			thick *= THREE.MathUtils.smoothstep(d, 0.3, 0.75);
		}
		return { at: at.addScaledVector(out, Math.max(0.015, thick)), thick };
	};
	for (let j = 0; j <= down; j++) {
		for (let i = 0; i <= round; i++) {
			const a = ((i % round) / round) * Math.PI * 2;
			let b = (j / down) * dome.foot;
			// The hem hangs unevenly.
			if (j > down - 4) b += (noise(a * 7, 3, 1) - 0.35) * 0.16 * ((j - down + 4) / 4);
			const { at, thick } = outside(a, b);
			points.push(at.x, at.y, at.z);
			const shade = THREE.MathUtils.clamp((b - 1.1) / 0.9 + (0.16 - thick), 0, 1);
			crustColour(at, shade, colour).toArray(colours, colours.length);
			// Hollows lie darker, knobs catch the light.
			const k = colours.length - 3;
			const lift = THREE.MathUtils.clamp(0.55 + thick * 1.6, 0.55, 1.25);
			for (let n = 0; n < 3; n++) colours[k + n] *= lift;
			uvs.push((i / round) * 3, (j / down) * 1.6);
		}
	}
	for (let j = 0; j < down; j++) {
		for (let i = 0; i < round; i++) {
			const a = j * (round + 1) + i;
			const b = a + round + 1;
			index.push(a, a + 1, b, a + 1, b + 1, b);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
	g.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
	g.setIndex(index);
	g.computeVertexNormals();
	const mesh = new THREE.Mesh(g, reefSkin(lamps, 5, THREE.DoubleSide));
	mesh.name = 'today-crust';
	return { mesh, outside };
}

// A tube that thins from one point to another, round and smooth.
function limb(a: V, b: V, thick: number, end: number, sides = 5) {
	const along = b.clone().sub(a);
	const g = new THREE.CylinderGeometry(end, thick, along.length(), sides, 1, true);
	g.translate(0, along.length() / 2, 0);
	g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, along.normalize()));
	return g.translate(a.x, a.y, a.z);
}

// Gives a shape its own shade, from its foot to its tips.
function shaded(g: THREE.BufferGeometry, from: number, to: number, low: number, high: number) {
	const out = g.index ? g.toNonIndexed() : g;
	const P = out.attributes.position;
	const colour = new Float32Array(P.count * 3);
	for (let i = 0; i < P.count; i++) {
		const t = THREE.MathUtils.clamp((P.getY(i) - low) / (high - low), 0, 1);
		colour.fill(from + (to - from) * t, i * 3, i * 3 + 3);
	}
	out.setAttribute('color', new THREE.BufferAttribute(colour, 3));
	return out;
}

export type Kind = 'bush' | 'staghorn' | 'table' | 'mound' | 'knob' | 'tubes' | 'whip';

/** Each kind's one shape, a metre or so across, rooted at its foot and growing along +y. */
export function body(kind: Kind): THREE.BufferGeometry {
	const random = seeded(31);
	const off = (spread: number) => (random() - 0.5) * spread;
	const parts: THREE.BufferGeometry[] = [];
	switch (kind) {
		// A soft coral: a short trunk, boughs and many fine twigs with small heads.
		case 'bush': {
			parts.push(limb(v(0, -0.12, 0), v(0, 0.14, 0), 0.09, 0.06, 6));
			for (let i = 0; i < 7; i++) {
				const a = i * 2.4;
				const mid = v(Math.cos(a) * 0.14, 0.2 + random() * 0.14, Math.sin(a) * 0.14);
				parts.push(limb(v(0, 0.1, 0), mid, 0.045, 0.024, 4));
				for (let k = 0; k < 4; k++) {
					const tip = mid.clone().add(v(off(0.2), 0.02 + random() * 0.14, off(0.2)));
					parts.push(limb(mid, tip, 0.016, 0.008, 3));
					parts.push(new THREE.OctahedronGeometry(0.024, 0).translate(tip.x, tip.y, tip.z));
				}
			}
			break;
		}
		// Antler coral: many short thick branches, each with a rounded tip.
		case 'staghorn': {
			for (let i = 0; i < 12; i++) {
				const a = i * 2.4;
				const lean = 0.05 + (i / 12) * 0.3;
				const mid = v(Math.cos(a) * lean * 0.7, 0.12 + random() * 0.07, Math.sin(a) * lean * 0.7);
				parts.push(limb(v(0, -0.1, 0), mid, 0.058, 0.04, 4));
				for (const s of [-1, 1]) {
					const tip = mid.clone().add(v(off(0.12) + s * 0.035, 0.09 + random() * 0.08, off(0.12)));
					parts.push(limb(mid, tip, 0.038, 0.024, 4));
					parts.push(new THREE.OctahedronGeometry(0.028, 0).translate(tip.x, tip.y, tip.z));
				}
			}
			break;
		}
		// A table: a thin wide plate with a lobed, slightly raised rim, light on top and dark beneath,
		// bristling with short branchlets, on a foot that leaves the crust sideways.
		case 'table': {
			const [rings, round] = [7, 44];
			const rim = (a: number) => 0.5 + Math.sin(a * 5 + 1) * 0.045 + noise(a * 3.1, 4, 1) * 0.14;
			const height = (t: number, a: number) =>
				0.17 + t * t * 0.07 + noise(Math.cos(a) * 3 * t, 7, Math.sin(a) * 3 * t) * 0.035;
			for (const [under, shade] of [
				[0, 1.15],
				[0.012, 0.7]
			]) {
				const points: number[] = [];
				const index: number[] = [];
				for (let j = 0; j <= rings; j++) {
					for (let i = 0; i <= round; i++) {
						const a = ((i % round) / round) * Math.PI * 2;
						const t = j / rings;
						const r = rim(a) * t;
						const y = height(t, a) - under * (1.8 - t);
						points.push(0.36 + Math.cos(a) * r, y, Math.sin(a) * r);
					}
				}
				for (let j = 0; j < rings; j++) {
					for (let i = 0; i < round; i++) {
						const p = j * (round + 1) + i;
						const q = p + round + 1;
						index.push(p, p + 1, q, p + 1, q + 1, q);
					}
				}
				const g = new THREE.BufferGeometry();
				g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
				g.setIndex(index);
				g.computeVertexNormals();
				g.userData.shade = shade;
				parts.push(g);
			}
			const foot = limb(v(-0.1, -0.1, 0), v(0.26, 0.16, 0), 0.13, 0.09, 9);
			foot.userData.shade = 0.6;
			parts.push(foot);
			// Its face is a lawn of short branchlets, pale at their tips; beneath, the ribs of its branches.
			for (let i = 0; i < 340; i++) {
				const a = random() * Math.PI * 2;
				const t = Math.sqrt(random()) * 1.02;
				const r = rim(a) * t;
				const from = v(0.36 + Math.cos(a) * r, height(Math.min(1, t), a) - 0.004, Math.sin(a) * r);
				const to = from.clone().add(v(off(0.04), 0.022 + random() * 0.028, off(0.04)));
				const twig = limb(from, to, 0.009, 0.004, 3);
				twig.userData.shade = 0.95 + random() * 0.55;
				parts.push(twig);
			}
			for (let i = 0; i < 26; i++) {
				const a = (i / 26) * Math.PI * 2;
				const r = rim(a) * (0.9 + random() * 0.14);
				const end = v(0.36 + Math.cos(a) * r, height(0.95, a) - 0.016, Math.sin(a) * r);
				const rib = limb(v(0.3, 0.12, 0), end, 0.022, 0.006, 3);
				rib.userData.shade = 0.95;
				parts.push(rib);
			}
			break;
		}
		// A massive coral: a smooth lumpy head, its lower part sunk in the crust.
		case 'mound':
		case 'knob': {
			const [round, down] = kind === 'mound' ? [18, 13] : [10, 7];
			const ball = new THREE.SphereGeometry(0.3, round, down);
			const P = ball.attributes.position;
			const p = v(0, 0, 0);
			for (let i = 0; i < P.count; i++) {
				p.fromBufferAttribute(P, i);
				p.multiplyScalar(0.72 + fbm(p.x * 8, p.y * 8, p.z * 8) * 0.62);
				P.setXYZ(i, p.x, p.y * 0.75 + 0.04, p.z);
			}
			ball.computeVertexNormals();
			parts.push(ball);
			break;
		}
		// Tube worms and small tube sponges, a cluster of them.
		case 'tubes': {
			for (let i = 0; i < 11; i++) {
				const foot = v(off(0.24), -0.08, off(0.24));
				const tip = foot.clone().add(v(off(0.1), 0.14 + random() * 0.18, off(0.1)));
				parts.push(limb(foot, tip, 0.022, 0.034, 6));
			}
			break;
		}
		// A wire coral: one long thin stem that wanders.
		case 'whip': {
			for (let s = 0; s < 2; s++) {
				let from = v(off(0.14), -0.05, off(0.14));
				const go = v(off(0.3), 1, off(0.3)).normalize();
				for (let i = 0; i < 9; i++) {
					const to = from.clone().addScaledVector(go, 0.11);
					parts.push(limb(from, to, 0.009 - i * 0.0005, 0.0085 - i * 0.0005, 4));
					go.add(v(off(0.55), 0, off(0.55))).normalize();
					from = to;
				}
			}
			break;
		}
	}
	const flat = parts.map((g) => {
		const out = g.index ? g.toNonIndexed() : g;
		out.deleteAttribute('uv');
		if (kind === 'table') {
			// Each piece of a table has its own shade, broken into patches.
			const P = out.attributes.position;
			const colour = new Float32Array(P.count * 3);
			for (let i = 0; i < P.count; i++) {
				const patch = 0.75 + noise(P.getX(i) * 11, 3, P.getZ(i) * 11) * 0.5;
				colour.fill(g.userData.shade * patch, i * 3, i * 3 + 3);
			}
			out.setAttribute('color', new THREE.BufferAttribute(colour, 3));
		}
		return out;
	});
	const merged = mergeGeometries(flat);
	return kind === 'table' ? merged : shaded(merged, 0.6, 1.3, -0.05, 0.4);
}

export const TINTS: Record<Kind, string[]> = {
	bush: ['#c9a266', '#b8a86a', '#d8b9a0', '#a9855a', '#8f9a68', '#c07a78', '#9a7a98'],
	staghorn: ['#a38a48', '#8a7440', '#b09a5c', '#72783c', '#96804e'],
	table: ['#c2ac6c', '#ae9a5e', '#ccb676', '#9c985e'],
	mound: ['#8a7a42', '#6e6a34', '#9a8656', '#6c765a', '#7c5c40'],
	knob: ['#8a7a42', '#6e6a34', '#9a8656', '#6c765a', '#7c5c40'],
	tubes: ['#a0603c', '#86664a', '#9a8a48', '#8a5670'],
	whip: ['#a8a85c', '#8a9458', '#b08446']
};
