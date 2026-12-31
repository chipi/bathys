// Everybody in the village, in the walk and in every film, twice a second: no body or limb is in a wall, a
// floor, a thing that stands there, the saucer, the ground or another body by more than a centimetre or two,
// and nobody stands, sits, lies or climbs on nothing. A body is taken as drawn: each of its rounded shapes is
// its own solid, not the box round it.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { ConvexHull } from 'three/addons/math/ConvexHull.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { describe, expect, it } from 'vitest';
import { contentDir } from '#roots';
import { piecesOf } from '../src/lib/model/scene/village/built-from.ts';
import { length, stateAt, track } from '../src/lib/model/scene/village/film/timeline.ts';
import { createPeople, type Person } from '../src/lib/model/scene/village/people.ts';
import { ground } from '../src/lib/model/scene/village/reef.ts';
import { shapesOf } from '../src/lib/model/scene/village/shapes.ts';
import type { SceneData } from '../src/lib/model/types.ts';
import type { SiteBuilding, SiteData, SiteFile } from '../src/lib/site/types.ts';

/** How far one thing may be in another: a touch. */
const TOUCH = 0.02;
/** How far off what holds one up may be. */
const HELD = 0.04;
const STEP = 0.5;
const CELL = 0.1;

const folder = join(contentDir(), 'site');
const sites = existsSync(folder)
	? readdirSync(folder)
			.filter((file) => file.endsWith('.json'))
			.map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')) as SiteFile)
	: [];
const model = (name: string) =>
	JSON.parse(readFileSync(join(contentDir(), 'model', `${name}.json`), 'utf8')) as SceneData;

// The shapes a figure is made of are kept apart as it is made, to be told from one another.
type Ranged = THREE.BufferGeometry & { userData: { ranges?: [number, number][] } };
const kit = {
	...THREE,
	mergeGeometries(all: THREE.BufferGeometry[]) {
		const out = mergeGeometries(all) as Ranged;
		let from = 0;
		out.userData.ranges = all.map((one) => {
			const range: [number, number] = [from, one.attributes.position.count];
			from += range[1];
			return range;
		});
		return out;
	}
};

interface Solid {
	id: string;
	triangles: THREE.Triangle[];
}

function solid(id: string, geometries: THREE.BufferGeometry[], place?: THREE.Matrix4): Solid {
	const triangles: THREE.Triangle[] = [];
	for (const made of geometries) {
		const geometry = made.index ? made.toNonIndexed() : made;
		if (place) geometry.applyMatrix4(place);
		const at = geometry.attributes.position;
		for (let i = 0; i < at.count; i += 3) {
			triangles.push(new THREE.Triangle().setFromAttributeAndIndices(at, i, i + 1, i + 2));
		}
	}
	return { id, triangles };
}

/** Every part of a model, placed, but water, which one may be in. */
function partsOf(building: SiteBuilding, leave: string[] = []): Solid[] {
	const data = model(building.model);
	return data.parts
		.filter((part) => part.finish !== 'water' && !leave.includes(part.id))
		.map((part) =>
			solid(
				part.id,
				piecesOf({ ...building, data: { ...data, parts: [part] } }).flatMap((p) => p.shapes())
			)
		);
}

// Points over a surface, close enough together that no limb slips between them.
function over(triangle: THREE.Triangle, wanted: (box: THREE.Box3) => boolean) {
	const out: THREE.Vector3[] = [];
	const box = new THREE.Box3().setFromPoints([triangle.a, triangle.b, triangle.c]);
	if (!wanted(box)) return out;
	const longest = Math.max(
		triangle.a.distanceTo(triangle.b),
		triangle.b.distanceTo(triangle.c),
		triangle.c.distanceTo(triangle.a)
	);
	const n = Math.max(1, Math.ceil(longest / 0.02));
	for (let u = 0; u <= n; u++) {
		for (let v = 0; v <= n - u; v++) {
			out.push(
				new THREE.Vector3()
					.addScaledVector(triangle.a, u / n)
					.addScaledVector(triangle.b, v / n)
					.addScaledVector(triangle.c, 1 - (u + v) / n)
			);
		}
	}
	return out;
}

