// How the scene's key animals are made: a body lofted through measured sections, fins as thin sheets,
// a skin painted in code, a material that bends the animal as it swims, and two levels of detail.
//
// Every animal is one unit long, its nose at +x = 0.5 and its tail at -0.5, y up, z to its left or
// right. The caller scales it to its size and puts the materials under the water's rule.
import * as THREE from './lent.ts';

export interface Section {
	x: number;
	// The outline seen from the side: the back and the belly at this x.
	top: number;
	bottom: number;
	// Half the width across.
	half: number;
	// The superellipse power of the cross section: 2 is an ellipse, more is squarer, less is keeled.
	n?: number;
	// The same for the lower half, where it differs: a flat underside or a flat top of a jaw.
	under?: number;
}

// Smooth between the given points and never past them (Fritsch and Carlson).
export function monotone(xs: number[], ys: number[]): (x: number) => number {
	const last = xs.length - 1;
	const step = xs.slice(1).map((x, i) => x - xs[i]);
	const rise = step.map((h, i) => (ys[i + 1] - ys[i]) / h);
	const slope = xs.map((_, i) => {
		if (i === 0) return rise[0];
		if (i === last) return rise[last - 1];
		if (rise[i - 1] * rise[i] <= 0) return 0;
		const a = 2 * step[i] + step[i - 1];
		const b = step[i] + 2 * step[i - 1];
		return (a + b) / (a / rise[i - 1] + b / rise[i]);
	});
	return (x) => {
		let k = 0;
		while (k < last - 1 && x > xs[k + 1]) k++;
		const h = step[k];
		const t = THREE.MathUtils.clamp((x - xs[k]) / h, 0, 1);
		const [t2, t3] = [t * t, t * t * t];
		return (
			(2 * t3 - 3 * t2 + 1) * ys[k] +
			(t3 - 2 * t2 + t) * h * slope[k] +
			(-2 * t3 + 3 * t2) * ys[k + 1] +
			(t3 - t2) * h * slope[k + 1]
		);
	};
}

