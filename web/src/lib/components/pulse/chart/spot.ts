// Where a box of words can stand so that it covers none.

export interface Box {
	left: number;
	top: number;
	width: number;
	height: number;
}

export const meets = (a: Box, b: Box) =>
	a.left < b.left + b.width &&
	b.left < a.left + a.width &&
	a.top < b.top + b.height &&
	b.top < a.top + a.height;

const steps = (from: number, to: number, by: number) =>
	Array.from({ length: Math.max(0, Math.floor((to - from) / by)) + 1 }, (_, i) => from + i * by);

/**
 * The place inside `room` for a box of `size` that meets no word: beside the line at `line` on
 * the side with room and level with the finger, or as near to that as there is room. Where no
 * place is free, the one that meets the fewest.
 */
export function spot(
	room: { width: number; height: number; from?: number; to?: number },
	size: { width: number; height: number },
	line: number,
	finger: number,
	words: Box[]
): { left: number; top: number } {
	const most = Math.max(0, room.width - size.width);
	const low = Math.max(0, room.from ?? 0);
	const high = Math.max(low, Math.min(room.height, room.to ?? room.height) - size.height);
	const hold = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
	const beside = [line + 10, line - size.width - 10];
	const lefts = [
		...beside.filter((x) => x >= 0 && x <= most),
		...steps(0, most, 40).sort((a, b) => Math.abs(a - line) - Math.abs(b - line))
	];
	const wanted = hold(finger - size.height - 10, low, high);
	const tops = [wanted, ...steps(low, high, 16)].sort(
		(a, b) => Math.abs(a - wanted) - Math.abs(b - wanted)
	);
	let best = { left: hold(line + 10, 0, most), top: wanted };
	let fewest = Infinity;
	for (const left of lefts) {
		for (const top of tops) {
			const met = words.filter((w) => meets({ left, top, ...size }, w)).length;
			if (met < fewest) [best, fewest] = [{ left, top }, met];
			if (!met) return best;
		}
	}
	return best;
}

/** The parts of an upright line at `x`, `height` long, that pass no word: each as [top, bottom]. */
export function parts(x: number, height: number, words: Box[]): [number, number][] {
	const crossed = words
		.filter((w) => x >= w.left - 2 && x <= w.left + w.width + 2)
		.map((w) => [w.top - 2, w.top + w.height + 2])
		.sort((a, b) => a[0] - b[0]);
	const free: [number, number][] = [];
	let from = 0;
	for (const [top, bottom] of crossed) {
		if (top > from && from < height) free.push([from, Math.min(top, height)]);
		from = Math.max(from, bottom);
	}
	if (from < height) free.push([from, height]);
	return free;
}

/** The words in `around`, each line of them as a box within `frame`. */
export function words(around: Element, frame: DOMRect): { node: Element; box: Box }[] {
	return [...around.querySelectorAll('*')]
		.filter((node) => !node.closest('.said, .tip, .vh, title, desc, style'))
		.flatMap((node) =>
			[...node.childNodes]
				.filter((child) => child.nodeType === 3 && child.textContent!.trim())
				.flatMap((child) => {
					// Text in a drawing is measured by its element.
					if (node.namespaceURI === 'http://www.w3.org/2000/svg') {
						return [node.getBoundingClientRect()];
					}
					const range = document.createRange();
					range.selectNodeContents(child);
					return [...range.getClientRects()];
				})
				.map((r) => ({
					node,
					box: {
						left: r.left - frame.left,
						top: r.top - frame.top,
						width: r.width,
						height: r.height
					}
				}))
		);
}
