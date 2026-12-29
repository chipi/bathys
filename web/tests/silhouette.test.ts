// The flat outline of a craft, traced from made-up boxes.
import { describe, expect, it } from 'vitest';
import { silhouette } from '#lib/model/silhouette.ts';
import type { ModelFile } from '#lib/model/types.ts';

const box = (id: string, system: string, position: number[], size: number[]) =>
	({
		id,
		system,
		modelled: true,
		shape: 'box',
		params: { size },
		position,
		count: 1
	}) as unknown as ModelFile['parts'][number];

const corners = (path: string) =>
	[...path.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);

describe('the outline of a craft', () => {
	const parts = [
		box('hull', 'Hull', [0, 1, 0], [4, 2, 1]),
		box('seat', 'Cabin', [9, 1, 0], [1, 1, 1])
	];

	it('follows what is drawn, y downward, and leaves out the systems named', () => {
		const found = corners(silhouette(parts, ['Cabin'], 0));
		expect(Math.min(...found.map(([x]) => x))).toBeCloseTo(-2, 1);
		expect(Math.max(...found.map(([x]) => x))).toBeCloseTo(2, 1);
		expect(Math.min(...found.map(([, y]) => y))).toBeCloseTo(-2, 1);
		expect(silhouette(parts, ['Hull', 'Cabin'], 0)).toBe('');
	});

	it('turns the craft about its upright axis', () => {
		const found = corners(silhouette(parts, ['Cabin'], -90));
		expect(Math.max(...found.map(([x]) => x))).toBeCloseTo(0.5, 1);
	});
});
