// Every animal of every drawn bottom is in the water: none under the floor or inside a chimney or a block.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { contentDir } from '#roots';
import {
	createGround,
	depthInRock,
	topOf,
	wallOf,
	FOOT
} from '../src/lib/model/scene/abyss/ground.ts';
import { createLight } from '../src/lib/model/scene/abyss/light.ts';
import { feetOf, placesOf, positionAt, type Kind } from '../src/lib/model/scene/abyss/places.ts';
import { bone, onTop, wood } from '../src/lib/model/scene/abyss/shapes.ts';
import type { ModelFile } from '../src/lib/model/types.ts';

const folder = join(contentDir(), 'model');
const models = existsSync(folder)
	? readdirSync(folder)
			.filter((file) => file.endsWith('.json'))
			.map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')) as ModelFile)
			.filter((model) => model.scene?.bottom)
	: [];

describe.skipIf(!models.length).each(models)('the bottom under $id', (model) => {
	const bottom = model.scene!.bottom!;
	const stops = model.scene!.stops!;
	const ground = createGround(bottom, stops);

	it('stands each craft that sits on it at the depth its stop gives', () => {
		for (const { id, feet } of stops) {
			const stop = bottom.stops[id];
			if (!stop || stop.up > 5) continue;
			const craft = bottom.datum_m - feet * FOOT;
			expect(Math.abs(ground.height(...stop.at) - (craft - stop.up)), id).toBeLessThan(0.25);
		}
	});

	it.each([false, true])(
		'keeps every animal out of the rock for a minute (small screen: %s)',
		(small) => {
			const places = placesOf(ground, small);
			const faults: string[] = [];
			const at: [number, number, number] = [0, 0, 0];
			for (const [kind, list] of Object.entries(places) as [Kind, (typeof places)['near']][]) {
				// Those that rest are tried once; the swarm and the fish move.
				const moving = kind === 'near' || kind === 'swim' || kind === 'far' || kind === 'rattail';
				for (let clock = 0; clock < (moving ? 60 : 1); clock += 4) {
					for (const animal of list) {
						positionAt(kind, animal, clock, at);
						// A body's middle, a little off what it sits on.
						const lift = ['near', 'swim', 'far', 'lobster'].includes(kind) ? 0 : 0.02;
						const [nx, ny, nz] = animal.normal;
						const deep = depthInRock(
							ground,
							at[0] + nx * lift,
							at[1] + ny * lift,
							at[2] + nz * lift,
							false
						);
						if (deep > 0.02) faults.push(`${kind}: ${deep.toFixed(3)} m in the rock`);
					}
				}
			}
			expect([...new Set(faults)].slice(0, 12)).toEqual([]);
		},
		60_000
	);

	it('has every kind of animal there, as many as asked', () => {
		const places = placesOf(ground, false);
		const asked = (name: 'anemones' | 'snails') =>
			bottom.chimneys.reduce((sum, one) => sum + one[name], bottom.field[name]);
		expect(places.anemone.length + places.peach.length).toBeGreaterThan(asked('anemones') * 0.9);
		expect(places.snail.length).toBeGreaterThan(asked('snails') * 0.9);
		expect(places.star.length).toBeGreaterThan(bottom.chimlets.stars * 0.9);
		const shrimp = bottom.chimneys.reduce((sum, one) => sum + one.shrimp, 0);
		expect(places.near.length + places.far.length).toBeGreaterThan(shrimp * 0.9);
		expect(places.swim.length).toBeGreaterThan(200);
	});

	it('seats each squat lobster with every foot within 2 cm of the floor or the bone', () => {
		placesOf(ground, false).lobster.forEach((animal, i) => {
			const [e, n] = bottom.lobsters[i];
			const thing = bottom.things.find(
				(one) => one.kind === 'bone' && Math.hypot(one.at[0] - e, one.at[1] - n) < 0.4
			);
			for (const foot of feetOf(animal)) {
				if (!thing) {
					expect(Math.abs(foot.y - ground.surface(foot.x, -foot.z))).toBeLessThan(0.02);
					continue;
				}
				// Into the bone's own frame, and the nearest point of its surface.
				const [x, z] = thing.at;
				const local = foot
					.clone()
					.sub(new THREE.Vector3(x, ground.surface(x, z), -z))
					.applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(thing.turn));
				const p = bone().attributes.position;
				const triangle = new THREE.Triangle();
				const near = new THREE.Vector3();
				let best = Infinity;
				for (let k = 0; k < p.count; k += 3) {
					triangle.a.fromBufferAttribute(p, k);
					triangle.b.fromBufferAttribute(p, k + 1);
					triangle.c.fromBufferAttribute(p, k + 2);
					best = Math.min(best, triangle.closestPointToPoint(local, near).distanceTo(local));
				}
				expect(best).toBeLessThan(0.02);
			}
		});
	});

	it('puts small things on top of a shape, none in the water over it', () => {
		const geometry = wood();
		geometry.computeBoundingBox();
		const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
		const ray = new THREE.Raycaster();
		for (const [x, y, z] of onTop(geometry, 40, 5)) {
			ray.set(new THREE.Vector3(x, y + 0.003, z), new THREE.Vector3(0, -1, 0));
			expect(ray.intersectObject(mesh)[0]?.distance).toBeLessThan(0.006);
		}
	});

	it('has nothing alive on the hot mouth of the broken chimney', () => {
		const chimney = ground.chimneys.find((one) => one.breaks)!;
		const mouth = [chimney.at[0], chimney.base + topOf(chimney, true), -chimney.at[1]];
		const near = Object.values(placesOf(ground, false))
			.flat()
			.filter(({ at }) => Math.hypot(at[0] - mouth[0], at[1] - mouth[1], at[2] - mouth[2]) < 0.3);
		expect(near).toEqual([]);
	});

	it('grows its chimneys without an opening, a broken one lower', () => {
		for (const chimney of ground.chimneys) {
			for (let angle = 0; angle < 6.3; angle += 0.9) {
				expect(wallOf(chimney, 0.1, angle, false)).toBeGreaterThan(chimney.radius * 0.6);
			}
			expect(topOf(chimney, true)).toBeLessThanOrEqual(topOf(chimney, false));
		}
	});
});

describe('the light of a bottom', () => {
	it('compiles for a craft that carries no lamp: no array of none', () => {
		const material = createLight([]).surface('rock');

		expect(material.fragmentShader).not.toContain('[0]');
		expect(material.uniforms.lampAt.value).toHaveLength(1);
	});
});
