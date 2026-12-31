// Painted steel after about a year and a half at ten metres: a stained, furred skin that follows the steel,
// every edge, rivet line and porthole still readable. The paint is dull and uneven, chipped where it fails
// first, with small points of rust and short streaks under bolts and seams, and silt on what faces up. The
// life begins where the paint has gone: fine turf, pink crusts, white tube worms, lace, a few barnacles,
// and at the rims small hanging soft corals. All of it comes from one set of masks: how near a seam or a
// fitting is, how a face lies, how high it stands.
// The growth and the wear are our addition: in July 1963 the buildings had stood for weeks.
import * as THREE from './lent.ts';
import { mergeGeometries, buildCopies } from './lent.ts';
import type { SiteBuilding, SiteData, SitePart } from '#lib/site/types.ts';
import type { ShapedPart } from '../geometry.ts';
import { noise, seeded } from './noise.ts';
import { underwater } from './reef.ts';

type V = THREE.Vector3;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
// Made at each use: nothing of the engine is made as a file loads.
const upward = () => v(0, 1, 0);
type Lamps = SiteData['lights'];

// Parts where water, rust and first growth find a hold.
const SEAM =
	/seam|flange|rib|crown|skirt|band|rim|join|collar|bolt|rivet|frame|foot|leg-head|mount/;
// Parts that hands and fins rub, so that neither silt nor growth stays.
const WORN = /ladder|hatch|rail|walkway|door|winch/;
const SOURCE = /bolt|rivet|foot|collar|ladder|leg|lead|rail|cable|chain|shackle|sling/;

interface Point {
	at: V;
	// Which of the field's three it feeds: hold, rust, contact.
	channel: 0 | 1 | 2;
}

// Points over the surfaces of some triangles, about `dense` to the square metre.
function points(
	geometry: THREE.BufferGeometry,
	dense: number,
	random: () => number,
	each: (at: V, normal: V) => void
) {
	const P = geometry.attributes.position;
	const index = geometry.index;
	const n = index ? index.count : P.count;
	const [a, b, c] = [v(0, 0, 0), v(0, 0, 0), v(0, 0, 0)];
	for (let i = 0; i < n; i += 3) {
		[a, b, c].forEach((u, k) => u.fromBufferAttribute(P, index ? index.getX(i + k) : i + k));
		const normal = b.clone().sub(a).cross(c.clone().sub(a));
		const area = normal.length() / 2;
		if (!area) continue;
		normal.normalize();
		for (let k = area * dense; k > random(); k--) {
			const root = Math.sqrt(random());
			const share = random();
			each(
				a
					.clone()
					.multiplyScalar(1 - root)
					.addScaledVector(b, root * (1 - share))
					.addScaledVector(c, root * share),
				normal
			);
		}
	}
}

// The hard edges of a shape, as points along them: where paint breaks first. An edge is hard where its
// two faces turn more than 30° from each other, or where it has one face only. Worked here and not by
// the drawing library, so that a large shell can be left and taken up again.
function* edges(geometry: THREE.BufferGeometry, each: (at: V) => void) {
	const P = geometry.attributes.position;
	const index = geometry.index;
	const count = index ? index.count : P.count;
	const limit = Math.cos(THREE.MathUtils.degToRad(30));
	// Corners in the same place, to a tenth of a millimetre, are one corner.
	const places = new Map<string, number>();
	const open = new Map<string, { a: V; b: V; normal: V } | null>();
	const along = (a: V, b: V) => {
		for (let k = 0, n = Math.ceil(a.distanceTo(b) / 0.06); k <= n; k++) {
			each(a.clone().lerp(b, k / n));
		}
	};
	const corner = [v(0, 0, 0), v(0, 0, 0), v(0, 0, 0)];
	const triangle = new THREE.Triangle(...(corner as [V, V, V]));
	for (let i = 0; i < count; i += 3) {
		if (i && !(i % 600)) yield;
		const ids = corner.map((at, k) => {
			at.fromBufferAttribute(P, index ? index.getX(i + k) : i + k);
			const key = `${Math.round(at.x * 1e4)},${Math.round(at.y * 1e4)},${Math.round(at.z * 1e4)}`;
			let id = places.get(key);
			if (id === undefined) places.set(key, (id = places.size));
			return id;
		});
		if (ids[0] === ids[1] || ids[1] === ids[2] || ids[2] === ids[0]) continue;
		const normal = triangle.getNormal(v(0, 0, 0));
		for (let j = 0; j < 3; j++) {
			const next = (j + 1) % 3;
			const back = `${ids[next]}_${ids[j]}`;
			const met = open.get(back);
			if (met) {
				if (normal.dot(met.normal) <= limit) along(corner[j].clone(), corner[next].clone());
				open.set(back, null);
			} else if (!open.has(`${ids[j]}_${ids[next]}`)) {
				open.set(`${ids[j]}_${ids[next]}`, {
					a: corner[j].clone(),
					b: corner[next].clone(),
					normal
				});
			}
		}
	}
	let done = 0;
	for (const left of open.values()) {
		if (!(++done % 100)) yield;
		if (left) along(left.a, left.b);
	}
}

