// Every shape a model's part may have, as geometry in the craft's frame: metres, x along, y up, z starboard.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { creasedNormals } from './creased.ts';
import type {
	Element,
	Params,
	PlanStation,
	Point,
	Recess,
	ScenePart,
	Shape,
	Span,
	Station
} from '../types.ts';
import { faceted, gores, prism, sweep } from './built.ts';

type Geometry = THREE.BufferGeometry;
type Strip = [number, number, number, number][];
export interface Copy {
	geometry: Geometry;
	side: number;
	step?: number;
}

export const vec = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const UP = new THREE.Vector3(0, 1, 0);
const ALONG_X = new THREE.Vector3(1, 0, 0);
const AXIS_OF: Partial<Record<Shape, THREE.Vector3>> = {
	cylinder: UP,
	cone: UP,
	sphere_slice: UP,
	sphere_band: UP,
	lathe: UP,
	dome: UP,
	sphere_joint: UP,
	bolts: UP,
	box: ALONG_X,
	grating: ALONG_X,
	torus: new THREE.Vector3(0, 0, 1)
};

export function merge(list: Geometry[]): Geometry {
	const plain = list.map((g) => {
		const out = g.index ? g.toNonIndexed() : g;
		for (const name of Object.keys(out.attributes))
			if (!['position', 'normal', 'uv'].includes(name)) out.deleteAttribute(name);
		if (!out.attributes.uv)
			out.setAttribute(
				'uv',
				new THREE.BufferAttribute(new Float32Array(out.attributes.position.count * 2), 2)
			);
		out.clearGroups();
		return out;
	});
	return plain.length === 1 ? plain[0] : mergeGeometries(plain);
}

