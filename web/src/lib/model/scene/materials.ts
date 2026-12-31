// Every surface is made here, in code: tiling noise textures plus a wear layer worked out from the position in the
// craft's own frame, so the wear stays on its part when the part moves. A finish with a paint scheme is baked into
// textures once, at load; the others are evaluated per fragment. The finishes, the scheme and the fittings the wear
// is anchored to all come from the model.
import * as THREE from 'three';
import { CONFIDENCE_COLOURS } from '../confidence.ts';
import type { Confidence, Finish, PaintScheme, SceneData, ScenePart } from '../types.ts';

export type State = '' | 'highlight' | 'ghost' | Confidence;
type Maps = { albedo: THREE.Texture; data: THREE.Texture };

function mulberry(seed: number) {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// A tiling lattice of random values, read at every point of a square picture of `size`. Which two
// values a column or a row lies between, and how far, is worked out once for each.
function lattice(size: number, cells: number, random: () => number) {
	const g = Float64Array.from({ length: cells * cells }, random);
	const from = new Int32Array(size);
	const to = new Int32Array(size);
	const share = new Float64Array(size);
	for (let i = 0; i < size; i++) {
		const f = (i / size) * cells;
		from[i] = Math.floor(f) % cells;
		to[i] = (from[i] + 1) % cells;
		const t = f % 1;
		share[i] = t * t * (3 - 2 * t);
	}
	return { g, cells, from, to, share };
}

// R: soft clouds, G: fine grain, B: flakes (ragged blobs), A: medium blotches.
function noiseTexture(size = 512) {
	const random = mulberry(1960);
	const channels = (
		[
			[4, 5],
			[64, 3],
			[24, 4],
			[12, 4]
		] as const
	).map(([base, octaves]) =>
		Array.from({ length: octaves }, (_, i) => lattice(size, base << i, random))
	);
	const data = new Uint8Array(size * size * 4);
	const sum = new Float64Array(size);
	for (let y = 0; y < size; y++) {
		for (let k = 0; k < channels.length; k++) {
			sum.fill(0);
			let weight = 0;
			for (let i = 0; i < channels[k].length; i++) {
				const w = 0.55 ** i;
				const { g, cells, from, to, share } = channels[k][i];
				const above = from[y] * cells;
				const below = to[y] * cells;
				const ty = share[y];
				for (let x = 0; x < size; x++) {
					const x0 = from[x];
					const x1 = to[x];
					const a = g[above + x0] + (g[above + x1] - g[above + x0]) * share[x];
					const b = g[below + x0] + (g[below + x1] - g[below + x0]) * share[x];
					sum[x] += w * (a + (b - a) * ty);
				}
				weight += w;
			}
			for (let x = 0; x < size; x++) {
				const v = (sum[x] / weight - 0.5) * 1.7 + 0.5;
				data[(y * size + x) * 4 + k] = (v < 0 ? 0 : v > 1 ? 1 : v) * 255;
			}
		}
	}
	const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.magFilter = THREE.LinearFilter;
	t.minFilter = THREE.LinearMipmapLinearFilter;
	t.generateMipmaps = true;
	t.anisotropy = 8;
	t.needsUpdate = true;
	return t;
}

// Made on the first use, not when the module loads.
let noise: THREE.DataTexture | undefined;
const noiseMap = () => (noise ??= noiseTexture());

// wear: chalk (pale bloom), mottle (tone unevenness), streak (dirt and rust running down), rust (spots),
// chip (flaked paint showing what is under it), bump (orange-peel and dents, metres), rough (variation).
const HEAD = /* glsl */ `
uniform sampler2D uNoise;
uniform float uChalk, uMottle, uStreak, uRust, uChip, uBump;
uniform vec3 uUnder;
uniform vec2 uFlakeLow;
float wearHeight;
float wearRough;
float wearBare;

vec4 tri(vec3 p, vec3 w, float s) {
  return texture2D(uNoise, p.zy * s) * w.x + texture2D(uNoise, p.xz * s + 0.37) * w.y + texture2D(uNoise, p.xy * s + 0.71) * w.z;
}
// Noise stretched downward: what runs down a wall.
float run(vec3 p, vec3 w, float across, float down) {
  float a = texture2D(uNoise, vec2(p.z * across, p.y * down)).a;
  float b = texture2D(uNoise, vec2(p.x * across + 0.19, p.y * down)).a;
  return (a * w.x + b * w.z) / max(w.x + w.z, 0.001);
}
`;

const PERTURB = /* glsl */ `
vec3 perturb(vec3 N, float h) {
  vec3 sx = dFdx(-vViewPosition);
  vec3 sy = dFdy(-vViewPosition);
  vec3 r1 = cross(sy, N);
  vec3 r2 = cross(N, sx);
  float det = dot(sx, r1);
  vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return normalize(abs(det) * N - grad);
}
`;

const WEAR = /* glsl */ `
  {
    vec3 p = vCraft;
    vec4 big = tri(p, w, 0.11);
    vec4 mid = tri(p, w, 0.47);
    vec4 fine = tri(p, w, 1.9);
    float wall = 1.0 - smoothstep(0.55, 0.93, abs(vCraftN.y));
    float light = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));

    diffuseColor.rgb *= 1.0 + uMottle * ((mid.r - 0.5) * 0.85 + (big.a - 0.5) * 0.7 + (fine.g - 0.5) * 0.22);

    float chalk = uChalk * smoothstep(0.42, 0.82, big.r * 0.6 + mid.a * 0.4);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(light * 0.6 + 0.2) * vec3(1.12, 0.93, 0.86), chalk * 0.45);

    float streaks = smoothstep(0.55, 0.9, run(p, w, 1.7, 0.075)) * (0.35 + big.g);
    float pale = smoothstep(0.62, 0.92, run(p, w, 3.1, 0.11));
    vec3 grime = light > 0.25 ? vec3(0.23, 0.13, 0.06) : vec3(0.05, 0.022, 0.012);
    diffuseColor.rgb = mix(diffuseColor.rgb, grime, clamp(streaks * uStreak * wall, 0.0, 0.75));
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.45 + 0.02, pale * uStreak * wall * 0.35 * (1.0 - step(0.25, light)));

    float patchy = smoothstep(0.5, 0.78, big.a * 0.6 + mid.a * 0.4);
    float spot = smoothstep(0.76, 0.93, mid.b * 0.62 + fine.a * 0.38) * uRust * (0.25 + patchy);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.072, 0.022) * (0.55 + fine.g), spot);

    // Flakes gather below the height a part declares, and on the rim of each blotch.
    float low = 1.0 - smoothstep(uFlakeLow.x, uFlakeLow.y, p.y);
    float flake = tri(p, w, uChip > 0.5 ? 0.55 : 0.83).b * 0.72 + fine.a * 0.28;
    float where = uChip * (uChip > 0.5 ? mix(0.45, 1.25, low) * smoothstep(0.28, 0.55, big.a) : patchy * 0.7);
    float chip = smoothstep(0.83 - 0.2 * where, 0.845 - 0.2 * where, flake) * step(0.02, where);
    float halo = smoothstep(0.76 - 0.2 * where, 0.84 - 0.2 * where, flake) * step(0.02, where) * (1.0 - chip);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.17, 0.07), halo * 0.55 * min(where * 2.0, 1.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, uUnder * (0.6 + fine.g), chip);
    wearBare = chip;

    wearRough = (mid.g - 0.5) * 0.3 + chalk * 0.25 + spot * 0.3 + chip * 0.2 - pale * 0.12;
    wearHeight = uBump * ((fine.r - 0.5) * 0.9 + (mid.r - 0.5) * 2.2 + (fine.g - 0.5) * 0.25) - chip * 0.0016;
  }
`;

const SCHEME_HEAD = /* glsl */ `
uniform float uBands[BAND_COUNT];
uniform vec2 uKink[KINK_COUNT];
uniform float uKinkPort, uHalfBand, uWaterline, uRadius, uRivetPitch, uStemPitch;
uniform vec3 uBelow, uAbove, uBandBelow, uBandAbove;
uniform vec4 uRuns[RUN_COUNT];
uniform float uSeams[SEAM_COUNT], uGirth[GIRTH_COUNT], uStems[STEM_COUNT];

float rivets(float along, float off, float pitch) {
  float u = (fract(along / pitch) - 0.5) * pitch;
  float d = length(vec2(u, abs(off) - 0.032));
  return 1.0 - smoothstep(0.011, 0.019, d);
}
`;

// The paint scheme, with the hand-painted edge: the line wanders by a centimetre or two and the pale coat lets a
// little of the coat beneath through.
const SCHEME_PAINT = /* glsl */ `
  {
    vec4 wob = tri(vCraft, w, 0.9);
    float jitter = (wob.g - 0.5) * 0.016 + (wob.r - 0.5) * 0.022;
    float soft = max(fwidth(vCraft.x), 0.004);
    float kx = uKinkPort;
    if (vCraft.z >= 0.0) {
      kx = uKink[0].y;
      for (int i = 1; i < KINK_COUNT; i++) {
        float t = clamp((vCraft.y - uKink[i - 1].x) / (uKink[i].x - uKink[i - 1].x), 0.0, 1.0);
        if (t > 0.0) kx = mix(uKink[i - 1].y, uKink[i].y, t);
      }
    }
    float dist = abs(vCraft.x + jitter - kx);
    for (int i = 0; i < BAND_COUNT; i++) dist = min(dist, abs(vCraft.x + jitter - uBands[i]));
    float band = 1.0 - smoothstep(uHalfBand - soft, uHalfBand + soft, dist);
    float upper = smoothstep(-soft, soft, vCraft.y - uWaterline + jitter * 0.7);
    vec3 base = mix(uBelow, uAbove, upper);
    vec3 stripe = mix(uBandBelow, uBandAbove, upper);
    float thin = smoothstep(0.55, 0.85, run(vCraft, w, 2.9, 0.22)) * 0.26;
    diffuseColor.rgb = mix(base, mix(stripe, base, thin), band);
    paintLight = max(upper * (1.0 - band), band * (1.0 - upper));
  }
`;

// Rust weeping below the fittings and along the seams the file declares; rivet rows beside seams and joints.
const SCHEME_WEEP = /* glsl */ `
  {
    vec3 p = vCraft;
    float ragged = tri(p, w, 2.3).g;
    float weep = 0.0;
    for (int i = 0; i < RUN_COUNT; i++) {
      vec4 r = uRuns[i];
      if (r.z * p.z < 0.0) continue;
      float d = r.y - p.y;
      if (d < 0.0 || d > r.w) continue;
      float wide = 0.035 + 0.05 * ragged + d * 0.03;
      float across = abs(p.x - r.x + (ragged - 0.5) * 0.09);
      weep = max(weep, (1.0 - smoothstep(wide * 0.3, wide, across)) * pow(1.0 - d / r.w, 1.4));
    }
    float seamDrip = smoothstep(0.55, 0.8, run(p, w, 3.7, 0.02));
    for (int i = 0; i < SEAM_COUNT; i++) {
      float d = uSeams[i] - p.y;
      if (d > 0.0 && d < 0.6) weep = max(weep, seamDrip * (1.0 - d / 0.6) * 0.7);
    }
    float fromTop = uWaterline - p.y;
    if (fromTop > 0.0 && fromTop < 0.9) weep = max(weep, smoothstep(0.62, 0.85, run(p, w, 2.3, 0.03)) * (1.0 - fromTop / 0.9) * 0.6);
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.2, 0.065, 0.02), vec3(0.34, 0.14, 0.04), ragged), weep * (0.45 + 0.45 * paintLight));
    wearRough += weep * 0.2;

    float fade = 1.0 - smoothstep(0.012, 0.045, fwidth(p.x) + fwidth(p.y));
    float h = 0.0;
    float line = 0.0;
    for (int i = 0; i < SEAM_COUNT; i++) {
      float off = p.y - uSeams[i];
      h = max(h, rivets(p.x, off, uRivetPitch));
      line = max(line, 1.0 - smoothstep(0.004, 0.012, abs(off)));
    }
    float around = atan(p.z, p.y) * uRadius;
    for (int i = 0; i < GIRTH_COUNT; i++) {
      float off = abs(p.x - uGirth[i]);
      h = max(h, rivets(around, off, uRivetPitch));
      line = max(line, 1.0 - smoothstep(0.004, 0.012, off));
    }
    for (int i = 0; i < STEM_COUNT; i++) h = max(h, rivets(p.y, abs(p.x - uStems[i]), uStemPitch));
    wearHeight += (h * 0.009 - line * 0.006) * fade;
    // Rivet heads catch the light; the seam between plates holds the shade.
    diffuseColor.rgb *= 1.0 - (line * 0.42 - h * 0.22) * mix(0.4, 1.0, fade);

    // Rust freckles just above the paint line.
    float edgeBand = smoothstep(0.02, 0.07, p.y - uWaterline) * (1.0 - smoothstep(0.12, 0.3, p.y - uWaterline));
    float freckle = smoothstep(0.62, 0.8, tri(p, w, 1.4).b) * edgeBand * smoothstep(0.35, 0.65, tri(p, w, 0.23).a);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.22, 0.08, 0.025) * (0.6 + ragged), freckle);
  }
`;

const WEIGHTS = 'vec3 w = pow(abs(normalize(vCraftN)), vec3(4.0));\n w /= (w.x + w.y + w.z);';
const HEIGHT_RANGE = 0.024;

function wearUniforms(f: Finish, part?: ScenePart): Record<string, THREE.IUniform> {
	const low = part?.features?.flakes_below_y ?? [-1e6, -1e6 + 1];
	return {
		uNoise: { value: noiseMap() },
		uChalk: { value: f.chalk },
		uMottle: { value: f.mottle },
		uStreak: { value: f.streak },
		uRust: { value: f.rust },
		uChip: { value: f.chip },
		uBump: { value: f.bump },
		uUnder: { value: new THREE.Color(f.under) },
		uFlakeLow: { value: new THREE.Vector2(low[0], low[1]) }
	};
}

// What the baked shader is anchored to: the scheme's stations and the features the parts declare.
function schemeUniforms(data: SceneData, scheme: PaintScheme) {
	const runs: THREE.Vector4[] = [];
	const seams: number[] = [];
	const girth: number[] = [];
	const stems: number[] = [];
	for (const part of data.parts) {
		const f = part.features;
		if (!f) continue;
		seams.push(...(f.seams_y ?? []));
		girth.push(...(f.girth_x ?? []));
		stems.push(...(f.stem_x ?? []));
		for (const run of f.weeps?.runs ?? [])
			runs.push(new THREE.Vector4(run[0], run[1], run[2], run[3]));
		if (f.weeps?.length !== undefined)
			for (const at of part.at ?? [])
				runs.push(new THREE.Vector4(at[0], at[1], Math.sign(at[2]), f.weeps.length));
	}
	const colour = (c: string) => ({ value: new THREE.Color(c) });
	const some = <T>(list: T[], none: T) => (list.length ? list : [none]);
	return {
		uBands: { value: scheme.bands_x },
		uKink: {
			value: scheme.kinked_band.starboard_path_y_x.map(([y, x]) => new THREE.Vector2(y, x))
		},
		uKinkPort: { value: scheme.kinked_band.port_x },
		uHalfBand: { value: scheme.band_width / 2 },
		uWaterline: { value: scheme.waterline_y },
		uRadius: { value: scheme.radius },
		uRivetPitch: { value: scheme.rivet_pitch },
		uStemPitch: { value: scheme.stem_rivet_pitch },
		uBelow: colour(scheme.colours.below),
		uAbove: colour(scheme.colours.above),
		uBandBelow: colour(scheme.colours.band_below),
		uBandAbove: colour(scheme.colours.band_above),
		uRuns: { value: some(runs, new THREE.Vector4(0, -1e6, 0, 0)) },
		uSeams: { value: some(seams, -1e6) },
		uGirth: { value: some(girth, -1e6) },
		uStems: { value: some(stems, -1e6) }
	};
}

// Draws the parts of a scheme into its own unwrapped square: x along, the angle round the x axis across.
function bake(
	renderer: THREE.WebGLRenderer,
	data: SceneData,
	scheme: PaintScheme,
	finish: Finish,
	geometries: THREE.BufferGeometry[],
	small: boolean
): { maps: Maps; dispose: () => void } {
	const [width, height] = small ? [2048, 1024] : [4096, 2048];
	const uniforms: Record<string, THREE.IUniform> = {
		...wearUniforms(finish),
		...schemeUniforms(data, scheme),
		uShift: { value: 0 },
		uColour: { value: new THREE.Color(finish.color) }
	};
	const defines = {
		BAND_COUNT: uniforms.uBands.value.length,
		KINK_COUNT: uniforms.uKink.value.length,
		RUN_COUNT: uniforms.uRuns.value.length,
		SEAM_COUNT: uniforms.uSeams.value.length,
		GIRTH_COUNT: uniforms.uGirth.value.length,
		STEM_COUNT: uniforms.uStems.value.length
	};
	const material = (extra: Record<string, string>) =>
		new THREE.ShaderMaterial({
			side: THREE.DoubleSide,
			depthTest: false,
			depthWrite: false,
			uniforms,
			defines: { ...defines, ...extra },
			vertexShader: `attribute vec2 aBake; uniform float uShift; varying vec3 vCraft; varying vec3 vCraftN;
      void main() { vCraft = position; vCraftN = normal; gl_Position = vec4(aBake.x * 2.0 - 1.0, (aBake.y + uShift) * 2.0 - 1.0, 0.0, 1.0); }`,
			fragmentShader: `varying vec3 vCraft; varying vec3 vCraftN; uniform vec3 uColour;
      ${HEAD}
      ${SCHEME_HEAD}
      void main() {
        ${WEIGHTS}
        vec4 diffuseColor = vec4(uColour, 1.0);
        float paintLight = 0.0;
        ${SCHEME_PAINT}
        ${WEAR}
        ${SCHEME_WEEP}
        #ifdef DATA
          gl_FragColor = vec4(wearRough + 0.5, wearHeight / ${HEIGHT_RANGE} + 0.5, wearBare, 1.0);
        #else
          gl_FragColor = vec4(pow(max(diffuseColor.rgb, 0.0), vec3(1.0 / 2.2)), 1.0);
        #endif
      }`
		});
	const scene = new THREE.Scene();
	for (const geometry of geometries) {
		const mesh = new THREE.Mesh(geometry);
		mesh.frustumCulled = false;
		scene.add(mesh);
	}
	const camera = new THREE.Camera();
	const targets: THREE.WebGLRenderTarget[] = [];
	const draw = (extra: Record<string, string>) => {
		const target = new THREE.WebGLRenderTarget(width, height, {
			depthBuffer: false,
			generateMipmaps: true,
			minFilter: THREE.LinearMipmapLinearFilter,
			magFilter: THREE.LinearFilter,
			anisotropy: 8
		});
		target.texture.wrapT = THREE.RepeatWrapping;
		targets.push(target);
		const m = material(extra);
		for (const mesh of scene.children as THREE.Mesh[]) mesh.material = m;
		renderer.setRenderTarget(target);
		renderer.clear();
		renderer.autoClear = false;
		for (const shift of [0, -1]) {
			uniforms.uShift.value = shift;
			renderer.render(scene, camera);
		}
		renderer.autoClear = true;
		renderer.setRenderTarget(null);
		m.dispose();
		return target.texture;
	};
	const maps = { albedo: draw({}), data: draw({ DATA: '' }) };
	return { maps, dispose: () => targets.forEach((target) => target.dispose()) };
}

function inject(
	material: THREE.MeshStandardMaterial,
	uniforms: Record<string, THREE.IUniform>,
	band: boolean
) {
	material.defines = { ...material.defines };
	if (band) material.defines.PAINT_BAND = '';
	material.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, uniforms);
		shader.vertexShader = shader.vertexShader
			.replace(
				'#include <common>',
				'#include <common>\nattribute vec3 aCraft;\nvarying vec3 vCraft;\nvarying vec3 vCraftN;'
			)
			.replace(
				'#include <begin_vertex>',
				'#include <begin_vertex>\nvCraft = aCraft;\nvCraftN = normal;'
			);
		shader.fragmentShader = shader.fragmentShader
			.replace(
				'#include <common>',
				`#include <common>\nvarying vec3 vCraft;\nvarying vec3 vCraftN;\n${HEAD}\n${PERTURB}
        #ifdef PAINT_BAND\nuniform vec2 uZone;\nuniform vec3 uZoneColour;\n#endif`
			)
			.replace(
				'#include <color_fragment>',
				`#include <color_fragment>
        ${WEIGHTS}
        #ifdef PAINT_BAND
        {
          float h = vCraft.y + (tri(vCraft, w, 1.3).g - 0.5) * 0.022;
          float soft = max(fwidth(vCraft.y), 0.003);
          diffuseColor.rgb = mix(diffuseColor.rgb, uZoneColour, smoothstep(-soft, soft, h - uZone.x) * (1.0 - smoothstep(-soft, soft, h - uZone.y)));
        }
        #endif
        ${WEAR}`
			)
			.replace(
				'#include <roughnessmap_fragment>',
				'#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + wearRough, 0.04, 1.0);'
			)
			.replace(
				'#include <metalnessmap_fragment>',
				'#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.45, wearBare);'
			)
			.replace(
				'#include <normal_fragment_maps>',
				'#include <normal_fragment_maps>\nnormal = perturb(normal, wearHeight);'
			);
	};
}