// How near each cube of a box is to a seam, a source of rust or a rubbed place, as a texture of three.
function* field(all: Point[], box: THREE.Box3, step: number) {
	const size = box
		.getSize(v(0, 0, 0))
		.divideScalar(step)
		.ceil();
	const [w, h, d] = [size.x, size.y, size.z];
	const data = new Uint8Array(w * h * d * 4);
	const reach = [0.17, 0.17, 0.4];
	let done = 0;
	for (const { at, channel } of all) {
		if (!(++done % 100)) yield;
		if (!box.containsPoint(at)) continue;
		const r = Math.ceil(reach[channel] / step);
		const x0 = Math.floor((at.x - box.min.x) / step);
		const y0 = Math.floor((at.y - box.min.y) / step);
		const z0 = Math.floor((at.z - box.min.z) / step);
		for (let z = Math.max(0, z0 - r); z <= Math.min(d - 1, z0 + r); z++) {
			for (let y = Math.max(0, y0 - r); y <= Math.min(h - 1, y0 + r); y++) {
				for (let x = Math.max(0, x0 - r); x <= Math.min(w - 1, x0 + r); x++) {
					const i = ((z * h + y) * w + x) * 4 + channel;
					const dx = box.min.x + (x + 0.5) * step - at.x;
					const dy = box.min.y + (y + 0.5) * step - at.y;
					const dz = box.min.z + (z + 0.5) * step - at.z;
					const far2 = dx * dx + dy * dy + dz * dz;
					// No root is taken where the cube is already marked nearer than this point can.
					const most = 1 - data[i] / 255;
					if (far2 >= reach[channel] * reach[channel] * most * most) continue;
					const value = 255 * (1 - Math.sqrt(far2) / reach[channel]);
					if (value > data[i]) data[i] = value;
				}
			}
		}
	}
	const texture = new THREE.Data3DTexture(data, w, h, d);
	texture.minFilter = texture.magFilter = THREE.LinearFilter;
	texture.unpackAlignment = 1;
	texture.needsUpdate = true;
	const span = v(w * step, h * step, d * step);
	return { texture, from: box.min.clone(), span };
}

type Field = ReturnType<typeof field> extends Generator<unknown, infer Made> ? Made : never;

// What a finish is, for the weather: paint, bare steel, lead, a dark matt fitting or a lit pane.
const KINDS = { paint: 0, steel: 1, lead: 2, dark: 3, pane: 4 } as const;
function kindOf(finish: string): number | undefined {
	if (/^(yellow|trim)/.test(finish)) return KINDS.paint;
	if (finish === 'steel') return KINDS.steel;
	if (finish === 'lead') return KINDS.lead;
	if (finish === 'dark') return KINDS.dark;
	if (finish === 'glass-lit') return KINDS.pane;
}

const GLSL = `
varying vec3 vWorn, vWornN;
uniform highp sampler3D uNear, uDeep;
uniform vec3 uNearFrom, uNearSpan, uDeepFrom, uDeepSpan;
uniform float uKind;
float wHash(vec3 p) { p = fract(p * 0.3183099 + 0.1) * 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float wNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(wHash(i), wHash(i + vec3(1,0,0)), f.x), mix(wHash(i + vec3(0,1,0)), wHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(wHash(i + vec3(0,0,1)), wHash(i + vec3(1,0,1)), f.x), mix(wHash(i + vec3(0,1,1)), wHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
vec3 wField(vec3 p) {
  bool deep = p.y < -16.0;
  vec3 at = deep ? (p - uDeepFrom) / uDeepSpan : (p - uNearFrom) / uNearSpan;
  if (any(lessThan(at, vec3(0.0))) || any(greaterThan(at, vec3(1.0)))) return vec3(0.0);
  return deep ? texture(uDeep, at).rgb : texture(uNear, at).rgb;
}
float wSkin, wChip, wRust, wSilt, wLive, wHigh, wTouch;
`;

