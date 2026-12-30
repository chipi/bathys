import { describe, expect, it } from 'vitest';
import { lampsOf } from './scene/sea.ts';
import type { SceneData } from './types.ts';

const data = (part: object) => ({ parts: [part] }) as unknown as SceneData;

describe('a craft’s lamps', () => {
	it('throws one light for a bank that stands in many places, from their middle', () => {
		const bank = {
			lamp: { facing: 1 },
			position: [0, 0, 0],
			at: [
				[1, 3, 0],
				[1, 4, 0],
				[1, 5, 0]
			]
		};
		const lamps = lampsOf(data(bank));

		expect(lamps).toHaveLength(1);
		expect(lamps[0].position.toArray()).toEqual([1, 4, 0]);
		expect(lamps[0].glass).toHaveLength(3);
	});

	it('leaves a single lamp where it stands', () => {
		const [lamp] = lampsOf(data({ lamp: { facing: 1 }, position: [2, -1, 0] }));

		expect(lamp.position.toArray()).toEqual([2, -1, 0]);
		expect(lamp.glass).toHaveLength(1);
	});
});