// Surface of revolution about +y. Each strip is a list of [radius, height, normal_radial, normal_axial]; strips
// do not share vertices, so the edge between two strips stays crisp while each strip is smooth.
export function revolve(strips: Strip[], segments = 64) {
	const position: number[] = [];
	const normal: number[] = [];
	const index: number[] = [];
	for (const strip of strips) {
		const first = position.length / 3;
		const n = strip.length;
		for (let s = 0; s <= segments; s++) {
			const a = (s / segments) * Math.PI * 2;
			const sin = Math.sin(a);
			const cos = Math.cos(a);
			for (const [r, y, nr, ny] of strip) {
				position.push(r * sin, y, r * cos);
				normal.push(nr * sin, ny, nr * cos);
			}
		}
		for (let s = 0; s < segments; s++) {
			for (let i = 0; i < n - 1; i++) {
				const a = first + s * n + i;
				const b = a + n;
				index.push(a, b, a + 1, b, b + 1, a + 1);
			}
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
	g.setIndex(index);
	return g;
}

const arcStrip = (
	cr: number,
	cy: number,
	radius: number,
	from: number,
	to: number,
	steps = 5
): Strip =>
	Array.from({ length: steps + 1 }, (_, i) => {
		const t = from + ((to - from) * i) / steps;
		return [cr + radius * Math.cos(t), cy + radius * Math.sin(t), Math.cos(t), Math.sin(t)];
	});

// A cylinder or truncated cone with rounded rims: no razor edges.
export function turned(bottom: number, top: number, length: number, segments = 48) {
	const h = length / 2;
	const b = Math.min(0.02, length * 0.18, Math.min(bottom, top) * 0.22);
	const slope = Math.atan2(bottom - top, length);
	const side: Span = [Math.cos(slope), Math.sin(slope)];
	const lower = arcStrip(bottom - b, -h + b, b, -Math.PI / 2, slope);
	const upper = arcStrip(top - b, h - b, b, slope, Math.PI / 2);
	return revolve(
		[
			[
				[0, -h, 0, -1],
				[bottom - b, -h, 0, -1]
			],
			lower,
			[
				[lower.at(-1)![0], lower.at(-1)![1], ...side],
				[upper[0][0], upper[0][1], ...side]
			],
			upper,
			[
				[top - b, h, 0, 1],
				[0, h, 0, 1]
			]
		],
		segments
	);
}

// A closed shell segment of the sphere between two axial stations.
function sphereSlice(p: Params) {
	const R = p.outer_diameter! / 2;
	const r = p.inner_diameter! / 2;
	const meridian = (radius: number, inward: boolean): Strip => {
		const a = Math.asin(THREE.MathUtils.clamp(p.from! / radius, -1, 1));
		const b = Math.asin(THREE.MathUtils.clamp(p.to! / radius, -1, 1));
		const list: Strip = Array.from({ length: 41 }, (_, i) => {
			const t = a + ((b - a) * i) / 40;
			const k = inward ? -1 : 1;
			return [
				Math.max(0, radius * Math.cos(t)),
				radius * Math.sin(t),
				k * Math.cos(t),
				k * Math.sin(t)
			];
		});
		return inward ? list.reverse() : list;
	};
	const outer = meridian(R, false);
	const inner = meridian(r, true);
	const strips = [outer, inner];
	if (outer.at(-1)![0] > 0.01)
		strips.push([
			[outer.at(-1)![0], p.to!, 0, 1],
			[inner[0][0], Math.min(p.to!, r), 0, 1]
		]);
	if (outer[0][0] > 0.01)
		strips.push([
			[inner.at(-1)![0], Math.max(p.from!, -r), 0, -1],
			[outer[0][0], p.from!, 0, -1]
		]);
	return revolve(strips, 72);
}

function sphereBand(p: Params) {
	const R = p.sphere_diameter! / 2;
	const lo = p.offset! - p.width! / 2;
	const hi = p.offset! + p.width! / 2;
	const thickness = p.thickness!;
	const at = (s: number, lift: number): Strip[number] => {
		const rho = Math.sqrt(R * R - s * s) + lift;
		const n = Math.hypot(rho, s);
		return [rho, s, rho / n, s / n];
	};
	const outer = Array.from({ length: 9 }, (_, i) => at(lo + ((hi - lo) * i) / 8, thickness));
	return revolve(
		[
			outer,
			[
				[at(hi, thickness)[0], hi, 0, 1],
				[at(hi, 0.001)[0], hi, 0, 1]
			],
			[
				[at(lo, 0.001)[0], lo, 0, -1],
				[at(lo, thickness)[0], lo, 0, -1]
			]
		],
		96
	);
}

const roundedBox = ([x, y, z]: Point) =>
	new RoundedBoxGeometry(x, y, z, 2, Math.min(0.012, Math.min(x, y, z) * 0.3));

function torus(p: Params) {
	// `sides` and `samples` draw a small ring coarsely, where the eye cannot tell.
	return new THREE.TorusGeometry(p.diameter! / 2, p.tube! / 2, p.sides ?? 14, p.samples ?? 72);
}

function tubePaths(p: Params): Point[][] {
	return (p.segments as Point[][] | undefined) ?? [p.path!];
}

function tubes(p: Params, radius = p.diameter! / 2) {
	// `sides` draws a thin run coarsely, where twelve sides are more than a reader can see.
	const around = p.sides ?? 12;
	const out: Geometry[] = [];
	for (const path of tubePaths(p)) {
		for (let i = 0; i < path.length; i++) {
			out.push(
				new THREE.SphereGeometry(radius, around, Math.ceil((around * 2) / 3)).translate(...path[i])
			);
			if (i)
				out.push(
					new THREE.TubeGeometry(
						new THREE.LineCurve3(vec(path[i - 1]), vec(path[i])),
						1,
						radius,
						around
					)
				);
		}
	}
	return merge(out);
}

// Cross-section of an end of the float: two arcs and two flat plates at one station.
function ringPatches(s: Station, R: number, ARC: number) {
	const cy = (s.top + s.bottom) / 2;
	const ry = (s.top - s.bottom) / 2;
	const cut = Math.asin(Math.min(1, s.half / R));
	const point = (angle: number) =>
		new THREE.Vector3(
			s.x,
			cy + ry * Math.cos(angle),
			THREE.MathUtils.clamp(R * Math.sin(angle), -s.half, s.half)
		);
	const arc = (from: number, to: number) =>
		Array.from({ length: ARC + 1 }, (_, i) => point(from + ((to - from) * i) / ARC));
	const side = (from: number, z: number) =>
		Array.from(
			{ length: ARC + 1 },
			(_, i) => new THREE.Vector3(s.x, cy + ry * Math.cos(cut) * (from - (2 * from * i) / ARC), z)
		);
	return [arc(-cut, cut), side(1, s.half), arc(Math.PI - cut, Math.PI + cut), side(-1, -s.half)];
}

// Slopes of a curve through the points that never overshoots them (Fritsch and Carlson).
function slopes(x: number[], y: number[]) {
	const d = y.slice(1).map((v, i) => (v - y[i]) / (x[i + 1] - x[i]));
	return y.map((_, i) => {
		if (i === 0) return d[0];
		if (i === y.length - 1) return d.at(-1)!;
		return d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
	});
}

// The stations of an end, resampled. With `smooth`, the plan width follows one curve through the stations; the
// deck line and the underside stay straight between them.
function sampled(p: Params, steps: number) {
	const stations = p.stations as Station[];
	const x = stations.map((s) => s.x);
	const m = slopes(
		x,
		stations.map((s) => s.half)
	);
	const out: Station[][] = [];
	for (let s = 1; s < stations.length; s++) {
		const [a, b] = [stations[s - 1], stations[s]];
		const run: Station[] = [];
		for (let k = 0; k <= steps; k++) {
			const t = k / steps;
			const at = (n: keyof Station) => THREE.MathUtils.lerp(a[n], b[n], t);
			const one: Station = { x: at('x'), half: at('half'), top: at('top'), bottom: at('bottom') };
			if (p.smooth) {
				const h = b.x - a.x;
				one.half =
					(2 * t ** 3 - 3 * t ** 2 + 1) * a.half +
					(t ** 3 - 2 * t ** 2 + t) * h * m[s - 1] +
					(-2 * t ** 3 + 3 * t ** 2) * b.half +
					(t ** 3 - t ** 2) * h * m[s];
			}
			run.push(one);
		}
		// One run keeps the shading unbroken across the stations; separate runs leave a crease at each.
		if (p.smooth && out.length) out[0].push(...run.slice(1));
		else out.push(run);
	}
	return out;
}

function loft(p: Params) {
	const stations = p.stations as Station[];
	const R = p.round_half_width!;
	const out: Geometry[] = [];
	for (const run of sampled(p, 12)) {
		const rings = run.map((station) => ringPatches(station, R, 24));
		for (let side = 0; side < 4; side++) {
			const rows = rings.map((r) => r[side]);
			const n = rows[0].length;
			const index: number[] = [];
			for (let k = 1; k < rows.length; k++) {
				for (let i = 0; i < n - 1; i++) {
					const [a, b] = [(k - 1) * n + i, k * n + i];
					index.push(a, b, a + 1, a + 1, b, b + 1);
				}
			}
			const g = new THREE.BufferGeometry().setFromPoints(rows.flat());
			g.setIndex(index);
			g.computeVertexNormals();
			out.push(g);
		}
	}
	for (const end of [stations[0], stations.at(-1)!]) {
		if (end.half > 1) continue;
		const rim = ringPatches(end, R, 24).flat();
		const centre = new THREE.Vector3(end.x, (end.top + end.bottom) / 2, 0);
		const g = new THREE.BufferGeometry().setFromPoints(
			rim.flatMap((q, i) => [q, rim[(i + 1) % rim.length], centre])
		);
		g.computeVertexNormals();
		out.push(g);
	}
	return outward(merge(out));
}

// Winds every face of an end piece so that its front is outside: the materials paint the back as the inside.
function outward(g: Geometry) {
	const P = g.attributes.position;
	const N = g.attributes.normal;
	g.computeBoundingBox();
	const centre = g.boundingBox!.getCenter(new THREE.Vector3());
	const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
	for (let t = 0; t < P.count; t += 3) {
		a.fromBufferAttribute(P, t);
		b.fromBufferAttribute(P, t + 1);
		c.fromBufferAttribute(P, t + 2);
		const face = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
		const out = a.clone().add(b).add(c).divideScalar(3).sub(centre);
		const flip = face.dot(out) < 0;
		if (flip) {
			P.setXYZ(t + 1, c.x, c.y, c.z);
			P.setXYZ(t + 2, b.x, b.y, b.z);
			const n1 = [N.getX(t + 1), N.getY(t + 1), N.getZ(t + 1)];
			N.setXYZ(t + 1, N.getX(t + 2), N.getY(t + 2), N.getZ(t + 2));
			N.setXYZ(t + 2, n1[0], n1[1], n1[2]);
		}
		for (let k = 0; k < 3; k++) {
			const n = new THREE.Vector3().fromBufferAttribute(N, t + k);
			if (n.dot(out) < 0) N.setXYZ(t + k, -n.x, -n.y, -n.z);
		}
	}
	return g;
}

// Splits a geometry by the centre plane, keeping the side with sign * z >= 0.
export function halfOf(geometry: Geometry, sign: number) {
	const g = geometry.index ? geometry.toNonIndexed() : geometry;
	const P = g.attributes.position;
	const N = g.attributes.normal;
	const position: number[] = [];
	const normal: number[] = [];
	for (let t = 0; t < P.count; t += 3) {
		const tri = [0, 1, 2].map((k) => ({
			p: new THREE.Vector3().fromBufferAttribute(P, t + k),
			n: new THREE.Vector3().fromBufferAttribute(N, t + k)
		}));
		const kept: typeof tri = [];
		for (let i = 0; i < 3; i++) {
			const a = tri[i];
			const b = tri[(i + 1) % 3];
			const da = sign * a.p.z;
			const db = sign * b.p.z;
			if (da >= -1e-6) kept.push(a);
			if ((da > 1e-6 && db < -1e-6) || (da < -1e-6 && db > 1e-6)) {
				const k = da / (da - db);
				kept.push({ p: a.p.clone().lerp(b.p, k), n: a.n.clone().lerp(b.n, k).normalize() });
			}
		}
		// A triangle lying in the plane belongs to neither half.
		if (tri.every((v) => Math.abs(v.p.z) < 1e-6)) continue;
		for (let i = 2; i < kept.length; i++) {
			for (const v of [kept[0], kept[i - 1], kept[i]]) {
				position.push(v.p.x, v.p.y, v.p.z);
				normal.push(v.n.x, v.n.y, v.n.z);
			}
		}
	}
	const out = new THREE.BufferGeometry();
	out.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	out.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
	return out;
}

// The cross-section at x: inside the named end pieces, else the parallel body.
function sectionAt(x: number, within: string[], R: number, parts: ScenePart[]) {
	for (const id of within) {
		const s = parts.find((q) => q.id === id)!.params!.stations as Station[];
		for (let i = 1; i < s.length; i++) {
			if (x < s[i - 1].x || x > s[i].x) continue;
			const t = (x - s[i - 1].x) / (s[i].x - s[i - 1].x);
			const at = (k: keyof Station) => THREE.MathUtils.lerp(s[i - 1][k], s[i][k], t);
			return { half: at('half'), top: at('top'), bottom: at('bottom') };
		}
	}
	return { half: R, top: R, bottom: -R };
}

// A corrugated wall across the float, given a real thickness so it is a closed solid.
function bulkhead(x: number, p: Params, parts: ScenePart[]) {
	const s = sectionAt(x, p.within!, p.hull_radius!, parts);
	const R = p.radius!;
	const [wave, pitch, hull] = [p.wave!, p.pitch!, p.hull_radius!];
	const COLUMNS = 72;
	const half = Math.min(s.half, R);
	const column = (i: number, dx: number) => {
		const z = -half + (2 * half * i) / COLUMNS;
		const c = Math.sqrt(Math.max(0, 1 - (z / hull) ** 2));
		const cy = (s.top + s.bottom) / 2;
		const ry = (s.top - s.bottom) / 2 - 0.02;
		const wx = x + dx + wave * Math.sin((z / pitch) * Math.PI * 2);
		return [new THREE.Vector3(wx, cy + ry * c, z), new THREE.Vector3(wx, cy - ry * c, z)];
	};
	const quad = (
		out: THREE.Vector3[],
		a: THREE.Vector3,
		b: THREE.Vector3,
		c: THREE.Vector3,
		d: THREE.Vector3
	) => out.push(a, b, c, c, b, d);
	const points: THREE.Vector3[] = [];
	const T = 0.008;
	for (let i = 0; i < COLUMNS; i++) {
		const [at, ab] = column(i, T);
		const [bt, bb] = column(i + 1, T);
		const [ct, cb] = column(i, -T);
		const [dt, db] = column(i + 1, -T);
		quad(points, at, ab, bt, bb);
		quad(points, ct, dt, cb, db);
		quad(points, ct, at, dt, bt);
		quad(points, ab, cb, bb, db);
	}
	const g = new THREE.BufferGeometry().setFromPoints(points);
	g.computeVertexNormals();
	return creasedNormals(g, Math.PI / 4);
}

// A flat strap on a great circle under the sphere, as a closed band of the sourced width and thickness.
function sphereStrap(p: Params) {
	const inner = p.sphere_diameter! / 2 + 0.002;
	const outer = inner + p.thickness!;
	const azimuth = THREE.MathUtils.degToRad(p.azimuth!);
	const out = new THREE.Vector3(Math.cos(azimuth), 0, Math.sin(azimuth));
	const across = new THREE.Vector3(-Math.sin(azimuth), 0, Math.cos(azimuth)).multiplyScalar(
		p.width! / 2
	);
	const reach = THREE.MathUtils.degToRad(p.reach!);
	const at = (i: number, R: number, side: number) => {
		const t = -reach + (2 * reach * i) / 96;
		return new THREE.Vector3(0, -Math.cos(t), 0)
			.addScaledVector(out, Math.sin(t))
			.multiplyScalar(R)
			.addScaledVector(across, side);
	};
	const corners: Span[] = [
		[outer, 1],
		[outer, -1],
		[inner, -1],
		[inner, 1]
	];
	const points: THREE.Vector3[] = [];
	for (let f = 0; f < 4; f++) {
		const [a, b] = [corners[f], corners[(f + 1) % 4]];
		for (let i = 0; i < 96; i++) {
			points.push(
				at(i, ...a),
				at(i, ...b),
				at(i + 1, ...a),
				at(i + 1, ...a),
				at(i, ...b),
				at(i + 1, ...b)
			);
		}
	}
	const g = new THREE.BufferGeometry().setFromPoints(points);
	g.computeVertexNormals();
	return creasedNormals(g, Math.PI / 4);
}

function plate(p: Params) {
	const shape = new THREE.Shape(p.outline_x_y!.map(([x, y]) => new THREE.Vector2(x, y)));
	const thickness = p.thickness!;
	const b = Math.min(0.012, thickness / 4);
	const g = new THREE.ExtrudeGeometry(shape, {
		depth: thickness - 2 * b,
		bevelEnabled: b > 0,
		bevelThickness: b,
		bevelSize: b,
		bevelOffset: -b,
		bevelSegments: 2
	});
	g.translate(0, 0, -thickness / 2 + b);
	return g;
}

function towerShell(p: Params, from: number, to: number, open: boolean) {
	const hl = p.length! / 2;
	const hw = p.width! / 2;
	const r = p.corner_radius!;
	const w = p.wall!;
	const gap = p.opening_width! / 2;
	const s = new THREE.Shape();
	const P = (x: number, z: number): Span => [x, -z];
	if (open) {
		const [ix, iz, ir] = [hl - w, hw - w, r - w];
		s.moveTo(...P(hl, gap));
		s.lineTo(...P(hl, hw - r));
		s.quadraticCurveTo(...P(hl, hw), ...P(hl - r, hw));
		s.lineTo(...P(-hl + r, hw));
		s.quadraticCurveTo(...P(-hl, hw), ...P(-hl, hw - r));
		s.lineTo(...P(-hl, -hw + r));
		s.quadraticCurveTo(...P(-hl, -hw), ...P(-hl + r, -hw));
		s.lineTo(...P(hl - r, -hw));
		s.quadraticCurveTo(...P(hl, -hw), ...P(hl, -hw + r));
		s.lineTo(...P(hl, -gap));
		s.lineTo(...P(ix, -gap));
		s.lineTo(...P(ix, -iz + ir));
		s.quadraticCurveTo(...P(ix, -iz), ...P(ix - ir, -iz));
		s.lineTo(...P(-ix + ir, -iz));
		s.quadraticCurveTo(...P(-ix, -iz), ...P(-ix, -iz + ir));
		s.lineTo(...P(-ix, iz - ir));
		s.quadraticCurveTo(...P(-ix, iz), ...P(-ix + ir, iz));
		s.lineTo(...P(ix - ir, iz));
		s.quadraticCurveTo(...P(ix, iz), ...P(ix, iz - ir));
		s.lineTo(...P(ix, gap));
		s.closePath();
	} else {
		const loop = <T extends THREE.Path>(path: T, a: number, b: number, c: number): T => {
			path.moveTo(...P(a, b - c));
			path.quadraticCurveTo(...P(a, b), ...P(a - c, b));
			path.lineTo(...P(-a + c, b));
			path.quadraticCurveTo(...P(-a, b), ...P(-a, b - c));
			path.lineTo(...P(-a, -b + c));
			path.quadraticCurveTo(...P(-a, -b), ...P(-a + c, -b));
			path.lineTo(...P(a - c, -b));
			path.quadraticCurveTo(...P(a, -b), ...P(a, -b + c));
			path.closePath();
			return path;
		};
		loop(s, hl, hw, r);
		s.holes.push(loop(new THREE.Path(), hl - w, hw - w, r - w));
	}
	const g = new THREE.ExtrudeGeometry(s, {
		depth: to - from,
		bevelEnabled: false,
		curveSegments: 16
	});
	g.rotateX(-Math.PI / 2);
	g.translate(0, from, 0);
	return creasedNormals(g, Math.PI / 5);
}

// A blade as a closed lens-shaped surface: rounded outline, twisted from root to tip.
function blade(R: number, hub: number, wide = 0.3) {
	const ROWS = 20;
	const COLUMNS = 14;
	const at = (i: number, k: number, face: number) => {
		const u = i / ROWS;
		const v = Math.cos((k / COLUMNS) * Math.PI);
		const half =
			R * wide * Math.sqrt(Math.max(0, 1 - ((u - 0.52) / 0.48) ** 2)) +
			0.03 * (1 - u) * (u < 0.52 ? 1 : 0);
		const thick = face * 0.011 * (1 - 0.6 * u) * Math.sqrt(Math.max(0, 1 - v * v));
		const p = new THREE.Vector3(v * half, hub + u * (R - hub), thick);
		return p.applyAxisAngle(UP, Math.PI / 2 - 0.75 + 0.55 * u);
	};
	const position: number[] = [];
	const index: number[] = [];
	for (const face of [1, -1]) {
		const first = position.length / 3;
		for (let i = 0; i <= ROWS; i++)
			for (let k = 0; k <= COLUMNS; k++) position.push(...at(i, k, face).toArray());
		for (let i = 0; i < ROWS; i++) {
			for (let k = 0; k < COLUMNS; k++) {
				const a = first + i * (COLUMNS + 1) + k;
				const b = a + COLUMNS + 1;
				if (face > 0) index.push(a, b, a + 1, a + 1, b, b + 1);
				else index.push(a, a + 1, b, a + 1, b + 1, b);
			}
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	g.setIndex(index);
	g.computeVertexNormals();
	return g;
}

function propeller(p: Params) {
	const across = p.hub_diameter!;
	const hub = turned(across / 2, (across / 2) * 0.9, 0.16, 24);
	hub.rotateZ(-Math.PI / 2);
	const out = [hub];
	const blades = p.blades!;
	for (let i = 0; i < blades; i++)
		out.push(
			blade(p.diameter! / 2, across * 0.3, p.blade_width).rotateX((i / blades) * Math.PI * 2)
		);
	return merge(out);
}

// A turned profile of [radius, height] points, listed from the lower end up; sharp corners stay sharp. With `capped`,
// ends off the axis are closed.
function lathe(p: Params) {
	const points: Span[] = [...p.profile!];
	if (p.capped && points[0][0] > 0) points.unshift([0, points[0][1]]);
	if (p.capped && points.at(-1)![0] > 0) points.push([0, points.at(-1)![1]]);
	const g = new THREE.LatheGeometry(
		points.map(([r, h]) => new THREE.Vector2(r, h)),
		(p.segments as number | undefined) ?? (p.capped ? 64 : 48)
	);
	// `squash` makes a disc an oval, across its axis, as it does for a ring of bolts.
	if (p.squash) g.scale(1, 1, p.squash);
	return creasedNormals(g, Math.PI / 7);
}

// An open diamond mesh in a flat frame, `length` along x and `width` along z.
function grating(p: Params) {
	const [length, width, pitch, bar, thick] = [p.length!, p.width!, p.pitch!, p.bar!, p.thick!];
	const [hl, hw] = [length / 2, width / 2];
	const out: Geometry[] = [
		...[-hw, hw].map((z) => new THREE.BoxGeometry(length, thick * 1.6, bar * 2).translate(0, 0, z)),
		...[-hl, hl].map((x) => new THREE.BoxGeometry(bar * 2, thick * 1.6, width).translate(x, 0, 0))
	];
	const SLOPE = 0.6;
	for (const m of [SLOPE, -SLOPE]) {
		// Lines z = m x + c, cut to the frame.
		const reach = hw + Math.abs(m) * hl;
		for (let c = -reach + pitch / 2; c < reach; c += pitch) {
			const [a, b] = [(-hw - c) / m, (hw - c) / m].sort((u, v) => u - v);
			const [from, to] = [Math.max(-hl, a), Math.min(hl, b)];
			if (to - from < bar) continue;
			const mid = (from + to) / 2;
			out.push(
				new THREE.BoxGeometry((to - from) * Math.hypot(1, m), thick, bar)
					.rotateY(-Math.atan(m))
					.translate(mid, 0, m * mid + c)
			);
		}
	}
	return merge(out);
}

// Small round or six-sided heads: at listed [x, y, z, nx, ny, nz] points, or round a circle in the plane across +y
// (`squash` makes it an oval).
function bolts(p: Params) {
	const list =
		p.points ??
		Array.from({ length: p.circle!.count }, (_, i) => {
			const { count, radius, squash = 1 } = p.circle!;
			const t = (i / count) * Math.PI * 2;
			return [radius * Math.cos(t), 0, radius * squash * Math.sin(t), 0, 1, 0];
		});
	return merge(
		list.map(([x, y, z, nx, ny, nz]) => {
			const g = new THREE.CylinderGeometry(
				p.diameter! * 0.42,
				p.diameter! / 2,
				p.length!,
				p.sides ?? 6
			);
			g.applyQuaternion(
				new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(nx, ny, nz).normalize())
			);
			return g.translate(x, y, z);
		})
	);
}

// A lofted hull standing on end. `outline` is half a horizontal section, [u, w] from the middle of the after face to
// the middle of the forward one: u runs aft to forward and w is a share of the half width. Each station gives a height
// its after and forward ends (x) and its half width; `from` and `to` take a length of the hull, so that pieces share
// one set of stations. A recess pulls the surface inside a range of x, y and z back to a flat floor (`axis` 'z' for a
// flank, 'x' for the forward face); `round` makes its edge a superellipse of that power. A recess with an `outline` of
// [z, y] points is a hollow in the forward face: flat at `floor` within the share `inner` of the way from its `centre`
// to that rim, its wall flaring out to meet the skin there. A facet [nx, ny, nz, d] planes the forward face back to
// n.p = d. With `skin`, only the sheet of surface within the given x and z is made, lifted a little off the hull.
export function planSections(p: Params) {
	const stations = p.stations as PlanStation[];
	const y = stations.map((s) => s.y);
	const curve = (key: 'aft' | 'fore' | 'half') => {
		const v = stations.map((s) => s[key]);
		const m = slopes(y, v);
		return (at: number) => {
			let i = 1;
			while (i < y.length - 1 && at > y[i]) i++;
			const h = y[i] - y[i - 1];
			const t = THREE.MathUtils.clamp((at - y[i - 1]) / h, 0, 1);
			return (
				(2 * t ** 3 - 3 * t ** 2 + 1) * v[i - 1] +
				(t ** 3 - 2 * t ** 2 + t) * h * m[i - 1] +
				(-2 * t ** 3 + 3 * t ** 2) * v[i] +
				(t ** 3 - t ** 2) * h * m[i]
			);
		};
	};
	const [aft, fore, half] = [curve('aft'), curve('fore'), curve('half')];
	return (at: number) => ({ aft: aft(at), fore: fore(at), half: half(at) });
}

// The lines across a rounded recess: close to its two edges where the wall is steep, few between
// for a box-like one, evenly spaced for an oval.
function stops([a, b]: Span, round: number) {
	const half = (b - a) / 2;
	if (round < 4) return Array.from({ length: 9 }, (_, i) => a + ((b - a) * i) / 8);
	return [0.025, 0.055, 0.09, 0.14, 0.24].flatMap((d) => [a + d * half, b - d * half]);
}

type Hollow = Recess & { outline: Span[]; centre: Span; inner: number };
const isHollow = (r: Recess): r is Hollow => !!r.outline;

function planLoft(p: Params) {
	const EDGE = 0.002;
	const at = planSections(p);
	const stations = p.stations as PlanStation[];
	const recesses = p.skin ? [] : (p.recesses ?? []);
	const spline = new THREE.CatmullRomCurve3(
		p.outline!.map(([u, w]) => new THREE.Vector3(u, w, 0)),
		false,
		'centripetal'
	);
	// The curve is held inside the box the points are given in, so that the stations stay the
	// hull's limits.
	const fine = spline
		.getPoints(600)
		.map((q) => [q.x, q.y].map((v) => THREE.MathUtils.clamp(v, 0, 1)));
	const point = (t: number) => {
		const f = t * (fine.length - 1);
		const i = Math.min(fine.length - 2, Math.floor(f));
		return [0, 1].map((k) => THREE.MathUtils.lerp(fine[i][k], fine[i + 1][k], f - i));
	};
	const widest = fine.reduce((best, q, i) => (q[1] > fine[best][1] ? i : best), 0);
	const corner = fine.reduce((best, q, i) => (i < widest && q[0] < fine[best][0] ? i : best), 0);
	// Where along the outline one of the two coordinates takes a value, between two of its points.
	const find = (k: number, value: number, from: number, to: number) => {
		for (let i = from; i < to; i++) {
			const [a, b] = [fine[i][k], fine[i + 1][k]];
			if ((a - value) * (b - value) <= 0 && a !== b)
				return (i + (value - a) / (b - a)) / (fine.length - 1);
		}
		return null;
	};

	// A hollow's rim is a closed curve through its points, so that its wall has no flats.
	const rims = new Map<Recess, Span[]>(
		recesses.filter(isHollow).map((r) => [
			r,
			new THREE.CatmullRomCurve3(
				r.outline.map(([z, y]) => new THREE.Vector3(z, y, 0)),
				true,
				'centripetal'
			)
				.getPoints(160)
				.slice(1)
				.map((q): Span => [q.x, q.y])
		])
	);
	// The box round each rim: a point outside it is outside the hollow, with no need to measure how far.
	const rimBoxes = new Map(
		[...rims].map(([r, points]) => {
			const [zs, ys] = [0, 1].map((k) => points.map((q) => q[k]));
			return [r, [Math.min(...zs), Math.max(...zs), Math.min(...ys), Math.max(...ys)]];
		})
	);
	const [first] = rims.values();
	const hollow = first
		? { points: first, reach: Math.max(...first.map((q) => Math.abs(q[0]))) }
		: null;

	const [from, to] = [p.from ?? stations[0].y, p.to ?? stations.at(-1)!.y];
	const rows = [from, to];
	const step = p.step ?? 0.05;
	for (let v = from + step; v < to - step / 3; v += step) rows.push(v);
	const cuts: { k: number; at: number; once?: boolean }[] = [];
	for (const r of p.skin ? [p.skin as Recess] : recesses) {
		if (r.outline) {
			// Rows close together where the rim lies nearly level, at its head and foot; its columns
			// are set per row.
			const ys = r.outline.map((q) => q[1]);
			const [low, high] = [Math.min(...ys), Math.max(...ys)];
			for (let v = low; v <= high; v += 0.022) rows.push(v);
			for (const d of [-0.002, 0.002, 0.006, 0.012]) rows.push(low + d, high - d);
			continue;
		}
		for (const v of r.y ?? []) rows.push(v - EDGE, v + EDGE);
		if (r.axis !== 'x') for (const x of r.x ?? []) cuts.push({ k: 0, at: x });
		if (r.axis !== 'z') for (const z of r.z ?? []) cuts.push({ k: 1, at: Math.abs(z) });
		if (r.y && r.round) {
			// Lines only where a soft edge needs them, so that a niche does not cost the whole hull
			// its triangles.
			rows.push(...stops(r.y, r.round));
			if (r.axis === 'x')
				for (const z of stops(r.z!, r.round)) cuts.push({ k: 1, at: Math.abs(z), once: true });
			else for (const x of stops(r.x!, r.round)) cuts.push({ k: 0, at: x, once: true });
		}
	}
	rows.sort((a, b) => a - b);
	const heights = rows.filter(
		(v, i) => v >= from && v <= to && (i === 0 || v - rows[i - 1] > 1e-6)
	);
	const samples = p.samples ?? 72;
	const base = Array.from({ length: samples + 1 }, (_, i) => i / samples);

	// With a hollow, the forward columns are laid out from the rim at that height: one runs along
	// the rim itself, so that the edge is a line of the mesh and cannot come out saw-toothed.
	const rimColumns = (wide: number, y: number) => {
		let rim = 0;
		hollow!.points.forEach((a, i) => {
			const b = hollow!.points[(i + 1) % hollow!.points.length];
			if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1])
				rim = Math.max(rim, Math.abs(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])));
		});
		rim = Math.min(Math.max(rim, 0.004), wide * 0.9);
		const join = Math.min(hollow!.reach + 0.05, wide * 0.96);
		const turn = find(1, join / wide, widest, fine.length - 1) ?? 1;
		const column = (z: number) => find(1, z / wide, widest, fine.length - 1) ?? 1;
		const AFT = 30;
		const OUT = 6;
		const IN = 16;
		return [
			...Array.from({ length: AFT }, (_, i) => (turn * i) / AFT),
			turn,
			...Array.from({ length: OUT }, (_, i) => column(join + (rim - join) * ((i + 1) / OUT))),
			// Close together just inside the rim, where the wall turns fastest.
			...Array.from({ length: IN }, (_, i) =>
				i === IN - 1 ? 1 : column(rim * (1 - ((i + 1) / IN) ** 1.5))
			)
		];
	};
	// One section: the same number of points at every height, gathered at the recess edges.
	const half = (y: number) => {
		const { aft, fore, half: wide } = at(y);
		const extra = cuts.flatMap((c) =>
			(c.once ? [0] : [-EDGE, EDGE]).map((d) => {
				const t =
					c.k === 0
						? find(0, (c.at + d - aft) / (fore - aft), corner, fine.length - 1)
						: find(1, (c.at + d) / wide, widest, fine.length - 1);
				return t ?? (c.k === 0 ? 1 : 0.5);
			})
		);
		return [...(hollow ? rimColumns(wide, y) : base), ...extra]
			.sort((a, b) => a - b)
			.map((t): Span => {
				const [u, w] = point(t);
				return [aft + u * (fore - aft), w * wide];
			});
	};
	// Starboard from the after face to the nose, then port back again.
	const section = (y: number) => {
		const s = half(y);
		return [
			...s,
			...s
				.slice(0, -1)
				.reverse()
				.map(([x, z]): Span => [x, -z])
		];
	};

	const inside = (r: Recess, x: number, y: number, z: number) => {
		const mid = (a: Span) => [(a[0] + a[1]) / 2, (a[1] - a[0]) / 2];
		const [value, range] = r.axis === 'x' ? [z, r.z!] : [x, r.x!];
		const [cy, hy] = mid(r.y!);
		const [ca, ha] = mid(range);
		if (r.round) {
			const d =
				(Math.abs((y - cy) / hy) ** r.round + Math.abs((value - ca) / ha) ** r.round) **
				(1 / r.round);
			return THREE.MathUtils.clamp((1 - d) / 0.12, 0, 1);
		}
		return Math.abs(y - cy) < hy && Math.abs(value - ca) < ha ? 1 : 0;
	};
	// How far out from a hollow's centre to its rim a point is: 0 at the centre, 1 on the rim.
	const toRim = (r: Hollow, z: number, y: number) => {
		const outline = rims.get(r)!;
		const { centre } = r;
		const d = [z - centre[0], y - centre[1]];
		let nearest = Infinity;
		// Plain numbers: this runs for every side of the rim at every point of the skin near it.
		for (let i = 0; i < outline.length; i++) {
			const a = outline[i];
			const b = outline[(i + 1) % outline.length];
			const ez = b[0] - a[0];
			const ey = b[1] - a[1];
			const det = d[1] * ez - d[0] * ey;
			if (!det) continue;
			const t = ((a[1] - centre[1]) * ez - (a[0] - centre[0]) * ey) / det;
			const s = ((a[1] - centre[1]) * d[0] - (a[0] - centre[0]) * d[1]) / det;
			if (t > 0 && s >= 0 && s <= 1) nearest = Math.min(nearest, t);
		}
		return 1 / nearest;
	};
	const sink = (x: number, y: number, z: number): Span => {
		let out: Span = [x, z];
		// `soften` rounds the ridge between a facet and the skin over that many metres.
		const soft = p.soften ?? 0;
		for (const [nx, ny, nz, d] of p.facets ?? []) {
			const plane = (d - ny * y - nz * out[1]) / nx;
			const near = soft ? Math.max(0, soft - Math.abs(out[0] - plane)) / soft : 0;
			out[0] = Math.min(out[0], plane) - (near * near * soft) / 4;
		}
		for (const r of recesses) {
			if (isHollow(r)) {
				if (!(out[0] > r.floor!)) continue;
				const [left, right, low, high] = rimBoxes.get(r)!;
				if (out[1] < left || out[1] > right || y < low || y > high) continue;
				const rim = toRim(r, out[1], y);
				// Steepest at the rim, so that the edge is crisp; level where it meets the floor.
				const s = THREE.MathUtils.clamp((1 - rim) / (1 - r.inner), 0, 1);
				out = [THREE.MathUtils.lerp(out[0], r.floor!, s * (2 - s)), out[1]];
				continue;
			}
			const flank = r.axis !== 'x';
			const beyond = flank
				? out[1] * r.floor! > 0 && Math.abs(out[1]) > Math.abs(r.floor!)
				: out[0] > r.floor!;
			if (!beyond) continue;
			const k = inside(r, out[0], y, out[1]);
			if (k)
				out = flank
					? [out[0], THREE.MathUtils.lerp(out[1], r.floor!, k)]
					: [THREE.MathUtils.lerp(out[0], r.floor!, k), out[1]];
		}
		return out;
	};

	const sections = heights.map((v) =>
		section(v).map(([x, z]) => {
			const [a, b] = sink(x, v, z);
			return [a, v, b];
		})
	);
	const n = sections[0].length;
	const position = sections.flat(2);
	const within = (v: number, range?: Span) =>
		!range || (v >= range[0] - 1e-4 && v <= range[1] + 1e-4);
	const index: number[] = [];
	for (let k = 1; k < heights.length; k++) {
		for (let i = 0; i < n - 1; i++) {
			const [a, b] = [(k - 1) * n + i, k * n + i];
			if (p.skin) {
				const corners = [a, a + 1, b, b + 1].map((j) => position.slice(j * 3, j * 3 + 3));
				const { x: xs, y: ys, z: zs } = p.skin;
				if (!corners.every(([x, v, z]) => within(x, xs) && within(z, zs) && within(v, ys)))
					continue;
			}
			// Each cell is split along its shorter diagonal, so that a recess's slanting edge does not
			// come out saw-toothed.
			const far = (i1: number, i2: number) =>
				Math.hypot(
					position[i1 * 3] - position[i2 * 3],
					position[i1 * 3 + 1] - position[i2 * 3 + 1],
					position[i1 * 3 + 2] - position[i2 * 3 + 2]
				);
			if (far(a + 1, b) <= far(a, b + 1)) index.push(a, a + 1, b, a + 1, b + 1, b);
			else index.push(a, a + 1, b + 1, a, b + 1, b);
		}
	}
	if (!p.skin) {
		for (const [row, up] of [
			[0, false],
			[heights.length - 1, true]
		] as const) {
			const ring = sections[row];
			const centre = position.length / 3;
			const ends = at(heights[row]);
			position.push((ends.aft + ends.fore) / 2, heights[row], 0);
			// The cap has its own rim, so that its edge stays crisp.
			for (const q of ring) position.push(...q);
			for (let i = 0; i < n - 1; i++) {
				if (up) index.push(centre, centre + 1 + i, centre + 2 + i);
				else index.push(centre, centre + 2 + i, centre + 1 + i);
			}
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
	g.setIndex(index);
	const solidly = creasedNormals(g, Math.PI / 5);
	if (p.skin) {
		const P = solidly.attributes.position;
		const N = solidly.attributes.normal;
		const lift = p.skin.lift ?? 0.004;
		for (let i = 0; i < P.count; i++)
			P.setXYZ(
				i,
				P.getX(i) + N.getX(i) * lift,
				P.getY(i) + N.getY(i) * lift,
				P.getZ(i) + N.getZ(i) * lift
			);
	}
	return solidly;
}

const simple: Partial<Record<Shape, (p: Params) => Geometry>> = {
	lathe,
	dome,
	sphere_joint: sphereJoint,
	grating,
	bolts,
	cylinder: (p) => turned(p.diameter! / 2, (p.diameter_end ?? p.diameter!) / 2, p.length!, p.sides),
	cone: (p) => turned(p.diameter! / 2, (p.diameter_end ?? p.diameter!) / 2, p.length!),
	sphere_slice: sphereSlice,
	sphere_band: sphereBand,
	// `sharp` leaves a small box, one of many, without its rounded edges.
	box: (p) => (p.sharp ? new THREE.BoxGeometry(...p.size!) : roundedBox(p.size!)),
	torus
};

// A surface of revolution from a profile of [radius, height] points, bottom to top. Ends off the axis are capped.
// A corner sharper than 40 degrees stays crisp.
function solid(profile: Span[], segments = 64) {
	const points = [...profile];
	if (points[0][0] > 0) points.unshift([0, points[0][1]]);
	if (points.at(-1)![0] > 0) points.push([0, points.at(-1)![1]]);
	const normals: Span[] = points.slice(1).map(([r, h], i) => {
		const dr = r - points[i][0];
		const dh = h - points[i][1];
		const n = Math.hypot(dr, dh) || 1;
		return [dh / n, -dr / n];
	});
	const strips: Strip[] = [[]];
	points.forEach((p, i) => {
		const before = normals[i - 1];
		const after = normals[i];
		if (before && after && before[0] * after[0] + before[1] * after[1] < 0.766) {
			strips.at(-1)!.push([...p, ...before]);
			strips.push([[...p, ...after]]);
			return;
		}
		const sum = [(before?.[0] ?? 0) + (after?.[0] ?? 0), (before?.[1] ?? 0) + (after?.[1] ?? 0)];
		const n = Math.hypot(...sum) || 1;
		strips.at(-1)!.push([...p, sum[0] / n, sum[1] / n]);
	});
	return revolve(
		strips.filter((s) => s.length > 1),
		segments
	);
}

// Moves every vertex beyond a plane back on to it: the flat face a ring or a fitting sits on.
function flatten(geometry: Geometry, { at, normal }: { at: Point; normal: Point }) {
	const n = vec(normal).normalize();
	const P = geometry.attributes.position;
	const v = new THREE.Vector3();
	for (let i = 0; i < P.count; i++) {
		v.fromBufferAttribute(P, i);
		const beyond = v.clone().sub(vec(at)).dot(n);
		if (beyond <= 0) continue;
		v.addScaledVector(n, -beyond);
		P.setXYZ(i, v.x, v.y, v.z);
		geometry.attributes.normal.setXYZ(i, n.x, n.y, n.z);
	}
	return geometry;
}

// The front of a helmet: half an ellipsoid on a round base across +y, bulging along +y, with a rim round the base.
function dome(p: Params) {
	const R = p.diameter! / 2;
	const curve: Span[] = Array.from({ length: 25 }, (_, i) => {
		const t = (i / 24) * (Math.PI / 2);
		return [R * Math.cos(t), p.depth! * Math.sin(t)];
	});
	const lip = p.lip ?? 0;
	const lipped: Span[] = [
		[R - lip * 2, -lip],
		[R + lip, -lip],
		[R + lip, lip],
		...curve.map(([r, h]): Span => [r, h + lip])
	];
	return solid(lip ? lipped : curve, 72);
}

// A ball-shaped joint housing: a sphere, shortened along its axis to `length`, with a collar at each end.
function sphereJoint(p: Params) {
	const across = p.diameter!;
	const R = across / 2;
	const half = (p.length ?? across) / 2;
	const collar = (p.collar_diameter ?? across * 0.7) / 2;
	const reach = Math.asin(Math.min(1, Math.sqrt(Math.max(0, 1 - (collar / R) ** 2))));
	const curve: Span[] = Array.from({ length: 33 }, (_, i) => {
		const t = -reach + (2 * reach * i) / 32;
		return [R * Math.cos(t), (R * Math.sin(t) * half) / (R * Math.sin(reach))];
	});
	const w = p.collar_length ?? 0;
	return solid([[collar, -half - w], ...curve, [collar, half + w]]);
}

// One ring of a stack: a raised band between two shallow grooves.
function ringSegment(diameter: number, length: number, groove: number) {
	const R = diameter / 2;
	const r = R - groove;
	const h = length / 2;
	return solid(
		[
			[r, -h],
			[r, -h * 0.72],
			[R, -h * 0.6],
			[R, h * 0.6],
			[r, h * 0.72],
			[r, h]
		],
		48
	);
}

// Rings laid evenly along a path of points, each turned to the run of the path where it sits.
function limb(p: Params) {
	const points = p.path!.map(vec);
	const [rings, across] = [p.rings!, p.diameter!];
	const lengths = points.slice(1).map((q, i) => q.distanceTo(points[i]));
	const total = lengths.reduce((a, b) => a + b, 0);
	const pitch = total / rings;
	return Array.from({ length: rings }, (_, i) => {
		let s = pitch * (i + 0.5);
		let k = 0;
		while (k < lengths.length - 1 && s > lengths[k]) s -= lengths[k++];
		const along = points[k + 1].clone().sub(points[k]).normalize();
		const g = ringSegment(across, pitch * (p.fill ?? 1), p.groove ?? across * 0.04);
		g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, along));
		const [x, y, z] = points[k].clone().addScaledVector(along, s).toArray();
		g.translate(x, y, z);
		return g;
	});
}

