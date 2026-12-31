// A dive to a flat floor, told from a sphere: her lamps in clear water, an ivory floor as fine as powder, the cloud her landing
// raises, and what the two men saw from their one window. It stands where the plain sea stands.
// Three.js and the plain water's own helpers are handed in: what loads with a dive brings none of it.
import type * as T from 'three';
import type { Particles, Point, SceneData, ShippedScene, Sight } from '../../types.ts';
import type * as sea from '../sea.ts';
import { lookAt } from './views.ts';

export type Kit = Pick<
	typeof T,
	| 'AdditiveBlending'
	| 'BackSide'
	| 'BufferAttribute'
	| 'BufferGeometry'
	| 'CatmullRomCurve3'
	| 'Color'
	| 'DoubleSide'
	| 'Group'
	| 'InstancedBufferAttribute'
	| 'InstancedBufferGeometry'
	| 'Mesh'
	| 'PlaneGeometry'
	| 'PointLight'
	| 'Points'
	| 'RingGeometry'
	| 'ShaderMaterial'
	| 'SphereGeometry'
	| 'SpotLight'
	| 'Sprite'
	| 'SpriteMaterial'
	| 'TorusGeometry'
	| 'TubeGeometry'
	| 'Vector3'
>;

export type Helpers = Pick<typeof sea, 'glowTexture' | 'lampsOf'>;

let THREE: Kit;
let glowTexture: Helpers['glowTexture'];
let lampsOf: Helpers['lampsOf'];

const LAMPS = 4;
// Seen from outside, the eye's path through the water is held to this: farther, nothing would be left.
const OUTSIDE_PATH = 2;
// An eye in her lamplight takes their near light for white: so many metres of water are not told in
// colour. Farther off the floor turns blue-green, as the water has it.
const ADAPTED = 6;

const vector = (p: Point) => new THREE.Vector3(p[0], p[1], p[2]);

function seeded(seed: number) {
	let k = seed;
	return () => (k = (k * 16807) % 2147483647) / 2147483647;
}

// The lamps' light at a place, and what the water takes of it on the way there and on to the eye.
const LIGHT = `uniform vec3 lampAt[${LAMPS}], lampDir[${LAMPS}], lampColour, loss; uniform float lampCos[${LAMPS}], lampsOn, longest;
  vec3 lit(vec3 p, vec3 n, float wrap) {
    vec3 sum = vec3(0.0);
    float eye = min(distance(p, cameraPosition), longest);
    for (int i = 0; i < ${LAMPS}; i++) {
      vec3 d = p - lampAt[i];
      float len = max(length(d), 0.05);
      float along = dot(d / len, lampDir[i]);
      float cone = smoothstep(lampCos[i] - 0.12, lampCos[i] + 0.07, along) + 0.16 * smoothstep(0.2, 1.0, along);
      float face = mix(max(dot(n, -d / len), 0.0), 1.0, wrap);
      sum += cone * face / (1.0 + 0.09 * len * len) * exp(-loss * max(len + eye - ${ADAPTED}.0, 0.0));
    }
    // Far from the eye a lamp's pool, seen all but edge on, stands out as a disc: it goes into the dark.
    float far = 1.0 - smoothstep(3.6, 7.0, min(distance(p, cameraPosition), longest));
    return sum * far * lampColour * lampsOn;
  }`;

const NOISE = `float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
  }`;

// Light that has no ceiling in a screen's range is rolled off, not cut.
const OUT = `gl_FragColor.rgb = 1.0 - exp(-gl_FragColor.rgb);
  #include <colorspace_fragment>`;

type Uniforms = Record<string, T.IUniform>;

function lit(
	light: Uniforms,
	own: Uniforms,
	vertexShader: string,
	fragmentShader: string,
	more: T.ShaderMaterialParameters = {}
) {
	return new THREE.ShaderMaterial({
		uniforms: { ...light, ...own },
		vertexShader,
		fragmentShader,
		...more
	});
}

