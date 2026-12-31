// What is in the water and on the glass of this dive: flakes that stream past a falling craft, the
// little mud her landing lifts, and the oil on her one window. All of it is our drawing.
import type * as Three from 'three';
import type { Light } from '../abyss/light.ts';
import { kit, THREE } from './kit.ts';

const END = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;

function quads(count: number, fill: (i: number) => number[], material: Three.ShaderMaterial) {
	const quad = new THREE.PlaneGeometry(1, 1);
	const geometry = new THREE.InstancedBufferGeometry();
	geometry.index = quad.index;
	geometry.attributes.position = quad.attributes.position;
	geometry.attributes.uv = quad.attributes.uv;
	const a = new Float32Array(count * 4);
	for (let i = 0; i < count; i++) a.set(fill(i), i * 4);
	geometry.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4));
	geometry.instanceCount = count;
	const mesh = new THREE.Mesh(geometry, material);
	mesh.frustumCulled = false;
	return mesh;
}

/** The bare mud under her lamps: smooth, with a grain too fine to read as anything, for scale. */
export function mud(light: Light) {
	return new THREE.ShaderMaterial({
		uniforms: light.uniforms(),
		vertexShader: `attribute vec3 tint; varying vec3 vP, vN, vC;
      void main() {
        mat4 here = modelMatrix;
        #ifdef USE_INSTANCING
        here = modelMatrix * instanceMatrix;
        #endif
        vec4 w = here * vec4(position, 1.0);
        vP = w.xyz;
        vN = mat3(here) * normal;
        vC = tint;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
		fragmentShader: `uniform vec3 dark; uniform mat4 ground; varying vec3 vP, vN, vC;
      ${light.glsl}
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float grain(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        // Balanced as a camera set for the lamps at a few metres: further off, red still goes first.
        // The grain stays on the ground as the ground moves round her.
        vec2 p = (ground * vec4(vP, 1.0)).xz;
        float near = 1.0 - smoothstep(1.5, 7.0, distance(cameraPosition, vP));
        float fine = grain(p * 9.0) * 0.5 + grain(p * 37.0) * 0.3 + grain(p * 140.0) * 0.2 - 0.5;
        // The red and blue the path has taken are given back, as by a camera set for her lamps.
        float path = 2.0 * min(distance(vP, vec3(1.0, 1.5, 0.0)), 8.0);
        vec3 balance = exp((loss - loss.g) * path * 0.9) * vec3(0.98, 1.0, 0.86);
        vec3 shown = vC * (1.0 + fine * 0.22 * near) * lit(vP, normalize(vN)) * balance;
        // No colour stands in the distance: the floor fades to grey there, and to black.
        float grey = smoothstep(5.0, 11.0, distance(vP, vec3(1.0, 0.0, 0.0)));
        gl_FragColor = vec4(mix(shown, vec3(dot(shown, vec3(0.3, 0.55, 0.15))), grey), 1.0);
        #include <tonemapping_fragment>
        gl_FragColor.rgb += dark;
        #include <colorspace_fragment>
      }`
	});
}

/** The sea's skin seen from under it: ripples of light overhead, gone into the blue far off. */
export function surface() {
	const uniforms = { time: { value: 0 }, water: { value: new THREE.Color() } };
	const material = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		side: 2,
		uniforms,
		vertexShader: `varying vec3 vP; void main() {
      vec4 w = modelMatrix * vec4(position, 1.0);
      vP = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
		fragmentShader: `uniform float time; uniform vec3 water; varying vec3 vP;
      float wave(vec2 p) {
        return sin(p.x * 1.3 + time * 1.1 + sin(p.y * 0.9)) * sin(p.y * 1.7 - time * 0.8 + sin(p.x * 0.7))
          + 0.5 * sin((p.x + p.y) * 3.1 + time * 1.9) * sin((p.x - p.y) * 2.3 - time * 1.4);
      }
      void main() {
        float far = length(vP.xz - cameraPosition.xz);
        float w = wave(vP.xz * 0.9);
        float glint = smoothstep(0.35, 1.2, w) * (1.0 - smoothstep(15.0, 60.0, far));
        float overhead = 1.0 - smoothstep(4.0, 40.0, far);
        vec3 c = water + vec3(0.10, 0.22, 0.24) * (0.6 + 0.4 * w) + vec3(0.4, 0.55, 0.6) * glint * (0.15 + 0.5 * overhead)
          + vec3(0.08, 0.17, 0.22) * overhead;
        c = mix(water, c, 0.8);
        gl_FragColor = vec4(c, 1.0 - smoothstep(30.0, 110.0, far));
        #include <colorspace_fragment>
      }`
	});
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(240, 240).rotateX(Math.PI / 2), material);
	mesh.frustumCulled = false;
	return { object: mesh, uniforms };
}

