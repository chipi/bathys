// Every animal of every drawn bottom is in the water: none under the floor or inside a chimney or a block.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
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
import { placesOf, positionAt, type Kind } from '../src/lib/model/scene/abyss/places.ts';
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
				const moving = kind === 'near' || kind === 'far' || kind === 'rattail';
				for (let clock = 0; clock < (moving ? 60 : 1); clock += 4) {
					for (const animal of list) {
						positionAt(kind, animal, clock, at);
						// A body's middle, a little off what it sits on.
						const lift = kind === 'near' || kind === 'far' || kind === 'lobster' ? 0 : 0.02;
						const deep = depthInRock(ground, at[0], at[1] + lift, at[2], false);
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
		expect(places.anemone.length).toBeGreaterThan(asked('anemones') * 0.9);
		expect(places.snail.length).toBeGreaterThan(asked('snails') * 0.9);
		expect(places.star.length).toBeGreaterThan(bottom.chimlets.stars * 0.9);
		const shrimp = bottom.chimneys.reduce((sum, one) => sum + one.shrimp, 0);
		expect(places.near.length + places.far.length).toBeGreaterThan(shrimp * 0.9);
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