const PAINT = `
{
  vec3 p = vWorn;
  vec3 n = normalize(vWornN);
  vec3 f = wField(p);
  float hold = f.r, contact = f.b;
  // Short streaks: what lies a little above runs down to here.
  float run = max(wField(p + vec3(0.0, 0.07, 0.0)).g, max(wField(p + vec3(0.0, 0.15, 0.0)).g * 0.75, wField(p + vec3(0.0, 0.25, 0.0)).g * 0.5));
  float n1 = wNoise(p * 1.1), n2 = wNoise(p * 4.3 + 7.0), n3 = wNoise(p * 17.0 + 3.0), n4 = wNoise(p * 55.0), n5 = wNoise(p * 140.0);
  float streak = wNoise(vec3(p.x * 22.0, p.y * 2.2, p.z * 22.0));
  float up = smoothstep(0.45, 0.95, n.y);
  float shade = smoothstep(0.15, -0.75, n.y);
  float foot = 1.0 - smoothstep(0.1, 0.8, p.y - (p.y < -16.0 ? -27.0 : -12.0));
  vec3 was = diffuseColor.rgb;
  vec3 col = was;
  float grey = dot(col, vec3(0.3, 0.55, 0.15));
  bool paint = uKind < 0.5, steel = uKind > 0.5 && uKind < 1.5, lead = uKind > 1.5 && uKind < 2.5;
  bool frame = uKind > 2.5 && uKind < 3.5, pane = uKind > 3.5;
  if (paint) {
    // A shade duller and uneven under a thin film; no plate quite like the next.
    col = mix(col, grey * vec3(1.05, 0.98, 0.55), 0.08 + 0.1 * smoothstep(0.35, 0.75, wNoise(p * 0.55)));
    col *= mix(vec3(1.0), vec3(0.87, 0.87, 0.72), clamp(smoothstep(0.55, 0.95, n1 * 0.6 + n2 * 0.4) * 0.3 + shade * 0.3, 0.0, 1.0));
    col *= 0.95 + 0.1 * wNoise(floor(p * 1.15) + 0.5);
  } else if (steel) {
    col = mix(col, vec3(0.13, 0.058, 0.018), 0.65);
  } else if (lead) {
    // Dull grey with a pale bloom.
    col = mix(col, vec3(0.2, 0.22, 0.22), 0.4);
    col = mix(col, vec3(0.42, 0.45, 0.43), smoothstep(0.45, 0.78, n2 * 0.6 + n3 * 0.4) * 0.7);
  } else if (frame) {
    col = mix(col, vec3(0.075, 0.07, 0.05), 0.7);
  }
  // Small chips at edges and bolts, primer round them, dark steel within.
  float knock = hold * 0.6 + contact * 0.5 + wNoise(p * 24.0) * 0.7 + n2 * 0.3 - 1.3;
  wChip = paint ? smoothstep(0.0, 0.04, knock) : 0.0;
  float bare = smoothstep(0.07, 0.12, knock);
  col = mix(col, mix(vec3(0.2, 0.08, 0.03), vec3(0.06, 0.04, 0.028), bare), wChip);
  // Rust: at bolts, joints and leg feet, darkest at the source, short soft runs under them.
  float source = smoothstep(0.62, 1.0, f.g + (n3 - 0.5) * 0.7) * smoothstep(0.45, 0.72, wNoise(p * 9.0 + 19.0));
  float runs = run * smoothstep(0.6, 0.84, streak) * (1.0 - up);
  wRust = clamp(source * 0.75 + runs * 0.8, 0.0, 1.0) * (paint ? 1.0 : steel ? 0.6 : 0.0);
  col = mix(col, mix(vec3(0.36, 0.18, 0.025), vec3(0.14, 0.06, 0.012), source * n4 + wChip * 0.5), wRust * 0.75);
  // Silt, a pale dusting on tops and ledges, none beneath; wiped where divers hold.
  wSilt = up * (1.0 - smoothstep(0.1, 0.55, contact)) * (0.2 + 0.45 * n2) * (pane ? 0.0 : frame ? 0.3 : 1.0);
  // Life takes seams, rivet lines, chips' rims and shaded corners first; little of it on the open plate.
  float want = hold * 0.62 + wChip * 0.15 + shade * 0.18 + foot * 0.2 + up * 0.14
    + (n1 - 0.5) * 0.38 + (n2 - 0.5) * 0.4 + (n3 - 0.5) * 0.3 - contact * 0.5;
  float living = pane ? 0.0 : frame ? 0.2 : paint ? 1.0 : 0.6;
  wLive = smoothstep(0.42, 0.72, want + (n4 - 0.5) * 0.2) * living;
  vec3 turf = mix(vec3(0.11, 0.105, 0.028), vec3(0.15, 0.095, 0.032), smoothstep(0.35, 0.7, wNoise(p * 2.6 + 31.0)));
  turf *= 0.65 + 0.55 * n4 + 0.35 * n5;
  col = mix(col, turf, wLive * (0.38 + 0.3 * n3));
  // The film round it, thinning out.
  col = mix(col, col * vec3(0.82, 0.85, 0.62), smoothstep(0.15, 0.55, want) * (1.0 - wLive) * 0.35 * living);
  col = mix(col, vec3(0.36, 0.31, 0.2), wSilt * (0.7 + 0.3 * n5));
  // Dusty rose crusts: spots of a few centimetres with thin ragged edges, gathered at seams and rims; from
  // far off their colour is lost in the wall's.
  float spot = wNoise(p * 27.0 + 13.0) + (n5 - 0.5) * 0.22 + (n4 - 0.5) * 0.16;
  float at = smoothstep(0.12, 0.45, hold) * smoothstep(0.2, 0.5, want) * living * (1.0 - up * 0.6);
  float near = 1.0 - smoothstep(4.0, 11.0, distance(cameraPosition, p));
  float pink = smoothstep(0.69, 0.73, spot) * at * (lead ? 0.3 : 1.0);
  col = mix(col, vec3(0.42, 0.25, 0.24) * (0.8 + 0.4 * n5), pink * (0.3 + 0.45 * near));
  // Lace and thin sponge crusts, small and dull, where it is shaded.
  float lace = smoothstep(0.73, 0.76, wNoise(p * 19.0 + 47.0) + (n4 - 0.5) * 0.16) * max(shade, hold * foot) * living;
  float holes = smoothstep(0.3, 0.55, wNoise(p * 90.0 + 2.0));
  vec3 crust = mix(vec3(0.34, 0.15, 0.035), vec3(0.34, 0.3, 0.2), step(0.5, wNoise(p * 2.0 + 9.0)));
  col = mix(col, crust, lace * (0.25 + 0.4 * holes) * (0.4 + 0.6 * near));
  // Tube worms: chalk white scribbles, more in shade.
  float curl = wNoise(p * 30.0 + vec3(wNoise(p * 14.0) * 2.0));
  float where = smoothstep(0.66, 0.78, wNoise(p * 6.0 + 83.0)) * smoothstep(0.2, 0.5, want + shade * 0.2) * living * (1.0 - up * 0.7);
  float worm = (1.0 - smoothstep(0.012, 0.035, abs(curl - 0.5))) * where;
  col = mix(col, vec3(0.6, 0.58, 0.48), worm * 0.7);
  // Pale specks.
  float speck = step(0.87, wNoise(p * 48.0 + 5.0)) * smoothstep(0.2, 0.5, want) * living;
  col = mix(col, vec3(0.55, 0.52, 0.42), speck * 0.6 * near);
  if (pane) col = mix(was, vec3(0.3, 0.34, 0.24), smoothstep(0.4, 0.95, hold + (n3 - 0.5) * 0.5) * 0.45);
  diffuseColor.rgb = col;
  // In the dusk the paint's own blue is all that shows on anything dark: rust, bare steel and what grows
  // give off a little of their own colour instead, and read brown.
  float warm = max(max(max(wChip, wRust), steel ? 1.0 : 0.0), min(1.0, wLive + pink + lace + worm));
  totalEmissiveRadiance = mix(totalEmissiveRadiance, col * 0.3, warm);
  wSkin = 1.0;
  wTouch = contact;
  // The relief: a bead along each seam, plates a little dented at their edges, blisters, the skin's fur,
  // and the worms' tubes standing on it.
  wHigh = (smoothstep(0.62, 0.95, hold) * 0.0045 - smoothstep(0.25, 0.6, hold) * n1 * 0.005
    + wChip * (0.002 * (1.0 - bare) - 0.0012 * bare) + wLive * (n3 * 0.004 + n4 * 0.003 + n5 * 0.0016)
    + wRust * n4 * 0.0015 + pink * 0.0012 + lace * holes * 0.0018 + worm * 0.0035 + speck * 0.0015 + (n1 - 0.5) * 0.004);
}
`;