// A closed, smooth body through the sections, which run from the tail to the nose. `along` is a number
// of rings or the x of each. u runs with x (x + 0.5), v from the back (0) to the belly (1), alike on
// both sides.
export function loft(
	sections: Section[],
	{ along, around }: { along: number | number[]; around: number }
): THREE.BufferGeometry {
	const xs = sections.map((s) => s.x);
	const of = (pick: (s: Section) => number) => monotone(xs, sections.map(pick));
	const top = of((s) => s.top);
	const bottom = of((s) => s.bottom);
	const half = of((s) => s.half);
	const power = of((s) => s.n ?? 2);
	const low = of((s) => s.under ?? s.n ?? 2);
	const at = Array.isArray(along)
		? along
		: Array.from(
				{ length: along + 1 },
				(_, i) => xs[0] + ((xs[xs.length - 1] - xs[0]) * i) / along
			);
	const position: number[] = [];
	const uv: number[] = [];
	const index: number[] = [];
	const bent = (c: number, e: number) => Math.sign(c) * Math.abs(c) ** e;
	for (const x of at) {
		const [a, b, w] = [top(x), bottom(x), Math.max(0, half(x))];
		for (let j = 0; j < around; j++) {
			const turn = (j / around) * Math.PI * 2;
			const e = 2 / (Math.cos(turn) < 0 ? low(x) : power(x));
			position.push(x, (a + b) / 2 + ((a - b) / 2) * bent(Math.cos(turn), e));
			position.push(w * bent(Math.sin(turn), e));
			const share = (j / around) * 2;
			uv.push(x + 0.5, share <= 1 ? share : 2 - share);
		}
	}
	for (let i = 0; i < at.length - 1; i++) {
		for (let j = 0; j < around; j++) {
			const a = i * around + j;
			const a1 = i * around + ((j + 1) % around);
			index.push(a, a1, a + around, a1, a1 + around, a + around);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
	g.setIndex(index);
	g.computeVertexNormals();
	return g;
}

// A thin sheet from its root line to its free edge: a fin, a gill cover, a flap. u runs along the
// root, v from the root (0) to the edge (1); rays and torn edges are painted on it.
export function sheet(
	root: THREE.Vector3[],
	edge: THREE.Vector3[],
	along: number,
	rows: number
): THREE.BufferGeometry {
	// Straight from point to point, by length: a fin's corners stay corners.
	const line = (points: THREE.Vector3[]) => {
		const run = [0];
		for (let i = 1; i < points.length; i++) {
			run.push(run[i - 1] + points[i].distanceTo(points[i - 1]));
		}
		return (t: number) => {
			const goal = t * run[run.length - 1];
			let k = 1;
			while (k < points.length - 1 && run[k] < goal) k++;
			if (points.length === 1) return points[0].clone();
			const share = run[k] > run[k - 1] ? (goal - run[k - 1]) / (run[k] - run[k - 1]) : 0;
			return points[k - 1].clone().lerp(points[k], THREE.MathUtils.clamp(share, 0, 1));
		};
	};
	const [from, to] = [line(root), line(edge)];
	const position: number[] = [];
	const uv: number[] = [];
	const index: number[] = [];
	for (let i = 0; i <= along; i++) {
		const [a, b] = [from(i / along), to(i / along)];
		for (let j = 0; j <= rows; j++) {
			position.push(...a.clone().lerp(b, j / rows));
			uv.push(i / along, j / rows);
		}
	}
	for (let i = 0; i < along; i++) {
		for (let j = 0; j < rows; j++) {
			const a = i * (rows + 1) + j;
			const b = a + rows + 1;
			index.push(a, b, a + 1, a + 1, b, b + 1);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
	g.setIndex(index);
	g.computeVertexNormals();
	return g;
}

// A small picture of our own, painted by a function of (u, v): sRGB colour and a fourth value, all 0 to
// 1. On a skin the fourth is how much it mirrors the water round it; on a see-through sheet, how
// much of it is there.
export function paintTexture(
	width: number,
	height: number,
	colour: (u: number, v: number) => readonly [number, number, number, number]
): THREE.DataTexture {
	const data = new Uint8Array(width * height * 4);
	// A short run at a time, so that whoever paints later can stop between two.
	function* rows() {
		for (let j = 0; j < height; j++) {
			for (let i = 0; i < width; i++) {
				if (i && !(i % 128)) yield;
				const c = colour((i + 0.5) / width, (j + 0.5) / height);
				for (let k = 0; k < 4; k++) {
					data[(j * width + i) * 4 + k] = Math.round(THREE.MathUtils.clamp(c[k], 0, 1) * 255);
				}
			}
			yield;
		}
	}
	const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.magFilter = THREE.LinearFilter;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.generateMipmaps = true;
	texture.anisotropy = 4;
	const finish = function* () {
		yield* rows();
		texture.needsUpdate = true;
	};
	if (putOff) unpainted.push(finish());
	else {
		const work = finish();
		while (!work.next().done);
	}
	return texture;
}

// Pictures asked for but not yet painted. They stay here until someone paints them, whoever asked: an
// animal's skin that was made once is shared by all who come after.
const unpainted: Generator<void>[] = [];
let putOff = false;

/** What `make` returns, its pictures left blank for `painting` to fill. */
export function paintLater<T>(make: () => T): T {
	putOff = true;
	try {
		return make();
	} finally {
		putOff = false;
	}
}

/** Paints what was put off, a short run at a step. */
export function* painting() {
	while (unpainted.length) {
		const step = unpainted[0].next();
		if (step.done) unpainted.shift();
		else yield;
	}
}

// What moves an animal, set by its owner before a frame. The bend runs from `uFrom` to the tail as a
// wave; the head ahead of `uPivot` turns sideways by `uTurn`; points weighted by the attribute `gape`
// swing down about `uHinge` by `uGape`. The attribute `beastPhase` sets one of a school apart.
export function swim(time: { value: number } = { value: 0 }) {
	return {
		uTime: time,
		uRate: { value: 0 },
		uPhase: { value: 0 },
		uAmp: { value: 0 },
		uWaves: { value: 6 },
		uFrom: { value: 0.2 },
		uTurn: { value: 0 },
		uPivot: { value: 0.2 },
		uGape: { value: 0 },
		uHinge: { value: new THREE.Vector2() }
	};
}

export type Swim = ReturnType<typeof swim>;

const MOVE_HEAD = `#include <common>
uniform float uTime, uRate, uPhase, uAmp, uWaves, uFrom, uTurn, uPivot, uGape;
uniform vec2 uHinge;
attribute float gape;
attribute float beastPhase;
mat2 beastSpin(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }`;

const MOVE_NORMAL = `#include <beginnormal_vertex>
{
  float open = -uGape * gape;
  objectNormal.xy = beastSpin(open) * objectNormal.xy;
  float yaw = uTurn * smoothstep(uPivot, uPivot + 0.2, position.x);
  objectNormal.xz = beastSpin(yaw) * objectNormal.xz;
  float back = clamp((uFrom - position.x) / (uFrom + 0.5), 0.0, 1.0);
  float at = uTime * uRate + uPhase + beastPhase - position.x * uWaves;
  float slope = -uAmp * (back * back * cos(at) * uWaves + 2.0 * back * sin(at) / (uFrom + 0.5));
  objectNormal.x -= slope * objectNormal.z;
  objectNormal = normalize(objectNormal);
}`;

const MOVE_POINT = `#include <begin_vertex>
{
  transformed.xy = uHinge + beastSpin(-uGape * gape) * (transformed.xy - uHinge);
  float yaw = uTurn * smoothstep(uPivot, uPivot + 0.2, position.x);
  transformed.xz = vec2(uPivot, 0.0) + beastSpin(yaw) * (transformed.xz - vec2(uPivot, 0.0));
  float back = clamp((uFrom - position.x) / (uFrom + 0.5), 0.0, 1.0);
  float at = uTime * uRate + uPhase + beastPhase - position.x * uWaves;
  transformed.z += uAmp * back * back * sin(at);
}`;

// The water round the animal as its flank mirrors it: lighter above than below, as the sky is drawn,
// with the bright surface drawn out into a soft band along the upper side. Over it, single scales
// each tilted a little their own way catch the light from above, and others as he turns.
const MIRROR = `#include <emissivemap_fragment>
totalEmissiveRadiance = diffuseColor.rgb * uGlow;
#if defined(USE_FOG) && defined(USE_MAP)
{
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.05, 1.0, 0.95) * uBelly * smoothstep(0.24, 0.38, abs(vMapUv.y - 0.5));
  float silver = sampledDiffuseColor.a * uMirror;
  vec3 eye = normalize(vViewPosition);
  vec3 away = inverseTransformDirection(reflect(-eye, normal), viewMatrix);
  float up = max(away.y, 0.0);
  vec3 sea = fogColor * (away.y > 0.0 ? 1.0 + pow(up, 1.3) * 2.6 : 1.0 - pow(-away.y, 0.7) * 0.72);
  float rim = pow(1.0 - abs(dot(normal, eye)), 3.0);
  float band = exp(-pow((away.y - 0.45) * 3.2, 2.0));
  sea += (fogColor * 1.6 + vec3(0.05, 0.07, 0.08)) * band;
  totalEmissiveRadiance += silver * sea * mix(diffuseColor.rgb * 2.1, vec3(1.0), rim);
  // A mirror has little colour of its own, and what it has is the water's.
  vec3 hue = fogColor / max(max(fogColor.r, fogColor.g), max(fogColor.b, 0.001));
  diffuseColor.rgb *= (1.0 - 0.45 * silver) * mix(vec3(1.0), sqrt(hue), min(silver, 0.6));
  if (uGlint > 0.0) {
    // A lattice aslant over the skin, each cell with its own tilt.
    vec2 at = vMapUv * uScales;
    at = vec2(at.x + at.y, at.x - at.y);
    vec2 cell = floor(at);
    float within = 1.0 - smoothstep(0.2, 0.5, length(at - cell - 0.5));
    vec2 tilt = fract(sin(vec2(dot(cell, vec2(12.9898, 78.233)), dot(cell, vec2(39.3468, 11.135)))) * 43758.5453) - 0.5;
    vec3 own = normalize(normal + vec3(tilt * 1.1, 0.0));
    vec3 back = inverseTransformDirection(reflect(-eye, own), viewMatrix);
    float spark = pow(max(dot(back, normalize(vec3(0.15, 1.0, 0.25))), 0.0), 40.0);
    // They flash in a few patches, which come and go as he turns.
    float patches = smoothstep(0.15, 0.7, sin(vMapUv.x * 31.0 + away.x * 6.0) * sin(vMapUv.x * 13.0 + 1.7 - away.z * 4.0));
    float plate = 1.0 - smoothstep(uGlintTo - 0.06, uGlintTo, vMapUv.x);
    totalEmissiveRadiance += uGlint * patches * plate * within * smoothstep(0.25, 0.7, sampledDiffuseColor.a) * spark * (fogColor * 3.0 + vec3(0.35, 0.42, 0.45));
  }
}
#endif`;

export function hide({
	map,
	swim: moves,
	mirror = 0,
	glint = 0,
	scales = [120, 24],
	glintTo = 1,
	belly = 0,
	rough = 0.55,
	metal = 0.1,
	glow = 0.04,
	see = false
}: {
	map: THREE.Texture;
	swim: Swim;
	mirror?: number;
	// How brightly single scales flash, and how many there are along u and v.
	glint?: number;
	scales?: [number, number];
	// No flashing scales beyond this u: a head is smooth plate.
	glintTo?: number;
	// The lower flank's own white, on a map whose v has the back at 0.5 and the belly at 0 and 1.
	belly?: number;
	rough?: number;
	metal?: number;
	glow?: number;
	// A thin sheet the light comes through: the map's fourth value is its cover.
	see?: boolean;
}): THREE.MeshStandardMaterial {
	const material = new THREE.MeshStandardMaterial({
		map,
		roughness: rough,
		metalness: metal,
		side: THREE.DoubleSide,
		transparent: see,
		depthWrite: !see,
		alphaTest: see ? 0.04 : 0
	});
	material.customProgramCacheKey = () => `beast|${see}`;
	const own = {
		uMirror: { value: see ? 0 : mirror },
		uGlow: { value: glow },
		uGlint: { value: see ? 0 : glint },
		uScales: { value: new THREE.Vector2(...scales) },
		uGlintTo: { value: glintTo },
		uBelly: { value: belly }
	};
	material.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, moves, own);
		shader.vertexShader = shader.vertexShader
			.replace('#include <common>', MOVE_HEAD)
			.replace('#include <beginnormal_vertex>', MOVE_NORMAL)
			.replace('#include <begin_vertex>', MOVE_POINT);
		shader.fragmentShader = shader.fragmentShader
			.replace(
				'#include <common>',
				'#include <common>\nuniform float uMirror, uGlow, uGlint, uGlintTo, uBelly;\nuniform vec2 uScales;'
			)
			.replace('#include <emissivemap_fragment>', MIRROR);
	};
	return material;
}

// The near model, and past `at` metres the far one. The swap holds a little, so it does not flicker.
export function levels(near: THREE.Object3D, far: THREE.Object3D, at: number): THREE.LOD {
	const both = new THREE.LOD();
	both.addLevel(near, 0);
	both.addLevel(far, at, 0.08);
	return both;
}