const key = (x: number, y: number, z: number) => `${x},${y},${z}`;
function* cells(box: THREE.Box3) {
	for (let x = Math.floor(box.min.x / CELL); x <= Math.floor(box.max.x / CELL); x++)
		for (let y = Math.floor(box.min.y / CELL); y <= Math.floor(box.max.y / CELL); y++)
			for (let z = Math.floor(box.min.z / CELL); z <= Math.floor(box.max.z / CELL); z++)
				yield key(x, y, z);
}

type Cloud = Map<string, [string, THREE.Vector3][]>;
function cloud(all: Solid[], where: Set<string> | null): Cloud {
	const out: Cloud = new Map();
	const wanted = (box: THREE.Box3) => {
		if (!where) return true;
		for (const cell of cells(box)) if (where.has(cell)) return true;
		return false;
	};
	for (const { id, triangles } of all) {
		for (const triangle of triangles) {
			for (const point of over(triangle, wanted)) {
				const cell = key(
					Math.floor(point.x / CELL),
					Math.floor(point.y / CELL),
					Math.floor(point.z / CELL)
				);
				if (where && !where.has(cell)) continue;
				const list = out.get(cell) ?? [];
				out.set(cell, list);
				list.push([id, point]);
			}
		}
	}
	return out;
}

interface Shape {
	mesh: THREE.Mesh;
	box: THREE.Box3;
	planes: THREE.Plane[];
	surface: THREE.Vector3[];
	// A hand, a foot: what a ladder is taken hold of with.
	end: boolean;
}

function shapes(figure: Person): Shape[] {
	const out: Shape[] = [];
	figure.group.traverse((found) => {
		const mesh = found as THREE.Mesh;
		if (!mesh.isMesh || (mesh.material as THREE.Material).side === THREE.BackSide) return;
		const geometry = mesh.geometry as Ranged;
		const at = geometry.attributes.position;
		for (const [from, count] of geometry.userData.ranges!) {
			const points = Array.from({ length: count }, (_, i) =>
				new THREE.Vector3().fromBufferAttribute(at, from + i)
			);
			const hull = new ConvexHull().setFromPoints(points);
			const surface: THREE.Vector3[] = [];
			for (let i = 0; i + 2 < count; i += 3) {
				surface.push(
					...over(new THREE.Triangle(points[i], points[i + 1], points[i + 2]), () => true)
				);
			}
			out.push({
				mesh,
				box: new THREE.Box3().setFromPoints(points),
				planes: hull.faces.map((face) => new THREE.Plane(face.normal, -face.constant)),
				surface,
				// The joints with nothing further out: the elbows with their mittens, the ankles with their feet.
				end:
					mesh.parent!.position.y < 0 &&
					!mesh.parent!.children.some((child) =>
						child.children.some((c) => (c as THREE.Mesh).isMesh)
					)
			});
		}
	});
	return out;
}

/** How deep a point is in a shape, in the shape's own measure; not above nothing where it is outside. */
function depth(shape: Shape, local: THREE.Vector3) {
	let out = Infinity;
	for (const plane of shape.planes) {
		out = Math.min(out, -plane.distanceToPoint(local));
		if (out <= 0) break;
	}
	return out;
}

interface Body {
	who: string;
	figure: Person;
	made: Shape[];
	// Puts the figure as it is at a second, and says what it is at; null where it is not there.
	pose(t: number): { pose: string; settled: boolean } | null;
}

/** A scene: what stands there, who is in it, and the seconds it is looked at. */
interface Scene {
	id: string;
	bodies: Body[];
	times: number[];
	saucer?: {
		solids: Solid[];
		at(t: number): THREE.Matrix4;
		// Whether a point of a part, in her own measure, is something one can be in.
		there(id: string, point: THREE.Vector3): boolean;
	};
}

