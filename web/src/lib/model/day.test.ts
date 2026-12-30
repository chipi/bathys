import { describe, expect, it } from 'vitest';
import { ownDay } from './day.ts';
import type { OwnStop } from './types.ts';

const stop = (id: string, feet: number, more: Partial<OwnStop> = {}): OwnStop => ({
	id,
	title: id,
	text: `${id}.`,
	feet,
	lamps: 'off',
	citations: [{ key: 's1' }],
	...more
});
const sources = [{ id: 's1', label: 'A page', url: 'https://example.org/a' }];

describe('a scene’s own day', () => {
	it('spaces stops with no times evenly, shows no clock and opens at the deepest', () => {
		const day = ownDay([stop('a', 0), stop('b', 1250), stop('c', 1250)], sources);

		expect(day.stops.map((one) => [one.minute, one.clock])).toEqual([
			[0, ''],
			[10, ''],
			[20, '']
		]);
		expect(day).toMatchObject({ length: 20, start: 0, rest: 10 });
		expect(day.stops[0].told).toEqual([{ label: 'A page', href: 'https://example.org/a' }]);
	});

	it('opens on the stop a scene names', () => {
		const day = ownDay([stop('a', 0), stop('b', 1250)], sources, 'a');

		expect(day.rest).toBe(0);
	});

	it('keeps the times a scene gives', () => {
		const day = ownDay(
			[stop('a', 0, { minute: 5, clock: '08:05' }), stop('b', 100, { minute: 35, clock: '08:35' })],
			sources
		);

		expect(day).toMatchObject({ length: 35, start: 480, rest: 35 });
		expect(day.timeline).toEqual([
			[5, 0],
			[35, 100]
		]);
	});
});
