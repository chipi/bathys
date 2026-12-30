// The films of every visit: the clock is exact, no eye goes into a wall, the rock or through the ground, and
// nobody in them swims through rock or faster than a diver can.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { contentDir } from '#roots';
import {
	breaths,
	cameraAt,
	inAir,
	length,
	shotAt,
	stateAt,
	surfacingsOf,
	track
} from '../src/lib/model/scene/village/film/timeline.ts';
import { ground } from '../src/lib/model/scene/village/reef.ts';
import { piecesOf } from '../src/lib/model/scene/village/built-from.ts';
import { shapesOf } from '../src/lib/model/scene/village/shapes.ts';
import type { SceneData } from '../src/lib/model/types.ts';
import type { FilmData } from '../src/lib/site/film.ts';
import type { SiteBuilding, SiteFile } from '../src/lib/site/types.ts';
import { depthInRock } from './village-rock.ts';

const folder = join(contentDir(), 'site');
const sites = existsSync(folder)
	? readdirSync(folder)
			.filter((file) => file.endsWith('.json'))
			.map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')) as SiteFile)
	: [];
const films = sites.flatMap((site) =>
	(site.films ?? []).map((film) => [site.id, film.id, site, film] as const)
);

const two: FilmData = {
	id: 'two',
	shots: [
		{
			id: 'a',
			seconds: 4,
			eye: [
				[0, -5, 0],
				[4, -5, 0]
			],
			look: [[0, -6, 0]]
		},
		{ id: 'b', seconds: 2, eye: [[9, -5, 0]], look: [[0, -6, 0]] }
	],
	things: []
};

describe('the clock of a film', () => {
	it('knows its shots and keeps its ends', () => {
		expect(length(two)).toBe(6);
		expect(shotAt(two, 0).shot.id).toBe('a');
		expect(shotAt(two, 4).shot.id).toBe('b');
		expect(shotAt(two, 99)).toMatchObject({ index: 1, u: 1 });
		expect(cameraAt(two, 0, false).eye).toEqual([0, -5, 0]);
		expect(cameraAt(two, 3.999999, false).eye[0]).toBeCloseTo(4, 3);
	});

	it('gives the same picture for the same second, however it was reached', () => {
		const direct = cameraAt(two, 2.5, false);
		cameraAt(two, 5, false);
		expect(cameraAt(two, 2.5, false)).toEqual(direct);
		expect(breaths(12.3, 2)).toEqual(breaths(12.3, 2));
	});

	it('walks a track from value to value, and jumps at two values of one second', () => {
		expect(
			track(
				[
					[1, 0],
					[3, 2]
				],
				2,
				9
			)
		).toBe(1);
		expect(
			track(
				[
					[1, 0],
					[1, 5]
				],
				1.01,
				9
			)
		).toBe(5);
		expect(track(undefined, 2, 9)).toBe(9);
	});
});

// Every triangle of the buildings, by the layer a shot may take off.
function walls(site: SiteFile, taken: string[] = []) {
	// The site's own parts, and each building as its model has it.
	const pieces = site.parts.map((part) => ({
		id: part.id,
		group: part.group,
		layer: part.layer,
		finish: part.finish,
		shapes: () => shapesOf(part)
	}));
	const buildings = (site.buildings ?? []).flatMap((building) => {
		const file = join(contentDir(), 'model', `${building.model}.json`);
		const data = JSON.parse(readFileSync(file, 'utf8')) as SceneData;
		return piecesOf({ ...building, data } as SiteBuilding).map((piece, i) => ({
			...piece,
			id: `${building.model}-${i}-${piece.finish}`
		}));
	});
	return [...pieces, ...buildings]
		.filter((part) => part.finish !== 'water')
		.map((part) => {
			const triangles: THREE.Triangle[] = [];
			const box = new THREE.Box3();
			for (const made of part.shapes()) {
				const geometry = made.index ? made.toNonIndexed() : made;
				const at = geometry.attributes.position;
				for (let i = 0; i < at.count; i += 3) {
					const triangle = new THREE.Triangle().setFromAttributeAndIndices(at, i, i + 1, i + 2);
					triangles.push(triangle);
					box.expandByPoint(triangle.a).expandByPoint(triangle.b).expandByPoint(triangle.c);
				}
			}
			const moved = taken.includes(`${part.group}|${part.finish}`);
			return { id: part.id, layer: part.layer, triangles, box, moved };
		});
}

const STEP = 0.2;

// The first fault of each kind, so that a list stays readable.
const heads = (faults: string[]) =>
	[...new Map(faults.map((one) => [one.split(' at ')[0], one])).values()].slice(0, 10);

