// The warm water at the openings: a faint milky cloud under 1 m above them, and the shimmer of water a
// few degrees warmer than the sea. Its look is our drawing from what was measured on the cruise.
import type * as THREE from 'three';
import type { Light } from '../abyss/light.ts';
import { T } from './held.ts';
import type { Opening } from './ground.ts';

const PUFFS = 5;

/** Very faint pale puffs that form 0.2 m up, drift with the current and are gone by about 1 m. */
export function haze(light: Light, openings: Opening[]) {
	const random = T.seeded(37);
	const quad = new T.PlaneGeometry(1, 1);
	const geometry = new T.InstancedBufferGeometry();
	geometry.index = quad.index;
	geometry.attributes.position = quad.attributes.position;
	geometry.attributes.uv = quad.attributes.uv;
	const at = new Float32Array(openings.length * PUFFS * 4);
	const own = new Float32Array(openings.length * PUFFS * 2);
	openings.forEach((o, i) => {
		for (let k = 0; k < PUFFS; k++) {
			const n = i * PUFFS + k;
			at.set([o.e, o.y, -o.n, random()], n * 4);
			own.set([(k + random() * 0.6) / PUFFS, 0.6 + random() * 0.8], n * 2);
		}
	});
	geometry.setAttribute('a', new T.InstancedBufferAttribute(at, 4));
	geometry.setAttribute('b', new T.InstancedBufferAttribute(own, 2));
	geometry.instanceCount = openings.length * PUFFS;
	const material = new T.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		uniforms: { ...light.uniforms(), thick: { value: 0.026 } },
		vertexShader: `attribute vec4 a; attribute vec2 b; uniform float time, thick; uniform vec3 current;
      varying vec2 vUv; varying float vA, vSeed; varying vec3 vC;
      ${light.glsl}
      void main() {
        float age = fract(time * 0.2 / 0.9 + b.x);
        vec3 p = (modelMatrix * vec4(a.xyz, 1.0)).xyz;
        p.y += 0.18 + age * 0.85;
        p += current * age * 4.0;
        p.x += sin(age * 7.0 + a.w * 30.0 + time * 0.3) * 0.12 * age;
        p.z += cos(age * 6.0 + a.w * 50.0 + time * 0.25) * 0.12 * age;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float size = (0.2 + 0.45 * age) * b.y;
        mv.xy += position.xy * size * vec2(1.0, 0.85);
        vUv = uv; vSeed = a.w + b.x;
        vA = thick * smoothstep(0.0, 0.25, age) * (1.0 - smoothstep(0.55, 1.0, age)) * smoothstep(0.5, 1.6, -mv.z);
        vC = vec3(0.5, 0.62, 0.72) * lit(p, vec3(0.0));
        gl_Position = projectionMatrix * mv;
      }`,
		fragmentShader: `varying vec2 vUv; varying float vA, vSeed; varying vec3 vC;
      void main() {
        vec2 p = vUv - 0.5;
        float angle = atan(p.y, p.x);
        float ragged = 1.0 + 0.22 * sin(angle * 3.0 + vSeed * 50.0) + 0.14 * sin(angle * 7.0 + vSeed * 91.0);
        gl_FragColor = vec4(vC, vA * smoothstep(1.0, 0.1, length(p) * 2.0 * ragged));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
	});
	const mesh = new T.Mesh(geometry, material);
	mesh.frustumCulled = false;
	mesh.renderOrder = 4;
	return mesh;
}

/** Slow wavering columns over the openings, a pixel or two, drawn over the finished picture. */
export function shimmer(openings: Opening[], time: THREE.IUniform<number>) {
	const random = T.seeded(41);
	const columns = openings.map((o) => {
		const wide = 0.1 + random() * 0.12;
		return new T.CylinderGeometry(wide * 1.5, wide, 1, 12, 1, true).translate(
			o.e,
			o.y + 0.55,
			-o.n
		);
	});
	const uniforms = {
		picture: { value: null as THREE.Texture | null },
		size: { value: new T.Vector2(1, 1) },
		ratio: { value: 1 },
		time,
		// How strongly the threads of bent light show: more where the warm water is the thing told.
		told: { value: 0 }
	};
	const material = new T.ShaderMaterial({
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
		fragmentShader: `uniform sampler2D picture; uniform vec2 size; uniform float ratio, time, told;
      varying vec3 vP, vN; varying float vD, vH;
      float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float noise(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
          mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
      }
      void main() {
        // Rising about a quarter of a metre a second.
        vec3 q = vP * vec3(13.0, 7.0, 13.0) - vec3(0.0, time * 1.75, 0.0);
        vec2 wave = vec2(noise(q), noise(q + 17.0)) - 0.5;
        float facing = abs(dot(vN, normalize(cameraPosition - vP)));
        float strength = smoothstep(0.3, 1.0, facing) * smoothstep(0.0, 0.3, vH) * (1.0 - smoothstep(0.35, 1.0, vH)) * (1.0 - smoothstep(7.0, 12.0, vD));
        // At most about two and a half pixels at two metres.
        vec2 move = wave * clamp(10.0 / vD, 2.0, 5.0) * ratio;
        vec3 seen = texture2D(picture, (gl_FragCoord.xy + move) / size).rgb;
        // The bent light gathers and parts in thin wavering threads, which show on dark rock too.
        float thread = strength * (1.0 - smoothstep(0.0, 0.19, abs(noise(q * 1.2 + vec3(wave.x, 0.0, wave.y) * 2.4) - 0.5)));
        float near = 1.0 - smoothstep(4.0, 9.0, vD);
        seen = seen * (1.0 + (0.22 + 0.3 * told) * thread * near) + vec3(0.008, 0.011, 0.014) * (1.0 + 1.6 * told) * thread * near;
        // Where there is nothing of it, what another column drew stays.
        gl_FragColor = vec4(seen, smoothstep(0.0, 0.5, strength));
      }`
	});
	const mesh = new T.Mesh(T.mergeGeometries(columns), material);
	mesh.frustumCulled = false;
	return { mesh, uniforms };
}