// A sheet through a grid of points, row by row, as a hull, a deck or a wall is: every row holds the
// same number of points. Where two faces meet at more than `crease` degrees the edge stays sharp.
// With `ribbons`, only thin strips of that width are made, along the grid's columns, as seams are.
function skin(p: Params): Geometry {
	const rows = p.rows!.map((row) => row.map(vec));
	const [n, m] = [rows.length, rows[0].length];
	const points: THREE.Vector3[] = [];
	const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) =>
		points.push(a, b, c, c, b, d);
	for (let i = 1; i < n; i++) {
		for (let j = p.ribbons ? 1 : 0; j < m - 1; j++) {
			const [a, b] = [rows[i - 1][j], rows[i][j]];
			const [c, d] = [rows[i - 1][j + 1], rows[i][j + 1]];
			if (!p.ribbons) {
				quad(a, b, c, d);
				continue;
			}
			const across = new THREE.Vector3().subVectors(c, a);
			const out = new THREE.Vector3().subVectors(b, a).cross(across).normalize();
			// Lifted clear of the surface it is drawn on, on the side away from the ship's middle.
			if (out.y * (a.y - (p.centre ?? 0)) + out.z * a.z < 0) out.negate();
			out.multiplyScalar(0.008);
			const wide = across.setLength(p.ribbons);
			const [e, f] = [a.clone().add(out), b.clone().add(out)];
			quad(e, f, e.clone().add(wide), f.clone().add(wide));
		}
	}
	const g = new THREE.BufferGeometry().setFromPoints(points);
	g.computeVertexNormals();
	return creasedNormals(g, THREE.MathUtils.degToRad(p.crease ?? 35));
}