const world = new THREE.Box3();
const boxOf = (body: Body) => {
	const box = new THREE.Box3();
	for (const shape of body.made)
		box.union(world.copy(shape.box).applyMatrix4(shape.mesh.matrixWorld));
	return box;
};

function scenes(site: SiteFile): Scene[] {
	const people = createPeople(kit as never);
	const body = (
		who: string,
		figure: Person,
		pose: Body['pose'],
		out: { made?: Shape[] } = {}
	): Body => ({ who, figure, pose, made: out.made ?? shapes(figure) });
	// The fairing outside the pressure hull is drawn as closed bands, whose ends cross the hull: inside it
	// there is nothing, so their points there are no solid. The hull is half a metre flatter than it is wide.
	const cabin = (p: THREE.Vector3) =>
		(p.x * p.x + p.z * p.z) / 0.95 ** 2 + (p.y - 0.85) ** 2 / 0.7 ** 2 < 1;
	const inner = new Set(
		model('sp-350')
			.parts.filter((part) => part.hidden_inside || /^hull-/.test(part.id))
			.map((part) => `saucer ${part.id}`)
	);
	const craft = (leave: string[]) =>
		partsOf({ model: 'sp-350', position: [0, 0, 0], turn: 0 } as SiteBuilding, leave);
	const placed = (at: [number, number, number], heading: number, pitch: number) =>
		new THREE.Matrix4().compose(
			new THREE.Vector3(...at),
			new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -heading, pitch, 'YZX')),
			new THREE.Vector3(1, 1, 1)
		);
	const sealed = model('sp-350')
		.parts.filter((part) => part.hidden_inside)
		.map((part) => part.id);
	const data = site as unknown as SiteData & SiteFile;
	const there = (id: string, point: THREE.Vector3) => inner.has(id) || !cabin(point);

	// The walk: everybody stands still, and the saucer is shut.
	const walk: Scene = {
		id: 'the walk',
		times: [0],
		bodies: data.figures.map((one, i) => {
			const swims = one.pose === 'swim';
			const figure = people.make({ suit: one.suit, gear: swims, beanie: one.beanie, who: i });
			figure.set({ pose: one.pose, speed: swims ? 0.2 : 0 }, i * 0.7, swims);
			figure.group.position.set(...one.at);
			figure.group.rotation.y = -one.turn;
			return body(`${one.group} ${i} (${one.pose})`, figure, () => ({
				pose: one.pose,
				settled: true
			}));
		}),
		saucer: {
			solids: craft([...((data.saucer as { leave?: string[] }).leave ?? []), ...sealed]),
			at: () => placed(data.saucer.position, -data.saucer.turn, 0),
			there
		}
	};
	const films = (data.films ?? []).map((film): Scene => {
		const cast = film.things.filter((thing) => thing.kind === 'person');
		const flown = film.things.find((thing) => thing.kind === 'craft');
		const bodies = cast.map((thing, i) => {
			const figure = people.make(
				{
					suit: thing.suit ?? 'plain',
					gear: thing.gear,
					beanie: thing.beanie,
					wear: thing.wear,
					who: thing.who ?? i
				},
				{},
				thing.torch
			);
			return body(`${film.id} ${thing.id}`, figure, (t) => {
				if (t < thing.from || t > thing.to) return null;
				const state = stateAt(thing, t);
				figure.group.position.set(...state.at);
				figure.group.rotation.y = -state.heading;
				const limbs = {
					tuck: track(thing.tracks?.tuck, t, 0),
					reach: track(thing.tracks?.reach, t, 0)
				};
				figure.set({ ...state, ...limbs }, t, false);
				return { pose: state.pose, settled: state.mix >= 1 };
			});
		});
		// Those of the walk who stay on in a film.
		const stayed = walk.bodies.filter((one) => one.who.startsWith('cabin-inside'));
		return {
			id: `the film ${film.id}`,
			times: Array.from({ length: Math.floor(length(film) / STEP) + 1 }, (_, i) => i * STEP),
			bodies: [...bodies, ...stayed],
			saucer: flown
				? {
						solids: craft(flown.leave ?? []),
						there,
						at: (t) => {
							const state = stateAt(flown, t);
							return placed(state.at, state.heading, state.pitch);
						}
					}
				: walk.saucer
		};
	});
	return [walk, ...films];
}