/** Flakes in a box round her, seen where the lamps reach them; drawn out into streaks as she moves. */
export function flakes(light: Light, count: number) {
	const random = kit.seeded(11);
	const uniforms = {
		carried: { value: 0 },
		streak: { value: 0 },
		amount: { value: 1 },
		floorY: { value: -1000 }
	};
	const material = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		blending: THREE.AdditiveBlending,
		uniforms: { ...light.uniforms(), ...uniforms },
		vertexShader: `attribute vec4 a; uniform float carried, streak, amount, floorY; varying vec2 vUv; varying vec3 vC;
      ${light.glsl}
      void main() {
        vec3 box = vec3(14.0, 11.0, 13.0);
        vec3 p = a.xyz * box;
        p.y += carried * (0.85 + a.w * 0.3);
        p = mod(p, box) - box * 0.5 + vec3(2.5, 3.5, 0.0);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        vec3 up = mat3(viewMatrix) * vec3(0.0, 1.0, 0.0);
        float size = 0.004 + fract(a.w * 3.1) * 0.006;
        vec2 along = normalize(up.xy + vec2(0.0, 1e-4));
        float length_ = size + streak * length(up.xy);
        mv.xy += along * position.y * length_ + vec2(along.y, -along.x) * position.x * size;
        vUv = uv;
        vC = lit(p, vec3(0.0)) * (0.35 + fract(a.w * 7.3) * 0.65) * step(fract(a.w * 13.7), amount)
          * step(floorY, p.y) * smoothstep(0.3, 1.2, -mv.z) * size / (size + streak * 0.12);
        gl_Position = projectionMatrix * mv;
      }`,
		fragmentShader: `varying vec2 vUv; varying vec3 vC; void main() {
      vec2 d = abs(vUv - 0.5) * 2.0;
      gl_FragColor = vec4(vC * (1.0 - d.x * d.x) * (1.0 - d.y * d.y) * 1.5, 1.0);
      ${END} }`
	});
	const mesh = quads(count, () => [random(), random(), random(), random()], material);
	mesh.renderOrder = 6;
	return { object: mesh, uniforms };
}

/** The low, modest cloud her landing lifts: it spreads behind her and sinks. Its size is ours. */
export function cloud(light: Light, count: number, colour: string) {
	const random = kit.seeded(23);
	const uniforms = {
		grow: { value: 0 },
		thin: { value: 1 },
		colour: { value: new THREE.Color(colour) }
	};
	const material = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		uniforms: { ...light.uniforms(), ...uniforms },
		vertexShader: `attribute vec4 a; uniform float grow, thin; uniform vec3 colour; varying vec2 vUv; varying float vA; varying vec3 vC;
      ${light.glsl}
      void main() {
        vec3 p = (modelMatrix * vec4(a.x * mix(0.4, 1.0, grow), 0.0, a.y * mix(0.4, 1.0, grow), 1.0)).xyz;
        float size = a.z * mix(0.45, 1.0, grow);
        p.y += a.w * grow * thin + size * 0.1;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        mv.xy += position.xy * size * vec2(1.4, 0.55);
        vUv = uv;
        vA = 0.4 * thin * smoothstep(0.0, 0.2, grow) * smoothstep(0.8, 2.6, -mv.z);
        vC = colour * lit(p, vec3(0.0)) * vec3(2.2, 1.0, 0.75) * 1.1;
        gl_Position = projectionMatrix * mv;
      }`,
		fragmentShader: `varying vec2 vUv; varying float vA; varying vec3 vC;
      void main() { gl_FragColor = vec4(vC, vA * smoothstep(1.0, 0.1, length(vUv - 0.5) * 2.0)); ${END} }`
	});
	const mesh = quads(
		count,
		() => {
			const angle = random() * Math.PI * 2;
			const r = Math.sqrt(random());
			return [
				// Behind her and round her feet.
				Math.cos(angle) * r * 2.8 + 0.9,
				Math.sin(angle) * r * 2.6,
				0.5 + random() * 0.9,
				random() ** 2 * 0.55
			];
		},
		material
	);
	mesh.renderOrder = 5;
	return { object: mesh, uniforms };
}

