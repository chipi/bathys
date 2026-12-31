// Names drawn over a view give way to what lies on it: each is moved up or down, as little as it takes,
// until no button, caption or other name is under it, and left out where there is no room for it.
export interface Box {
	left: number;
	top: number;
	right: number;
	bottom: number;
}

const GAP = 4;
const meets = (a: Box, b: Box) =>
	a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

/** How far to move each name down (up if negative), in turn; `null` where none fits in the view. */
export function clearOf(names: Box[], taken: Box[], view: Box): (number | null)[] {
	const held = [...taken];
	return names.map((name) => {
		const tall = name.bottom - name.top;
		const tries = [
			0,
			...held.flatMap((one) => [one.bottom + GAP - name.top, one.top - GAP - tall - name.top])
		].sort((a, b) => Math.abs(a) - Math.abs(b));
		for (const by of tries) {
			const moved = { ...name, top: name.top + by, bottom: name.bottom + by };
			if (moved.top < view.top || moved.bottom > view.bottom) continue;
			if (held.some((one) => meets(moved, one))) continue;
			held.push(moved);
			return by;
		}
		return null;
	});
}
