// The reef: the cut through it swept along its length, broken into ledges, overhangs and cracks, then
// coral set on the rock itself. Its depths are the site file's; its shape, its coral and their places are
// illustration, and the page says so.
import * as THREE from './lent.ts';
import { mergeGeometries, toCreasedNormals } from './lent.ts';
import type { CoralKind, Reef, SiteData } from '#lib/site/types.ts';
import { noise, seeded } from './noise.ts';

interface Station {
	x: number;
	y: number;
	// The profile's normal, out of the rock into the water.
	nx: number;
	ny: number;
}

const smooth = (v: number, low: number, high: number) => THREE.MathUtils.smoothstep(v, low, high);

function stations(profile: [number, number][], small: boolean): Station[] {
	const out: Station[] = [];
	// From the lagoon to the deep, so that the normal to the left of the way looks into the water.
	for (let i = 1; i < profile.length; i++) {
		const [ax, ay] = profile[i - 1];
		const [bx, by] = profile[i];
		const length = Math.hypot(bx - ax, by - ay);
		// Fine where the reader comes near: the drop-off and the wall down past the cabin.
		const deep = Math.min(ay, by);
		const step =
			(deep < -56 ? 5 : deep < -34 ? 1.1 : deep < -11.9 ? 0.45 : 1.1) * (small ? 1.4 : 1);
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

// Where the columns of the mesh stand along the reef: close in the middle, wide apart at the ends.
function columns([from, to]: [number, number], small: boolean) {
	const out = [from];
	while (out[out.length - 1] < to) {
		const z = out[out.length - 1];
		const step = (Math.abs(z) < 20 ? 0.65 : Math.abs(z) < 34 ? 1.7 : 5) * (small ? 1.45 : 1);
		out.push(Math.min(to, z + step));
	}
	return out;
}

/** How far the ground is level by the buildings, 1 on it and 0 well away. */
export function level(reef: Reef, x: number, z: number) {
	let out = 0;
	for (const [cx, cz, hx, hz] of reef.clear) {
		const d = Math.max(Math.abs(x - cx) - hx, Math.abs(z - cz) - hz);
		out = Math.max(out, 1 - smooth(d, 0, 2.5));
	}
	return out;
}

// The rock's shape at a station of the profile and a place along the reef; returns how deep in a crack.
function shape(reef: Reef, { x, y, nx, ny }: Station, z: number, out: THREE.Vector3) {
	const steep = smooth(1 - Math.abs(ny), 0.25, 0.75);
	// Level by the buildings on top; on the wall, only the cabin's own perch is kept plain.
	const flat =
		y > -13 ? level(reef, x, z) : y > -30 && y < -19 ? 1 - smooth(Math.abs(z - 0.5), 1.8, 4) : 0;
	const rough = (noise(x * 0.6, y * 0.6, z * 0.6) - 0.5) * 2;
	const fine = (noise(x * 1.9, y * 1.9, z * 1.9) - 0.5) * 2;
	const big = (noise(x * 0.2, y * 0.2, z * 0.2) - 0.5) * 2;
	// Ledges that run along the wall and break off, some with rock hanging out above them.
	const band = (y + 2.4 * noise(z * 0.11, 2, 0) + 0.5 * noise(z * 0.7, 5, 0)) / 2.7;
	const within = band - Math.floor(band);
	const hang = smooth(noise(z * 0.16, Math.floor(band) * 3.1, 7), 0.42, 0.62);
	const shelf = hang * (1 - within) ** 2 + (1 - hang) * within ** 3;
	const ledge = (shelf - 0.3) * 1.7 * noise(z * 0.23, y * 0.23, 11);
	// Cracks and chimneys that run down it.
	const line = Math.abs(noise(z * 0.42 + noise(y * 0.35, z, 1) * 1.3, y * 0.06, 5) - 0.5);
	const crack = (1 - smooth(line, 0.012, 0.075)) * smooth(noise(z * 0.13, y * 0.13, 9), 0.35, 0.6);
	const wall = steep * (1 - flat);
	const push =
		wall * (big * 1.1 + ledge * 1.5 - crack * 0.95 + rough * 0.45) +
		rough * 0.16 * (1 - flat) +
		fine * (0.012 + 0.11 * (1 - flat));
	// Spurs and gullies, so that the edge of the ledge runs unevenly. The cabin's perch keeps its line.
	const spur =
		smooth(-y, 9, 12.5) *
		((noise(z * 0.11, y * 0.035, 3) - 0.5) * 6 + (noise(z * 0.37, y * 0.1, 8) - 0.5) * 2.4) *
		smooth(Math.abs(z - 0.5), 2.5, 11);
	out.set(x + nx * push + spur, y + ny * push, z + fine * steep * 0.25);
	return crack * wall;
}

export interface Ground {
	position: Float32Array;
	index: number[];
	normal: Float32Array;
	// How deep in a crack each point lies, 0 to 1.
	crack?: Float32Array;
}

/** The reef's surface as triangles, with the dark of its cracks at each point. */
export function ground(reef: Reef, small: boolean): Ground & { crack: Float32Array } {
	const rows = stations(reef.profile, small);
	const across = columns(reef.width, small);
	const position = new Float32Array(rows.length * across.length * 3);
	const crack = new Float32Array(rows.length * across.length);
	const v = new THREE.Vector3();
	rows.forEach((row, i) => {
		across.forEach((z, k) => {
			const at = i * across.length + k;
			crack[at] = shape(reef, row, z, v);
			v.toArray(position, at * 3);
		});
	});
	const index: number[] = [];
	const n = across.length;
	for (let i = 1; i < rows.length; i++) {
		for (let k = 0; k < n - 1; k++) {
			const a = (i - 1) * n + k;
			const b = i * n + k;
			index.push(a, b, a + 1, a + 1, b, b + 1);
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
	geometry.setIndex(index);
	geometry.computeVertexNormals();
	const normal = geometry.attributes.normal.array as Float32Array;
	return { position, index, normal, crack };
}

// --- what the water takes from colour ----------------------------------------------------------------

export type Lamps = SiteData['lights'];

/** A lamp that moves, on a craft: where it is and how far it reaches, and the way it points. */
let lampAt: { value: THREE.Vector4 } | undefined;
let lampTo: { value: THREE.Vector3 } | undefined;
// Made at first use, once the engine is there.
export const craftLamp = {
	get at() {
		return (lampAt ??= { value: new THREE.Vector4() });
	},
	get to() {
		return (lampTo ??= { value: new THREE.Vector3(1, 0, 0) });
	}
};

const NOISE = /* glsl */ `
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;

/**
 * What the sea takes from colour, one rule for everything in it: red goes first, then green, along the
 * way the light came down and the way from the thing to the eye; for a lamp, from the lamp and on to the
 * eye. About half of what red loses in nature, so that colours can still be seen. The haze takes each
 * colour at its own rate too. With `grain`, the surface is broken up finely, as rock is. A material's
 * own changes to its shader are kept.
 */
export function underwater(
	material: THREE.MeshStandardMaterial,
	lamps: Lamps,
	grain = 0,
	wet: { value: number } = { value: 1 }
) {
	const count = Math.max(1, lamps.length);
	const before = material.onBeforeCompile;
	const own = Object.hasOwn(material, 'customProgramCacheKey')
		? material.customProgramCacheKey()
		: String(before);
	material.customProgramCacheKey = () => `${own}|water|${grain}|${count}`;
	material.onBeforeCompile = (shader, renderer) => {
		before.call(material, shader, renderer);
		shader.uniforms.uLamps = { value: lamps.map((l) => new THREE.Vector4(...l.at, l.reach)) };
		shader.uniforms.uWet = wet;
		shader.uniforms.uCraft = craftLamp.at;
		shader.uniforms.uCraftDir = craftLamp.to;
		shader.vertexShader = shader.vertexShader
			.replace('#include <common>', '#include <common>\nvarying vec3 vWet;')
			.replace(
				'#include <project_vertex>',
				`#include <project_vertex>
        {
          vec4 at = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            at = instanceMatrix * at;
          #endif
          vWet = (modelMatrix * at).xyz;
        }`
			);
		shader.fragmentShader = shader.fragmentShader
			.replace(
				'#include <common>',
				`#include <common>\nuniform vec4 uLamps[${count}];\nuniform float uWet;\nuniform vec4 uCraft;\nuniform vec3 uCraftDir;\nvarying vec3 vWet;\n${NOISE}`
			)
			.replace(
				'#include <lights_physical_fragment>',
				`{
          float eye = distance(vWet, cameraPosition);
          vec3 rate = vec3(0.07, 0.022, 0.015);
          float lamp = 0.0, way = 0.0;
          for (int i = 0; i < ${count}; i++) {
            float d = distance(vWet, uLamps[i].xyz);
            float close = 1.0 - smoothstep(uLamps[i].w * 0.3, uLamps[i].w * 0.8, d);
            if (close > lamp) { lamp = close; way = d; }
          }
          // A craft's own lamp brings the colour back to what it is turned on.
          if (uCraft.w > 0.0) {
            vec3 ahead = vWet - uCraft.xyz;
            float d = max(length(ahead), 0.001);
            float its = (1.0 - smoothstep(uCraft.w * 0.3, uCraft.w, d)) * smoothstep(0.5, 0.85, dot(ahead / d, uCraftDir));
            if (its > lamp) { lamp = its; way = d; }
          }
          // The way to the eye counts for half: the water is drawn about twice as clear as it is.
          // Daylight alone loses its red sooner than a lamp's light does here, and keeps its blue longest.
          vec3 sun = exp(-max(max(-vWet.y, 0.0) + eye * 0.5 - 6.0, 0.0) * vec3(0.12, 0.035, 0.015));
          vec3 lit = exp(-max(way + eye * 0.35 - 6.0, 0.0) * rate);
          diffuseColor.rgb *= mix(vec3(1.0), mix(sun, lit, lamp), uWet);
          ${grain ? 'diffuseColor.rgb *= 0.55 + 0.6 * n3(vWet * 2.3) + 0.3 * n3(vWet * 9.0);' : ''}
        }
        #include <lights_physical_fragment>`
			)
			.replace(
				'#include <fog_fragment>',
				`#ifdef USE_FOG
          gl_FragColor.rgb = mix(fogColor, gl_FragColor.rgb, mix(vec3(exp(-pow(fogDensity * vFogDepth, 2.0))), exp(-vec3(0.034, 0.019, 0.016) * max(vFogDepth - 4.0, 0.0)), uWet));
        #endif`
			);
		if (grain) {
			shader.fragmentShader = shader.fragmentShader.replace(
				'#include <normal_fragment_maps>',
				`#include <normal_fragment_maps>
        {
          float h = (n3(vWet * 2.6) + n3(vWet * 7.0) * 0.4 + n3(vWet * 19.0) * 0.12) * ${grain.toFixed(3)};
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
          float det = dot(sx, r1);
          vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
          normal = normalize(abs(det) * normal - g);
        }`
			);
		}
	};
}

export function reefMesh(reef: Reef, lamps: Lamps, surface: ReturnType<typeof ground>) {
	const { position, index, normal, crack } = surface;
	const colour = new Float32Array(position.length);
	const sand = new THREE.Color('#bcae8c');
	const rock = new THREE.Color('#6d6555');
	const rust = new THREE.Color('#6e4f4c');
	const olive = new THREE.Color('#55593f');
	const chalk = new THREE.Color('#8d877a');
	const c = new THREE.Color();
	for (let i = 0; i < crack.length; i++) {
		const [x, y, z] = [position[i * 3], position[i * 3 + 1], position[i * 3 + 2]];
		const up = normal[i * 3 + 1];
		c.copy(rock)
			.lerp(chalk, smooth(noise(x * 0.35, y * 0.35, z * 0.35), 0.52, 0.72))
			.lerp(rust, smooth(noise(x * 1.1, y * 1.1, z * 1.1), 0.62, 0.78) * 0.7)
			.lerp(olive, smooth(noise(x * 0.8 + 9, y * 0.8, z * 0.8), 0.6, 0.78) * 0.7);
		// Sand lies where the rock is level: most of the ledge, and pockets below it.
		const sandy =
			smooth(up, 0.8, 0.95) *
			Math.max(
				level(reef, x, z),
				smooth(noise(x * 0.3, y * 0.05, z * 0.3), y > -13 ? 0.18 : 0.3, 0.5)
			);
		c.lerp(sand, sandy);
		// The dark of the cracks, and of what faces down.
		c.multiplyScalar((1 - crack[i] * 0.7) * (1 - smooth(-up, 0, 0.6) * 0.5));
		c.toArray(colour, i * 3);
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
	geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
	geometry.setAttribute('color', new THREE.BufferAttribute(colour, 3));
	geometry.setIndex(index);
	const material = new THREE.MeshStandardMaterial({
		vertexColors: true,
		roughness: 1,
		metalness: 0,
		side: THREE.DoubleSide
	});
	underwater(material, lamps, 0.07);
	return new THREE.Mesh(geometry, material);
}

// --- coral -------------------------------------------------------------------------------------------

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

// Each piece keeps its own shade, so that a tip reads paler than the stem it grows from.
function shaded(geometry: THREE.BufferGeometry, shade: number) {
	const out = geometry.index ? geometry.toNonIndexed() : geometry;
	out.deleteAttribute('uv');
	const count = out.attributes.position.count;
	out.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3).fill(shade), 3));
	return out;
}

