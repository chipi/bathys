// A straight arrow as one stroked path: the shaft, then the two strokes of its head at the far end.
export function arrow(x1: number, y1: number, x2: number, y2: number, head = 6): string {
	const angle = Math.atan2(y2 - y1, x2 - x1);
	const side = (turn: number) =>
		`${(x2 - head * Math.cos(angle + turn)).toFixed(1)} ${(y2 - head * Math.sin(angle + turn)).toFixed(1)}`;
	const tip = `${x2.toFixed(1)} ${y2.toFixed(1)}`;
	return `M${x1.toFixed(1)} ${y1.toFixed(1)}L${tip}M${side(0.55)}L${tip}L${side(-0.55)}`;
}
