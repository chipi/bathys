// The projections of Bathys's own maps (docs/recipes/maps.md). scripts/maps_base.mjs imports this file
// too, so it takes nothing from the site.

export type Point = [number, number];
/** A ring as the base data stores it: longitude, latitude, longitude, latitude. */
export type Ring = number[];
export type Polygon = Ring[];

const RAD = Math.PI / 180;
const A1 = 1.340264;
const A2 = -0.081106;
const A3 = 0.000893;
const A4 = 0.003796;
const M = Math.sqrt(3) / 2;

/** Equal Earth on a sphere of radius 1, north up; longitude is from the central meridian. */
export function equalEarth(lon: number, lat: number): Point {
	const t = Math.asin(M * Math.sin(lat * RAD));
	const t2 = t * t;
	const t6 = t2 * t2 * t2;
	return [
		(lon * RAD * Math.cos(t)) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2))),
		t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))
	];
}

const HALF_WIDTH = equalEarth(180, 0)[0];
const HALF_HEIGHT = equalEarth(0, 90)[1];

/** A whole world `width` units wide, its left and top edges at `pad`. */
export function worldFrame(width: number, centre: number, pad = 0) {
	const scale = width / (2 * HALF_WIDTH);
	/** A point by its longitude from the central meridian, -180 to 180. */
	const relative = (lon: number, lat: number): Point => {
		const [x, y] = equalEarth(lon, lat);
		return [pad + width / 2 + x * scale, pad + (HALF_HEIGHT - y) * scale];
	};
	return {
		centre,
		width,
		height: 2 * HALF_HEIGHT * scale,
		relative,
		point: (lon: number, lat: number): Point =>
			relative(((((lon - centre + 180) % 360) + 360) % 360) - 180, lat)
	};
}

export type WorldFrame = ReturnType<typeof worldFrame>;

// Sutherland-Hodgman against one meridian.
function clip(ring: Point[], cut: number, keep: 1 | -1): Point[] {
	const out: Point[] = [];
	for (let i = 0; i < ring.length; i++) {
		const a = ring[i];
		const b = ring[(i + 1) % ring.length];
		const inside = keep * (a[0] - cut) >= 0;
		if (inside) out.push(a);
		if (inside !== keep * (b[0] - cut) >= 0) {
			out.push([cut, a[1] + ((b[1] - a[1]) * (cut - a[0])) / (b[0] - a[0])]);
		}
	}
	return out;
}

/**
 * A ring of the base data cut at the map's edge, each piece in longitudes from the central meridian.
 * The base data never crosses the antimeridian, so the one cut is the meridian opposite the centre.
 */
export function cutRing(ring: Ring, centre: number): Point[][] {
	const points: Point[] = [];
	for (let i = 0; i < ring.length; i += 2) points.push([ring[i], ring[i + 1]]);
	const cut = centre > 0 ? centre - 180 : centre + 180;
	const west = centre > 0 ? 360 - centre : -centre;
	return (
		[
			[clip(points, cut, -1), west],
			[clip(points, cut, 1), west - 360]
		] as const
	)
		.filter(([piece]) => piece.length > 2)
		.map(([piece, shift]) => piece.map(([lon, lat]): Point => [lon + shift, lat]));
}

// A long edge is a curve once projected: points every few degrees let it bend.
function densify(ring: Point[], step = 4): Point[] {
	return ring.flatMap(([lon, lat], i): Point[] => {
		const [nextLon, nextLat] = ring[(i + 1) % ring.length];
		const n = Math.max(
			1,
			Math.ceil(Math.max(Math.abs(nextLon - lon), Math.abs(nextLat - lat)) / step)
		);
		return Array.from({ length: n }, (_, k) => [
			lon + ((nextLon - lon) * k) / n,
			lat + ((nextLat - lat) * k) / n
		]);
	});
}

// Douglas-Peucker: drop the points that lie within `tolerance` of the line that replaces them.
export function thin(points: Point[], tolerance: number): Point[] {
	if (points.length < 3) return points;
	const [ax, ay] = points[0];
	const [bx, by] = points[points.length - 1];
	const length = Math.hypot(bx - ax, by - ay);
	let far = 0;
	let at = 0;
	for (let i = 1; i < points.length - 1; i++) {
		const [x, y] = points[i];
		const d = length
			? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length
			: Math.hypot(x - ax, y - ay);
		if (d > far) [far, at] = [d, i];
	}
	if (far <= tolerance) return [points[0], points[points.length - 1]];
	return [
		...thin(points.slice(0, at + 1), tolerance).slice(0, -1),
		...thin(points.slice(at), tolerance)
	];
}

const written = (points: Point[]) =>
	`M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')}Z`;

/** The land as one SVG path, to be filled by the even-odd rule, which opens the holes. */
export function landPath(polygons: Polygon[], frame: WorldFrame, tolerance = 0.25): string {
	return polygons
		.flat()
		.flatMap((ring) => cutRing(ring, frame.centre))
		.map((piece) => {
			const projected = densify(piece).map(([lon, lat]) => frame.relative(lon, lat));
			return thin([...projected, projected[0]], tolerance).slice(0, -1);
		})
		.filter((ring) => ring.length > 2)
		.map(written)
		.join('');
}

/** The edge of the world: the meridians opposite the centre, and the pole lines. */
export function outlinePath(frame: WorldFrame): string {
	const side = (lon: number, from: number, to: number) =>
		Array.from({ length: 37 }, (_, i) => frame.relative(lon, from + ((to - from) * i) / 36));
	return written([...side(180, 90, -90), ...side(-180, -90, 90)]);
}
