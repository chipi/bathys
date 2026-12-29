// The laid-out parts: each system in groups of like size, each group at a scale of its own.

export interface Piece {
	id: string;
	// Metres, as the part is turned to face the reader.
	w: number;
	h: number;
}

export interface Group {
	// Pixels to the metre.
	scale: number;
	bar: { metres: number; pixels: number };
	cells: { id: string; width: number; height: number }[];
}

export interface Board {
	name: string;
	groups: Group[];
}

// The largest of a group is at most this many times its smallest, so the smallest can still be seen.
const RANGE = 5;
const TALLEST = 130;
// No part is drawn larger than this, in pixels to the metre.
const CLOSEST = 2400;
const BARS = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];

const span = ({ w, h }: Piece) => Math.max(w, h);

/** The boards of every system for a picture `width` pixels wide. */
export function boards(rows: { name: string; pieces: Piece[] }[], width: number): Board[] {
	return rows.flatMap(({ name, pieces }) => {
		const left = [...pieces].sort((a, b) => span(b) - span(a));
		const groups: Group[] = [];
		while (left.length) {
			const least = span(left[0]) / RANGE;
			const members = left.filter((piece) => span(piece) >= least);
			left.splice(0, members.length);
			const scale = Math.min(
				width / Math.max(...members.map((piece) => piece.w)),
				TALLEST / Math.max(...members.map((piece) => piece.h)),
				CLOSEST
			);
			const metres = BARS.findLast((length) => length * scale <= 100) ?? BARS[0];
			groups.push({
				scale,
				bar: { metres, pixels: metres * scale },
				cells: members.map(({ id, w, h }) => ({
					id,
					width: Math.max(1, Math.round(w * scale)),
					height: Math.max(1, Math.round(h * scale))
				}))
			});
		}
		return groups.length ? [{ name, groups }] : [];
	});
}
