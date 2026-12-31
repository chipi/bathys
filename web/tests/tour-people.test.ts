// The people on a ship's tour: each stands on a floor, sits on a seat or lies on the couch, and nothing of
// the room, of the ship or of another person passes through a body.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { describe, expect, it } from 'vitest';
import { contentDir } from '#roots';
import { shaped } from '../src/lib/model/scene/craft.ts';
import { buildCopies } from '../src/lib/model/scene/geometry.ts';
import { posed } from '../src/lib/model/scene/tour/figures.ts';
import { createRooms, openingOf, ROOMS } from '../src/lib/model/scene/tour/rooms.ts';
import type { TourKit } from '../src/lib/model/scene/tour/kit.ts';
import { createPeople } from '../src/lib/model/scene/village/people.ts';
import type { SceneData } from '../src/lib/model/types.ts';
import type { SiteFile } from '../src/lib/site/types.ts';

const folder = join(contentDir(), 'site');
const tours = existsSync(folder)
	? readdirSync(folder)
			.filter((file) => file.endsWith('.json'))
			.map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')) as SiteFile)
			// A tour with nobody aboard has nothing to hold to this.
			.filter((site) => site.tour && site.figures.length)
	: [];

const kit = { three: { ...THREE, mergeGeometries } } as unknown as TourKit;

interface Thing {
	id: string;
	triangles: THREE.Triangle[];
	box: THREE.Box3;
}

function trianglesOf(geometry: THREE.BufferGeometry, matrix?: THREE.Matrix4) {
	const flat = geometry.index ? geometry.toNonIndexed() : geometry;
	const at = flat.attributes.position;
	const out: THREE.Triangle[] = [];
	for (let i = 0; i < at.count; i += 3) {
		const one = new THREE.Triangle().setFromAttributeAndIndices(at, i, i + 1, i + 2);
		if (matrix) for (const p of [one.a, one.b, one.c]) p.applyMatrix4(matrix);
		if (one.getArea() > 1e-10) out.push(one);
	}
	return out;
}

// The ladder of the diving well, and how far across the ship it stands.
const LADDER = 'diving-well-ladder';
const LADDER_AT = -0.89;

const thing = (id: string, triangles: THREE.Triangle[]): Thing => ({
	id,
	triangles,
	box: new THREE.Box3().setFromPoints(triangles.flatMap((t) => [t.a, t.b, t.c]))
});

function meshesOf(group: THREE.Object3D, name: string): Thing[] {
	group.updateMatrixWorld(true);
	const out: Thing[] = [];
	let n = 0;
	group.traverse((o) => {
		const mesh = o as THREE.Mesh;
		if (mesh.isMesh)
			out.push(thing(`${name} ${n++}`, trianglesOf(mesh.geometry, mesh.matrixWorld)));
	});
	return out;
}

// The ship's own parts that stand at a stop, but for those the stop takes away or cuts.
function ship(site: SiteFile, keep: (part: SceneData['parts'][number]) => boolean): Thing[] {
	const model = site.tour!;
	const data = JSON.parse(
		readFileSync(join(contentDir(), 'model', `${model}.json`), 'utf8')
	) as SceneData;
	return data.parts.flatMap((part) => {
		if (!shaped(part) || part.mount || part.aside) return [];
		if (!keep(part)) return [];
		return buildCopies(part, data.parts).map((copy) => thing(part.id, trianglesOf(copy.geometry)));
	});
}

// Where an edge of one surface goes through a triangle of the other.
const ray = new THREE.Ray();
const hit = new THREE.Vector3();
function pierces(edges: THREE.Triangle[], faces: THREE.Triangle[], lowest: number) {
	for (const one of edges) {
		for (const [from, to] of [
			[one.a, one.b],
			[one.b, one.c],
			[one.c, one.a]
		]) {
			const long = from.distanceTo(to);
			ray.set(from, to.clone().sub(from).normalize());
			const box = new THREE.Box3().setFromPoints([from, to]);
			for (const face of faces) {
				if (!box.intersectsTriangle(face)) continue;
				if (!ray.intersectTriangle(face.a, face.b, face.c, false, hit)) continue;
				// Soles rest on the floor: what meets them at the very bottom only touches.
				if (hit.distanceTo(from) <= long && hit.y > lowest) return true;
			}
		}
	}
	return false;
}

// The height of the first surface under a point.
function under(point: THREE.Vector3, things: Thing[]) {
	ray.set(point, new THREE.Vector3(0, -1, 0));
	let best = -Infinity;
	for (const one of things) {
		for (const face of one.triangles) {
			if (ray.intersectTriangle(face.a, face.b, face.c, false, hit)) best = Math.max(best, hit.y);
		}
	}
	return best;
}

// Content with no tour has nothing to hold to this.
if (!tours.length) describe.skip('the people aboard', () => it('have no tour to be on', () => {}));

