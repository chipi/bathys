// What is in the water at the bottom: drifting specks, the living light of the way down, the thin wisps
// of the beehives, the one jet of the broken chimney, the shimmer of hot water and the silt she raises.
// How they move is taken from measurements at vents elsewhere, not filmed on this dive.
import * as THREE from 'three';
import type { Light } from './light.ts';
import { seeded } from './noise.ts';

// A flat quad for each of `count` pieces, turned to the eye; `fill` writes four numbers for each.
function billboards(
	count: number,
	fill: (i: number) => [number, number, number, number, number, number, number, number],
	material: THREE.ShaderMaterial
) {
	const quad = new THREE.PlaneGeometry(1, 1);
	const geometry = new THREE.InstancedBufferGeometry();
	geometry.index = quad.index;
	geometry.attributes.position = quad.attributes.position;
	geometry.attributes.uv = quad.attributes.uv;
	const a = new Float32Array(count * 4);
	const b = new Float32Array(count * 4);
	for (let i = 0; i < count; i++) {
		const v = fill(i);
		a.set(v.slice(0, 4), i * 4);
		b.set(v.slice(4), i * 4);
	}
	geometry.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4));
	geometry.setAttribute('b', new THREE.InstancedBufferAttribute(b, 4));
	geometry.instanceCount = count;
	const mesh = new THREE.Mesh(geometry, material);
	mesh.frustumCulled = false;
	return mesh;
}

const SOFT = `float soft(vec2 uv, float seed) {
    vec2 p = uv - 0.5;
    float angle = atan(p.y, p.x);
    float ragged = 1.0 + 0.22 * sin(angle * 3.0 + seed * 50.0) + 0.14 * sin(angle * 7.0 + seed * 91.0);
    return smoothstep(1.0, 0.15, length(p) * 2.0 * ragged);
  }`;

const veil = (
	light: Light,
	uniforms: Record<string, THREE.IUniform>,
	vertexShader: string,
	fragmentShader: string
) =>
	new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		uniforms: { ...light.uniforms(), ...uniforms },
		vertexShader,
		fragmentShader
	});

const END = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;

/** Flakes of marine snow in a box round the craft, seen only where the lamps reach them. */
export function snow(light: Light, count: number) {
	const random = seeded(11);
	const position = new Float32Array(count * 3);
	const seed = new Float32Array(count);
	for (let i = 0; i < count; i++) {
		position.set([random() * 10, random() * 7, random() * 8], i * 3);
		seed[i] = random();
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
	geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
	const uniforms = {
		carried: { value: new THREE.Vector3() },
		scale: { value: 700 },
		floorY: { value: 0 }
	};
	const material = veil(
		light,
		uniforms,
		`attribute float seed; uniform vec3 carried; uniform float scale, floorY; varying vec3 vC;
      ${light.glsl}
      void main() {
        vec3 box = vec3(10.0, 7.0, 8.0);
        vec3 p = mod(position + carried * (0.8 + seed * 0.4), box) - box * 0.5 + vec3(4.0, 1.5, 0.0);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float size = 0.0015 + fract(seed * 3.1) * 0.002 + step(0.985, seed) * 0.005;
        vC = lit(p, vec3(0.0)) * (0.15 + fract(seed * 7.3) * 0.4) * step(floorY, p.y) * smoothstep(0.15, 0.7, -mv.z);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(scale * size * 2.0 / -mv.z, 1.0, 6.0);
      }`,
		`varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5);
      gl_FragColor = vec4(vC * smoothstep(0.5, 0.15, d), 1.0);
      ${END} }`
	);
	material.blending = THREE.AdditiveBlending;
	const points = new THREE.Points(geometry, material);
	points.frustumCulled = false;
	points.renderOrder = 6;
	return { object: points, uniforms };
}

/** Brief points of living light, with the lamps out: what may pass, not what was recorded. They come in
 * little groups that flash one after another. */
export function sparks(count: number) {
	const random = seeded(43);
	const position = new Float32Array(count * 3);
	const seed = new Float32Array(count);
	const turn = new Float32Array(count);
	const middle = [0, 0, 0];
	let left = 0;
	let phase = 0;
	let order = 0;
	for (let i = 0; i < count; i++) {
		if (!left) {
			left = 3 + Math.floor(random() * 6);
			middle.splice(0, 3, (random() - 0.3) * 30, (random() - 0.4) * 18, (random() - 0.5) * 30);
			phase = random() * 9;
			order = 0;
		}
		left--;
		position.set(
			middle.map((at) => at + (random() - 0.5) * 0.7),
			i * 3
		);
		seed[i] = random();
		turn[i] = phase - order++ * 0.022;
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
	geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
	geometry.setAttribute('turn', new THREE.BufferAttribute(turn, 1));
	const uniforms = {
		time: { value: 0 },
		amount: { value: 0 },
		held: { value: 0 },
		scale: { value: 700 }
	};
	const material = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		blending: THREE.AdditiveBlending,
		uniforms,
		vertexShader: `attribute float seed, turn; uniform float time, amount, held, scale; varying float vA;
      void main() {
        float t = fract(time * 0.16 + turn);
        // Each shines for under a second; held still, a few stay.
        float flash = step(fract(seed * 13.1), amount) * smoothstep(0.0, 0.02, t) * smoothstep(0.13, 0.05, t);
        float still = step(fract(seed * 13.1), 0.06 + amount * 0.1) * (0.45 + 0.55 * fract(seed * 29.0));
        vA = mix(flash, still, held);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(scale * (0.06 + fract(seed * 3.7) * 0.09) / -mv.z, 3.0, 7.0);
      }`,
		fragmentShader: `varying float vA; void main() { float d = length(gl_PointCoord - 0.5);
      if (vA <= 0.0) discard;
      gl_FragColor = vec4(0.4, 0.78, 1.0, vA * smoothstep(0.5, 0.08, d));
      #include <colorspace_fragment>
    }`
	});
	const points = new THREE.Points(geometry, material);
	points.frustumCulled = false;
	return { object: points, uniforms };
}

