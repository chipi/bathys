// The one light of the bottom: her lamps, and what the water does to it on its way out and back. No
// daylight reaches here. Red goes first: each colour falls off at its own rate along the whole path.
import * as THREE from 'three';
import type { Lamp } from '../sea.ts';

// Per metre of path for red, green and blue: pure water's absorption (Pope and Fry, 1997), a little
// more for what drifts in it.
export const LOSS: [number, number, number] = [0.3, 0.09, 0.05];
// The lamps' glass in 2013 was near white.
export const LAMP = '#f2f5ff';
export const DARK = '#01040a';
// Past the first distance from the craft the floor fades; past the second nothing is seen.
export const REACH: [number, number] = [10, 15];

export function createLight(lamps: Lamp[]) {
	const shared = {
		lampAt: { value: lamps.map((lamp) => lamp.position.clone()) },
		lampDir: { value: lamps.map((lamp) => lamp.direction.clone()) },
		lampOn: { value: 0 },
		lampColour: { value: new THREE.Color(LAMP) },
		power: { value: 11 / Math.max(1, lamps.length) },
		loss: { value: new THREE.Vector3(...LOSS) },
		reach: { value: new THREE.Vector2(...REACH) },
		// 1 at the window: the way back to the eye is the true one.
		trueEye: { value: 0 },
		// The dim fill that shows more of the floor than the lamps would: none at the window.
		fill: { value: new THREE.Color(0, 0, 0) },
		dark: { value: new THREE.Color(DARK) },
		time: { value: 0 },
		current: { value: new THREE.Vector3() }
	};
	// Light arriving at a point, per unit of what the point gives back; `n` of zero length takes it from
	// every side, as a speck does.
	const glsl = `uniform vec3 lampAt[${lamps.length}], lampDir[${lamps.length}], lampColour, loss, fill;
    uniform float lampOn, power, trueEye; uniform vec2 reach;
    vec3 lit(vec3 p, vec3 n) {
      float back = distance(cameraPosition, p);
      vec3 sum = vec3(0.0);
      for (int i = 0; i < ${lamps.length}; i++) {
        vec3 way = p - lampAt[i];
        float d = max(length(way), 0.05);
        way /= d;
        float cone = 0.06 + 0.94 * smoothstep(0.42, 0.9, dot(way, lampDir[i]));
        float facing = dot(n, n) > 0.1 ? 0.12 + 0.88 * max(dot(n, -way), 0.0) : 1.0;
        // The outside view is one nobody had: its way back is never longer than the lamp's way out.
        float eye = mix(min(back, d), back, trueEye);
        sum += exp(-loss * (d + eye)) * (cone * facing / (1.0 + 0.16 * d * d));
      }
      // Measured from her bow, where the lamps stand.
      float far = length(p - vec3(3.5, 1.5, 0.0));
      float seen = 1.0 - smoothstep(reach.x, reach.y, far);
      float sky = dot(n, n) > 0.1 ? 0.55 + 0.45 * n.y : 1.0;
      return (sum * lampColour * power * lampOn + fill * sky * lampOn) * seen;
    }`;
	const uniforms = () => ({ ...shared });

	/** The stuff of everything solid down here: its own colour, under that light. */
	function surface(kind: 'plain' | 'grained' | 'broken' = 'plain') {
		const defines: Record<string, string> = {};
		if (kind !== 'plain') defines.ROUGH = '';
		if (kind === 'broken') defines.BROKEN = '';
		return new THREE.ShaderMaterial({
			defines,
			uniforms: uniforms(),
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
			fragmentShader: `uniform vec3 dark; varying vec3 vP, vN, vC;
        ${glsl}
        float grain(vec3 p) {
          vec3 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = dot(i, vec3(1.0, 57.0, 113.0));
          vec4 h = fract(sin(vec4(a, a + 1.0, a + 57.0, a + 58.0)) * 43758.5453);
          vec4 g = fract(sin(vec4(a, a + 1.0, a + 57.0, a + 58.0) + 113.0) * 43758.5453);
          return mix(mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y), mix(mix(g.x, g.y, f.x), mix(g.z, g.w, f.x), f.y), f.z);
        }
        void main() {
          vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
          vec3 colour = vC;
          #ifdef ROUGH
          // A wall breaks in edges: each facet by itself. Mud, bone and wood keep their curves.
          #ifdef BROKEN
          n = normalize(cross(dFdx(vP), dFdy(vP)));
          float strength = 1.0;
          #else
          float strength = 0.45;
          #endif
          float near = 1.0 - smoothstep(4.0, 10.0, distance(cameraPosition, vP));
          vec3 q = vP * 24.0;
          float here = grain(q);
          vec3 slope = vec3(grain(q + vec3(0.35, 0.0, 0.0)), grain(q + vec3(0.0, 0.35, 0.0)), grain(q + vec3(0.0, 0.0, 0.35))) - here;
          n = normalize(n - (slope - n * dot(slope, n)) * 3.2 * near * strength);
          // Pores, and pale edges of crust.
          float pore = smoothstep(0.7, 0.8, grain(vP * 38.0)) * near;
          float crust = smoothstep(0.72, 0.84, grain(vP * 17.0 + 31.0));
          #ifdef BROKEN
          colour *= (1.0 + 0.45 * (grain(vP * 8.0) - 0.5)) * (1.0 - 0.65 * pore) * (1.0 + 0.6 * crust);
          #else
          colour *= 1.0 + 0.16 * (grain(vP * 8.0) - 0.5) - 0.12 * pore;
          #endif
          #endif
          gl_FragColor = vec4(colour * lit(vP, n), 1.0);
          #include <tonemapping_fragment>
          gl_FragColor.rgb += dark;
          #include <colorspace_fragment>
        }`,
			side: THREE.DoubleSide
		});
	}

	return { shared, glsl, uniforms, surface };
}

export type Light = ReturnType<typeof createLight>;
