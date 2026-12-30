// The craft's outlines are kept, ready before the tests, and no other than tracing gives.
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { silhouette } from '#lib/model/silhouette.ts';
import type { ModelFile } from '#lib/model/types.ts';
import { keptAt, modelOutline } from '#lib/server/outlines.ts';
import { all } from './body';

const made = (width: number) =>
	({
		parts: [
			{
				id: 'hull',
				system: 'Hull',
				modelled: true,
				shape: 'box',
				params: { size: [width, 2, 1] },
				position: [0, 1, 0],
				count: 1
			}
		]
	}) as unknown as ModelFile;

describe('the outlines of the craft', () => {
	it('stand ready before the first test, one for each model', () => {
		const missing = all<ModelFile>('model').filter((model) => !existsSync(keptAt(model)));
		expect(missing.map(({ id }) => id)).toEqual([]);
	});

	it('are what tracing gives, and are then read, not traced', () => {
		const model = made(4);
		rmSync(keptAt(model), { force: true });
		const traced = silhouette(model.parts, [], 0);
		expect(traced).not.toBe('');
		expect(modelOutline(model)).toBe(traced);
		writeFileSync(keptAt(model), 'kept');
		expect(modelOutline(model)).toBe('kept');
		rmSync(keptAt(model));
	});

	it('are traced anew for a changed model', () => {
		expect(keptAt(made(5))).not.toBe(keptAt(made(4)));
	});
});