describe.each(tours)('the people aboard on $id', (site) => {
	const maker = createPeople(kit.three as never);
	const model = JSON.parse(
		readFileSync(join(contentDir(), 'model', `${site.tour}.json`), 'utf8')
	) as SceneData;
	const well = openingOf(model);
	const furnished = createRooms(kit, well);
	const all = site.figures.map((one, i) => ({
		one,
		who: `${one.group} ${i}`,
		person: posed(maker, one, i)
	}));

	it('are at stops of the tour', () => {
		const stops = new Set(site.stops.map((stop) => stop.id));
		expect(all.filter(({ one }) => !stops.has(one.group)).map(({ who }) => who)).toEqual([]);
	});

	it.each(site.stops.map((stop) => stop.id))(
		'stand, sit or lie on something and pass through nothing: %s',
		(stop) => {
			// The well is seen with the galley over it: who stands in either stands in both.
			const shaft = stop === 'galley' || stop === 'well';
			const with_ = shaft ? ['galley', 'well'] : [stop];
			const here = all.filter(({ one }) => with_.includes(one.group));
			if (!here.length) return;
			const room = ROOMS[shaft ? 'galley' : stop];
			const lies = here.every(({ one }) => one.pose === 'swim' && one.suit !== 'black');
			const things = [
				...(room ? meshesOf(furnished.rooms.get(shaft ? 'galley' : stop)!, `room ${stop}`) : []),
				// The water is no solid, and the ladder is what a diver's hands and feet are on.
				...ship(site, (part) =>
					lies
						? part.hidden_inside === 'nose'
						: !(room && part.hidden_inside) ||
							(shaft && part.cut === 'well' && part.finish !== 'sea' && part.id !== LADDER)
				)
			];
			// A room's cut takes the ship away above its floor.
			const standing = room
				? things.filter(
						(t) =>
							t.id.startsWith('room ') ||
							t.id.startsWith('diving-well') ||
							t.box.max.x < room.x[0] ||
							t.box.min.x > room.x[1]
					)
				: things;
			const faults: string[] = [];
			const rungs = shaft ? ship(site, (part) => part.id === LADDER) : [];
			const bodies = here.map(({ one, who, person }) => {
				const parts = meshesOf(person.group, who);
				const box = parts.reduce((sum, p) => sum.union(p.box), new THREE.Box3());
				return { one, who, parts, box };
			});
			for (const [n, { one, who, parts, box }] of bodies.entries()) {
				const skin = parts.flatMap((p) => p.triangles);
				const lowest = box.min.y + 0.02;
				for (const other of standing) {
					if (!other.box.intersectsBox(box)) continue;
					const near = other.triangles.filter((t) => box.intersectsTriangle(t));
					if (!near.length) continue;
					if (pierces(skin, near, lowest) || pierces(near, skin, lowest)) {
						faults.push(`${who} is cut by ${other.id} at height ${other.box.max.y.toFixed(2)}`);
					}
				}
				for (const other of bodies.slice(n + 1)) {
					if (!other.box.intersectsBox(box)) continue;
					const theirs = other.parts.flatMap((p) => p.triangles);
					if (pierces(skin, theirs, -Infinity)) faults.push(`${who} passes through ${other.who}`);
				}
				const [x, y, z] = one.at;
				if (one.pose === 'stand') {
					const floor = under(new THREE.Vector3(x, box.min.y + 0.06, z), standing);
					if (Math.abs(box.min.y - floor) > 0.04) {
						faults.push(`${who} stands ${(box.min.y - floor).toFixed(2)} m off a floor`);
					}
				}
				if (one.pose === 'sit') {
					const seat = under(new THREE.Vector3(x, y + 0.5, z), standing);
					if (seat - y < 0.4 || seat - y > 0.5) {
						faults.push(`${who} has a seat ${(seat - y).toFixed(2)} m high under the hips`);
					}
					const floor = under(new THREE.Vector3(x, y + 0.02, z), standing);
					if (Math.abs(y - floor) > 0.04) faults.push(`${who} has no floor under the seat`);
					if (box.min.y - y > 0.12) faults.push(`${who} has the feet in the air`);
				}
				// In a room each is turned to what they are at: a table, a stove, a wheel is within reach ahead.
				if (room && one.pose !== 'swim' && one.group !== 'well') {
					const ahead = new THREE.Vector3(Math.cos(-one.turn), 0, -Math.sin(-one.turn));
					const facing = [0.6, 0.7, 0.75, 0.8, 0.9, 0.95].some((high) => {
						ray.set(new THREE.Vector3(x, y + high, z), ahead);
						return standing.some((t) =>
							t.triangles.some(
								(f) =>
									ray.intersectTriangle(f.a, f.b, f.c, false, hit) &&
									hit.distanceTo(ray.origin) < 0.8
							)
						);
					});
					if (!facing) faults.push(`${who} is turned to nothing`);
				}
				// The diver holds to the ladder, on a rung.
				if (one.pose === 'swim' && one.suit === 'black') {
					const rung = under(new THREE.Vector3(x, box.min.y + 0.35, LADDER_AT), rungs);
					if (!Number.isFinite(rung) || box.min.y + 0.35 - rung > 0.4)
						faults.push(`${who} is on no ladder`);
				}
				if (one.pose === 'swim' && one.suit !== 'black') {
					const couch = under(new THREE.Vector3(x, y + 0.02, z), standing);
					if (y - couch > 0.16) faults.push(`${who} lies on nothing`);
				}
			}
			expect([...new Set(faults)]).toEqual([]);
		},
		120_000
	);
});