const ROUGH = `
{
  float r = roughnessFactor;
  if (uKind < 3.5) {
    // Matt, with a few smoother places where hands have been.
    r = mix(r, 0.82, wSkin);
    r = mix(r, 0.5, smoothstep(0.2, 0.7, wTouch) * wSkin);
    r = mix(r, 0.97, max(wSilt, wLive));
    r = mix(r, 0.62, wChip * (1.0 - wRust));
  } else {
    r = mix(r, 0.55, wSkin);
  }
  roughnessFactor = r;
}
`;

const RELIEF = `
{
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
  float hx = dFdx(wHigh), hy = dFdy(wHigh);
  vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
  float det = dot(sx, r1);
  normal = normalize(abs(det) * normal - sign(det) * (hx * r1 + hy * r2));
}
`;

// Puts the weather on a material, over whatever wear it has of its own.
// A room held by air, as the site gives it: an axis in plan, from (x, z) to (x, z), how far the room
// reaches from it, its middle height and half its height, and the power of its cross-section's curve.
type Room = [number, number, number, number, number, number, number, number];

/**
 * Whether a face stands in a dry room: well inside it, or at or just past its wall and looking in. Steel there has
 * not stood in the sea.
 */
export function indoors(rooms: Room[], at: THREE.Vector3, normal: THREE.Vector3 | null) {
	return rooms.some(([ax, az, bx, bz, radius, y, half, power]) => {
		const [dx, dz] = [bx - ax, bz - az];
		const along = THREE.MathUtils.clamp(
			((at.x - ax) * dx + (at.z - az) * dz) / (dx * dx + dz * dz || 1),
			0,
			1
		);
		const [cx, cz] = [ax + dx * along, az + dz * along];
		const out =
			((Math.hypot(at.x - cx, at.z - cz) / radius) ** power +
				(Math.abs(at.y - y) / half) ** power) **
			(1 / power);
		if (out > 1.1) return false;
		if (out < 0.75) return true;
		if (!normal) return false;
		// Only a face that clearly looks in: a rivet's side outside the wall is wet steel.
		const [vx, vy, vz] = [cx - at.x, y - at.y, cz - at.z];
		return vx * normal.x + vy * normal.y + vz * normal.z > 0.3 * Math.hypot(vx, vy, vz);
	});
}

