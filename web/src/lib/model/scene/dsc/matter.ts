// Everything solid on the floor, lit from where her lamps are, with the shadows her own shape and the
// animals throw. No daylight and no fill: what a lamp does not reach stays dark.
import type * as Three from 'three';
import type { Lamp } from '../sea.ts';
import { THREE } from './kit.ts';

/** One point of light: a third of the tall panel, or one lamp, with its shadow map if it has one. */
interface Bulb {
	at: Three.Vector3;
	to: Three.Vector3;
	power: number;
	map: number;
}

const MAPS = 6;
// The last map is for the small life near the eye; the others hold her shape, which does not change.
const SMALL_LIFE = 5;
export const CASTS = { craft: 1, life: 2 } as const;

/** The tall panel stands as three lights one over another; every other lamp where its glass is. */
function bulbsOf(lamps: Lamp[]): Bulb[] {
	let map = 0;
	return lamps.flatMap((lamp): Bulb[] => {
		const to = lamp.direction.clone();
		if (lamp.glass.length > 4) {
			const up = [...lamp.glass].sort((a, b) => a.y - b.y);
			const third = Math.ceil(up.length / 3);
			return [0, 1, 2].map((k) => {
				const part = up.slice(k * third, (k + 1) * third);
				const at = part.reduce((sum, p) => sum.add(p), new THREE.Vector3());
				return { at: at.divideScalar(part.length), to, power: 1.9, map: map++ };
			});
		}
		return lamp.glass.map((at) => {
			// Those that stand out on the booms throw shadows of their own.
			const boom = Math.abs(at.z) > 0.8 && map < SMALL_LIFE;
			return { at: at.clone(), to, power: boom ? 1.5 : 1, map: boom ? map++ : -1 };
		});
	});
}

export interface Matter {
	// For floor, giant cells and animals; `soft` wraps the light round a soft body.
	material(options?: { soft?: boolean; ground?: boolean }): Three.ShaderMaterial;
	uniforms: {
		gain: { value: number };
		on: { value: number };
		eye: { value: number };
		ground: { value: Three.Matrix4 };
	};
	// Draws the maps that are due: her shape once, one map a frame, and the small life each frame.
	cast(renderer: Three.WebGLRenderer, scene: Three.Scene, focus: Three.Vector3 | null): void;
	pending(): boolean;
	dispose(): void;
}

