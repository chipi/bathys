import { describe, expect, it } from 'vitest';
import { floorOf, linksStops, sideAt, windowNoteAt, type Floor } from './floors.ts';
import { firstSentence } from './sentence.ts';
import type { ShippedScene } from './types.ts';
import { all } from '../../../tests/body';

const NOTE = 'What the window shows. What lies in the silt is not a picture of an animal.';

const scene = (more: object) =>
	({ window: { part: 'port', half_angle: 30, look: 20, note: NOTE }, ...more }) as ShippedScene;

const floor = (sights: Record<string, string>) =>
	({ lamp: '#ffffff', loss: [0.3, 0.1, 0.05], sights }) as ShippedScene['plain'];

// One scene of each floor. Those with a plain one name the same stops, with their own sights.
const DIVES: Record<Floor, ShippedScene> = {
	bottom: scene({ bottom: {} }),
	rift: scene({ rift: {} }),
	walk: scene({ coral: { height: 1, at: [[0, 0]] } }),
	reported: scene({ plain: floor({ first: 'pale-shape', second: 'shrimp' }) }),
	trench: scene({ plain: floor({ first: 'amphipods', second: 'close-life' }) }),
	sea: scene({})
};

describe('the rules of a dive', () => {
	it('tells each floor from the others', () => {
		for (const [name, world] of Object.entries(DIVES)) expect(floorOf(world)).toBe(name);
	});

	it('opens a stop from the sphere on the floor of the reported shape alone', () => {
		for (const [name, world] of Object.entries(DIVES)) {
			for (const stop of ['first', 'second']) {
				expect(sideAt(world, stop), name).toBe(name === 'reported' ? 'sphere' : 'out');
			}
			expect(sideAt(world, 'third'), name).toBe('out');
		}
	});

	it('cuts the window note on that floor alone, away from the stop of the shape', () => {
		for (const [name, world] of Object.entries(DIVES)) {
			expect(windowNoteAt(world, 'first'), name).toBe(NOTE);
			const elsewhere = name === 'reported' ? firstSentence(NOTE) : NOTE;
			expect(windowNoteAt(world, 'second'), name).toBe(elsewhere);
		}
	});

	it('adds the pages that tell more on that floor alone', () => {
		for (const [name, world] of Object.entries(DIVES)) {
			expect(linksStops(world), name).toBe(name === 'reported');
		}
	});

	it('holds for every scene of the content', () => {
		for (const model of all<{ id: string; scene?: ShippedScene }>('model')) {
			const world = model.scene;
			if (!world || floorOf(world) === 'reported') continue;
			expect(linksStops(world), model.id).toBe(false);
			for (const stop of Object.keys(world.plain?.sights ?? {})) {
				expect(sideAt(world, stop), `${model.id}/${stop}`).toBe('out');
				expect(windowNoteAt(world, stop), `${model.id}/${stop}`).toBe(world.window?.note);
			}
		}
	});
});