// The same rule for every point of a surface.
const indoorsGlsl = (rooms: number) => `
uniform vec4 uRoomAxis[${rooms}], uRoomForm[${rooms}];
bool indoors(vec3 at, vec3 n) {
  for (int i = 0; i < ${rooms}; i++) {
    vec4 axis = uRoomAxis[i], form = uRoomForm[i];
    vec2 d = axis.zw - axis.xy;
    float along = clamp(dot(at.xz - axis.xy, d) / max(dot(d, d), 1.0e-6), 0.0, 1.0);
    vec2 c = axis.xy + d * along;
    float out_ = pow(pow(length(at.xz - c) / form.x, form.w) + pow(abs(at.y - form.y) / form.z, form.w), 1.0 / form.w);
    vec3 in_ = vec3(c.x, form.y, c.y) - at;
    if (out_ <= 1.1 && (out_ < 0.75 || dot(in_, n) > 0.3 * length(in_))) return true;
  }
  return false;
}
`;

function weather(
	material: THREE.MeshStandardMaterial,
	kind: number,
	near: Field,
	deep: Field,
	rooms: Room[]
) {
	const before = material.onBeforeCompile;
	const own = Object.hasOwn(material, 'customProgramCacheKey')
		? material.customProgramCacheKey()
		: String(before);
	material.customProgramCacheKey = () => `${own}|weather|${kind}|${rooms.length}`;
	material.onBeforeCompile = (shader, renderer) => {
		before.call(material, shader, renderer);
		Object.assign(shader.uniforms, {
			uNear: { value: near.texture },
			uNearFrom: { value: near.from },
			uNearSpan: { value: near.span },
			uDeep: { value: deep.texture },
			uDeepFrom: { value: deep.from },
			uDeepSpan: { value: deep.span },
			uKind: { value: kind }
		});
		if (rooms.length) {
			Object.assign(shader.uniforms, {
				uRoomAxis: { value: rooms.map((r) => new THREE.Vector4(r[0], r[1], r[2], r[3])) },
				uRoomForm: { value: rooms.map((r) => new THREE.Vector4(r[4], r[5], r[6], r[7])) }
			});
		}
		shader.vertexShader = shader.vertexShader
			.replace('#include <common>', '#include <common>\nvarying vec3 vWorn, vWornN;')
			.replace(
				'#include <project_vertex>',
				`#include <project_vertex>
        {
          vec4 w = vec4(transformed, 1.0);
          vec3 m = objectNormal;
          #ifdef USE_INSTANCING
            w = instanceMatrix * w;
            m = mat3(instanceMatrix) * m;
          #endif
          vWorn = (modelMatrix * w).xyz;
          vWornN = normalize(mat3(modelMatrix) * m);
        }`
			);
		shader.fragmentShader = shader.fragmentShader
			.replace(
				'#include <common>',
				`#include <common>\n${GLSL}${rooms.length ? indoorsGlsl(rooms.length) : ''}`
			)
			.replace(
				'#include <color_fragment>',
				rooms.length
					? `#include <color_fragment>
        vec3 wasColor = diffuseColor.rgb, wasGlow = totalEmissiveRadiance;
        ${PAINT}
        if (indoors(vWorn, normalize(vWornN) * (gl_FrontFacing ? 1.0 : -1.0))) {
          diffuseColor.rgb = wasColor;
          totalEmissiveRadiance = wasGlow;
          wSkin = wChip = wRust = wSilt = wLive = wHigh = wTouch = 0.0;
        }`
					: `#include <color_fragment>\n${PAINT}`
			)
			.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${ROUGH}`)
			.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${RELIEF}`);
	};
	material.needsUpdate = true;
}

