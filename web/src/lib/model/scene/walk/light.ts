// The light on the floor of the walk: what is left of the day, and the two lamps of the submarine.
// The day gives shapes and no colour. The lamps give colour, and the water takes it back along the way,
// red first.
import { K } from './held.ts';

// Per metre of path for red, green and blue: pure water (Pope and Fry, 1997) and a little that drifts.
const LOSS = [0.3, 0.09, 0.05];

export function createLight() {
	const uniforms = {
		lampAt: { value: [new K.Vector3(), new K.Vector3()] },
		lampDir: { value: [new K.Vector3(0, -1, 0), new K.Vector3(0, -1, 0)] },
		lampPower: { value: new K.Vector2() },
		water: { value: new K.Color() },
		// How strongly the faint day from above is drawn: shown as an eye used to the dark would see it.
		day: { value: 1 },
		// The share of the surface's light still at the depth of the hour.
		share: { value: 0 },
		time: { value: 0 }
	};
	const glsl = `uniform vec3 lampAt[2], lampDir[2], water; uniform vec2 lampPower; uniform float day, share;
    vec3 lamps(vec3 p, vec3 n) {
      float back = distance(cameraPosition, p);
      vec3 sum = vec3(0.0);
      for (int i = 0; i < 2; i++) {
        vec3 way = p - lampAt[i];
        float d = max(length(way), 0.05);
        way /= d;
        float cone = 0.015 + 0.985 * smoothstep(0.62, 0.95, dot(way, lampDir[i]));
        float facing = dot(n, n) > 0.1 ? 0.15 + 0.85 * max(dot(n, -way), 0.0) : 1.0;
        float path = d + 0.35 * min(back, d);
        sum += exp(-vec3(${LOSS.join(', ')}) * path) * cone * facing * (lampPower[i] / (1.0 + 0.09 * d * d));
      }
      return sum * vec3(2.1, 0.84, 0.6);
    }`;

	/** The stuff of everything solid here. `move.x` sways with the current, `move.y` is how far along
	 * an eel a point lies. */
	const surface = () =>
		new K.ShaderMaterial({
			side: K.DoubleSide,
			uniforms,
			vertexShader: `attribute vec3 tint; attribute vec2 move; uniform float time;
        varying vec3 vP, vN, vC;
        void main() {
          vec3 at = position;
          if (move.y > 0.0) at.z += sin(move.y * 8.0 - time * 3.0) * 0.07 * (0.3 + move.y);
          vec4 w = modelMatrix * vec4(at, 1.0);
          w.z += move.x * (0.045 * sin(time * 0.9) + 0.015 * sin(time * 2.3 + position.x * 3.0));
          vP = w.xyz;
          vN = mat3(modelMatrix) * normal;
          vC = tint;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
			fragmentShader: `varying vec3 vP, vN, vC; ${glsl}
        void main() {
          vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
          float grey = dot(vC, vec3(0.3, 0.5, 0.2));
          vec3 sun = mix(vec3(0.022, 0.056, 0.098), vec3(0.07, 0.085, 0.1), share) * (1.0 + 11.0 * sqrt(share)) * (0.25 + grey * 1.5) * (0.6 + 0.4 * n.y) * day;
          vec3 colour = vec3(1.0) - exp(-(vC * lamps(vP, n) + sun));
          float far = distance(cameraPosition, vP);
          colour = mix(colour, water, 1.0 - exp(-max(far - 3.0, 0.0) * 0.085));
          gl_FragColor = vec4(colour, 1.0);
          #include <colorspace_fragment>
        }`
		});

	return { uniforms, glsl, surface };
}

export type Light = ReturnType<typeof createLight>;