// Flat, and as fine as powder: rings that stand close near the craft, with no more than a few
// centimetres between high and low, and a grain that is the only thing on it.
function floor(light: Uniforms, colour: string, small: boolean) {
	const rings = small ? 90 : 150;
	const around = small ? 120 : 200;
	const geometry = new THREE.RingGeometry(0, 1, around, rings);
	const at = geometry.attributes.position;
	const random = seeded(5);
	for (let i = 0; i < at.count; i++) {
		const x = at.getX(i);
		const y = at.getY(i);
		const r = Math.hypot(x, y);
		const far = r ** 2.4 * 70 + r * 6;
		const k = r ? far / r : 0;
		const [east, north] = [x * k, y * k];
		const low =
			0.012 * Math.sin(east * 0.9 + Math.sin(north * 0.7)) * Math.sin(north * 1.1) +
			0.004 * (random() - 0.5);
		at.setXYZ(i, east, low, -north);
	}
	geometry.computeVertexNormals();
	return new THREE.Mesh(
		geometry,
		lit(
			light,
			{ colour: { value: new THREE.Color(colour) } },
			`varying vec3 vP, vN;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vP = world.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
			`uniform vec3 colour; varying vec3 vP, vN;
      ${LIGHT}
      ${NOISE}
      void main() {
        float near = 1.0 - smoothstep(4.0, 16.0, distance(vP, cameraPosition));
        float grain = 0.94 + 0.07 * noise(vP.xz * 1.7) + 0.05 * noise(vP.xz * 9.0) * near
          + 0.07 * (noise(vP.xz * 55.0) - 0.5) * near;
        gl_FragColor = vec4(colour * grain * lit(vP, vN, 0.25) * 4.2, 1.0);
        ${OUT}
        // Where no lamp reaches, the floor is as dark as the water behind it and no darker.
        gl_FragColor.rgb += vec3(1.0, 4.0, 10.0) / 255.0;
      }`,
			{ side: THREE.DoubleSide }
		)
	);
}

// The ooze in the water: soft puffs that rise all round the landing place and hang there.
function cloud(light: Uniforms, silt: ShippedScene['silt'], count: number) {
	const random = seeded(23);
	const offsets = new Float32Array(count * 3);
	const looks = new Float32Array(count * 3);
	const { spread } = silt;
	for (let i = 0; i < count; i++) {
		const a = random() * Math.PI * 2;
		const r = random() ** 0.6;
		offsets.set(
			[Math.cos(a) * r * spread[0], random() ** 1.6 * spread[1], Math.sin(a) * r * spread[2]],
			i * 3
		);
		looks.set([0.7 + random() * 1.9, 0.12 + random() * 0.16, random()], i * 3);
	}
	const quad = new THREE.PlaneGeometry(1, 1);
	const geometry = new THREE.InstancedBufferGeometry();
	geometry.index = quad.index;
	geometry.attributes.position = quad.attributes.position;
	geometry.attributes.uv = quad.attributes.uv;
	geometry.setAttribute('offset', new THREE.InstancedBufferAttribute(offsets, 3));
	geometry.setAttribute('look', new THREE.InstancedBufferAttribute(looks, 3));
	geometry.instanceCount = count;
	const mesh = new THREE.Mesh(
		geometry,
		lit(
			light,
			{
				grow: { value: 0 },
				thick: { value: 1 },
				shine: { value: 1 },
				clock: { value: 0 },
				floorY: { value: 0 },
				centre: { value: vector(silt.centre) },
				colour: { value: new THREE.Color(silt.colour) }
			},
			`attribute vec3 offset, look; uniform float grow, clock, floorY, thick, shine; uniform vec3 centre;
      varying vec2 vUv; varying vec3 vL; varying float vA, vY, vSeed;
      ${LIGHT}
      void main() {
        vec3 p = vec3(centre.x, floorY, centre.z) + offset * vec3(mix(0.1, 1.0, grow), grow, mix(0.1, 1.0, grow));
        p += 0.22 * vec3(sin(clock * 0.34 + look.z * 40.0), sin(clock * 0.23 + look.z * 17.0), cos(clock * 0.29 + look.z * 29.0));
        float size = look.x * mix(0.3, 1.2, grow);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        mv.xy += position.xy * size;
        vY = p.y + position.y * size;
        vUv = uv;
        vSeed = look.z;
        vA = look.y * thick * smoothstep(0.0, 0.25, grow) * smoothstep(0.5, 2.6, -mv.z);
        vL = lit(p, vec3(0.0, 1.0, 0.0), 1.0) * 1.7 * shine + 0.03 * shine * lampsOn;
        gl_Position = projectionMatrix * mv;
      }`,
			`uniform vec3 colour; uniform float floorY, clock; varying vec2 vUv; varying vec3 vL; varying float vA, vY, vSeed;
      ${NOISE}
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        // Each puff turns over slowly in itself.
        float ragged = 0.55 + 0.9 * noise(vUv * 4.0 + vSeed * 30.0 + clock * vec2(0.09, -0.06));
        float a = vA * smoothstep(1.0, 0.1, d / ragged) * smoothstep(floorY - 0.02, floorY + 0.35, vY);
        gl_FragColor = vec4(colour * vL, a);
        ${OUT}
      }`,
			{ transparent: true, depthWrite: false }
		)
	);
	mesh.frustumCulled = false;
	mesh.renderOrder = 10;
	return mesh;
}

// Seen from inside the cloud: the lamps' light comes back off it and fills the window.
function milk(colour: string) {
	const material = new THREE.ShaderMaterial({
		uniforms: {
			colour: { value: new THREE.Color(colour) },
			amount: { value: 0 },
			clear: { value: 0 },
			clock: { value: 0 }
		},
		vertexShader: `varying vec3 vD; void main() {
      vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
		fragmentShader: `uniform vec3 colour; uniform float amount, clear, clock; varying vec3 vD;
      ${NOISE}
      void main() {
        vec3 d = normalize(vD);
        vec2 p = vec2(atan(d.z, d.x), d.y) * 3.2;
        float n = noise(p + clock * vec2(0.13, 0.05)) * 0.6 + noise(p * 2.7 - clock * vec2(0.09, 0.11)) * 0.4;
        // Thinner downward, where the floor beside her shows again.
        float below = smoothstep(-0.2, -0.6, d.y);
        float a = amount * (0.82 + 0.3 * n) * (1.0 - clear * below);
        gl_FragColor = vec4(colour * (0.2 + 0.36 * n + 0.14 * max(-d.y, 0.0)), a);
        #include <colorspace_fragment>
      }`,
		side: THREE.BackSide,
		transparent: true,
		depthWrite: false,
		// The floor runs out through this sphere: tested against it, the veil would end in a hard line.
		depthTest: false
	});
	const mesh = new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 20), material);
	mesh.renderOrder = 12;
	return mesh;
}