// Posts evenly along a line of points, `every` metres apart, with `bars` runs between them up to
// `height`: a ship's rail, said once and not post by post.
function rail(p: Params): Geometry {
	const path = p.path!.map(vec);
	const r = p.diameter! / 2;
	const out: Geometry[] = [];
	const stick = (a: THREE.Vector3, b: THREE.Vector3) => {
		const along = new THREE.Vector3().subVectors(b, a);
		const g = new THREE.CylinderGeometry(r, r, along.length(), 4, 1, true);
		g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, along.normalize()));
		g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
		out.push(g);
	};
	const post = (at: THREE.Vector3) => stick(at, at.clone().add(new THREE.Vector3(0, p.height!, 0)));
	const lengths = path.slice(1).map((q, i) => q.distanceTo(path[i]));
	const total = lengths.reduce((a, b) => a + b, 0);
	const posts = Math.max(1, Math.round(total / p.every!));
	for (let i = 0; i <= posts; i++) {
		let s = (total * i) / posts;
		let k = 0;
		while (k < lengths.length - 1 && s > lengths[k]) s -= lengths[k++];
		post(path[k].clone().lerp(path[k + 1], Math.min(1, s / lengths[k])));
	}
	for (let bar = 1; bar <= p.bars!; bar++) {
		const up = new THREE.Vector3(0, (p.height! * bar) / p.bars!, 0);
		for (let i = 1; i < path.length; i++) {
			stick(path[i - 1].clone().add(up), path[i].clone().add(up));
		}
	}
	return merge(out);
}