const whole = (list: THREE.BufferGeometry[]) =>
	toCreasedNormals(mergeGeometries(list), Math.PI / 2.4);

// A branch from `a` to `b`, thinner at its end.
function branch(a: THREE.Vector3, b: THREE.Vector3, thick: number, end = 0.6, sides = 5) {
	const way = b.clone().sub(a);
	const g = new THREE.CylinderGeometry(thick * end, thick, way.length(), sides, 1, true);
	g.translate(0, way.length() / 2, 0);
	g.applyQuaternion(
		new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize())
	);
	return g.translate(a.x, a.y, a.z);
}

// How finely a coral is made: coarse for those no reader comes near, fine for those a stop looks at
// from close by.
type Make = 'far' | 'middle' | 'close';

function shapes(make: Make): Record<CoralKind, THREE.BufferGeometry> {
	const far = make === 'far';
	const close = make === 'close';
	const random = seeded(77);
	const off = (spread: number) => (random() - 0.5) * spread;
	const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

	// A table of fine twigs: a thin wavy plate on a short stalk, bristling on top.
	const plate = lumpy(new THREE.CylinderGeometry(0.62, 0.5, 0.035, 22, 1), 0.45, 5);
	const table = [
		// Lifted on its foot, so that the fish have room to stand under the rim.
		shaded(branch(v(0, -0.05, 0), v(0.03, 0.39, 0), 0.11, 0.65, 7), 0.55),
		shaded(plate.translate(0, 0.4, 0), 0.8),
		...Array.from({ length: far ? 6 : 30 }, () => {
			const a = random() * Math.PI * 2;
			const r = Math.sqrt(random()) * 0.56;
			const from = v(Math.cos(a) * r, 0.41, Math.sin(a) * r);
			const to = from.clone().add(v(off(0.05), 0.04 + random() * 0.035, off(0.05)));
			return shaded(branch(from, to, 0.014, 0.45, 3), 1.2);
		})
	];
	// A stand of antlers: branches that fork, pale at the tips.
	const branching: THREE.BufferGeometry[] = [];
	const stems = far ? 4 : 9;
	// Close by, stems are slim and fork once more.
	const slim = far ? 1 : close ? 0.45 : 0.6;
	for (let i = 0; i < stems; i++) {
		const a = (i / stems) * Math.PI * 2 + random();
		const reach = 0.08 + random() * 0.16;
		const mid = v(Math.cos(a) * reach, 0.16 + random() * 0.1, Math.sin(a) * reach);
		branching.push(
			shaded(branch(v(0, -0.03, 0), mid, 0.055 * slim, 0.75, far || !close ? 4 : 5), 0.7)
		);
		for (let k = 0; k < 2; k++) {
			const tip = mid.clone().add(v(off(0.2), 0.1 + random() * 0.16, off(0.2)));
			branching.push(shaded(branch(mid, tip, 0.038 * slim, 0.6, close ? 4 : 3), 1.15));
			if (!far) {
				// Each ends in two points, paler than the stem; close by each forks once more before them.
				for (const side of close ? [-1, 1] : [1]) {
					const end = tip
						.clone()
						.add(v(off(0.12) + side * 0.03, 0.06 + random() * 0.07, off(0.12)));
					branching.push(
						shaded(branch(tip, end, 0.02 * slim + 0.004, close ? 0.55 : 0.08, 3), 1.35)
					);
					for (const last of close ? [-1, 1] : []) {
						const point = end
							.clone()
							.add(v(off(0.06) + last * 0.022, 0.03 + random() * 0.035, off(0.06)));
						branching.push(shaded(branch(end, point, 0.01, 0.08, 3), 1.6));
					}
				}
			}
		}
	}
	// A soft coral: a thick trunk, a few arms and many small clusters.
	const soft = [shaded(branch(v(0, -0.04, 0), v(0, 0.2, 0), 0.11, 0.6, 7), 1.35)];
	const arms = far ? 4 : 6;
	for (let i = 0; i < arms; i++) {
		const a = (i / arms) * Math.PI * 2 + random();
		const out = 0.06 + random() * 0.09;
		const tip = v(Math.cos(a) * out, 0.17 + random() * 0.17, Math.sin(a) * out);
		soft.push(shaded(branch(v(0, 0.13 + random() * 0.07, 0), tip, 0.05, 0.7, 4), 1.2));
		for (let k = 0; k < (far ? 2 : 4); k++) {
			const bud = close
				? new THREE.IcosahedronGeometry(0.038 + random() * 0.026, 0)
				: new THREE.OctahedronGeometry(0.065 + random() * 0.05, 0);
			bud.translate(tip.x + off(0.06), tip.y + off(0.07), tip.z + off(0.06));
			soft.push(shaded(bud, 0.85 + random() * 0.3));
		}
	}
	// A brain coral: a smooth dome, its winding grooves darker.
	const sphere = new THREE.SphereGeometry(
		0.34,
		far ? 9 : 14,
		far ? 5 : 8,
		0,
		Math.PI * 2,
		0,
		Math.PI * 0.58
	);
	const dome = lumpy(sphere, 0.22, 6).toNonIndexed();
	dome.deleteAttribute('uv');
	const P = dome.attributes.position;
	const grooves = new Float32Array(P.count * 3);
	for (let i = 0; i < P.count; i++) {
		const n = noise(P.getX(i) * 13, P.getY(i) * 13, P.getZ(i) * 13);
		grooves.fill(Math.abs(n - 0.5) < 0.09 ? 0.6 : 1.05, i * 3, i * 3 + 3);
	}
	dome.setAttribute('color', new THREE.BufferAttribute(grooves, 3));
	// A sea fan: a flat net of fine twigs.
	const fan: THREE.BufferGeometry[] = [];
	const twig = (from: THREE.Vector3, angle: number, length: number, depth: number) => {
		const to = from.clone().add(v(Math.sin(angle) * length, Math.cos(angle) * length, off(0.03)));
		fan.push(shaded(branch(from, to, 0.005 + depth * 0.005, 0.8, 3), 0.8 + (4 - depth) * 0.1));
		if (!depth) return;
		for (const s of [-1, 0.05, 1]) {
			twig(to, angle + s * (0.45 + random() * 0.2), length * 0.74, depth - 1);
		}
	};
	twig(v(0, -0.02, 0), 0, 0.23, far ? 2 : 3);
	// Fire coral: upright blades with rounded, pale crests.
	const blades = far ? 3 : 6;
	const fire = Array.from({ length: blades }, (_, i) => {
		const round = new THREE.SphereGeometry(far ? 0.19 : 0.16, far ? 5 : 8, far ? 4 : 7);
		const blade = lumpy(round, 0.5, 11).scale(1, 1.25, 0.16);
		blade.rotateY((i / blades) * Math.PI + random());
		blade.translate(off(0.22), 0.13 + random() * 0.05, off(0.22));
		return shaded(blade, 1);
	});
	// Black coral: a loose dark bush, taller than the rest.
	const black: THREE.BufferGeometry[] = [];
	const limb = (from: THREE.Vector3, way: THREE.Vector3, length: number, depth: number) => {
		const to = from.clone().addScaledVector(way, length);
		black.push(shaded(branch(from, to, 0.008 + depth * 0.008, 0.75, 3), 1));
		if (!depth) return;
		for (let k = 0; k < 3; k++) {
			const next = way
				.clone()
				.add(v(off(1.5), off(0.9), off(1.5)))
				.normalize();
			limb(to, next, length * 0.72, depth - 1);
		}
	};
	limb(v(0, -0.02, 0), v(0, 1, 0), 0.34, far ? 2 : 3);
	// The fine growth that covers bare rock: a low crust, a cluster of small tube sponges, sea whips.
	const skin = new THREE.SphereGeometry(
		0.24,
		close ? 10 : 7,
		close ? 3 : 2,
		0,
		Math.PI * 2,
		0,
		Math.PI / 2
	);
	const crust = shaded(lumpy(skin, 0.7, 9).scale(1, 0.22, 1), 1);
	const sponge = Array.from({ length: far ? 3 : 5 }, () => {
		const foot = v(off(0.14), -0.02, off(0.14));
		const tip = foot.clone().add(v(off(0.08), 0.1 + random() * 0.16, off(0.08)));
		return shaded(branch(foot, tip, 0.028, 1.25, 6), 0.9 + random() * 0.3);
	});
	const whip: THREE.BufferGeometry[] = [];
	for (let i = 0; i < 3; i++) {
		let from = v(off(0.1), -0.02, off(0.1));
		const way = v(off(0.5), 1, off(0.5)).normalize();
		for (let k = 0; k < 5; k++) {
			const to = from.clone().addScaledVector(way, 0.16);
			whip.push(shaded(branch(from, to, 0.014 - k * 0.0018, 0.85, 3), 1));
			way.add(v(off(0.35), 0, off(0.35))).normalize();
			from = to;
		}
	}
	// A low swelling at the root, so that each stands on the rock and is seen to.
	const footed = (list: THREE.BufferGeometry[], wide: number) => {
		const pad = new THREE.SphereGeometry(wide, 7, 2, 0, Math.PI * 2, 0, Math.PI / 2);
		return whole([shaded(lumpy(pad, 0.5, 13).scale(1, 0.38, 1), 0.8), ...list]);
	};
	return {
		crust,
		sponge: whole(sponge),
		whip: whole(whip),
		table: whole(table),
		branching: footed(branching, 0.19),
		soft: footed(soft, 0.17),
		brain: toCreasedNormals(dome, Math.PI / 2.4),
		fan: footed(fan, 0.11),
		fire: whole(fire),
		black: footed(black, 0.13)
	};
}