function injectBaked(material: THREE.MeshStandardMaterial, maps: Maps, finish: Finish) {
	material.customProgramCacheKey = () => 'baked';
	material.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, {
			uAlbedo: { value: maps.albedo },
			uData: { value: maps.data },
			uInside: { value: new THREE.Color(finish.inside_colour ?? finish.color) }
		});
		shader.vertexShader = shader.vertexShader
			.replace('#include <common>', '#include <common>\nattribute vec2 aBake;\nvarying vec2 vBake;')
			.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBake = aBake;');
		shader.fragmentShader = shader.fragmentShader
			.replace(
				'#include <common>',
				`#include <common>\nuniform sampler2D uAlbedo, uData;\nuniform vec3 uInside;\nvarying vec2 vBake;\n${PERTURB}`
			)
			.replace(
				'#include <color_fragment>',
				`#include <color_fragment>
        vec4 wear = texture2D(uData, vBake);
        diffuseColor.rgb = pow(texture2D(uAlbedo, vBake).rgb, vec3(2.2));
        if (!gl_FrontFacing) diffuseColor.rgb = uInside;`
			)
			.replace(
				'#include <roughnessmap_fragment>',
				'#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + wear.r - 0.5, 0.04, 1.0);'
			)
			.replace(
				'#include <metalnessmap_fragment>',
				'#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.45, wear.b);'
			)
			.replace(
				'#include <normal_fragment_maps>',
				`#include <normal_fragment_maps>\nnormal = perturb(normal, (wear.g - 0.5) * ${HEIGHT_RANGE});`
			);
	};
}