// The other side of the centre plane: reflected in z, with each triangle wound the right way again.
export function mirrored(geometry: Geometry) {
	const g = (geometry.index ? geometry.toNonIndexed() : geometry.clone()).applyMatrix4(
		new THREE.Matrix4().makeScale(1, 1, -1)
	);
	for (const a of Object.values(g.attributes) as THREE.BufferAttribute[]) {
		const n = a.itemSize;
		for (let t = 0; t < a.count; t += 3) {
			for (let k = 0; k < n; k++) {
				const held = a.array[(t + 1) * n + k];
				a.array[(t + 1) * n + k] = a.array[(t + 2) * n + k];
				a.array[(t + 2) * n + k] = held;
			}
		}
	}
	return g;
}

/** A part that has a shape to build. */
export type ShapedPart = ScenePart & { shape: Shape; params: Params; position: Point };

// Every copy of a part; a mirrored part is drawn once on each side of the centre plane.
export function buildCopies(part: ShapedPart, parts: ScenePart[]): Copy[] {
	const copies = oneSide(part, parts);
	if (!part.mirror) return copies;
	return copies.flatMap((c) => {
		c.geometry.computeBoundingBox();
		const side = Math.sign(c.geometry.boundingBox!.min.z + c.geometry.boundingBox!.max.z) || 1;
		return [
			{ ...c, side },
			{ ...c, geometry: mirrored(c.geometry), side: -side }
		];
	});
}