/** Dozens of thin grey wisps off the beehives, bent by the current. `starts` are points on their walls. */
export function wisps(light: Light, starts: [number, number, number][]) {
	const PUFFS = 16;
	const random = seeded(29);
	const own = starts.map(() => [random(), 0.6 + random() * 1.1] as [number, number]);
	const uniforms = { time: light.shared.time, current: light.shared.current };
	const material = veil(
		light,
		uniforms,
		`attribute vec4 a, b; uniform float time; uniform vec3 current; varying vec2 vUv; varying float vA, vSeed; varying vec3 vC;
      ${light.glsl}
      void main() {
        float seed = a.w, high = b.x;
        float speed = 0.1 + 0.2 * fract(seed * 17.0);
        float age = fract(time * speed / high + b.y);
        vec3 p = (modelMatrix * vec4(a.xyz, 1.0)).xyz;
        float up = age * high;
        p.y += up;
        p += current * (up / speed) * age;
        p.x += sin(up * 6.0 - time * speed * 6.0 + seed * 30.0) * 0.07 * age;
        p.z += cos(up * 5.0 - time * speed * 5.0 + seed * 50.0) * 0.07 * age;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float size = 0.05 + 0.15 * age;
        mv.xy += position.xy * size * vec2(1.0, 1.7);
        vUv = uv; vSeed = seed + b.y;
        vA = 0.6 * sin(3.14159 * age) * smoothstep(0.2, 0.8, -mv.z);
        vC = vec3(0.06, 0.05, 0.042) * lit(p, vec3(0.0));
        gl_Position = projectionMatrix * mv;
      }`,
		`varying vec2 vUv; varying float vA, vSeed; varying vec3 vC; ${SOFT}
      void main() { gl_FragColor = vec4(vC, vA * soft(vUv, vSeed)); ${END} }`
	);
	const mesh = billboards(
		starts.length * PUFFS,
		(i) => {
			const w = Math.floor(i / PUFFS);
			const [seed, high] = own[w];
			const [x, y, z] = starts[w];
			return [x, y, z, seed, high, ((i % PUFFS) + random() * 0.5) / PUFFS, 0, 0];
		},
		material
	);
	mesh.renderOrder = 3;
	return mesh;
}

/** The black jet of the broken chimney: clear and shimmering at the mouth, then dark billows that widen
 * with height and swallow clear water, gone where the lamps' light ends. */
export function jet(light: Light, count: number) {
	const random = seeded(31);
	const uniforms = { time: light.shared.time, current: light.shared.current };
	const material = veil(
		light,
		uniforms,
		`attribute vec4 a, b; uniform float time; uniform vec3 current; varying vec2 vUv; varying float vA, vSeed, vH; varying vec3 vC;
      ${light.glsl}
      void main() {
        // Height grows with age a little faster than it: fast at the mouth, slower above.
        // The last puffs of each are small ones that fill the first half metre, where the jet is fastest.
        float low = b.z;
        float age = fract(time / mix(36.0, 0.6, low) + a.x);
        float h = mix(9.0 * pow(age, 0.62), 0.5 * age, low);
        float radius = 0.045 + 0.12 * h;
        vec3 mouth = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float roll = time * (1.6 / (1.0 + h)) + a.w * 30.0;
        vec3 p = mouth + vec3(0.0, h, 0.0) + current * h * h * 0.6;
        p.xz += vec2(a.y - 0.5, a.z - 0.5) * radius * 1.3 + vec2(sin(roll), cos(roll * 1.3)) * radius * 0.3;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float size = radius * (1.9 + b.x);
        float turn = a.w * 6.28 + time * 0.3 / (1.0 + h);
        mv.xy += mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * position.xy * size;
        vUv = uv; vSeed = a.w;
        // Thinned as it mixes: nearly opaque low down, a haze at ten metres.
        float thick = h < 0.5 ? 0.95 : 0.95 * pow(0.5 / h, 0.55);
        vA = thick * 0.85 * smoothstep(0.2, 0.7, -mv.z) * (1.0 - smoothstep(0.85, 1.0, age));
        float shine = dot(lit(p + vec3(a.y - 0.5, 0.2, a.z - 0.5) * radius, vec3(0.0)), vec3(0.2, 0.55, 0.25));
        // Black where it has just broken out; grey-brown as it rolls and mixes.
        vC = mix(vec3(0.001, 0.0009, 0.0008), vec3(0.06, 0.046, 0.033), smoothstep(0.35, 1.8, h) * (0.45 + 0.55 * b.y)) * shine;
        vH = h;
        gl_Position = projectionMatrix * mv;
      }`,
		`varying vec2 vUv; varying float vA, vSeed, vH; varying vec3 vC; ${SOFT}
      void main() {
        float round = soft(vUv, vSeed);
        // The lamps catch the billows' edges; the core stays dark.
        // The lamps stand to one side: that edge of each billow is lit, and the more the higher.
        float rim = smoothstep(0.1, 0.42, length(vUv - 0.5)) * smoothstep(0.55, 0.2, vUv.x);
        vec3 c = vC + vec3(0.055, 0.043, 0.032) * rim * smoothstep(0.12, 0.7, vH) * min(1.0, length(vC) * 40.0);
        gl_FragColor = vec4(c + vec3(0.0004, 0.0012, 0.0035), vA * round);
        ${END}
      }`
	);
	const mesh = billboards(
		count,
		(i) => [
			(i + random() * 0.6) / count,
			random(),
			random(),
			random(),
			random(),
			random(),
			i % 6 ? 0 : 1,
			0
		],
		material
	);
	mesh.renderOrder = 4;
	return mesh;
}

