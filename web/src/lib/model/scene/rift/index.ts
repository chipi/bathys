// The floor of a rift: young pillow lava, warm water from the gaps between, and what lived by it. It
// stands in the place of a bottom with chimneys, with the same face to the dive's stage. The craft
// stays at the origin; the site moves round her. She heads as each stop says.
import type * as THREE from 'three';
import type { BottomStop, Rift } from '../../types.ts';
import type { AbyssOptions, Now, Where } from '../abyss/index.ts';
import type { createLight } from '../abyss/light.ts';
import type { Lamp } from '../sea.ts';
import { CELL, createRiftGround, SHAPES, type Spot } from './ground.ts';
import { hold, T } from './held.ts';
import type { Kit } from './kit.ts';
import * as shapes from './shapes.ts';
import { haze, shimmer } from './water.ts';

// The lamps of 1977 are not recorded: a warm white, as of bulbs of that day. Our choice.
const LAMP = '#ffe9c4';
const NEARER = 2.2;
// The lowest the outside camera goes over the floor she sits on, in metres.
const LOWEST = 1.2;
// How far a crab walks to either side of its home.
const STRIDE = 0.28;
const FOOT = 0.3048;
const turnOf = (heading: number) => T.MathUtils.degToRad(90 - heading);
// Where the one octopus creeps and the puffballs hang, east and north of the site's middle.
const OCTOPUS: Spot = [6.6, -3.9];
const PUFFBALLS: Spot[] = [
	[5.6, -2.3],
	[7.6, -2.6],
	[8.6, -5.6],
	[4.4, -5.2],
	[-1.2, 2.2],
	[10.5, -3],
	[-3, -0.8],
	[6, -4.9]
];
const CRABS_BY: Spot[] = [
	[6, -3.2],
	[7.4, -4.6],
	[5.2, -3],
	[-2.2, 0.7]
];

/** The lava's own stuff: black glass with a brown skin where warm water touches it, under her lamps. */
// Through the port the eye takes the blue-green of far things for grey, as an eye does that has only
// that light to see by; how little of it comes back stands, and what is near keeps its colours.
const ADAPTED = `
        float grey = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        float far = smoothstep(1.8, 5.0, distance(cameraPosition, vP));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, grey * vec3(1.05, 0.99, 0.93), trueEye * (0.35 + 0.57 * far));
`;