// Muted: what a photograph in the sea's own light shows, not what a lamp shows close up.
const COLOURS: Record<CoralKind, string[]> = {
	table: ['#b8864e', '#a06c40', '#c29860', '#977a46'],
	branching: [
		'#bd8a4c',
		'#9c8a3e',
		'#c89a5c',
		'#8f6438',
		'#b07a40',
		'#858c40',
		'#7a5a30',
		'#96782f',
		'#8a80a6',
		'#bd8b86'
	],
	soft: ['#cf8a94', '#c97d64', '#cfa8b6', '#a283ae', '#cfae7e'],
	brain: ['#a9aa78', '#b0946f', '#93a292'],
	fan: ['#e0705a', '#cc6c9c', '#e89a58'],
	fire: ['#cfa255', '#b99043', '#dcb366'],
	black: ['#3d443a', '#525640', '#66503a'],
	crust: ['#7d626a', '#736650', '#667058', '#7d7566', '#6c5a70', '#7f6450'],
	sponge: ['#a8704e', '#8d6a86', '#b09a5c', '#9a5a50'],
	whip: ['#b0643f', '#c0a25c', '#8f5a70']
};

interface Home {
	from: number;
	to: number;
	// How level the rock it takes: the normal's upward share.
	up: [number, number];
	// How far it grows along the rock's own normal; the rest of the way it grows straight up.
	lean: number;
	size: [number, number];
}

