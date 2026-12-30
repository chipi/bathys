import { describe, expect, it } from 'vitest';
import { ice as words } from '#lib/strings/pulse-ice.ts';
import { EDGE, MISSING, MISSING_RGB } from './missing.ts';

describe('the colour of the missing ice', () => {
	it('is named the same in every sentence that names a colour', () => {
		const said = [
			words.map.alt('Arctic', '29 December 2026', '11.95', '13.53'),
			words.strip.beyond('Arctic', '0.28'),
			words.where.lead('29 December 2026', '29 December')
		];
		for (const sentence of said) expect(sentence.toLowerCase()).toContain(MISSING.name);
		expect(said.join(' ')).not.toContain('orange');
	});

	it('gives the map its fill and a lighter line for the usual edge', () => {
		expect(MISSING.hex).toBe('#a183de');
		expect(MISSING_RGB).toEqual([161, 131, 222]);
		expect(EDGE).toBe('rgb(213,199,240)');
	});
});
