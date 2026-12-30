// The shapes of corals, sponges and tufts that take hold on steel: each a metre or so across, rooted at
// its foot and growing along +y, with its own shade from foot to tip.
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
		// bristling with short branchlets, on a foot that leaves its wall sideways.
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
		// A massive coral: a smooth lumpy head, its lower part sunk in what it grows on.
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
