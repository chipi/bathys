// A diver going down out of a house: from the first rung until clear of it, no part of the building passes
// through the body, and there is no jump in where the diver is.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { describe, expect, it } from 'vitest';
import { contentDir } from '#roots';
import { piecesOf } from '../src/lib/model/scene/village/built-from.ts';
import { shotAt, stateAt, track } from '../src/lib/model/scene/village/film/timeline.ts';
import { createPeople } from '../src/lib/model/scene/village/people.ts';
import type { SceneData } from '../src/lib/model/types.ts';
import type { FilmFile } from '../src/lib/site/film.ts';
import type { SiteBuilding, SiteFile } from '../src/lib/site/types.ts';

const folder = join(contentDir(), 'site');
const sites = existsSync(folder)
	? readdirSync(folder)
			.filter((file) => file.endsWith('.json'))
			.map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')) as SiteFile)
	: [];
// Each diver who is shown climbing down, in each film.
const climbers = sites.flatMap((site) =>
	(site.films ?? []).flatMap((film) =>
		film.things
			.filter((thing) => thing.keys.some((key) => key.pose === 'climb'))
			.map((thing) => [film.id, thing.id, site, film, thing] as const)
	)
);

// Points over every building part, close enough together that none slips past a limb. Water and the ladder
// that hands and feet are on are left out.
function solids(site: SiteFile, near: THREE.Box3) {
	const points: [string, THREE.Vector3][] = [];
	const triangle = new THREE.Triangle();
	for (const building of site.buildings ?? []) {
		const file = join(contentDir(), 'model', `${building.model}.json`);
		const data = JSON.parse(readFileSync(file, 'utf8')) as SceneData;
		for (const part of data.parts) {
			if (part.id === 'ladder' || part.finish === 'water') continue;
			if ((building as { leave?: string[] }).leave?.includes(part.id)) continue;
			const one = { ...building, data: { ...data, parts: [part] } } as SiteBuilding;
			for (const piece of piecesOf(one)) {
				for (const made of piece.shapes()) {
					const geometry = made.index ? made.toNonIndexed() : made;
					const at = geometry.attributes.position;
					for (let i = 0; i < at.count; i += 3) {
						triangle.setFromAttributeAndIndices(at, i, i + 1, i + 2);
						const box = new THREE.Box3().setFromPoints([triangle.a, triangle.b, triangle.c]);
						if (!box.intersectsBox(near)) continue;
						const longest = Math.max(
							triangle.a.distanceTo(triangle.b),
							triangle.b.distanceTo(triangle.c),
							triangle.c.distanceTo(triangle.a)
						);
						const n = Math.min(60, Math.max(1, Math.ceil(longest / 0.03)));
						for (let u = 0; u <= n; u++) {
							for (let v = 0; v <= n - u; v++) {
								const point = new THREE.Vector3()
									.addScaledVector(triangle.a, u / n)
									.addScaledVector(triangle.b, v / n)
									.addScaledVector(triangle.c, 1 - (u + v) / n);
								if (near.containsPoint(point)) points.push([part.id, point]);
							}
						}
					}
				}
			}
		}
	}
	return points;
}

// The parts a body has points of inside it.
function hits(body: THREE.Object3D, all: [string, THREE.Vector3][]) {
	const found = new Map<string, THREE.Vector3>();
	const local = new THREE.Vector3();
	const around = new THREE.Box3().setFromObject(body);
	const close = all.filter(([, point]) => around.containsPoint(point));
	body.traverse((o) => {
		const mesh = o as THREE.Mesh;
		if (!mesh.isMesh) return;
		mesh.geometry.computeBoundingBox();
		// A limb is rounder than its box: the box is drawn in a little.
		const box = mesh.geometry.boundingBox!.clone();
		box.expandByVector(box.getSize(new THREE.Vector3()).multiplyScalar(-0.1));
		const back = mesh.matrixWorld.clone().invert();
		const world = box.clone().applyMatrix4(mesh.matrixWorld);
		for (const [id, point] of close) {
			if (!found.has(id) && world.containsPoint(point)) {
				if (box.containsPoint(local.copy(point).applyMatrix4(back))) found.set(id, point);
			}
		}
	});
	return found;
}

