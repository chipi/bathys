// A schematic shark seen from above, snout up at (0, 0), its tail `length` below. `head` is the width
// across the head; a hammerhead's is a bar or a shovel, an ordinary shark's a point.

export type Head = 'bar' | 'shovel' | 'point';

export function shark(head: Head, width: number, length: number): string {
	const w = width / 2;
	const l = length;
	const body = 0.07 * l;
	const fin = 0.2 * l;
	const nose = {
		bar: `M0 0C${w * 0.5} 0 ${w * 0.85} ${0.03 * l} ${w} ${0.08 * l}L${w * 0.92} ${0.13 * l}C${w * 0.6} ${0.1 * l} ${body} ${0.09 * l} ${body} ${0.17 * l}`,
		shovel: `M0 0C${w * 0.6} 0 ${w} ${0.025 * l} ${w} ${0.075 * l}C${w * 0.6} ${0.085 * l} ${body} ${0.09 * l} ${body} ${0.13 * l}C${body} ${0.17 * l} ${body} ${0.19 * l} ${body} ${0.24 * l}`,
		point: `M0 0C${body * 0.6} ${0.01 * l} ${w} ${0.08 * l} ${w} ${0.14 * l}L${body} ${0.2 * l}`
	}[head];
	const right = `${nose}L${body} ${0.3 * l}L${fin} ${0.47 * l}L${body} ${0.43 * l}C${body} ${0.6 * l} ${0.02 * l} ${0.75 * l} ${0.015 * l} ${0.86 * l}L${0.09 * l} ${l}L0 ${0.92 * l}`;
	// The other side is the first in a mirror, walked backwards.
	const left = `L${-0.05 * l} ${0.97 * l}L${-0.015 * l} ${0.86 * l}C${-0.02 * l} ${0.75 * l} ${-body} ${0.6 * l} ${-body} ${0.43 * l}L${-fin} ${0.47 * l}L${-body} ${0.3 * l}`;
	const back = {
		bar: `L${-body} ${0.17 * l}C${-body} ${0.09 * l} ${-w * 0.6} ${0.1 * l} ${-w * 0.92} ${0.13 * l}L${-w} ${0.08 * l}C${-w * 0.85} ${0.03 * l} ${-w * 0.5} 0 0 0Z`,
		shovel: `L${-body} ${0.24 * l}C${-body} ${0.19 * l} ${-body} ${0.17 * l} ${-body} ${0.13 * l}C${-body} ${0.09 * l} ${-w * 0.6} ${0.085 * l} ${-w} ${0.075 * l}C${-w} ${0.025 * l} ${-w * 0.6} 0 0 0Z`,
		point: `L${-body} ${0.2 * l}L${-w} ${0.14 * l}C${-w} ${0.08 * l} ${-body * 0.6} ${0.01 * l} 0 0Z`
	}[head];
	return `${right}${left}${back}`;
}