// `planes` cuts open the parts that name one, in a view that shows a section.
export function createMaterials(data: SceneData, planes?: Record<string, THREE.Plane>) {
	const cache = new Map<string, THREE.MeshStandardMaterial>();
	const maps = new Map<string, Maps>();
	const release: (() => void)[] = [];

	/** `state` is '', 'highlight', 'ghost' or a confidence word. `name` overrides the part's own finish. */
	function get(part: ScenePart, state: State = '', name = part.finish) {
		const f = data.finishes[name];
		const colour = f.list_coloured && part.colour ? data.colours[part.colour] : f.color;
		const band = part.features?.paint_band;
		const flakes = part.features?.flakes_below_y;
		const cut = planes && part.cut ? part.cut : '';
		const key = `${name}|${colour}|${state}|${band ? part.id : ''}|${flakes ?? ''}|${cut}`;
		const held = cache.get(key);
		if (held) return held;
		const tinted =
			state && state !== 'highlight' && state !== 'ghost' ? CONFIDENCE_COLOURS[state] : null;
		const base = {
			color: tinted ?? colour,
			roughness: f.roughness,
			metalness: f.metalness,
			side: THREE.DoubleSide
		};
		const material = f.physical
			? new THREE.MeshPhysicalMaterial({ ...base, ...f.physical })
			: new THREE.MeshStandardMaterial(base);
		if (tinted) {
			material.roughness = 0.8;
			material.metalness = 0;
		} else if (f.scheme && maps.has(f.scheme)) {
			injectBaked(material, maps.get(f.scheme)!, f);
		} else {
			const uniforms = wearUniforms(f, part);
			if (band && part.position) {
				const y = part.position[1];
				uniforms.uZone = { value: new THREE.Vector2(y + band.from, y + band.to) };
				uniforms.uZoneColour = { value: new THREE.Color(band.colour) };
			}
			inject(material, uniforms, !!band);
		}
		if (f.see_through) {
			const { opacity, writes_depth } = f.see_through;
			Object.assign(material, { transparent: true, opacity, depthWrite: writes_depth });
		}
		if (state === 'highlight')
			Object.assign(material, { emissive: new THREE.Color('#e8a33a'), emissiveIntensity: 0.32 });
		if (state === 'ghost')
			Object.assign(material, { transparent: true, opacity: 0.13, depthWrite: false });
		if (cut) material.clippingPlanes = [planes![cut]];
		cache.set(key, material);
		return material;
	}

	return {
		get,
		bake(
			renderer: THREE.WebGLRenderer,
			scheme: string,
			geometries: THREE.BufferGeometry[],
			small: boolean
		) {
			const finish = Object.values(data.finishes).find((f) => f.scheme === scheme);
			if (!finish) return;
			const made = bake(renderer, data, data.paint_schemes![scheme], finish, geometries, small);
			maps.set(scheme, made.maps);
			release.push(made.dispose);
		},
		dispose() {
			for (const material of cache.values()) material.dispose();
			for (const dispose of release) dispose();
			noise?.dispose();
			noise = undefined;
		}
	};
}