export function createMatter(lamps: Lamp[], small: boolean, reach: [number, number]): Matter {
	const bulbs = bulbsOf(lamps);
	const total = bulbs.reduce((sum, b) => sum + b.power, 0);
	const tile = small ? 512 : 1024;
	const target = new THREE.WebGLRenderTarget(tile * 3, tile * 2, {
		depthTexture: new THREE.DepthTexture(tile * 3, tile * 2)
	});
	const NEAR = 0.25;
	const FAR = 40;
	const matrices = Array.from({ length: MAPS }, () => new THREE.Matrix4());
	const ready = new Array<number>(MAPS).fill(0);
	const shadowed = bulbs.filter((b) => b.map >= 0);
	const due = shadowed.map((b) => b.map);
	const shared = {
		bulbAt: { value: bulbs.map((b) => b.at) },
		bulbTo: { value: bulbs.map((b) => b.to) },
		bulbPower: { value: bulbs.map((b) => (b.power * 12) / total) },
		bulbMap: { value: bulbs.map((b) => b.map) },
		atlas: { value: target.depthTexture as Three.Texture },
		shadowM: { value: matrices },
		ready: { value: ready },
		gain: { value: 1 },
		on: { value: 0 },
		eye: { value: 0 },
		ground: { value: new THREE.Matrix4() }
	};
	const only = new THREE.MeshBasicMaterial({ colorWrite: false, side: 2 });
	const lens = new THREE.PerspectiveCamera(150, 1, NEAR, FAR);

	const fragment = (soft: boolean, ground: boolean) => `
    uniform vec3 bulbAt[${bulbs.length}], bulbTo[${bulbs.length}]; uniform float bulbPower[${bulbs.length}];
    uniform int bulbMap[${bulbs.length}]; uniform sampler2D atlas; uniform mat4 shadowM[${MAPS}], ground;
    uniform float ready[${MAPS}], gain, on, eye; varying vec3 vP, vN, vC;
    float unblocked(mat4 m, float k, float done, float wide) {
      vec4 q = m * vec4(vP, 1.0);
      if (done < 0.5 || q.w <= 0.0) return 1.0;
      vec3 s = q.xyz / q.w * 0.5 + 0.5;
      if (s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0) return 1.0;
      vec2 corner = vec2(mod(k, 3.0), floor(k / 3.0));
      float sum = 0.0;
      for (int t = 0; t < 8; t++) {
        float a = float(t) * 2.39996, r = sqrt((float(t) + 0.5) / 8.0) * wide;
        vec2 at = clamp(s.xy + vec2(cos(a), sin(a)) * r, 0.002, 0.998);
        float z = texture2D(atlas, (corner + at) / vec2(3.0, 2.0)).r * 2.0 - 1.0;
        float far = ${(2 * NEAR * FAR).toFixed(1)} / (${(FAR + NEAR).toFixed(2)} - z * ${(FAR - NEAR).toFixed(2)});
        sum += step(q.w - 0.03, far);
      }
      return sum / 8.0;
    }
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float grain(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    void main() {
      vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
      float back = distance(cameraPosition, vP);
      float near = 0.0;
      ${soft ? '' : `near = 1.0 - smoothstep(1.5, 7.0, back);`}
      // Each shadowing lamp's share of the floor that it can see; the small life shades the panel's.
      float seen[${MAPS}];
      ${Array.from({ length: SMALL_LIFE }, (_, i) => `seen[${i}] = unblocked(shadowM[${i}], ${i}.0, ready[${i}], 0.005);`).join('\n      ')}
      float life = ${soft ? '1.0' : `unblocked(shadowM[${SMALL_LIFE}], ${SMALL_LIFE}.0, ready[${SMALL_LIFE}], 0.0012)`};
      float sum = 0.0;
      for (int i = 0; i < ${bulbs.length}; i++) {
        vec3 way = vP - bulbAt[i];
        float d = max(length(way), 0.05);
        way /= d;
        float cone = 0.06 + 0.94 * smoothstep(0.42, 0.9, dot(way, bulbTo[i]));
        float facing = ${soft ? '0.3 + 0.7 * clamp((dot(n, -way) + 0.45) / 1.45, 0.0, 1.0)' : '0.12 + 0.88 * max(dot(n, -way), 0.0)'};
        // The outside view is one nobody had: its way back is never longer than the lamp's way out.
        float to = mix(min(back, d), back, eye);
        float shade = 1.0;
        ${Array.from({ length: SMALL_LIFE }, (_, i) => `if (bulbMap[i] == ${i}) shade = seen[${i}] * ${i < 3 ? 'life' : '1.0'};`).join('\n        ')}
        sum += bulbPower[i] * shade * exp(-0.09 * (d + to)) * cone * facing / (1.0 + 0.16 * d * d);
      }
      float far = length(vP - vec3(3.5, 1.5, 0.0));
      sum *= on * gain * (1.0 - smoothstep(${reach[0].toFixed(1)}, ${reach[1].toFixed(1)}, far));
      vec3 colour = vC;
      ${
				ground
					? `// The grain stays on the ground as the ground moves round her.
      vec2 p = (ground * vec4(vP, 1.0)).xz;
      colour *= 1.0 + (grain(p * 9.0) * 0.5 + grain(p * 37.0) * 0.3 + grain(p * 140.0) * 0.2 - 0.5) * 0.24 * near;`
					: ''
			}
      // A soft body lets a little light through its edge.
      ${soft ? 'colour *= 1.0 + 0.5 * pow(1.0 - abs(dot(n, normalize(cameraPosition - vP))), 2.0);' : ''}
      // One tone near and far, as a camera set for her lamps would hold it, until it is dark.
      gl_FragColor = vec4(colour * sum * vec3(1.07, 1.0, 0.88) * 1.25, 1.0);
      #include <tonemapping_fragment>
      gl_FragColor.rgb += vec3(0.0005, 0.0008, 0.0012);
      #include <colorspace_fragment>
    }`;

	const made: Three.ShaderMaterial[] = [];
	return {
		uniforms: shared,
		material({ soft = false, ground = false } = {}) {
			const material = new THREE.ShaderMaterial({
				uniforms: { ...shared },
				side: 2,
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
				fragmentShader: fragment(soft, ground)
			});
			made.push(material);
			return material;
		},
		cast(renderer, scene, focus) {
			const craft: Three.Object3D[] = [];
			const hidden: Three.Object3D[] = [];
			if (due.length) {
				scene.traverse((o) => {
					const part = (o as Three.Mesh).userData.part as
						{ lamp?: unknown; hidden_inside?: string } | undefined;
					if (!part || part.lamp || part.hidden_inside) return;
					o.layers.enable(CASTS.craft);
					craft.push(o);
				});
			}
			const map = due.shift() ?? (focus ? SMALL_LIFE : -1);
			if (map < 0) return;
			const own = map === SMALL_LIFE;
			const bulb = own ? bulbs[1] : shadowed[map];
			lens.position.copy(bulb.at);
			if (own) {
				const span = bulb.at.distanceTo(focus!);
				lens.fov = THREE.MathUtils.radToDeg(2 * Math.atan(1.5 / span));
				lens.up.set(0, 1, 0);
				lens.lookAt(focus!);
			} else {
				lens.fov = 150;
				lens.up.set(1, 0, 0);
				lens.lookAt(bulb.at.x, bulb.at.y - 1, bulb.at.z);
				// Through the window she is not drawn, but she still stands in the lamps' way.
				for (const one of craft) {
					for (let o: Three.Object3D | null = one; o && o !== scene; o = o.parent) {
						if (!o.visible) {
							o.visible = true;
							hidden.push(o);
						}
					}
				}
			}
			lens.updateProjectionMatrix();
			lens.updateMatrixWorld();
			matrices[map].multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse);
			lens.layers.set(own ? CASTS.life : CASTS.craft);
			const before = {
				target: renderer.getRenderTarget(),
				override: scene.overrideMaterial,
				background: scene.background,
				clear: renderer.autoClear
			};
			scene.overrideMaterial = only;
			scene.background = null;
			target.viewport.set((map % 3) * tile, Math.floor(map / 3) * tile, tile, tile);
			target.scissor.copy(target.viewport);
			target.scissorTest = true;
			renderer.setRenderTarget(target);
			renderer.autoClear = true;
			renderer.render(scene, lens);
			renderer.setRenderTarget(before.target);
			renderer.autoClear = before.clear;
			scene.overrideMaterial = before.override;
			scene.background = before.background;
			for (const o of hidden) o.visible = false;
			ready[map] = 1;
		},
		pending: () => due.length > 0,
		dispose() {
			for (const material of made) material.dispose();
			only.dispose();
			target.depthTexture?.dispose();
			target.dispose();
		}
	};
}