function lava(light: ReturnType<typeof createLight>) {
	return new T.ShaderMaterial({
		uniforms: light.uniforms(),
		vertexShader: `attribute vec3 tint; attribute float warm; varying vec3 vP, vN, vC, vS; varying float vW;
      void main() {
        mat4 one = mat4(1.0);
        #ifdef USE_INSTANCING
        one = instanceMatrix;
        #endif
        // The place on the site, which the pattern of the rock keeps to.
        vec4 site = one * vec4(position, 1.0);
        vS = site.xyz;
        vec4 w = modelMatrix * site;
        vP = w.xyz;
        vec3 s = vec3(dot(one[0].xyz, one[0].xyz), dot(one[1].xyz, one[1].xyz), dot(one[2].xyz, one[2].xyz));
        vN = mat3(modelMatrix) * (mat3(one) * (normal / s));
        vC = tint;
        vW = warm;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
		fragmentShader: `uniform vec3 dark; varying vec3 vP, vN, vC, vS; varying float vW;
      ${light.glsl}
      float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float grain(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
          mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
      }
      // Wrinkles of the chilled crust, and the cracks that break it into plates.
      float relief(vec3 p) {
        float crack = 1.0 - smoothstep(0.0, 0.03, abs(grain(p * 4.3) - 0.5));
        return grain(p * 9.0) * 0.03 + grain(p * 31.0) * 0.007 - crack * 0.008;
      }
      void main() {
        vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
        float near = 1.0 - smoothstep(5.0, 13.0, distance(cameraPosition, vP));
        float here = relief(vS);
        vec3 slope = (vec3(relief(vS + vec3(0.012, 0.0, 0.0)), relief(vS + vec3(0.0, 0.012, 0.0)), relief(vS + vec3(0.0, 0.0, 0.012))) - here) / 0.012;
        n = normalize(n - (slope - n * dot(slope, n)) * near);
        vec3 colour = vC * (0.75 + 0.5 * grain(vS * 2.3));
        float stain = smoothstep(0.55, 0.8, grain(vS * 2.9 + 7.0) * 0.6 + grain(vS * 11.0) * 0.2 + vW * 0.25);
        colour = mix(colour, vec3(0.07, 0.035, 0.014), stain * vW * 0.9);
        vec3 got = lit(vP, n);
        // Glass gives back a glint where it faces the lamp and the eye together.
        vec3 halfway = normalize(normalize(cameraPosition - vP) + normalize(lampAt[0] - vP));
        float glint = pow(max(dot(n, halfway), 0.0), 36.0) * 0.034 * (1.0 - stain * 0.7);
        // Grey-black glass: what the lamps' warm light would tint is taken back, as a camera set for them would.
        gl_FragColor = vec4((colour * 1.6 + glint) * got * mix(vec3(1.03, 1.0, 0.98), vec3(2.6, 1.0, 0.95), trueEye), 1.0);
        ${ADAPTED}        #include <tonemapping_fragment>
        gl_FragColor.rgb += dark;
        #include <colorspace_fragment>
      }`,
		side: T.DoubleSide
	});
}

export function createRift(rift: Rift, lamps: Lamp[], options: AbyssOptions, kit: Kit) {
	hold(kit);
	const UP = new T.Vector3(0, 1, 0);
	const { small, stops } = options;
	const share = small ? 0.65 : 1;
	const stopOf = (id: string): BottomStop | undefined => rift.stops[id];
	const sat = stops.flatMap(({ id }) => {
		const stop = stopOf(id);
		return stop && stop.up < 1 ? [stop.at] : [];
	});
	// The lava near her, and the tops read from it, on which everything is seated.
	const closeShapes = Array.from({ length: SHAPES }, (_, k) => shapes.pillow(small ? 2 : 3, k));
	const tops = closeShapes.map((one) => shapes.topsOf(one.index ? one.toNonIndexed() : one));
	const ground = createRiftGround(rift.step_m, rift.radius_m, sat, (k, u, v) => tops[k](u, v));
	const light = T.createLight(lamps);
	light.shared.lampColour.value.set(LAMP);
	// The animals' stuff: through the port, what is near keeps more of its red than what is far.
	const colourKept = (material: THREE.ShaderMaterial) => {
		material.fragmentShader = material.fragmentShader
			.replace(
				'#include <tonemapping_fragment>',
				ADAPTED + '        #include <tonemapping_fragment>'
			)
			.replace(
				'vec3(1.65, 1.0, 0.92)',
				'mix(vec3(1.65, 1.0, 0.92), vec3(5.0, 1.0, 0.85), trueEye * (1.0 - smoothstep(2.0, 6.5, distance(cameraPosition, vP))))'
			);
		return material;
	};
	const surface = colourKept(light.surface());
	// A clam's shell: fine growth ridges from the hinge, and brown round its low edge.
	const shell = colourKept(light.surface());
	shell.vertexShader = shell.vertexShader
		.replace('varying vec3 vP, vN, vC;', 'varying vec3 vP, vN, vC, vO;')
		.replace('vC = tint;', 'vC = tint;\n          vO = position;');
	shell.fragmentShader = shell.fragmentShader
		.replace('varying vec3 vP, vN, vC;', 'varying vec3 vP, vN, vC, vO;')
		.replace(
			'vec3 colour = vC;',
			`vec3 colour = vC;
          float ring = sin(length(vec2(vO.x + 0.38, vO.y * 1.7)) * 95.0);
          colour *= 1.0 - 0.13 * smoothstep(0.55, 1.0, ring);
          float rim = max(smoothstep(0.84, 1.02, length(vec2(vO.x * 2.0, vO.y * 4.2))), smoothstep(-0.04, -0.16, vO.y));
          colour = mix(colour, vec3(0.13, 0.065, 0.025), rim * 0.85);`
		);
	const rock = lava(light);
	const group = new T.Group();
	const site = new T.Group();
	group.add(site);

	// The water's time at the last drawing of what moves; none yet.
	let swum = -1;

	// --- the lava round her ---------------------------------------------------------------------------
	const NEAR = small ? 7 : 9;
	const FAR = small ? 13 : 18;
	const room = (radius: number) => Math.ceil((Math.PI * (radius + CELL) ** 2) / (CELL * CELL));
	const lumps = (geometry: THREE.BufferGeometry, count: number) => {
		const warm = new T.InstancedBufferAttribute(new Float32Array(count), 1);
		geometry.setAttribute('warm', warm);
		const mesh = new T.InstancedMesh(geometry, rock, count);
		mesh.frustumCulled = false;
		site.add(mesh);
		return { mesh, warm };
	};
	const close = closeShapes.map((one) => lumps(one, room(NEAR)));
	const beyond = Array.from({ length: SHAPES }, (_, k) =>
		lumps(shapes.pillow(small ? 1 : 2, k), room(FAR))
	);

	const STEP = 0.5;
	const SIDE = FAR * 2 + 4;
	const floor = new T.PlaneGeometry(SIDE, SIDE, SIDE / STEP, SIDE / STEP).rotateX(-Math.PI / 2);
	floor.deleteAttribute('uv');
	const dim = new T.Color('#101113');
	const tint = new Float32Array(floor.attributes.position.count * 3);
	for (let i = 0; i < tint.length; i += 3) dim.toArray(tint, i);
	floor.setAttribute('tint', new T.BufferAttribute(tint, 3));
	const warmed = new T.BufferAttribute(new Float32Array(floor.attributes.position.count), 1);
	floor.setAttribute('warm', warmed);
	const flat = floor.attributes.position.array.slice();
	const floorMesh = new T.Mesh(floor, rock);
	floorMesh.frustumCulled = false;
	site.add(floorMesh);

	const matrix = new T.Matrix4();
	const spin = new T.Quaternion();
	const position = new T.Vector3();
	const scale = new T.Vector3();
	let centred = '';

	function recentre(e: number, n: number) {
		const ci = Math.round(e / CELL);
		const cj = Math.round(n / CELL);
		const key = `${ci} ${cj}`;
		if (key === centred) return;
		centred = key;
		const x0 = Math.round(e / STEP) * STEP;
		const z0 = -Math.round(n / STEP) * STEP;
		const p = floor.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const x = flat[i * 3] + x0;
			const z = flat[i * 3 + 2] + z0;
			p.setXYZ(i, x, ground.base(x, -z), z);
			warmed.setX(i, ground.warmth(x, -z));
		}
		p.needsUpdate = warmed.needsUpdate = true;
		floor.computeVertexNormals();
		const counts = new Array<number>(SHAPES * 2).fill(0);
		const reach = Math.ceil(FAR / CELL);
		for (let di = -reach; di <= reach; di++) {
			for (let dj = -reach; dj <= reach; dj++) {
				const off = (di * di + dj * dj) * CELL * CELL;
				if (off > FAR * FAR) continue;
				const one = ground.pillow(ci + di, cj + dj);
				const far = off < NEAR * NEAR ? 0 : 1;
				const which = far * SHAPES + one.shape;
				const into = (far ? beyond : close)[one.shape];
				const at = counts[which];
				if (at >= into.mesh.instanceMatrix.count) continue;
				spin.setFromAxisAngle(UP, one.turn);
				matrix.compose(
					position.set(one.e, one.y, -one.n),
					spin,
					scale.set(one.long, one.high, one.wide)
				);
				into.mesh.setMatrixAt(at, matrix);
				into.warm.setX(at, ground.warmth(one.e, one.n));
				counts[which] = at + 1;
			}
		}
		[...close, ...beyond].forEach(({ mesh, warm }, k) => {
			mesh.count = counts[k];
			mesh.instanceMatrix.needsUpdate = true;
			warm.needsUpdate = true;
		});
	}

	// --- the water ------------------------------------------------------------------------------------
	const flakeCount = Math.round(1800 * share);
	const flakes = T.snow(light, flakeCount);
	group.add(flakes.object);
	const over = new T.Scene();
	let picture: THREE.FramebufferTexture | null = null;
	const size = new T.Vector2();
	const origin = new T.Vector2();

	// The lamp's spill back on to her hull: she is found by her own light.
	const spills = lamps.map((lamp) => {
		const spill = new T.PointLight(LAMP, 0, 5, 1.5);
		spill.position.copy(lamp.position).addScaledVector(lamp.direction, 0.7);
		group.add(spill);
		return spill;
	});

	let live: (time: number) => void = () => {};
	let milk: ReturnType<typeof haze> | null = null;
	let wavering: ReturnType<typeof shimmer> | null = null;
	function* populate() {
		// --- the clams and mussels, in the cracks by the warm openings ------------------------------------
		const random = T.seeded(1977);
		const anyOpening = () => ground.openings[Math.floor(random() * ground.openings.length)];
		const bed = ground.openings.filter((o) => Math.hypot(o.e - 7, o.n + 3.5) < 4);
		// Which way the lava faces at a place, over the width of what lies there.
		function facing(e: number, n: number, wide: number, out: THREE.Vector3) {
			const d = Math.max(0.03, wide / 3);
			const east = (ground.surface(e + d, n) - ground.surface(e - d, n)) / (2 * d);
			const north = (ground.surface(e, n + d) - ground.surface(e, n - d)) / (2 * d);
			return out.set(-steep(east), 1, steep(north)).normalize();
		}
		const steep = (v: number) => Math.max(-1.2, Math.min(1.2, v));
		const lean = new T.Quaternion();
		const normal = new T.Vector3();
		const euler = new T.Euler();
		// The clams laid, by which the octopus finds what to rest on.
		const shells: { e: number; n: number; y: number; size: number }[] = [];
		function beds(
			kinds: THREE.BufferGeometry[],
			count: number,
			sizes: Spot,
			reach: number,
			high: number,
			sunk: number,
			tilt: number,
			apart: number,
			stuff: THREE.ShaderMaterial,
			laidAt?: typeof shells
		) {
			const meshes = kinds.map((geometry) => {
				const mesh = new T.InstancedMesh(geometry, stuff, count);
				mesh.frustumCulled = false;
				mesh.count = 0;
				site.add(mesh);
				return mesh;
			});
			const taken: [number, number, number][] = [];
			for (let tries = 0; taken.length < count && tries < count * 60; tries++) {
				// More by the openings near where she comes to them.
				const o = random() < 0.4 ? bed[Math.floor(random() * bed.length)] : anyOpening();
				const a = random() * Math.PI * 2;
				const r = Math.sqrt(random()) * reach;
				const [e, n] = [o.e + Math.cos(a) * r, o.n + Math.sin(a) * r];
				if (ground.above(e, n) > high || ground.under(e, n) > 0.5) continue;
				const size = sizes[0] + random() * (sizes[1] - sizes[0]);
				if (taken.some(([te, tn, ts]) => Math.hypot(e - te, n - tn) < (size + ts) * apart))
					continue;
				// Those of one crack lie much the same way; a few have rolled onto a side.
				const rolled = laidAt && random() < 0.3;
				euler.set(
					(rolled ? Math.PI / 2 - 0.45 : 0) + (random() - 0.5) * tilt,
					(laidAt ? o.e * 2.3 + o.n * 3.1 : random() * Math.PI * 2) + (random() - 0.5) * 1.1,
					(random() - 0.5) * tilt * 0.6,
					'YXZ'
				);
				facing(e, n, size, normal);
				lean.setFromUnitVectors(UP, normal);
				const y = ground.surface(e, n);
				matrix.compose(
					position.set(e, y, -n).addScaledVector(normal, size * sunk),
					spin.setFromEuler(euler).premultiply(lean),
					scale.setScalar(size)
				);
				const mesh = meshes[taken.length % meshes.length];
				mesh.setMatrixAt(mesh.count++, matrix);
				taken.push([e, n, size]);
				laidAt?.push({ e, n, y: y + size * (sunk + 0.16), size });
			}
		}
		yield;
		// 15 to 30 cm, and 10 to 15 cm, as the cruise measured; how many is our drawing.
		const whites = ['#c2beae', '#8d846d', '#a9a89c'].map((white) => shapes.clam(white));
		beds(whites, Math.round(400 * share), [0.16, 0.29], 0.55, 0.13, 0.04, 0.5, 0.18, shell, shells);
		yield;
		beds(
			[shapes.mussel()],
			Math.round(340 * share),
			[0.1, 0.15],
			0.85,
			0.22,
			0.02,
			0.45,
			0.2,
			surface
		);

		yield;

		// --- the crabs ------------------------------------------------------------------------------------
		// A crab's walk is taken only where the lava under it is all of a piece, so that it never drops
		// off the edge of a pillow from one look to the next.
		const even = (e: number, n: number, turn: number) => {
			let before = ground.surface(e - Math.sin(turn) * STRIDE, n - Math.cos(turn) * STRIDE);
			for (let s = -STRIDE + 0.02; s <= STRIDE; s += 0.02) {
				const here = ground.surface(e + Math.sin(turn) * s, n + Math.cos(turn) * s);
				if (Math.abs(here - before) > 0.025) return false;
				before = here;
			}
			return true;
		};
		const homes = Array.from({ length: 26 }, (_, i) => {
			const by = i < 8 ? CRABS_BY[i % CRABS_BY.length] : null;
			let any = anyOpening();
			let [e, n, turn] = [0, 0, 0];
			for (let tries = 0; tries < 200; tries++) {
				if (tries % 20 === 19) any = anyOpening();
				const wide = 1.2 + tries / 100;
				e = (by ? by[0] : any.e) + (random() - 0.5) * wide;
				n = (by ? by[1] : any.n) + (random() - 0.5) * wide;
				turn = random() * Math.PI * 2;
				if (even(e, n, turn)) break;
			}
			return { e, n, turn, seed: random() * 40, size: 0.85 + random() * 0.15 };
		});
		const crabs = new T.InstancedMesh(shapes.crab(), surface, homes.length);
		crabs.frustumCulled = false;
		site.add(crabs);

		yield;

		// --- the one octopus, on the clams ----------------------------------------------------------------
		const near = shells.reduce(
			(best, one) =>
				Math.hypot(one.e - OCTOPUS[0], one.n - OCTOPUS[1]) <
				Math.hypot(best.e - OCTOPUS[0], best.n - OCTOPUS[1])
					? one
					: best,
			shells[0]
		);
		// What it lies on at a place: the tops of the clams near it and the lava between, evened out, so
		// that its arms bend gently over them.
		const beneath = shells.filter((one) => Math.hypot(one.e - near.e, one.n - near.n) < 0.6);
		const rest = (e: number, n: number) => {
			let weight = 0.25;
			let sum = ground.surface(e, n) * weight;
			for (const one of beneath) {
				const w = Math.exp(-((Math.hypot(e - one.e, n - one.n) / 0.09) ** 2));
				weight += w;
				sum += w * one.y;
			}
			return sum / weight;
		};
		// Its eyes are turned to where it is looked at from, to the south-west.
		const HEADING = -2.45;
		const seat = rest(near.e, near.n);
		// Bends a part of it, turned by `turn` about its own middle, down or up to what lies under it.
		function drape(geometry: THREE.BufferGeometry, turn: number) {
			const p = geometry.attributes.position;
			for (let i = 0; i < p.count; i++) {
				const [x, z] = [p.getX(i), p.getZ(i)];
				const e = near.e + x * Math.cos(turn) + z * Math.sin(turn);
				const n = near.n + x * Math.sin(turn) - z * Math.cos(turn);
				const far = Math.min(1, Math.hypot(x, z) / 0.08);
				p.setY(i, p.getY(i) + T.MathUtils.clamp(rest(e, n) - seat, -0.07, 0.05) * far);
			}
			geometry.computeVertexNormals();
			return geometry;
		}
		const octopus = new T.Group();
		octopus.position.set(near.e, seat - 0.008, -near.n);
		octopus.rotation.y = HEADING;
		// Eight arms spread to the sides and back, none across its face.
		[40, 78, 118, 158].forEach((deg, i) => {
			for (const side of [-1, 1]) {
				const turn = side * T.MathUtils.degToRad(deg + (random() - 0.5) * 12);
				const one = new T.Mesh(shapes.arm(side * (i % 2 ? -0.5 : 0.7)), surface);
				one.geometry.rotateY(turn);
				drape(one.geometry, HEADING);
				octopus.add(one);
			}
		});
		const head = new T.Mesh(shapes.mantle(), surface);
		octopus.add(head);
		site.add(octopus);

		// --- the puffballs, each just off the rock on fine threads ----------------------------------------
		const ball = shapes.puffball();
		const puffs = PUFFBALLS.map(([e, n], i) => {
			const holder = new T.Group();
			const y = ground.surface(e, n) + 0.14 + (i % 3) * 0.04;
			holder.position.set(e, y, -n);
			const head = new T.Mesh(ball, surface);
			const threads = [0, 1, 2].map((k) => {
				const a = k * 2.1 + i;
				const [de, dn] = [Math.cos(a) * 0.14, Math.sin(a) * 0.14];
				return shapes.thread([de, ground.surface(e + de, n + dn) - y, -dn]);
			});
			holder.add(head, new T.Mesh(T.mergeGeometries(threads), surface));
			site.add(holder);
			return head;
		});

		const dummy = new T.Object3D();
		live = (time: number) => {
			homes.forEach((crab, i) => {
				// A few steps sideways, then a pause.
				const t = time * 0.11 + crab.seed;
				const gone = Math.floor(t) + T.MathUtils.smoothstep(t % 1, 0, 0.4);
				const along = Math.sin(gone * 1.7) * STRIDE;
				const e = crab.e + Math.sin(crab.turn) * along;
				const n = crab.n + Math.cos(crab.turn) * along;
				facing(e, n, 0.14, normal);
				dummy.position.set(e, ground.surface(e, n), -n).addScaledVector(normal, -0.002);
				dummy.quaternion
					.setFromUnitVectors(UP, normal)
					.multiply(spin.setFromAxisAngle(UP, crab.turn));
				dummy.scale.setScalar(crab.size);
				dummy.updateMatrix();
				crabs.setMatrixAt(i, dummy.matrix);
			});
			crabs.instanceMatrix.needsUpdate = true;
			// It breathes; its arms lie where they are.
			head.scale.y = 1 + Math.sin(time * 0.9) * 0.05;
			puffs.forEach((head, i) => {
				head.position.y = Math.sin(time * 0.7 + i * 2) * 0.012;
				head.rotation.y = time * 0.05 + i;
			});
		};
		live(swum < 0 ? 0 : swum);

		yield;
		// --- the warm water -------------------------------------------------------------------------
		milk = haze(light, ground.openings);
		site.add(milk);
		// None stands round the octopus, which it would pull out of shape.
		wavering = shimmer(
			ground.openings.filter((o) => Math.hypot(o.e - near.e, o.n - near.n) > 0.7),
			light.shared.time
		);
		over.add(wavering.mesh);
	}
	// The animals and the warm water are built after the first view, a part to a frame; a view that
	// needs them sooner builds what is left at once.
	const parts = populate();
	const grow = () => !parts.next().done;
	const finish = () => {
		while (grow());
	};

	// --- where she is ---------------------------------------------------------------------------------
	const craftAt = new T.Vector3();
	let turn = 0;
	const feet = new Map(stops.map((stop) => [stop.id, stop.feet]));
	const stopFeet = (id: string) => feet.get(id) ?? 0;

	function pose(where: Where & { window?: boolean }) {
		const a = stopOf(where.stop);
		const b = stopOf(where.next) ?? a;
		const from = a ?? b;
		if (!from) return false;
		const to = b ?? from;
		const k = a && b ? where.k : 0;
		const e = T.MathUtils.lerp(from.at[0], to.at[0], k);
		const n = T.MathUtils.lerp(from.at[1], to.at[1], k);
		turn = turnOf(T.MathUtils.lerp(from.heading, to.heading, k));
		const up = T.MathUtils.lerp(from.up, to.up, k);
		craftAt.set(e, rift.datum_m - where.feet * FOOT + up, -n);
		// To look through the port at the clams the pilot brings her nearer to them.
		if (where.window) {
			const close = (where.stop === 'animals' ? 1 - k : 0) + (where.next === 'animals' ? k : 0);
			craftAt.x += NEARER * close;
		}
		return true;
	}

	const toCraft = (point: THREE.Vector3) => point.sub(craftAt).applyAxisAngle(UP, -turn);
	const toSite = (point: THREE.Vector3) => point.applyAxisAngle(UP, turn).add(craftAt);

	let shimmering = false;

	// The stop the first view was drawn at.
	let first = '';
	function set(now: Now) {
		first ||= now.stop;
		// Another stop, the way to one, or the port: everything has to be there.
		if (now.stop !== first || now.k > 0 || now.window) finish();
		shimmering = false;
		group.visible = pose(now);
		if (!group.visible) return;
		site.rotation.y = -turn;
		site.position.copy(craftAt).negate().applyAxisAngle(UP, -turn);
		over.rotation.copy(site.rotation);
		over.position.copy(site.position);
		const height = craftAt.y;
		const deep = height < 40;
		site.visible = deep;
		if (deep) recentre(craftAt.x, -craftAt.z);
		if (deep && now.clock !== swum) live((swum = now.clock));

		for (const spill of spills) spill.intensity = now.lit ? 1.6 : 0;
		const uniforms = light.shared;
		uniforms.lampOn.value = now.lit ? 1 : 0;
		uniforms.trueEye.value = now.window ? 1 : 0;
		// The eye at the port is used to the dark: it is given more of the little that comes back.
		// Higher over the floor less comes back, and the eye, longer in the dark, is given more of it.
		const higher = 1 + 1.4 * T.MathUtils.clamp(height, 0, 1.6);
		uniforms.power.value = (now.window ? 34 * higher : 11) / Math.max(1, lamps.length);
		// Outside, more of the floor than her one lamp would show.
		uniforms.fill.value.setRGB(0.95, 1.12, 1.3).multiplyScalar(now.window ? 0 : 1);
		uniforms.time.value = now.clock;
		// At the stop that tells of the warm water it is drawn a little stronger.
		const told = (now.stop === 'water' ? 1 - now.k : 0) + (now.next === 'water' ? now.k : 0);
		if (milk) milk.material.uniforms.thick.value = 0.026 + 0.006 * told;
		if (wavering) wavering.uniforms.told.value = told;
		// Fewer flakes through the port, where each near one would stand out as a star.
		flakes.object.geometry.setDrawRange(0, now.window ? Math.round(flakeCount * 0.12) : flakeCount);
		uniforms.current.value.set(0.035, 0, 0.012).applyAxisAngle(UP, -turn);

		// Flakes stream up past her as she sinks, and drift while she holds.
		flakes.uniforms.carried.value.copy(uniforms.current.value).multiplyScalar(now.clock);
		const sinking = now.stop === now.next ? 0 : Math.sign(stopFeet(now.next) - stopFeet(now.stop));
		flakes.uniforms.carried.value.y += now.clock * sinking * 0.5;
		flakes.uniforms.floorY.value = -height;
		shimmering = deep && now.lit && !!wavering;
	}

	return {
		group,
		set,
		/** Builds the next part of what the first view did without; false when all is there. */
		grow,
		// The eye at the forward port looks down at the floor: degrees from level.
		tilt: -24,
		// No sampler is drawn: her arm stays as the model has it.
		arm: { pivot: new T.Vector3(), turn: new T.Quaternion() },
		/** The outside camera of the moment, in the craft frame; none above the floor's stops. */
		view(where: Where, narrow: boolean) {
			const a = stopOf(where.stop);
			const b = stopOf(where.next) ?? a;
			const from = a ?? b;
			// Standing at a stop off the floor, the dive frames the whole of her itself.
			if (!from || (!a && where.k < 0.001)) return null;
			const to = b ?? from;
			const k = a && b ? where.k : 0;
			const one = narrow ? from.phone : from;
			const two = narrow ? to.phone : to;
			return {
				eye: new T.Vector3(...one.eye).lerp(new T.Vector3(...two.eye), k),
				aim: new T.Vector3(...one.aim).lerp(new T.Vector3(...two.aim), k)
			};
		},
		/** Keeps a camera out of the lava. */
		clear(eye: THREE.Vector3) {
			if (!group.visible || !site.visible) return;
			const p = toSite(eye.clone());
			// Never so low that a pillow hides what the stop looks at.
			const least = Math.max(ground.surface(p.x, -p.z) + 0.4, LOWEST);
			if (p.y >= least) return;
			p.y = least;
			eye.copy(toCraft(p));
		},
		/** Draws the shimmer over the finished picture. */
		over(renderer: THREE.WebGLRenderer, camera: THREE.Camera) {
			if (!shimmering || !wavering) return;
			renderer.getDrawingBufferSize(size);
			if (!picture || picture.image.width !== size.x || picture.image.height !== size.y) {
				picture?.dispose();
				picture = new T.FramebufferTexture(size.x, size.y);
				wavering.uniforms.picture.value = picture;
				wavering.uniforms.size.value.copy(size);
				wavering.uniforms.ratio.value = renderer.getPixelRatio();
			}
			renderer.copyFramebufferToTexture(origin, picture);
			renderer.autoClear = false;
			renderer.render(over, camera);
			renderer.autoClear = true;
		},
		dispose() {
			picture?.dispose();
			for (const one of [group, over]) {
				one.traverse((o) => {
					const drawn = o as THREE.Mesh;
					drawn.geometry?.dispose();
					(drawn.material as THREE.Material | undefined)?.dispose();
				});
			}
		}
	};
}