/** The brown cloud her thrusters raise: it spreads along the floor, drifts off, and hangs. */
export function silt(light: Light, count: number) {
	const random = seeded(23);
	const uniforms = { time: light.shared.time, current: light.shared.current, grow: { value: 0 } };
	const material = veil(
		light,
		uniforms,
		`attribute vec4 a, b; uniform float time, grow; uniform vec3 current; varying vec2 vUv; varying float vA, vSeed; varying vec3 vC;
      ${light.glsl}
      void main() {
        float spread = mix(0.35, 1.0, grow);
        vec3 p = (modelMatrix * vec4(a.x * spread, 0.0, a.z * spread, 1.0)).xyz;
        float size = a.w * mix(0.4, 1.0, grow);
        p.y += a.y * grow + size * 0.12;
        p += current * grow * 8.0 * b.x;
        p.x += sin(time * 0.13 + b.y * 30.0) * 0.12;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        mv.xy += position.xy * size * vec2(1.35, 0.8);
        vUv = uv; vSeed = b.y;
        vA = 0.26 * smoothstep(0.0, 0.2, grow) * smoothstep(0.6, 2.5, -mv.z);
        vC = vec3(0.27, 0.2, 0.135) * lit(p, vec3(0.0));
        gl_Position = projectionMatrix * mv;
      }`,
		`varying vec2 vUv; varying float vA, vSeed; varying vec3 vC; ${SOFT}
      void main() { gl_FragColor = vec4(vC, vA * soft(vUv, vSeed)); ${END} }`
	);
	const mesh = billboards(
		count,
		() => {
			const angle = random() * Math.PI * 2;
			const r = 0.35 + Math.sqrt(random()) * 0.65;
			return [
				// Round her skids, longer than she is wide.
				Math.cos(angle) * r * 5.2 - 0.5,
				random() ** 2 * 1.3,
				Math.sin(angle) * r * 2.8,
				0.7 + random() * 1.1,
				random(),
				random(),
				0,
				0
			];
		},
		material
	);
	mesh.renderOrder = 5;
	return { object: mesh, uniforms };
}

/** Hot water bends light: what lies behind it wavers. Drawn over the finished picture, in shells round
 * the chimneys' walls, a few pixels of it moved. */
export function createShimmer(time: THREE.IUniform<number>) {
	const uniforms = {
		picture: { value: null as THREE.Texture | null },
		size: { value: new THREE.Vector2(1, 1) },
		ratio: { value: 1 },
		time
	};
	const material = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		uniforms,
		vertexShader: `varying vec3 vP, vN; varying float vD, vH;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vP = w.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        vH = uv.y;
        vec4 mv = viewMatrix * w;
        vD = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
		fragmentShader: `uniform sampler2D picture; uniform vec2 size; uniform float ratio, time; varying vec3 vP, vN; varying float vD, vH;
      float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float noise(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
          mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
      }
      void main() {
        // Rising about half a metre a second.
        vec3 q = vP * vec3(9.0, 6.0, 9.0) - vec3(0.0, time * 3.2, 0.0);
        vec2 wave = vec2(noise(q), noise(q + 17.0)) - 0.5;
        float facing = abs(dot(vN, normalize(cameraPosition - vP)));
        float strength = smoothstep(0.05, 0.6, facing) * (1.0 - smoothstep(0.75, 1.0, vH)) * (1.0 - smoothstep(6.0, 12.0, vD));
        vec2 move = wave * clamp(24.0 / vD, 3.0, 10.0) * ratio * strength;
        gl_FragColor = vec4(texture2D(picture, (gl_FragCoord.xy + move) / size).rgb, 1.0);
      }`
	});
	return { material, uniforms };
}