const HOME: Record<CoralKind, Home> = {
	table: { from: -16, to: -2, up: [0.65, 1], lean: 0.2, size: [0.35, 1.5] },
	branching: { from: -30, to: -1.5, up: [0.2, 1], lean: 0.55, size: [0.45, 1.6] },
	soft: { from: -46, to: -7, up: [-1, 0.35], lean: 0.6, size: [0.45, 1.5] },
	brain: { from: -22, to: -2, up: [0.45, 1], lean: 0.8, size: [0.3, 1.4] },
	fan: { from: -55, to: -14, up: [-0.4, 0.5], lean: 0.35, size: [1.2, 3] },
	fire: { from: -14, to: -1.2, up: [0.2, 1], lean: 0.5, size: [0.4, 1.4] },
	black: { from: -60, to: -46, up: [-1, 1], lean: 0.6, size: [0.6, 1.6] },
	crust: { from: -50, to: -2, up: [-0.6, 0.9], lean: 1, size: [0.4, 1.7] },
	sponge: { from: -46, to: -6, up: [-0.3, 0.85], lean: 0.75, size: [0.5, 1.4] },
	whip: { from: -50, to: -12, up: [-0.2, 0.7], lean: 0.7, size: [0.5, 1.3] }
};

const STONE: Home = { from: -50, to: -2, up: [0.75, 1], lean: 0, size: [0.12, 0.9] };