function fixedOf(site: SiteFile): Solid[] {
	const data = site as unknown as SiteData & SiteFile;
	const bed = ground(data.reef, false);
	const under = new THREE.BufferGeometry();
	under.setAttribute('position', new THREE.BufferAttribute(bed.position, 3));
	under.setIndex(bed.index);
	const buildings = (site.buildings ?? []).flatMap((building) =>
		partsOf(building, (building as { leave?: string[] }).leave)
	);
	const own = data.parts.map((part) => solid(`${part.group} ${part.finish}`, shapesOf(part)));
	return [...buildings, ...own, solid('the ground', [under])];
}

interface Fault {
	first: number;
	last: number;
	worst: number;
}

function look(scene: Scene, fixed: Solid[]) {
	const inside = new Map<string, Fault>();
	const loose = new Map<string, Fault>();
	const note = (into: Map<string, Fault>, what: string, t: number, worst: number) => {
		const found = into.get(what);
		if (!found) into.set(what, { first: t, last: t, worst });
		else Object.assign(found, { last: t, worst: Math.max(found.worst, worst) });
	};
	const here = (t: number) =>
		scene.bodies.flatMap((body) => {
			const state = body.pose(t);
			if (!state) return [];
			body.figure.group.updateMatrixWorld(true);
			return [{ body, state, box: boxOf(body) }];
		});
	// Only what is near somebody at some second is gone over.
	const where = new Set<string>();
	for (const t of scene.times) {
		for (const { box } of here(t))
			for (const cell of cells(box.expandByScalar(0.1))) where.add(cell);
	}
	const still = cloud(fixed, where);
	// The saucer's points once, in her own measure: a body is brought to her.
	const hull = scene.saucer
		? cloud(
				scene.saucer.solids.map(({ id, triangles }) => ({ id: `saucer ${id}`, triangles })),
				null
			)
		: null;
	for (const list of hull?.values() ?? []) {
		for (let i = list.length - 1; i >= 0; i--) {
			if (!scene.saucer!.there(list[i][0], list[i][1])) list.splice(i, 1);
		}
	}
	const local = new THREE.Vector3();
	const around = new THREE.Box3();
	const box3 = new THREE.Box3();
	/** How far what holds a body is from the nearest point of it that could rest on something. */
	const rest = (body: Body, pose: string, craft?: THREE.Matrix4) => {
		let held = Infinity;
		const toCraft = craft ? craft.clone().invert() : null;
		for (const shape of body.made) {
			if (pose === 'climb' && !shape.end) continue;
			for (let i = 0; i < shape.surface.length; i += 2) {
				const at = local.copy(shape.surface[i]).applyMatrix4(shape.mesh.matrixWorld);
				// One who sits is held under the thighs, not by the feet.
				if (pose === 'sit' && at.y < body.figure.group.position.y + 0.25) continue;
				const look = (from: Cloud, point: THREE.Vector3) => {
					box3.setFromCenterAndSize(point, new THREE.Vector3().setScalar(2 * HELD));
					for (const cell of cells(box3)) {
						for (const [id, one] of from.get(cell) ?? []) {
							if (pose === 'climb' && id !== 'ladder') continue;
							held = Math.min(held, one.distanceTo(point));
						}
					}
				};
				look(still, at);
				if (hull && toCraft) look(hull, at.clone().applyMatrix4(toCraft));
				if (held <= HELD) return held;
			}
		}
		return held;
	};
	// One who has not stirred since the last second looked at is as before.
	const seen = new Map<Body, { as: string; inside: [string, number][]; held: number }>();
	for (const t of scene.times) {
		const present = here(t);
		const craft = scene.saucer?.at(t);
		const back = new THREE.Matrix4();
		const meet = (from: Cloud, shape: Shape, into: THREE.Matrix4, found: Map<string, number>) => {
			const size = shape.mesh.getWorldScale(local).x;
			box3.copy(shape.box).applyMatrix4(into);
			back.copy(into).invert();
			for (const cell of cells(box3)) {
				for (const [id, point] of from.get(cell) ?? []) {
					if (!box3.containsPoint(point)) continue;
					const deep = depth(shape, local.copy(point).applyMatrix4(back)) * size;
					if (deep > TOUCH && !(id === 'ladder' && shape.end)) {
						found.set(id, Math.max(found.get(id) ?? 0, deep));
					}
				}
			}
		};
		for (const { body, state, box } of present) {
			const toCraft = craft ? craft.clone().invert() : null;
			const as = [
				state.pose,
				...box.min.toArray(),
				...box.max.toArray(),
				...(craft?.elements ?? [])
			]
				.map((v) => (typeof v === 'number' ? v.toFixed(3) : v))
				.join();
			let was = seen.get(body);
			if (was?.as !== as) {
				const found = new Map<string, number>();
				for (const shape of body.made) {
					meet(still, shape, shape.mesh.matrixWorld, found);
					if (hull && toCraft) {
						const beside = new THREE.Matrix4().multiplyMatrices(toCraft, shape.mesh.matrixWorld);
						meet(hull, shape, beside, found);
					}
				}
				const swims = state.pose === 'swim' || state.pose === 'hover';
				const held = swims || !state.settled ? 0 : rest(body, state.pose, craft);
				was = { as, inside: [...found], held };
				seen.set(body, was);
			}
			for (const [id, deep] of was.inside) note(inside, `${body.who} in ${id}`, t, deep);
			const swims = state.pose === 'swim' || state.pose === 'hover';
			if (!swims && state.settled && was.held > HELD) {
				note(loose, `${body.who}, ${state.pose}`, t, Math.min(9, was.held));
			}
		}
		for (let i = 0; i < present.length; i++) {
			for (let j = 0; j < present.length; j++) {
				if (i === j || !present[i].box.intersectsBox(present[j].box)) continue;
				const [a, b] = [present[i].body, present[j].body];
				for (const shape of a.made) {
					const size = shape.mesh.getWorldScale(local).x;
					const back = shape.mesh.matrixWorld.clone().invert();
					world.copy(shape.box).applyMatrix4(shape.mesh.matrixWorld);
					for (const other of b.made) {
						if (!around.copy(other.box).applyMatrix4(other.mesh.matrixWorld).intersectsBox(world)) {
							continue;
						}
						for (let n = 0; n < other.surface.length; n += 2) {
							local.copy(other.surface[n]).applyMatrix4(other.mesh.matrixWorld);
							if (!world.containsPoint(local)) continue;
							const deep = depth(shape, local.applyMatrix4(back)) * size;
							if (deep > TOUCH) note(inside, `${a.who} in ${b.who}`, t, deep);
						}
					}
				}
			}
		}
	}
	const told = (all: Map<string, Fault>, verb: string) =>
		[...all].map(
			([what, f]) =>
				`${what}: ${verb} ${(f.worst * 100).toFixed(0)} cm, ${f.first.toFixed(1)} to ${f.last.toFixed(1)} s`
		);
	return [...told(inside, 'deep by'), ...told(loose, 'held by nothing within')];
}

// A village is gone over where the models it is made of are there: the made-up sample has not all of them.
const whole = sites.filter(
	(site) =>
		site.films?.length &&
		['sp-350', ...(site.buildings ?? []).map((one) => one.model)].every((name) =>
			existsSync(join(contentDir(), 'model', `${name}.json`))
		)
);

describe.skipIf(!whole.length).each(whole)('everybody of $id', (site) => {
	const all = scenes(site);
	const fixed = fixedOf(site);

	it.each(all.map((scene) => [scene.id, scene] as const))(
		'in %s is in nothing and is held by something',
		(_, scene) => {
			expect(look(scene, fixed)).toEqual([]);
		},
		600_000
	);
});

it.runIf(!whole.length)('has no village here with all its models', () => {
	expect(whole).toEqual([]);
});
