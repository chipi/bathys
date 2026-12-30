// The paths the Ice view's drawings are made of.

// A line through the points, broken where one is missing.
export function linePath(points: ([number, number] | null)[]): string {
	let pen = 'M';
	let out = '';
	for (const point of points) {
		if (!point) {
			pen = 'M';
			continue;
		}
		out += `${pen}${point[0].toFixed(1)} ${point[1].toFixed(1)}`;
		pen = 'L';
	}
	return out;
}

// A smooth line through every point, level at each.
export const curve = (points: [number, number][]): string =>
	points.reduce((path, [x, y], i) => {
		if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
		const [u, v] = points[i - 1];
		const mid = ((u + x) / 2).toFixed(1);
		return `${path}C${mid} ${v.toFixed(1)} ${mid} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
	}, '');