export interface Seat {
	kind: CoralKind | 'rock';
	at: THREE.Vector3;
	// The rock's normal where it sits.
	normal: THREE.Vector3;
	size: number;
	// Set where the site says, to be seen: never made of the fewest pieces.
	set?: boolean;
}

/**
 * The point of the surface for a place a site names. On the ledge on top it is the one under or over the
 * place; further down it is the nearest.
 */
export function nearest({ position, normal }: Ground, at: [number, number, number]) {
	const top = at[1] > -13;
	let best = 0;
	let near = Infinity;
	for (let i = 0; i < position.length; i += 3) {
		if (top && position[i + 1] < -14) continue;
		const up = top ? 0 : (position[i + 1] - at[1]) ** 2;
		const d = (position[i] - at[0]) ** 2 + up + (position[i + 2] - at[2]) ** 2;
		if (d < near) [best, near] = [i, d];
	}
	return {
		at: new THREE.Vector3().fromArray(position, best),
		normal: new THREE.Vector3().fromArray(normal, best)
	};
}

// The normal of one triangle, turned out of the rock as the surface's own normals are.
function face({ position, index, normal }: Ground, i: number) {
	const a = new THREE.Vector3().fromArray(position, index[i] * 3);
	const out = new THREE.Vector3()
		.fromArray(position, index[i + 1] * 3)
		.sub(a)
		.cross(new THREE.Vector3().fromArray(position, index[i + 2] * 3).sub(a))
		.normalize();
	const own = new THREE.Vector3().fromArray(normal, index[i] * 3);
	return out.dot(own) < 0 ? out.negate() : out;
}

