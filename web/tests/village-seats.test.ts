// The people in a site's buildings, in the walk and in its films: one who sits has a seat under them, and
// nobody's body is cut by a table, a seat or a desk.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { contentDir } from '#roots';
import { piecesOf } from '../src/lib/model/scene/village/built-from.ts';
import { stateAt } from '../src/lib/model/scene/village/film/timeline.ts';
import type { SceneData } from '../src/lib/model/types.ts';
import type { Point } from '../src/lib/model/types.ts';
import type { SiteBuilding, SiteFile } from '../src/lib/site/types.ts';

const folder = join(contentDir(), 'site');
const sites = existsSync(folder)
	? readdirSync(folder)
			.filter((file) => file.endsWith('.json'))
			.map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')) as SiteFile)
	: [];

// What stands on a floor and can cut a body, by the names a building's model gives its parts.
const SEATS = /^(stool-seats|bench|entry-bench|bunk-north|bunk-south)$/;
const SOLID = /^(table|console|stove)$/;

function furniture(site: SiteFile) {
	return (site.buildings ?? []).flatMap((building) => {
		const file = join(contentDir(), 'model', `${building.model}.json`);
		const data = JSON.parse(readFileSync(file, 'utf8')) as SceneData;
		return data.parts
			.filter((part) => SEATS.test(part.id) || SOLID.test(part.id))
			.map((part) => {
				const triangles: THREE.Triangle[] = [];
				const one = { ...building, data: { ...data, parts: [part] } } as SiteBuilding;
				for (const piece of piecesOf(one)) {
					for (const made of piece.shapes()) {
						const geometry = made.index ? made.toNonIndexed() : made;
						const at = geometry.attributes.position;
						for (let i = 0; i < at.count; i += 3) {
							const one = new THREE.Triangle().setFromAttributeAndIndices(at, i, i + 1, i + 2);
							// A round part has slivers of no area, which have no nearest point.
							if (one.getArea() > 1e-9) triangles.push(one);
						}
					}
				}
				return { id: part.id, seat: SEATS.test(part.id), triangles };
			});
	});
}

interface Placed {
	who: string;
	at: Point;
	sits: boolean;
}

// Everybody who is indoors: the walk's figures, and each film's people at every fifth of a second.
function people(site: SiteFile): Placed[] {
	const still = site.figures
		.filter((one) => one.group.endsWith('-inside'))
		.map((one, i) => ({ who: `walk ${one.group} ${i}`, at: one.at, sits: one.pose === 'sit' }));
	const moving = (site.films ?? []).flatMap((film) =>
		film.things
			.filter((thing) => thing.kind === 'person' && !thing.gear && !thing.dry)
			.flatMap((thing) => {
				const out: Placed[] = [];
				for (let t = thing.from; t < thing.to; t += 0.2) {
					const state = stateAt(thing, t);
					// Getting up, a body passes over its own seat.
					if (state.mix < 1) continue;
					if (!['sit', 'stand', 'walk'].includes(state.pose)) continue;
					out.push({ who: `${film.id} ${thing.id}`, at: state.at, sits: state.pose === 'sit' });
				}
				return out;
			})
	);
	return [...still, ...moving];
}

describe.skipIf(!sites.some((site) => site.buildings?.length)).each(sites)(
	'the people of $id',
	(site) => {
		const things = furniture(site);
		const near = new THREE.Vector3();
		const nearest = (point: THREE.Vector3, triangles: THREE.Triangle[]) =>
			triangles.reduce(
				(best, one) => Math.min(best, one.closestPointToPoint(point, near).distanceTo(point)),
				Infinity
			);

		it('have a seat under them where they sit, and nothing through their bodies', () => {
			const faults = new Set<string>();
			const point = new THREE.Vector3();
			for (const { who, at, sits } of people(site)) {
				if (sits) {
					// A seat's top is 42 to 50 cm over the floor, under the hips.
					const seated = things.some(
						(thing) =>
							thing.seat &&
							[0.42, 0.46, 0.5].some(
								(high) => nearest(point.set(at[0], at[1] + high, at[2]), thing.triangles) < 0.19
							)
					);
					if (!seated) faults.add(`${who} sits on nothing`);
				}
				// The trunk, from the lap to the shoulders, and for one on foot the legs too.
				for (let high = sits ? 0.68 : 0.15; high <= 1.35; high += 0.07) {
					point.set(at[0], at[1] + high, at[2]);
					for (const thing of things) {
						if (nearest(point, thing.triangles) < 0.11) faults.add(`${who} is cut by ${thing.id}`);
					}
				}
			}
			expect([...faults].slice(0, 12)).toEqual([]);
		}, 60_000);
	}
);
