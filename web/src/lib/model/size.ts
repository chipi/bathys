// The Size view's drawing, made ready for the page: every shape a path or a circle with y downward.
import { silhouette } from './silhouette.ts';
import type { ModelFile, SizeShape } from './types.ts';

export type Drawn =
	{ ink: string; path: string } | { ink: string; circle: [number, number, number] };

export interface Chart {
	viewBox: string;
	width: number;
	height: number;
	craft: string;
	shapes: Drawn[];
	ground: { y: number; from: number; to: number }[];
	// Where a name stands, as shares of the picture's width and height.
	labels: { text: string; x: number; y: number; note: boolean }[];
	centred: boolean;
}

function drawn({ path, circle, ink }: SizeShape): Drawn {
	if (circle) return { ink, circle: [circle[0], -circle[1], circle[2]] };
	const d = path!
		.map(([command, ...at]) => `${command}${at.map((v, i) => (i % 2 ? -(v as number) : v))}`)
		.join('');
	return { ink, path: `${d}Z` };
}

export function chart(model: ModelFile): Chart {
	const size = model.size!;
	const { x, y } = size.frame;
	const width = x[1] - x[0];
	const height = y[1] - y[0];
	const share = ([atX, atY]: [number, number]) => ({
		x: (atX - x[0]) / width,
		y: (y[1] - atY) / height
	});
	return {
		viewBox: `${x[0]} ${-y[1]} ${width} ${height}`,
		width,
		height,
		craft: silhouette(model.parts, size.leave_out, size.turn),
		shapes: [...size.shapes].sort((a, b) => a.z - b.z).map(drawn),
		ground: size.ground.map((line) => ({ y: -line.y, from: line.x[0], to: line.x[1] })),
		labels: [
			...size.things.map((one) => ({ text: one.label, ...share(one.at), note: false })),
			...size.notes.map((one) => ({ text: one.text, ...share(one.at), note: true }))
		],
		centred: size.centre_labels
	};
}