// One shape of several pieces, each with its own shade.
function pieces(list: [THREE.BufferGeometry, number][]) {
	return mergeGeometries(
		list.map(([g, shade]) => {
			const out = g.index ? g.toNonIndexed() : g;
			out.deleteAttribute('uv');
			const colour = new Float32Array(out.attributes.position.count * 3).fill(shade);
			out.setAttribute('color', new THREE.BufferAttribute(colour, 3));
			return out;
		})
	);
}

function limb(a: V, b: V, thick: number, end: number, sides: number) {
	const along = b.clone().sub(a);
	const g = new THREE.CylinderGeometry(end, thick, along.length(), sides, 1, true);
	g.translate(0, along.length() / 2, 0);
	g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(upward(), along.normalize()));
	return g.translate(a.x, a.y, a.z);
}

type Body = 'cones' | 'tubes' | 'hydroid' | 'soft' | 'knob';

// The few bodies that stand off the skin, each in metres as it is, growing along +y.
function bodies(): Record<Body, THREE.BufferGeometry> {
	const random = seeded(4);
	const spot = (spread: number) => (random() - 0.5) * spread;
	// Barnacles: grey-white cones of a centimetre, with a dark mouth, in a cluster.
	const cones: [THREE.BufferGeometry, number][] = [];
	for (let i = 0; i < 9; i++) {
		const size = 0.005 + random() * 0.007;
		const [x, z] = [spot(0.07), spot(0.07)];
		const wall = new THREE.CylinderGeometry(size * 0.4, size, size * 0.8, 6, 1, true);
		cones.push([wall.translate(x, size * 0.4, z), 1]);
		const mouth = new THREE.CircleGeometry(size * 0.4, 6).rotateX(-Math.PI / 2);
		cones.push([mouth.translate(x, size * 0.8, z), 0.3]);
	}
	// Tubes of worms, two to five centimetres, bent.
	const tubes: [THREE.BufferGeometry, number][] = [];
	for (let i = 0; i < 4; i++) {
		let from = v(spot(0.05), 0, spot(0.05));
		const way = v(spot(1), 0.35, spot(1)).normalize();
		for (let k = 0; k < 3; k++) {
			const to = from.clone().addScaledVector(way, 0.012);
			tubes.push([limb(from, to, 0.0028, 0.0028, 5), 0.9 + k * 0.15]);
			way.add(v(spot(1.1), spot(0.5) + 0.15, spot(1.1))).normalize();
			from = to;
		}
	}
	// A hydroid: a pale feathery fringe.
	const hydroid: [THREE.BufferGeometry, number][] = [];
	for (let i = 0; i < 5; i++) {
		const tip = v(spot(0.05), 0.035 + random() * 0.035, spot(0.05));
		const foot = v(spot(0.02), 0, spot(0.02));
		hydroid.push([limb(foot, tip, 0.0012, 0.0006, 3), 0.8]);
		for (let k = 1; k < 6; k++) {
			const at = foot.clone().lerp(tip, k / 6);
			for (const s of [-1, 1]) {
				const end = at.clone().add(v(s * 0.01 * (1 - k / 8), 0.007, spot(0.006)));
				hydroid.push([limb(at, end, 0.0007, 0.0003, 3), 1.2]);
			}
		}
	}
	// A soft coral of some ten centimetres: a pale stem and small clusters on fine boughs.
	const soft: [THREE.BufferGeometry, number][] = [];
	soft.push([limb(v(0, -0.01, 0), v(0.004, 0.045, 0), 0.011, 0.008, 6), 1.9]);
	for (let i = 0; i < 8; i++) {
		const a = i * 2.4;
		const from = v(0.004, 0.02 + (i / 8) * 0.03, 0);
		const mid = v(Math.cos(a) * 0.022, 0.045 + random() * 0.03, Math.sin(a) * 0.022);
		soft.push([limb(from, mid, 0.005, 0.003, 4), 1.6]);
		for (let k = 0; k < 4; k++) {
			const tip = mid.clone().add(v(spot(0.03), 0.004 + random() * 0.022, spot(0.03)));
			soft.push([limb(mid, tip, 0.0018, 0.001, 3), 1.2]);
			const bud = new THREE.OctahedronGeometry(0.0042 + random() * 0.002, 0);
			soft.push([bud.translate(tip.x, tip.y, tip.z), 0.85 + random() * 0.35]);
		}
	}
	// A young hard coral, the size of a thumb.
	const knob: [THREE.BufferGeometry, number][] = [];
	for (let i = 0; i < 9; i++) {
		const tip = v(spot(0.04), 0.022 + random() * 0.018, spot(0.04));
		knob.push([limb(v(tip.x * 0.4, -0.004, tip.z * 0.4), tip, 0.008, 0.006, 5), 0.85]);
		knob.push([new THREE.SphereGeometry(0.0062, 6, 4).translate(tip.x, tip.y, tip.z), 1.25]);
	}
	return {
		cones: pieces(cones),
		tubes: pieces(tubes),
		hydroid: pieces(hydroid),
		soft: pieces(soft),
		knob: pieces(knob)
	};
}