/** Hydraulic oil on the window: the finished picture smeared and dimmed, with darker runs. */
export function createOil() {
	const uniforms = {
		picture: { value: null as Three.Texture | null },
		size: { value: new THREE.Vector2(1, 1) }
	};
	const material = new THREE.ShaderMaterial({
		depthTest: false,
		depthWrite: false,
		uniforms,
		vertexShader: `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,
		fragmentShader: `uniform sampler2D picture; uniform vec2 size;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        float unit = min(size.x, size.y);
        vec2 p = (gl_FragCoord.xy - size * 0.5) / unit;
        vec2 wobble = vec2(noise(p * 9.0), noise(p * 9.0 + 31.0)) - 0.5;
        float film = smoothstep(0.25, 0.75, noise(p * vec2(4.0, 2.5) + wobble * 2.0));
        vec3 sum = vec3(0.0);
        for (int i = 0; i < 16; i++) {
          float a = float(i) * 2.39996;
          float r = sqrt((float(i) + 0.5) / 16.0) * (0.012 + 0.03 * film) * unit;
          sum += texture2D(picture, (gl_FragCoord.xy + wobble * unit * 0.05 + vec2(cos(a), sin(a) * 1.6) * r) / size).rgb;
        }
        vec3 c = sum / 16.0;
        // Runs: thin, darker, hanging from the top of the glass.
        float x = p.x + (noise(vec2(p.y * 6.0, 3.0)) - 0.5) * 0.03;
        float lane = noise(vec2(x * 26.0, 7.0));
        float low = 0.5 - 0.85 * noise(vec2(x * 9.0, 11.0));
        float run = smoothstep(0.55, 0.92, lane) * smoothstep(low - 0.1, low + 0.3, p.y);
        float blot = smoothstep(0.4, 1.0, noise(p * 4.0 + wobble + 3.0));
        c *= (0.92 - 0.1 * film) * (1.0 - 0.2 * run) * (1.0 - 0.05 * blot);
        // A brown film that catches a little of the lamps' light.
        c += vec3(0.022, 0.014, 0.006) * (0.35 + film + run * 0.5);
        gl_FragColor = vec4(c, 1.0);
      }`
	});
	const geometry = new THREE.PlaneGeometry(2, 2);
	const mesh = new THREE.Mesh(geometry, material);
	mesh.frustumCulled = false;
	const scene = new THREE.Scene();
	scene.add(mesh);
	const size = new THREE.Vector2();
	const origin = new THREE.Vector2();
	let picture: Three.FramebufferTexture | null = null;
	return {
		draw(renderer: Three.WebGLRenderer, camera: Three.Camera) {
			renderer.getDrawingBufferSize(size);
			if (!picture || picture.image.width !== size.x || picture.image.height !== size.y) {
				picture?.dispose();
				picture = new THREE.FramebufferTexture(size.x, size.y);
				uniforms.picture.value = picture;
				uniforms.size.value.copy(size);
			}
			renderer.copyFramebufferToTexture(origin, picture);
			renderer.autoClear = false;
			renderer.render(scene, camera);
			renderer.autoClear = true;
		},
		dispose() {
			picture?.dispose();
			geometry.dispose();
			material.dispose();
		}
	};
}