// Flecks in the water about her, which rise past a craft that sinks; on the way up, mud and paint
// that overtake her from below.
function flecks(light: Uniforms, count: number) {
	const random = seeded(11);
	const position = new Float32Array(count * 3);
	const seed = new Float32Array(count);
	for (let i = 0; i < count; i++) {
		position.set([random() * 16 - 4, random() * 12, random() * 12 - 6], i * 3);
		seed[i] = random();
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
	geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
	const points = new THREE.Points(
		geometry,
		lit(
			light,
			{
				drift: { value: 0 },
				base: { value: 0 },
				amount: { value: 0 },
				mud: { value: 0 },
				scale: { value: 700 }
			},
			`attribute float seed; uniform float drift, base, amount, mud, scale; varying vec3 vL; varying float vSeed;
      ${LIGHT}
      void main() {
        vec3 p = position;
        p.y = base + mod(p.y + drift * (0.8 + seed * 0.4), 12.0);
        vL = lit(p, vec3(0.0, 1.0, 0.0), 1.0);
        vSeed = seed;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float size = (0.004 + fract(seed * 3.1) * 0.01) * (1.0 + mud * 1.6 * step(0.7, fract(seed * 9.7)));
        gl_PointSize = step(fract(seed * 5.3), amount) * clamp(scale * size / -mv.z, 1.0, 6.0);
      }`,
			`uniform float mud; varying vec3 vL; varying float vSeed;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        vec3 tint = vec3(0.75, 0.82, 0.86);
        // Mud, and among it a few flecks of the sphere's paint.
        if (mud > 0.5) tint = fract(vSeed * 13.0) < 0.12 ? vec3(0.95, 0.93, 0.88) : vec3(0.62, 0.48, 0.3);
        gl_FragColor = vec4(tint * vL * 4.0, 0.75 * smoothstep(0.5, 0.1, d));
        ${OUT}
      }`,
			{ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }
		)
	);
	points.frustumCulled = false;
	return points;
}

// The iron shot, pouring in two streams from the tubs' valves.
function shot(light: Uniforms, valves: T.Vector3[]) {
	const each = 500;
	const random = seeded(31);
	const position = new Float32Array(valves.length * each * 3);
	const seed = new Float32Array(valves.length * each);
	valves.forEach((valve, v) => {
		for (let i = 0; i < each; i++) {
			const k = v * each + i;
			position.set(
				[valve.x + (random() - 0.5) * 0.16, valve.y - 0.27, valve.z + (random() - 0.5) * 0.16],
				k * 3
			);
			seed[k] = random();
		}
	});
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
	geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
	const points = new THREE.Points(
		geometry,
		lit(
			light,
			{ floorY: { value: 0 }, clock: { value: 0 }, scale: { value: 700 } },
			`attribute float seed; uniform float floorY, clock, scale; varying vec3 vL;
      ${LIGHT}
      void main() {
        vec3 p = position;
        float fall = fract(seed + clock * 0.55);
        float way = max(p.y - floorY, 0.0);
        p.y -= fall * way;
        p.xz += (vec2(fract(seed * 17.0), fract(seed * 29.0)) - 0.5) * fall * 0.35;
        vL = lit(p, vec3(0.0, 1.0, 0.0), 1.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(scale * 0.022 / -mv.z, 1.2, 5.0);
      }`,
			`varying vec3 vL; void main() {
        if (length(gl_PointCoord - 0.5) > 0.5) discard;
        gl_FragColor = vec4(vec3(0.4, 0.4, 0.42) * vL * 5.0 + 0.012, 1.0);
        ${OUT}
      }`
		)
	);
	points.frustumCulled = false;
	return points;
}

// A thing lit as the floor is, of one colour, that lets some water through.
function soft(light: Uniforms, colour: string, alpha: number, bright = 1) {
	return lit(
		light,
		{ colour: { value: new THREE.Color(colour).multiplyScalar(bright) }, alpha: { value: alpha } },
		`varying vec3 vP, vN;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.0);
      vP = world.xyz;
      vN = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
		`uniform vec3 colour; uniform float alpha; varying vec3 vP, vN;
    ${LIGHT}
    void main() {
      gl_FragColor = vec4(colour * lit(vP, vN, 0.6) * 5.0, alpha);
      ${OUT}
    }`,
		{ transparent: alpha < 1, depthWrite: alpha >= 1, side: THREE.DoubleSide }
	);
}

// A small red shrimp, 4.5 cm long: a bent body, a tail fan, two long feelers and some legs.
function shrimp(light: Uniforms) {
	const group = new THREE.Group();
	const skin = soft(light, '#d0564a', 0.98);
	const thin = soft(light, '#d8786a', 0.7);
	const line = (points: [number, number, number][], radius: number) =>
		new THREE.TubeGeometry(
			new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
			12,
			radius,
			5
		);
	for (let i = 0; i < 9; i++) {
		const along = i / 8;
		const piece = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), skin);
		const thick = 0.0058 * (1 - along * 0.65);
		piece.scale.set(0.0042, thick, thick * 0.75);
		piece.position.set(0.012 - along * 0.034, -0.008 * along * along, 0);
		group.add(piece);
	}
	for (const s of [1, -1]) {
		group.add(
			new THREE.Mesh(
				line(
					[
						[0.015, 0.003, s * 0.002],
						[0.03, 0.01, s * 0.008],
						[0.01, 0.016, s * 0.016],
						[-0.024, 0.012, s * 0.02]
					],
					0.00035
				),
				thin
			),
			new THREE.Mesh(
				line(
					[
						[-0.02, -0.008, 0],
						[-0.028, -0.012, s * 0.004],
						[-0.033, -0.013, s * 0.006]
					],
					0.0012
				),
				skin
			)
		);
		for (let k = 0; k < 5; k++) {
			const x = 0.008 - k * 0.005;
			const leg = new THREE.Mesh(
				line(
					[
						[x, -0.004, s * 0.002],
						[x + 0.002, -0.011, s * 0.005],
						[x - 0.001, -0.016, s * 0.006]
					],
					0.00028
				),
				thin
			);
			// The legs beat one after another as it swims.
			leg.userData.beat = k * 1.3 + s;
			group.add(leg);
		}
	}
	return group;
}

// A jellyfish of one metre across, to be scaled: a clear bell, its rim, and threads that hang.
function jellyfish(light: Uniforms) {
	const bell = new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.52);
	const rim = new THREE.TorusGeometry(0.49, 0.035, 5, 28);
	const threads = Array.from({ length: 9 }, (_, i) => {
		const a = (i / 9) * Math.PI * 2;
		const [x, z] = [Math.cos(a) * 0.42, Math.sin(a) * 0.42];
		const long = 0.8 + ((i * 7) % 5) * 0.14;
		return new THREE.TubeGeometry(
			new THREE.CatmullRomCurve3([
				new THREE.Vector3(x, 0, z),
				new THREE.Vector3(x * 1.2, -long * 0.4, z * 1.2),
				new THREE.Vector3(x * 0.8, -long * 0.7, z * 0.9),
				new THREE.Vector3(x, -long, z)
			]),
			10,
			0.022,
			4
		);
	});
	const skin = soft(light, '#f4fbff', 0.42, 2.4);
	const edge = soft(light, '#ffffff', 0.85, 2.8);
	return () => {
		const one = new THREE.Group();
		const lip = new THREE.Mesh(rim, edge);
		lip.rotation.x = Math.PI / 2;
		lip.position.y = -0.03;
		const cap = new THREE.Mesh(bell, skin);
		const hanging = threads.map((thread) => new THREE.Mesh(thread, edge));
		one.add(cap, lip, ...hanging);
		one.traverse((piece) => (piece.renderOrder = 13));
		return one;
	};
}

// Very small ones, 2 to 3 cm, near the window.
function jellies(make: () => T.Group, eye: T.Vector3, axis: T.Vector3) {
	const random = seeded(67);
	const group = new THREE.Group();
	const side = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), axis).normalize();
	const places: [number, number, number][] = [
		[0.34, -0.09, 0.02],
		[0.47, 0.13, -0.08],
		[0.75, -0.2, 0.2],
		[0.9, 0.3, 0.12],
		[1.1, -0.38, -0.22],
		[1.25, 0.06, 0.3]
	];
	for (const [ahead, across, up] of places) {
		const one = make();
		one.scale.setScalar(0.02 + random() * 0.01);
		one.position.copy(eye).addScaledVector(axis, ahead).addScaledVector(side, across);
		one.position.y += up;
		one.userData = { y: one.position.y, size: one.scale.x, phase: random() };
		group.add(one);
	}
	return group;
}

// The living light the two men saw: points that wander in the water, each drawing a short trail.
function sparks(eye: T.Vector3, axis: T.Vector3, texture: T.Texture) {
	const random = seeded(41);
	const group = new THREE.Group();
	const side = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), axis).normalize();
	const skins = Array.from(
		{ length: 6 },
		(_, k) =>
			new THREE.SpriteMaterial({
				map: texture,
				color: '#8ff0e0',
				opacity: 0.95 * (1 - k / 6) ** 1.6,
				blending: THREE.AdditiveBlending,
				depthWrite: false,
				transparent: true,
				fog: false,
				toneMapped: false
			})
	);
	for (let i = 0; i < 11; i++) {
		const spark = new THREE.Group();
		const from = eye
			.clone()
			.addScaledVector(axis, 1 + random() * 2.2)
			.addScaledVector(side, (random() - 0.5) * 2)
			.add(new THREE.Vector3(0, (random() - 0.5) * 1.5, 0));
		const big = 0.04 + random() * 0.05;
		for (const [k, skin] of skins.entries()) {
			const dot = new THREE.Sprite(skin);
			dot.scale.setScalar(big * (1 - k * 0.11));
			spark.add(dot);
		}
		spark.userData = { from, phase: random() * 20, turn: 0.5 + random() };
		group.add(spark);
	}
	return group;
}

// Where they said a fish was: a pale oval, 30 by 15 cm, in the top of the ooze. It has no eye, fin,
// mouth or tail, and no edge that decides what it is.
function shape(light: Uniforms) {
	const geometry = new THREE.PlaneGeometry(0.36, 0.2, 1, 1).rotateX(-Math.PI / 2);
	const material = lit(
		light,
		{ fade: { value: 1 } },
		`varying vec3 vP; varying vec2 vUv;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.0);
      vP = world.xyz; vUv = uv;
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
		`uniform float fade; varying vec3 vP; varying vec2 vUv;
    ${LIGHT}
    ${NOISE}
    void main() {
      vec2 p = (vUv - 0.5) * 2.0;
      float d = length(p) + 0.3 * (noise(vUv * 7.0) - 0.5);
      // A faint shade round it lifts the pale oval from the pale floor.
      float body = smoothstep(0.95, 0.4, d);
      float shade = smoothstep(1.05, 0.8, d) - body;
      vec3 colour = mix(vec3(0.42, 0.4, 0.34), vec3(1.0, 0.99, 0.95) * (1.08 + 0.16 * noise(vUv * 16.0)), step(0.001, body));
      gl_FragColor = vec4(colour * lit(vP, vec3(0.0, 1.0, 0.0), 0.25) * 4.2, max(body * 0.95, shade * 0.6) * fade);
      ${OUT}
    }`,
		{ transparent: true, depthWrite: false }
	);
	const mesh = new THREE.Mesh(geometry, material);
	mesh.renderOrder = 2;
	return mesh;
}