const TINTS: Record<Body, string[]> = {
	cones: ['#c9bfa2', '#a9a08a', '#a8988c'],
	tubes: ['#d8d2c0', '#c4bca8'],
	hydroid: ['#c8c4a0', '#a89c70'],
	soft: ['#d8607a', '#c8404c', '#d87838'],
	knob: ['#b87880', '#a89060', '#789060']
};

interface Seat {
	at: V;
	normal: V;
	of: string;
	layer?: string;
}

export interface Growth {
	group: THREE.Group;
	/** Draws the small bodies only for who stands within `near` metres, and not on a roof that is taken off. */
	update(hidden: string[], eye: V, near?: number): void;
}

export function growth(...asked: Parameters<typeof growing>): Growth {
	const work = growing(...asked);
	let step = work.next();
	while (!step.done) step = work.next();
	return step.value;
}

/** The same, a piece of work at a step, so that a page can answer in between. */
export function* growing(
	buildings: SiteBuilding[],
	parts: SitePart[],
	lamps: Lamps,
	small: boolean,
	// The buildings as drawn, whose materials take the weather.
	drawn: THREE.Object3D[]
): Generator<void, Growth> {
	const random = seeded(58);
	const all: Point[] = [];
	// Where the few bodies may sit: at seams and feet, and under rims.
	const seats: Seat[] = [];
	const finishes = new Map<string, string>();
	const rooms = buildings.flatMap((one) => one.rooms ?? []) as Room[];
	const take = function* (
		geometry: THREE.BufferGeometry,
		id: string,
		finish: string,
		of: string,
		layer?: string
	) {
		const kind = kindOf(finish);
		const painted = kind !== undefined && kind !== KINDS.pane;
		const feeds: (0 | 1 | 2)[] = [];
		if (SEAM.test(id)) feeds.push(0);
		if (SOURCE.test(id)) feeds.push(1);
		if (WORN.test(id)) feeds.push(2);
		if (feeds.length) {
			points(geometry, 260, random, (at) => {
				for (const channel of feeds) all.push({ at, channel });
			});
		}
		if (!painted) return;
		yield;
		yield* edges(geometry, (at) => {
			// No seam deep in a dry room gathers rust. A seam's point has no face: only its place counts.
			if (!indoors(rooms, at, null)) all.push({ at, channel: 0 });
		});
		yield;
		const holds = SEAM.test(id) || /leg|lead|shell|dome|hull|join/.test(id);
		points(geometry, holds ? 14 : 0, random, (at, normal) => {
			if (indoors(rooms, at, normal)) return;
			const foot = at.y < (at.y < -16 ? -27 : -12) + 0.6;
			if (SEAM.test(id) || foot || normal.y < -0.3) {
				seats.push({ at, normal: normal.clone(), of, layer });
			}
		});
	};
	for (const { data, position, turn, group: name } of buildings) {
		if (!data) continue;
		for (const [finish, one] of Object.entries(data.finishes)) {
			finishes.set(new THREE.Color(one.color).getHexString(), finish);
		}
		const lid = new Set(data.shells?.lid);
		const place = new THREE.Matrix4()
			.makeRotationY(turn)
			.setPosition(position[0], position[1], position[2]);
		for (const part of data.parts) {
			if (!part.modelled || part.shape === 'paint' || part.mount || part.hidden_inside) continue;
			for (const { geometry } of buildCopies(part as ShapedPart, data.parts)) {
				geometry.applyMatrix4(place);
				yield* take(
					geometry,
					part.id,
					part.finish,
					name,
					lid.has(part.id) ? `${name}-lid` : undefined
				);
				geometry.dispose();
				yield;
			}
		}
	}
	for (const part of parts) {
		if (!['shed', 'cages', 'lamps', 'pens'].includes(part.group ?? '')) continue;
		for (const { geometry } of buildCopies(
			part as unknown as ShapedPart,
			parts as unknown as ShapedPart[]
		)) {
			// Every joint of a frame or a post is a place to hold to.
			yield* take(geometry, `${part.id}-join`, part.finish, part.group!);
			geometry.dispose();
			yield;
		}
	}

	const boxOf = (deep: boolean) => {
		const box = new THREE.Box3();
		for (const { at } of all) if (at.y < -16 === deep) box.expandByPoint(at);
		if (box.isEmpty()) box.set(v(0, deep ? -30 : -12, 0), v(1, deep ? -29 : -11, 1));
		return box.expandByScalar(0.4);
	};
	const near = yield* field(all, boxOf(false), small ? 0.13 : 0.09);
	const deep = yield* field(all, boxOf(true), 0.08);

	// The few bodies.
	const group = new THREE.Group();
	const made = bodies();
	const material = new THREE.MeshStandardMaterial({
		roughness: 0.9,
		vertexColors: true,
		// A little warmth of their own, or in the dusk the small bodies read navy.
		emissive: '#1c0e06',
		side: THREE.DoubleSide
	});
	underwater(material, lamps);
	const places: { at: V; layer?: string; mesh: THREE.InstancedMesh }[] = [];
	const dummy = new THREE.Object3D();
	const plant = (
		kind: Body,
		at: Seat[],
		sizes: [number, number],
		hang: boolean,
		name: string,
		layer?: string
	) => {
		if (!at.length) return;
		const mesh = new THREE.InstancedMesh(made[kind], material, at.length);
		const middle = v(0, 0, 0);
		at.forEach(({ at: from, normal }, i) => {
			dummy.position.copy(from);
			// A soft coral hangs; the rest stand out of what they sit on.
			const way = hang ? v(normal.x * 0.5, -1, normal.z * 0.5).normalize() : normal;
			dummy.quaternion.setFromUnitVectors(upward(), way);
			dummy.rotateY(random() * 6);
			dummy.scale.setScalar(sizes[0] + random() * (sizes[1] - sizes[0]));
			dummy.updateMatrix();
			mesh.setMatrixAt(i, dummy.matrix);
			mesh.setColorAt(i, new THREE.Color(TINTS[kind][Math.floor(random() * TINTS[kind].length)]));
			middle.add(from);
		});
		mesh.name = `growth-${name}-${kind}`;
		mesh.computeBoundingSphere();
		group.add(mesh);
		places.push({ at: middle.divideScalar(at.length), layer, mesh });
	};
	const pick = (from: Seat[], count: number) =>
		from.length
			? Array.from({ length: count }, () => from[Math.floor(random() * from.length)])
			: [];
	for (const key of new Set(seats.map((s) => `${s.of}|${s.layer ?? ''}`))) {
		const own = seats.filter((s) => `${s.of}|${s.layer ?? ''}` === key);
		const [name, layer] = key.split('|');
		yield;
		const clumped = own.filter(({ at }) => noise(at.x * 2.2, at.y * 2.2, at.z * 2.2) > 0.56);
		const share = (small ? 0.55 : 1) * Math.min(1, own.length / 500);
		const some = (count: number) => Math.round(count * share);
		plant('cones', pick(clumped, some(90)), [0.7, 1.3], false, name, layer);
		plant('tubes', pick(clumped, some(70)), [0.7, 1.3], false, name, layer);
		// Fringes on edges, and soft corals in a few small groups under a rim or on a leg.
		const under = own.filter(({ at, normal }) => normal.y < -0.3 && at.y > -11.4);
		const rims = under.length ? under : own.filter(({ normal }) => Math.abs(normal.y) < 0.4);
		plant('hydroid', pick(rims, some(30)), [0.7, 1.4], false, name, layer);
		const groups = pick(rims, some(6));
		const soft = groups.flatMap((seat) =>
			[seat, ...rims.filter((s) => s !== seat && s.at.distanceTo(seat.at) < 0.22)].slice(0, 6)
		);
		plant('soft', soft, [0.7, 1.35], true, name, layer);
		const lit = own.filter(({ normal }) => normal.y > 0.3);
		plant('knob', pick(lit, some(3)), [0.8, 1.4], false, name, layer);
	}

	const worn = new Set<THREE.Material>();
	for (const one of drawn) {
		one.traverse((o) => {
			const mesh = o as THREE.Mesh;
			// What the air keeps dry is drawn apart, and takes no weather.
			if (!mesh.isMesh || /-inside$/.test(String(mesh.userData.group))) return;
			const material = mesh.material as THREE.MeshStandardMaterial;
			if (worn.has(material) || !material.color) return;
			const kind = kindOf(finishes.get(material.color.getHexString()) ?? '');
			if (kind === undefined) return;
			worn.add(material);
			weather(material, kind, near, deep, rooms);
		});
	}

	return {
		group,
		update(hidden, eye, near = 11) {
			for (const { at, layer, mesh } of places) {
				mesh.visible = (!layer || !hidden.includes(layer)) && eye.distanceTo(at) < near;
			}
		}
	};
}