/**
 * Where each coral and rock sits: a point on a triangle of the reef's own surface, chosen by the share of
 * the surface that suits its kind. Thick at the drop-off and on the upper wall, thin on the sand.
 */
export function seats(reef: Reef, surface: Ground, small: boolean): Seat[] {
	const random = seeded(reef.seed);
	const { position, index } = surface;
	const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
	const corners = (i: number) => {
		a.fromArray(position, index[i] * 3);
		b.fromArray(position, index[i + 1] * 3);
		c.fromArray(position, index[i + 2] * 3);
	};
	interface Face {
		i: number;
		x: number;
		y: number;
		z: number;
		up: number;
		weight: number;
		level: number;
	}
	const triangles: Face[] = [];
	// The faces by the metre of space they stand in, to find a piece's neighbours.
	const near = new Map<string, Face[]>();
	const key = (x: number, y: number, z: number) =>
		`${Math.floor(x)},${Math.floor(y)},${Math.floor(z)}`;
	for (let i = 0; i < index.length; i += 3) {
		corners(i);
		const x = (a.x + b.x + c.x) / 3;
		const y = (a.y + b.y + c.y) / 3;
		const z = (a.z + b.z + c.z) / 3;
		if (y < -61 || x > 36) continue;
		const area = b.clone().sub(a).cross(c.clone().sub(a)).length() / 2;
		if (!area) continue;
		const up = face(surface, i).y;
		const edge = y < -11.6 && y > -24 ? 5 : y < -24 ? 1.2 : up > 0.9 ? 0.25 : 1;
		// Coral stands in colonies, with barer rock between them.
		const patch = 0.04 + smooth(noise(x * 0.42, y * 0.42, z * 0.42), 0.52, 0.68);
		// It takes to ledges and to cracks.
		const hold =
			y < -11.6 && (up > 0.55 || up < -0.15 || (surface.crack?.[index[i]] ?? 0) > 0.25) ? 2.6 : 1;
		const middle = 1.25 - Math.min(1, Math.abs(z) / 60);
		const found = {
			i,
			x,
			y,
			z,
			up,
			weight: area * edge * patch * hold * middle,
			level: level(reef, x, z)
		};
		triangles.push(found);
		const at = key(x, y, z);
		near.set(at, [...(near.get(at) ?? []), found]);
	}
	const out: Seat[] = [];
	// A point on one face, a piece set there; false where the cabin needs the room.
	const set = (kind: Seat['kind'], i: number, size: number) => {
		corners(i);
		const root = Math.sqrt(random());
		const share = random();
		const at = a
			.clone()
			.multiplyScalar(1 - root)
			.addScaledVector(b, root * (1 - share))
			.addScaledVector(c, root * share);
		if (at.y < -18 && at.y > -30 && Math.abs(at.z - 0.5) < 2.2) return false;
		out.push({ kind, at, normal: face(surface, i), size });
		return true;
	};
	const choose = (kind: Seat['kind'], home: Home, wanted: number) => {
		const fits = (t: Face) =>
			t.y >= home.from &&
			t.y <= home.to &&
			t.up >= home.up[0] &&
			t.up <= home.up[1] &&
			(t.y < -13 || t.level < 0.05);
		const suited = triangles.filter(fits);
		const sums: number[] = [];
		let sum = 0;
		for (const t of suited) sums.push((sum += t.weight));
		if (!sum) return;
		const size = () => home.size[0] + random() ** 2.2 * (home.size[1] - home.size[0]);
		for (let k = 0, tries = 0; k < wanted && tries < wanted * 4; tries++) {
			const goal = random() * sum;
			let lo = 0;
			let hi = sums.length - 1;
			while (lo < hi) {
				const mid = (lo + hi) >> 1;
				if (sums[mid] < goal) lo = mid + 1;
				else hi = mid;
			}
			const first = suited[lo];
			const big = size();
			if (!set(kind, first.i, big)) continue;
			k++;
			if (kind === 'rock') continue;
			// Smaller ones round it, on the faces close by.
			const beside: Face[] = [];
			for (let dx = -1; dx <= 1; dx++) {
				for (let dy = -1; dy <= 1; dy++) {
					for (let dz = -1; dz <= 1; dz++) {
						for (const t of near.get(
							key(first.x + dx * 0.7, first.y + dy * 0.7, first.z + dz * 0.7)
						) ?? []) {
							if (fits(t)) beside.push(t);
						}
					}
				}
			}
			for (let n = Math.floor(random() * 4); n > 0 && k < wanted && beside.length; n--) {
				if (set(kind, beside[Math.floor(random() * beside.length)].i, big * (0.4 + random() * 0.4)))
					k++;
			}
		}
	};
	for (const kind of Object.keys(reef.corals) as CoralKind[]) {
		choose(kind, HOME[kind], Math.round(reef.corals[kind] * (small ? 0.6 : 1)));
	}
	choose('rock', STONE, small ? 90 : 160);
	// Where a stop looks at the wall from close by, its small growth stands thicker, and thickest
	// under the overhangs.
	for (const spot of reef.close) {
		const at = new THREE.Vector3(...spot);
		const by = triangles.filter((t) => Math.hypot(t.x - at.x, t.y - at.y, t.z - at.z) < 7.5);
		for (const [kind, count] of [
			['crust', 260],
			['sponge', 90],
			['soft', 60],
			['whip', 30]
		] as const) {
			const fits = by.filter((t) => t.up <= (kind === 'soft' ? 0.1 : 0.7));
			for (let k = 0; fits.length && k < (small ? count * 0.5 : count); k++) {
				const under = fits.filter((t) => t.up < -0.1);
				const from = under.length && random() < 0.5 ? under : fits;
				const [least] = HOME[kind].size;
				set(kind, from[Math.floor(random() * from.length)].i, least * (0.6 + random() * 0.8));
			}
		}
	}
	for (const { kind, at, size } of reef.placed) {
		out.push({ kind, ...nearest(surface, at), size, set: true });
	}
	// Fans stand together off the wall close by, broad against the blue.
	for (const spot of reef.close) {
		const at = new THREE.Vector3(...spot);
		const by = triangles.filter(
			(t) => Math.hypot(t.x - at.x, t.y - at.y, t.z - at.z) < 9 && t.up > -0.3 && t.up < 0.5
		);
		for (let k = 0; by.length && k < (small ? 9 : 16); k++) {
			set('fan', by[Math.floor(random() * by.length)].i, 1.3 + random());
		}
	}
	// The wall is grown over at eighteen metres and at forty, where the views pass along it.
	for (const [from, to] of [
		[-23, -14],
		[-46, -33]
	]) {
		for (const [kind, count, lean, size] of [
			['crust', 130, 1, [0.7, 1.7]],
			['sponge', 45, 0.75, [0.8, 1.5]],
			['soft', 20, 0.6, [0.6, 1.3]],
			['fan', 18, 0.35, [1.4, 2.6]],
			['whip', 24, 0.7, [0.8, 1.5]]
		] as const) {
			choose(
				kind,
				{ from, to, up: [-0.4, 0.7], lean, size: [size[0], size[1]] },
				Math.round(count * (small ? 0.5 : 1))
			);
		}
	}
	// Rocks heaped where the parrotfish sleep, each on the ground's nearest point.
	for (const [x, , z] of reef.grottoes) {
		for (let k = 0; k < 7; k++) {
			const [gx, gz] = [x + 0.8 + random() * 0.5, z + (k / 6 - 0.5) * 2.6];
			let best = -1;
			let near = Infinity;
			for (let i = 0; i < position.length; i += 3) {
				if (position[i + 1] < -14) continue;
				const d = (position[i] - gx) ** 2 + (position[i + 2] - gz) ** 2;
				if (d < near) [best, near] = [i, d];
			}
			const at = new THREE.Vector3().fromArray(position, best);
			out.push({
				kind: 'rock',
				at,
				normal: new THREE.Vector3(0, 1, 0),
				size: 0.7 + random() * 0.4
			});
		}
	}
	return out;
}