describe.skipIf(!climbers.length).each(climbers)('%s, the diver %s', (_, __, site, film, thing) => {
	const people = createPeople({ ...THREE, mergeGeometries } as never);
	const figure = people.make({ suit: thing.suit ?? 'black', gear: thing.gear, who: 0 });
	const shot = shotAt(film as FilmFile, thing.keys.find((key) => key.pose === 'climb')!.t + 0.01);

	const pose = (t: number) => {
		const state = stateAt(thing, t);
		figure.group.position.set(...state.at);
		figure.group.rotation.y = -state.heading;
		const limbs = {
			tuck: track(thing.tracks?.tuck, t, 0),
			reach: track(thing.tracks?.reach, t, 0)
		};
		figure.set({ ...state, ...limbs }, t, true);
		figure.group.updateMatrixWorld(true);
		return state;
	};

	it('passes through nothing of the house on the way down and out', () => {
		const near = new THREE.Box3();
		for (let t = shot.start; t < shot.start + shot.shot.seconds; t += 0.25) {
			pose(t);
			near.expandByObject(figure.group);
		}
		const all = solids(site, near);
		const faults = new Map<string, string>();
		for (let t = shot.start; t < shot.start + shot.shot.seconds - 0.01; t += 0.1) {
			pose(t);
			for (const [id] of hits(figure.group, all)) {
				if (!faults.has(id)) faults.set(id, `through ${id} at ${t.toFixed(1)} s`);
			}
		}
		expect([...faults.values()]).toEqual([]);
	}, 120_000);

	it('never jumps from one place to another within a shot', () => {
		const faults: string[] = [];
		let before: THREE.Vector3 | null = null;
		for (let t = shot.start + 0.01; t < shot.start + shot.shot.seconds; t += 0.05) {
			pose(t);
			// The hips, which every pose turns about.
			const middle = figure.group.children[0].getWorldPosition(new THREE.Vector3());
			// Faster than two metres a second is a jump.
			if (before && middle.distanceTo(before) > 0.1) faults.push(`a jump at ${t.toFixed(2)} s`);
			before = middle;
		}
		expect(faults).toEqual([]);
	});
});

// The diver who unhooks the saucer: clear of the dome and of her hull, with a hand on the cable as it goes.
const handlers = sites.flatMap((site) =>
	(site.films ?? []).flatMap((film) =>
		film.things
			.filter((thing) => thing.kind === 'person' && thing.tracks?.reach)
			.map((thing) => [film.id, thing.id, site, film, thing] as const)
	)
);

describe.skipIf(!handlers.length).each(handlers)('%s, the diver %s', (_, __, site, film, thing) => {
	const people = createPeople({ ...THREE, mergeGeometries } as never);
	const figure = people.make({ suit: thing.suit ?? 'black', gear: thing.gear, who: 1 });
	const craft = film.things.find((one) => one.kind === 'craft')!;

	const pose = (t: number) => {
		const state = stateAt(thing, t);
		figure.group.position.set(...state.at);
		figure.group.rotation.y = -state.heading;
		figure.set({ ...state, reach: track(thing.tracks?.reach, t, 0) }, t, true);
		figure.group.updateMatrixWorld(true);
	};

	it('passes through nothing of the dome or the saucer', { timeout: 120_000 }, () => {
		const faults = new Map<string, string>();
		for (let t = thing.from; t < thing.to; t += 0.25) {
			pose(t);
			const craftAt = stateAt(craft, t);
			const hull = {
				model: craft.model,
				leave: craft.leave,
				position: craftAt.at,
				turn: craftAt.heading
			} as SiteBuilding;
			const near = new THREE.Box3().setFromObject(figure.group);
			const all = solids({ ...site, buildings: [...(site.buildings ?? []), hull] }, near);
			for (const [id] of hits(figure.group, all)) {
				if (!faults.has(id)) faults.set(id, `through ${id} at ${t.toFixed(2)} s`);
			}
		}
		expect([...faults.values()]).toEqual([]);
	});

	it('has a hand at the cable when she is cast off', () => {
		const off = film.tracks!.cable.find(([, length]) => length === 0)![0];
		pose(off - 0.05);
		const eyes = stateAt(craft, off).at;
		// The cable comes straight down at x 0.95, z -10, to 1.68 m above her keel.
		const hook = new THREE.Vector3(0.95, eyes[1] + 1.68, -10);
		let nearest = Infinity;
		figure.group.traverse((o) => {
			const mesh = o as THREE.Mesh;
			if (!mesh.isMesh) return;
			const box = new THREE.Box3().setFromObject(mesh);
			nearest = Math.min(nearest, box.distanceToPoint(hook));
		});
		expect(nearest).toBeLessThan(0.2);
	});
});
