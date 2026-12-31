// Where the names of the seas stand on the map: inside the part of the frame that is seen, clear
// of the headline, the display and the key, and of each other. A name with no such room is left
// out, as on a phone.

export interface Box {
	x: number;
	y: number;
	r: number;
	b: number;
}

export interface Wanted {
	key: string;
	// The point of the sea and the drawn place of its name, in the pixels seen.
	at: [number, number];
	label: [number, number];
	width: number;
}

export type Placed = Wanted;

const EDGE = 8;
const ABOVE = 30;
const BELOW = 20;

const meet = (a: Box, b: Box) => a.x < b.r && a.r > b.x && a.y < b.b && a.b > b.y;

export function placeLabels(
	frame: { width: number; height: number },
	taken: Box[],
	wanted: Wanted[]
): Placed[] {
	const held = [...taken];
	return wanted.flatMap((one) => {
		const [x, y] = one.at;
		const [tx, ty] = one.label;
		const w = one.width;
		const seen =
			x >= 0 &&
			x <= frame.width &&
			y >= 0 &&
			y <= frame.height &&
			!taken.some((box) => meet(box, { x: x - 2, y: y - 2, r: x + 2, b: y + 2 }));
		if (!seen) return [];
		const clamped = Math.max(EDGE, Math.min(frame.width - w - EDGE, tx));
		// The drawn place first, then beside and above or below the point.
		const places: [number, number][] = [
			[tx, ty],
			[clamped, ty],
			[x + 50, y + 50],
			[x - w - 50, y + 50],
			[x + 50, y - 60],
			[x - w - 50, y - 60]
		];
		for (const [px, py] of places) {
			const box = { x: px, y: py - ABOVE, r: px + w, b: py + BELOW };
			const inside =
				box.x >= EDGE &&
				box.r <= frame.width - EDGE &&
				box.y >= EDGE &&
				box.b <= frame.height - EDGE;
			if (inside && !held.some((other) => meet(box, other))) {
				held.push(box);
				return [{ ...one, label: [px, py] as [number, number] }];
			}
		}
		return [];
	});
}

// The room a name and its words take, at 14 and 12 pixels.
export const labelWidth = (name: string, words: string): number =>
	Math.ceil(Math.max(178, name.length * 7.4, words.length * 6.4));
