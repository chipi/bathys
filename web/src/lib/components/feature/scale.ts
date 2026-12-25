import { feature } from '#lib/strings/index.ts';
import type { Scale } from './types.ts';

export function lengthText(metres: number): string {
	return metres < 1 ? feature.centimetres(Math.round(metres * 100)) : feature.metres(metres);
}

// The mock-up's scale(): one ruler for both, the diver under the animal's head.
export function drawScale({ length, animal, diver }: Scale) {
	const width = 400;
	const px = (width - 8) / Math.max(length, diver.length);
	const aw = length * px;
	const ah = aw / animal.aspect;
	const dw = diver.length * px;
	const dh = dw / diver.aspect;
	const step = length > 20 ? 10 : length > 8 ? 5 : length > 2 ? 1 : length > 0.5 ? 0.5 : 0.1;
	const ticks: number[] = [];
	for (let t = 0; t <= length + 1e-9; t += step) ticks.push(+t.toFixed(2));
	const ry = ah + 10;
	const dy = ry + 34;
	return { width, height: dy + dh + 26, px, aw, ah, dw, dh, ry, dy, ticks };
}