// The shade each piece throws on the rock at its foot, painted into the reef's own colours: it is what
// shows that a coral stands on the wall.
function shade(rock: THREE.BufferGeometry, all: Seat[]) {
	const position = rock.attributes.position;
	const colour = rock.attributes.color;
	const cells = new Map<string, number[]>();
	const cell = (x: number, y: number, z: number) =>
		`${Math.floor(x)},${Math.floor(y)},${Math.floor(z)}`;
	for (let i = 0; i < position.count; i++) {
		const at = cell(position.getX(i), position.getY(i), position.getZ(i));
		const held = cells.get(at);
		if (held) held.push(i);
		else cells.set(at, [i]);
	}
	const dark = new Float32Array(position.count);
	for (const { at, size, kind } of all) {
		const reach = Math.min(1, size * (kind === 'crust' ? 0.35 : 0.65));
		for (let dx = -1; dx <= 1; dx++) {
			for (let dy = -1; dy <= 1; dy++) {
				for (let dz = -1; dz <= 1; dz++) {
					for (const i of cells.get(cell(at.x + dx, at.y + dy, at.z + dz)) ?? []) {
						const d = Math.hypot(
							position.getX(i) - at.x,
							position.getY(i) - at.y,
							position.getZ(i) - at.z
						);
						dark[i] = Math.max(dark[i], 0.6 * (1 - d / reach));
					}
				}
			}
		}
	}
	for (let i = 0; i < position.count; i++) {
		const keep = 1 - dark[i];
		colour.setXYZ(i, colour.getX(i) * keep, colour.getY(i) * keep, colour.getZ(i) * keep);
	}
	colour.needsUpdate = true;
}

