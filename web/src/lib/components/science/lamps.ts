// Where a lamp's beam and a camera's view overlap, seen from above. A schematic: the lengths are
// units of the drawing and the angles are chosen to be read, not to be copied.

export type Point = [number, number];

export const VIEW_HALF = 20;
export const BEAM_HALF = 22;
export const SUBJECT = 150;
export const WIDTH = 180;
export const CAMERA = 230;
const TOP = 30;
const REACH = 600;

// A cone from `apex` whose axis leans `lean` degrees to the right of straight ahead.
export function cone([x, y]: Point, lean: number, half: number): Point[] {
	const edge = (angle: number): Point => {
		const a = (angle * Math.PI) / 180;
		return [x + REACH * Math.sin(a), y - REACH * Math.cos(a)];
	};
	return [[x, y], edge(lean - half), edge(lean + half)];
}

// Positive where the point is on the inner side of an edge of a polygon drawn clockwise.
const side = ([ax, ay]: Point, [bx, by]: Point, [x, y]: Point) =>
	(bx - ax) * (y - ay) - (by - ay) * (x - ax);

// What two convex polygons share (Sutherland and Hodgman); `clipper` runs clockwise on the screen.
export function clip(subject: Point[], clipper: Point[]): Point[] {
	return clipper.reduce<Point[]>((kept, a, i) => {
		const b = clipper[(i + 1) % clipper.length];
		return kept.flatMap((p, k) => {
			const q = kept[(k + 1) % kept.length];
			const [u, v] = [side(a, b, p), side(a, b, q)];
			const at = u / (u - v);
			const cut: Point = [p[0] + (q[0] - p[0]) * at, p[1] + (q[1] - p[1]) * at];
			if (u >= 0) return v >= 0 ? [p] : [p, cut];
			return v >= 0 ? [cut] : [];
		});
	}, subject);
}

export const inside = (point: Point, polygon: Point[]) =>
	polygon.every((a, i) => side(a, polygon[(i + 1) % polygon.length], point) >= 0);

// Specks in the water, the same in both views: across from the camera, and ahead of it.
const SPECKS: Point[] = [
	[-4, 26],
	[7, 34],
	[-14, 48],
	[12, 52],
	[-2, 64],
	[22, 72],
	[-24, 82],
	[6, 90],
	[-12, 104],
	[28, 108],
	[14, 122],
	[-30, 126],
	[-6, 134],
	[46, 40],
	[-48, 66],
	[52, 118]
];

export function view(camera: number, lamp: number) {
	const frame: Point[] = [
		[0, TOP],
		[WIDTH, TOP],
		[WIDTH, CAMERA],
		[0, CAMERA]
	];
	// The lamp is turned on the subject, straight ahead of the camera.
	const lean = (-Math.atan2(lamp, SUBJECT) * 180) / Math.PI;
	const sight = cone([camera, CAMERA], 0, VIEW_HALF);
	const seen = clip(sight, frame);
	const lit = clip(cone([camera + lamp, CAMERA], lean, BEAM_HALF), frame);
	const both = clip(lit, sight);
	const specks = SPECKS.map(([across, ahead]) => {
		const at: Point = [camera + across, CAMERA - ahead];
		return { at, ahead, bright: inside(at, both) };
	});
	// How far ahead of the lens the overlap begins.
	const from = CAMERA - Math.max(...both.map(([, y]) => y));
	return { camera, lamp: camera + lamp, seen, lit, both, specks, from };
}

export const BESIDE = view(90, 10);
export const ASIDE = view(62, 100);
