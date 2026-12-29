import { describe, expect, it } from 'vitest';
import { all } from '../../../../tests/body';
import { DARK_INK, inkOn } from './ink.ts';

const light = (hex: string) => {
	const [r, g, b] = [1, 3, 5]
		.map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
		.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
	const [low, high] = [light(a), light(b)].sort((x, y) => x - y);
	return (high + 0.05) / (low + 0.05);
};

describe("the lettering of an operator's chip", () => {
	it('reads at 4.5:1 or more on every colour an organization has', () => {
		const colours = all<{ id: string; colour: string }>('organization').map((one) => one.colour);
		expect(colours.length).toBeGreaterThan(0);
		for (const colour of [...colours, '#b0413e']) {
			expect(contrast(colour, inkOn(colour) ?? DARK_INK), colour).toBeGreaterThanOrEqual(4.5);
		}
	});
});