export function corals(
	reef: Reef,
	lamps: Lamps,
	surface: Ground,
	small: boolean,
	under?: THREE.BufferGeometry
) {
	const random = seeded(reef.seed + 1);
	const group = new THREE.Group();
	const made = { far: shapes('far'), middle: shapes('middle'), close: shapes('close') };
	// Far along the reef or far down it, a coral is a few points of colour.
	const tier = ({ at, set }: Seat): Make =>
		reef.close.some((spot) => at.distanceTo(new THREE.Vector3(...spot)) < 8)
			? 'close'
			: !set && (Math.abs(at.z) > 13 || at.y < -34)
				? 'far'
				: 'middle';
	const material = new THREE.MeshStandardMaterial({
		roughness: 0.92,
		metalness: 0,
		vertexColors: true,
		side: THREE.DoubleSide
	});
	underwater(material, lamps);
	const stone = new THREE.MeshStandardMaterial({ color: '#6b6354', roughness: 1 });
	underwater(stone, lamps, 0.06);
	const rock = lumpy(new THREE.SphereGeometry(1, 9, 6), 0.75, 1.9);
	const dummy = new THREE.Object3D();
	const UP = new THREE.Vector3(0, 1, 0);
	const all = seats(reef, surface, small);
	if (under) shade(under, all);
	const distantRock = lumpy(new THREE.SphereGeometry(1, 6, 4), 0.75, 1.9);
	const sets = [...(Object.keys(reef.corals) as CoralKind[]), 'rock' as const].flatMap((kind) =>
		(['far', 'middle', 'close'] as const).map((how) => ({ kind, how }))
	);
	for (const { kind, how } of sets) {
		const found = all.filter((seat) => seat.kind === kind && tier(seat) === how);
		if (!found.length) continue;
		const mesh = new THREE.InstancedMesh(
			kind === 'rock' ? (how === 'far' ? distantRock : rock) : made[how][kind],
			kind === 'rock' ? stone : material,
			found.length
		);
		mesh.name = `${kind}-${how}`;
		found.forEach(({ at, normal, size }, i) => {
			if (kind === 'rock') {
				// Half sunk, so that it is part of the ground.
				dummy.position.copy(at).y -= size * 0.18;
				dummy.rotation.set(0, random() * 6, 0);
				dummy.scale.set(size, size * (0.45 + random() * 0.25), size * (0.6 + random() * 0.6));
			} else {
				dummy.position.copy(at).addScaledVector(normal, -0.035 * size);
				const up = UP.clone().lerp(normal, HOME[kind].lean).normalize();
				if (kind === 'fan') {
					// A fan spreads across the current: broad to whoever looks at the wall.
					const out = normal.clone().addScaledVector(up, -normal.dot(up)).normalize();
					dummy.quaternion.setFromRotationMatrix(
						new THREE.Matrix4().makeBasis(up.clone().cross(out), up, out)
					);
					dummy.rotateY((random() - 0.5) * 0.7);
				} else {
					dummy.quaternion.setFromUnitVectors(UP, up);
					dummy.rotateY(random() * Math.PI * 2);
				}
				dummy.scale.setScalar(size);
				const tints = COLOURS[kind];
				mesh.setColorAt(i, new THREE.Color(tints[Math.floor(random() * tints.length)]));
			}
			dummy.updateMatrix();
			mesh.setMatrixAt(i, dummy.matrix);
		});
		mesh.computeBoundingSphere();
		group.add(mesh);
	}
	return group;
}