describe.skipIf(!films.length).each(films)('%s, the film %s', (_, __, site, film) => {
	const surface = ground(site.reef, false);
	const buried = depthInRock(surface);
	const built = walls(site, film.without);

	it.each([false, true])(
		'keeps the eye out of walls and rock, and under the water (held upright: %s)',
		(narrow) => {
			const faults: string[] = [];
			const near = new THREE.Vector3();
			const eye = new THREE.Vector3();
			for (let t = 0; t <= length(film); t += STEP) {
				const { shot } = shotAt(film, t);
				eye.set(...cameraAt(film, t, narrow).eye);
				if (eye.y > -0.5) faults.push(`${shot.id}: above the water at ${t.toFixed(1)} s`);
				if (buried(eye) > 0) faults.push(`${shot.id}: in the rock at ${t.toFixed(1)} s`);
				for (const part of built) {
					if (part.layer && shot.hide?.includes(part.layer)) continue;
					if (part.box.distanceToPoint(eye) > 0.09) continue;
					// Nearer than the eye's own near plane would cut a wall open.
					const cut = part.triangles.some(
						(one) => one.closestPointToPoint(eye, near).distanceTo(eye) < 0.085
					);
					if (cut) faults.push(`${shot.id}: in ${part.id} at ${t.toFixed(1)} s`);
				}
			}
			expect(faults.slice(0, 8)).toEqual([]);
		},
		60_000
	);

	// The craft's room, round her own upright axis: [out to this radius, from this height, to this height],
	// a little more than her model measures without its aerial and mast.
	// Then her half width to either side, which her corners alone pass.
	const ROOM = [
		[1.0, 0, 1.69, 1.47],
		[1.5, 0, 1.49, 1.47],
		[1.775, 0.75, 1.1, 1.47]
	];

	it.each(film.things.filter((thing) => thing.kind === 'craft').map((thing) => [thing.id, thing]))(
		'%s never cuts into a building, a rim, a leg or the rock',
		(_, craft) => {
			const faults: string[] = [];
			const point = new THREE.Vector3();
			for (let t = craft.from; t <= craft.to; t += STEP) {
				const { at, heading } = stateAt(craft, t);
				const near = new THREE.Box3().setFromCenterAndSize(
					new THREE.Vector3(at[0], at[1] + 0.85, at[2]),
					new THREE.Vector3(3.6, 1.7, 3.6)
				);
				for (const [dx, dy, dz] of [
					[0, 0, 0],
					[1.5, 0.1, 0],
					[-1.5, 0.1, 0],
					[0, 0.1, 1.5],
					[0, 0.1, -1.5]
				]) {
					point.set(at[0] + dx, at[1] + dy, at[2] + dz);
					if (buried(point) > 0.02) faults.push(`in the rock at ${t.toFixed(1)} s`);
				}
				for (const part of built) {
					if (!near.intersectsBox(part.box)) continue;
					const inside = part.triangles.some(({ a, b, c }) =>
						// Its corners, the middles of its sides and its own middle.
						[
							[1, 0, 0],
							[0, 1, 0],
							[0, 0, 1],
							[1, 1, 0],
							[1, 0, 1],
							[0, 1, 1],
							[1, 1, 1]
						].some(([i, j, k]) => {
							point.set(0, 0, 0).addScaledVector(a, i).addScaledVector(b, j).addScaledVector(c, k);
							point.divideScalar(i + j + k);
							const r = Math.hypot(point.x - at[0], point.z - at[2]);
							const y = point.y - at[1];
							const side = Math.abs(
								(point.z - at[2]) * Math.cos(heading) - (point.x - at[0]) * Math.sin(heading)
							);
							return ROOM.some(
								([out, from, to, half]) => r < out && side < half && y > from && y < to
							);
						})
					);
					// What the film draws for itself, moving, is not a wall.
					if (inside && !part.moved) faults.push(`cuts ${part.id} at ${t.toFixed(1)} s`);
				}
			}
			expect(heads(faults)).toEqual([]);
		},
		60_000
	);

	it('keeps its people out of the rock, and no swimmer or craft faster than it could go', () => {
		const faults: string[] = [];
		for (const thing of film.things) {
			for (let t = thing.from; t <= thing.to; t += STEP) {
				const state = stateAt(thing, t);
				const at = new THREE.Vector3(...state.at);
				if (buried(at) > 0.05) faults.push(`${thing.id}: in the rock at ${t.toFixed(1)} s`);
				// US Navy divers were measured at up to 0.625 m a second.
				// The saucer made 0.6 to 1 knot (Busby), 0.31 to 0.51 m a second.
				const most = thing.kind === 'craft' ? 0.55 : state.pose === 'swim' ? 0.62 : Infinity;
				if (state.speed > most) {
					faults.push(`${thing.id}: ${state.speed.toFixed(2)} m/s at ${t.toFixed(1)} s`);
				}
			}
		}
		expect([...new Set(faults)].slice(0, 8)).toEqual([]);
	});

	it('comes up into air only through the water in a floor', () => {
		for (const t of surfacingsOf(film, site.water.air)) {
			expect(inAir(site.water.air, cameraAt(film, t, false).eye)).toBe(true);
		}
	});

	it('has a sentence and a source for every shot, and a thing to leave for that the walk knows', () => {
		const stops = site.stops.map((stop) => stop.id);
		for (const shot of film.shots) {
			expect(shot.text.length, shot.id).toBeGreaterThan(20);
			expect(shot.citations.length, shot.id).toBeGreaterThan(0);
			if (shot.stop) expect(stops).toContain(shot.stop);
		}
	});
});