export interface Now {
	stop: string;
	feet: number;
	lit: boolean;
	day: number;
	height: number;
	grown: number;
	particles: Particles;
	glimmer: boolean;
	rings: boolean;
	near: boolean;
	// Shot is pouring out.
	shot: boolean;
	clock: number;
}

export function createPlain(
	kit: Kit,
	helpers: Helpers,
	data: SceneData,
	world: ShippedScene,
	{ small, reducedMotion }: { small: boolean; reducedMotion: boolean }
) {
	THREE = kit;
	({ glowTexture, lampsOf } = helpers);
	const plain = world.plain!;
	const group = new THREE.Group();
	const lamps = lampsOf(data);
	const pick = (i: number) => lamps[i % lamps.length];
	const each = Array.from({ length: LAMPS }, (_, i) => i);
	const light = {
		lampAt: { value: each.map((i) => pick(i).position.clone()) },
		lampDir: { value: each.map((i) => pick(i).direction.clone()) },
		lampCos: { value: each.map((i) => (i < lamps.length ? Math.cos(pick(i).cone[1]) : 2)) },
		lampColour: { value: new THREE.Color(plain.lamp).lerp(new THREE.Color('#ffffff'), 0.35) },
		loss: { value: vector(plain.loss) },
		lampsOn: { value: 0 },
		longest: { value: OUTSIDE_PATH }
	};

	const port = data.parts.find((part) => part.id === world.window?.part);
	const axis = vector(port!.axis!).normalize();
	const eye = vector(port!.position!).addScaledVector(axis, (port!.params?.length ?? 0) / 2 + 0.06);
	const depth = world.floor.y;

	const ground = floor(light, world.floor.colour, small);
	const silt = cloud(light, world.silt, Math.round(world.silt.count * (small ? 0.55 : 1)));
	const veil = milk(world.silt.colour);
	veil.position.copy(eye);
	const drifting = flecks(light, small ? 5000 : 11000);
	// The shot leaves from where the model's own diagram has it leave.
	const outlets = data.how?.diagram?.shot?.outlets ?? [];
	const valves = data.parts
		.filter((part) => outlets.includes(part.id))
		.map((part) => vector(part.position!));
	const pellets = shot(light, valves);
	const texture = glowTexture();
	const trails = sparks(eye, axis, texture);
	const make = jellyfish(light);
	const small_ones = jellies(make, eye, axis);
	// The one the Navy laboratory records, 8 cm across.
	const big_one = make();
	big_one.scale.setScalar(0.08);
	const swimmer = shrimp(light);
	// Nearer than the veil, and so drawn after it.
	swimmer.traverse((piece) => (piece.renderOrder = 13));
	const pale = shape(light);
	group.add(ground, silt, veil, drifting, pellets, trails, small_ones, big_one, swimmer, pale);

	// The lamps as the hull and a reader outside know them.
	const lights = lamps.map((lamp) => {
		const spot = new THREE.SpotLight(plain.lamp, lamp.intensity * 1.5, 40, 0.62, 0.7, 1.5);
		spot.position.copy(lamp.position);
		spot.target.position.copy(lamp.position).addScaledVector(lamp.direction, 5);
		const spill = new THREE.PointLight(plain.lamp, 0, 6, 1.5);
		spill.position.copy(lamp.position).addScaledVector(lamp.direction, 0.8);
		const glows = lamp.glass.map((at) => {
			const glow = new THREE.Sprite(
				new THREE.SpriteMaterial({
					map: texture,
					blending: THREE.AdditiveBlending,
					depthWrite: false,
					transparent: true
				})
			);
			glow.position.copy(at).addScaledVector(lamp.direction, 0.12);
			glow.scale.setScalar(0.9);
			return glow;
		});
		// No shaft is drawn: clear water shows a beam only where it lands and on what drifts in it.
		group.add(spot, spot.target, spill, ...glows);
		return { spot, spill, glows, power: spot.intensity };
	});

	const uniforms = (object: T.Mesh | T.Points) => (object.material as T.ShaderMaterial).uniforms;
	// The moment a stop was reached: what swims past does so once, from there.
	let stop = '';
	let since = 0;
	let inside = false;
	// How far below the floor is drawn, and the clock when it was.
	let below = 0;
	let drawn = 0;

	return {
		group,
		set(now: Now) {
			const { lit: on, near, clock, height } = now;
			const sight: Sight | undefined = plain.sights[now.stop];
			// Begun again when the reader comes to the window.
			if (now.stop !== stop || (near && !inside)) since = clock;
			const stayed = now.stop === stop;
			stop = now.stop;
			inside = near;
			const passed = reducedMotion ? 0 : clock - since;
			// Held still, the stop of the sighting shows the landing's cloud and no shape in it.
			const grown = reducedMotion && sight === 'pale-shape' ? 0.55 : now.grown;
			// Close above the floor a jellyfish was seen: there she is drawn still coming down to it.
			const closing = sight === 'jellies' && height < 60;
			const above = sight === 'pale-shape' ? Math.min(height, 0.1) : closing ? 2 : height;
			// The day runs far faster than she rose: so that the floor and its cloud do not vanish between
			// two frames, they sink away from her by no more than 9 m in a second while a stop lasts.
			const eased = stayed && !reducedMotion && above > below;
			below = eased ? Math.min(above, below + 9 * Math.max(0, clock - drawn)) : above;
			drawn = clock;
			const floorY = depth - below;
			light.lampsOn.value = on ? 1 : 0;
			light.longest.value = near ? 100 : OUTSIDE_PATH;
			ground.position.y = floorY;
			ground.visible = below < 40;

			// Ten minutes on, the floor shows again beside her.
			const thinning = sight === 'thinning' || sight === 'shrimp';
			const leaving = now.shot && height < 1;
			silt.visible = grown > 0.01 && below < 40;
			const puffs = uniforms(silt);
			puffs.floorY.value = floorY;
			puffs.grow.value = grown;
			puffs.clock.value = clock;
			// The ooze shines in the lamps: from outside that is all that shows it.
			puffs.shine.value = near ? 1 : 2.6;
			// From outside she is left to be seen through it.
			// Rising, she leaves it behind.
			const left = 1 - Math.min(1, Math.max(0, (below - 4) / 20));
			puffs.thick.value = (thinning ? 0.6 : 1) * (near ? 1 : leaving ? 1.15 : 1) * left;
			veil.visible = near && on && grown > 0.01 && below < 4;
			const milky = uniforms(veil);
			milky.amount.value = grown * (thinning ? 0.75 : 0.8);
			milky.clear.value = thinning ? 0.6 : 0;
			milky.clock.value = clock;

			const mud = now.particles === 'mud';
			const fleck = uniforms(drifting);
			fleck.amount.value =
				now.particles === 'plankton' ? 0.9 : mud ? 0.45 : now.particles === 'snow' ? 0.4 : 0;
			fleck.mud.value = mud ? 1 : 0;
			fleck.base.value = -9.5;
			drifting.visible = fleck.amount.value > 0;

			trails.visible = now.glimmer && near && !on;
			for (const spark of trails.children) {
				const { from, phase, turn } = spark.userData;
				for (const [k, dot] of spark.children.entries()) {
					// Each dot of a trail is where the point was a moment before.
					const at = (clock + phase - k * 0.11) * turn;
					dot.position.set(
						from.x + 0.14 * Math.sin(at * 0.9) + 0.05 * Math.sin(at * 2.3),
						from.y + 0.12 * Math.sin(at * 0.7 + phase) + 0.04 * Math.cos(at * 1.9),
						from.z + 0.14 * Math.cos(at * 0.8)
					);
				}
			}
			pellets.visible = on && now.shot;
			uniforms(pellets).floorY.value = floorY;
			uniforms(pellets).clock.value = clock;

			const pulse = (one: T.Object3D, size: number, phase: number) => {
				const beat = Math.sin(clock * 3 + phase * 6);
				one.scale.set(size * (1 - 0.14 * beat), size * (1 + 0.2 * beat), size * (1 - 0.14 * beat));
				one.rotation.z = 0.2 * Math.sin(phase * 9);
			};
			small_ones.visible = near && on && sight === 'jellies' && !closing;
			for (const one of small_ones.children) {
				// They rise past her as she sinks, and pulse.
				const { y, size, phase } = one.userData;
				one.position.y = y + Math.min(passed * 0.008, 0.1);
				pulse(one, size, phase);
			}
			// About 2 m above the floor, where the window looks down on it.
			big_one.visible = near && on && closing;
			big_one.position.set(eye.x + 1, floorY + 2.3, eye.z + 0.1);
			pulse(big_one, 0.08, 0.3);

			swimmer.visible = near && on && sight === 'shrimp';
			// Across the window once, slowly: it is some way in when the stop is reached.
			const way = Math.min(1.4, 0.38 + passed * 0.018);
			const side = new THREE.Vector3().crossVectors(axis, new THREE.Vector3(0, 1, 0)).normalize();
			swimmer.position
				.copy(eye)
				.addScaledVector(axis, 0.55)
				.addScaledVector(side, (way - 0.5) * 0.75);
			swimmer.position.y -= 0.07 - 0.012 * Math.sin(clock * 1.3);
			swimmer.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), side);
			swimmer.rotateZ(0.09 * Math.sin(clock * 0.7));
			swimmer.rotateY(0.16 * Math.sin(clock * 1.1));
			for (const leg of swimmer.children) {
				const { beat } = leg.userData;
				if (beat !== undefined) leg.scale.y = 1 + 0.35 * Math.sin(clock * 9 + beat);
			}

			// Held still, there is the cloud and the words, and no sharper shape.
			pale.visible = near && on && sight === 'pale-shape' && !reducedMotion;
			// It moves off into the ooze and is gone in ten seconds.
			const gone = Math.min(1, Math.max(0, (passed - 4) / 6));
			pale.position.set(eye.x + 2.35 + passed * 0.07, floorY + 0.02, eye.z - 0.32 - passed * 0.035);
			pale.rotation.y = -0.5;
			uniforms(pale).fade.value = 1 - gone;
			pale.visible &&= gone < 1;

			for (const { spot, spill, glows, power } of lights) {
				spot.intensity = on ? power : 0;
				spill.intensity = on ? 2.4 : 0;
				for (const glow of glows) glow.visible = on;
			}
		},
		/** Turned by hand, the eye slides round the craft and never into her: the float and the deck
		 * on it, taken as one round length along her keel. */
		clear(eye: T.Vector3) {
			const { x, y, z } = data.overall_box;
			const along = eye.x > x[0] - 1 && eye.x < x[1] + 1;
			const middle = 0.6;
			const out = Math.hypot(eye.y - middle, eye.z);
			const room = Math.max(z[1], y[1] / 2) + 2.2;
			if (!along || out >= room || out === 0) return;
			eye.y = middle + ((eye.y - middle) * room) / out;
			eye.z = (eye.z * room) / out;
		},
		/** Where the reader outside looks from at a stop. */
		view(now: { stop: string; feet: number; full: number }, aspect: number) {
			const height = Math.max(0, (now.full - now.feet) * 0.3048);
			return lookAt(THREE, now.stop, aspect, depth - height);
		},
		/** The flecks rise past a craft that sinks; mud rises past it on the way up too. */
		drift(by: number) {
			const fleck = uniforms(drifting);
			fleck.drift.value += fleck.mud.value ? Math.abs(by) : by;
		},
		dispose() {
			texture.dispose();
			group.traverse((o) => {
				const drawn = o as T.Mesh;
				drawn.geometry?.dispose();
				(drawn.material as T.Material | undefined)?.dispose();
			});
		}
	};
}