// Every copy of a part as geometry in the craft frame. `sign` is the copy's side of the centre plane, or 0.
function oneSide(part: ShapedPart, parts: ScenePart[]): Copy[] {
	const p = part.params;
	const position = part.position;
	const place = (g: Geometry, at: number[]) => g.translate(at[0], at[1], at[2]);
	const make = simple[part.shape];
	if (make) {
		const own = AXIS_OF[part.shape]!;
		return (part.at ?? [position]).map((at) => {
			const g = make(p);
			if (p.stretch) g.scale(p.stretch[0], 1, p.stretch[1]);
			const axis = vec(at.length > 3 ? at.slice(3) : (part.axis ?? own.toArray())).normalize();
			g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(own, axis));
			const placed = merge([place(g, at)]);
			return { geometry: p.flat ? flatten(placed, p.flat) : placed, side: Math.sign(at[2]) };
		});
	}
	const whole = (geometry: Geometry): Copy[] => [{ geometry: merge([geometry]), side: 0 }];
	if (part.shape === 'limb')
		return limb(p).map((g, step) => ({
			geometry: merge([g]),
			side: Math.sign(p.path![0][2]),
			step
		}));
	switch (part.shape) {
		// Several shapes that are one part: each element is placed as a part of its own would be. With `at` on the part,
		// the elements are built about the origin, turned to each copy's axis and set there.
		// `groups` in place of `elements` gives lists that stay separate, so that each comes apart on its own.
		case 'compound': {
			const build = (elements: Element[] = p.elements!) =>
				merge(
					elements.flatMap((e) =>
						buildCopies(
							{
								...part,
								shape: e.shape,
								params: e.params,
								at: e.at,
								count: 1,
								mirror: false,
								position: e.position ?? [0, 0, 0],
								axis: e.axis ?? (AXIS_OF[e.shape] ?? UP).toArray()
							},
							parts
						).map((c) => c.geometry)
					)
				);
			if (p.groups) return p.groups.map((elements) => ({ geometry: build(elements), side: 0 }));
			// `move` sets the whole elsewhere, as when one model's pieces stand in another.
			if (!part.at) return whole(p.move ? build().translate(...p.move) : build());
			return part.at.map((at) => {
				const g = build();
				g.applyQuaternion(
					new THREE.Quaternion().setFromUnitVectors(
						UP,
						vec(at.length > 3 ? at.slice(3) : part.axis!).normalize()
					)
				);
				return { geometry: merge([place(g, at)]), side: Math.sign(at[2]) };
			});
		}
		case 'loft':
			return whole(loft(p));
		case 'skin':
			return whole(skin(p));
		case 'rail':
			return whole(rail(p));
		case 'plan_loft':
			return whole(planLoft(p));
		case 'plate': {
			// A plate seen from ahead or astern has the outline [across, up]; any other is [along, up].
			const flat = plate(p);
			return whole(place(p.plane === 'zy' ? flat.rotateY(Math.PI / 2) : flat, position));
		}
		case 'tower': {
			const shells = [
				towerShell(p, 0, p.opening_height!, true),
				towerShell(p, p.opening_height!, p.height!, false)
			];
			return whole(place(merge(shells), position));
		}
		case 'propeller':
			return whole(place(propeller(p), position));
		case 'tube': {
			const paths = tubePaths(p);
			// Runs that lie on either side of the centre line come apart separately.
			const sides = paths.map((path) => Math.sign(path.reduce((n, q) => n + q[2], 0)));
			if (part.count === 2 && paths.length === 2 && sides[0] !== sides[1]) {
				return paths.map((path, i) => ({
					geometry: tubes({ path, diameter: p.diameter }),
					side: sides[i]
				}));
			}
			return whole(tubes(p));
		}
		case 'bulkhead':
			return (p.stations as number[]).map((x) => ({
				geometry: merge([bulkhead(x, p, parts)]),
				side: 0
			}));
		case 'sphere_strap':
			return whole(place(sphereStrap(p), position));
		// A building's shapes: a sweep, a slab and bare faces stand where their own points say.
		case 'sweep':
			return whole(sweep(p as unknown as Parameters<typeof sweep>[0]));
		case 'prism':
			return whole(prism(p as unknown as Parameters<typeof prism>[0]));
		case 'faces': {
			const { points, faces } = p as unknown as { points: Point[]; faces: number[][] };
			return whole(faceted(points, faces));
		}
		case 'gores':
			return whole(gores(p as unknown as Parameters<typeof gores>[0], position));
		case 'line':
			return whole(tubes(p, 0.022));
		default:
			throw new Error(`unknown shape ${part.shape} in ${part.id}`);
	}
}
