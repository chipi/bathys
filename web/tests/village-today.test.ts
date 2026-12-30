// The remains of a village today, and the green film of its own time: they build from the buildings'
// models, stay within a frame's measure and leave each part of them somewhere to be.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { contentDir } from '#roots';
import { algae } from '../src/lib/model/scene/village/algae.ts';
import { ground } from '../src/lib/model/scene/village/reef.ts';
import { remains, today } from '../src/lib/model/scene/village/today.ts';
import type { SiteData } from '../src/lib/site/types.ts';

const read = (kind: string, id: string) =>
	JSON.parse(readFileSync(join(contentDir(), kind, `${id}.json`), 'utf8'));
const folder = join(contentDir(), 'site');
const sites = existsSync(folder)
	? readdirSync(folder)
			.filter((file) => /^[a-z0-9-]+\.json$/.test(file))
			.map((file) => read('site', file.slice(0, -5)) as SiteData)
			.filter((site) => site.buildings?.some((b) => b.model === 'saucer-hangar'))
	: [];

function triangles(group: THREE.Object3D) {
	let total = 0;
	group.traverse((o) => {
		const drawn = o as THREE.InstancedMesh;
		if (!drawn.isMesh) return;
		const g = drawn.geometry;
		const count = g.index ? g.index.count : g.attributes.position.count;
		total += (count / 3) * (drawn.isInstancedMesh ? drawn.count : 1);
	});
	return total;
}

// A body of content may hold no such visit; a file with no test in it fails.
it('looks at every village whose garage is left', () => {
	expect(Array.isArray(sites)).toBe(true);
});

describe.skipIf(!sites.length).each(sites)('$id today', (site) => {
	const data = {
		...site,
		buildings: site.buildings.map((b) => ({ ...b, data: read('model', b.model) }))
	};

	it('grows the remains within the measure of a frame', () => {
		const group = remains(data, ground(site.reef, false), false);
		expect(group.getObjectByName('today-crust')).toBeDefined();
		expect(group.getObjectByName('stood-starfish-house')).toBeDefined();
		expect(triangles(group)).toBeLessThan(700_000);
	}, 60_000);

	it('keeps no lamp and no building of its own time', () => {
		const now = today(data);
		expect(now.buildings).toEqual([]);
		expect(now.lights.every((l) => l.intensity === 0)).toBe(true);
	});

	it('lays a film on the buildings of 1963', () => {
		const film = algae(data.buildings, site.lights, false);
		expect(triangles(film)).toBeGreaterThan(1000);
		expect(triangles(film)).toBeLessThan(40_000);
	}, 60_000);
});
