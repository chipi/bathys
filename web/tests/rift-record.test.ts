// A rift floor's record holds together: its cameras belong to stops of the day, and what each shows
// cites a source of the model.
import { describe, expect, it } from 'vitest';
import type { ModelFile } from '#lib/model/types.ts';
import { all, first } from './body';

const rifts = all<ModelFile>('model').filter((model) => model.scene?.rift);

describe('a rift floor’s record', () => {
	it('is there to be read', () => {
		first('model with a rift floor', rifts);
	});

	it('names stops of the day and cites sources of its model', () => {
		for (const model of rifts) {
			const day = new Set(model.scene!.stops!.map((stop) => stop.id));
			const sources = new Set(model.sources.map((source) => source.id));
			for (const [id, stop] of Object.entries(model.scene!.rift!.stops)) {
				expect(day.has(id), `${model.id}: '${id}' is a stop of the day`).toBe(true);
				expect(stop.seen.citations.length, `${model.id}: '${id}' cites`).toBeGreaterThan(0);
				for (const { key } of stop.seen.citations) {
					expect(sources.has(key), `${model.id}: '${id}' cites '${key}'`).toBe(true);
				}
			}
		}
	});
});
