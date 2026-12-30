// The two pictures the page paints from its bundle: the day's heatwaves over the sea floor, and the
// Equator across the Pacific. Both interpolate between their points first and cut afterwards, so
// that no edge shows the grid.

export const LAND = 255;

const CLASSES = [
	{ rgb: [222, 170, 88], alpha: 0.56, line: 0 },
	{ rgb: [231, 112, 52], alpha: 0.8, line: 0.45 },
	{ rgb: [205, 48, 52], alpha: 0.9, line: 0.7 },
	{ rgb: [142, 22, 74], alpha: 0.94, line: 0.7 }
];
const LINE = [255, 226, 180];
// The smoothing of a class's share, in cells.
const SIGMA = 0.85;

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

// A Gaussian over the grid, round the globe from side to side.
function blur(field: Float32Array, columns: number, rows: number): Float32Array {
	const weights = [-2, -1, 0, 1, 2].map((d) => Math.exp(-(d * d) / (2 * SIGMA * SIGMA)));
	const total = weights.reduce((a, b) => a + b, 0);
	const [a, b, c] = [weights[0] / total, weights[1] / total, weights[2] / total];
	const across = new Float32Array(field.length);
	for (let r = 0; r < rows; r++) {
		const from = r * columns;
		for (let x = 0; x < columns; x++) {
			across[from + x] =
				a * (field[from + ((x + columns - 2) % columns)] + field[from + ((x + 2) % columns)]) +
				b * (field[from + ((x + columns - 1) % columns)] + field[from + ((x + 1) % columns)]) +
				c * field[from + x];
		}
	}
	const out = new Float32Array(field.length);
	const row = (r: number) => Math.max(0, Math.min(rows - 1, r)) * columns;
	for (let r = 0; r < rows; r++) {
		const [m2, m1, at, p1, p2] = [row(r - 2), row(r - 1), row(r), row(r + 1), row(r + 2)];
		for (let x = 0; x < columns; x++) {
			out[at + x] =
				a * (across[m2 + x] + across[p2 + x]) +
				b * (across[m1 + x] + across[p1 + x]) +
				c * across[at + x];
		}
	}
	return out;
}

// RGBA of the day's heatwaves at `scale` pixels to a cell: each class where its smoothed share of the
// sea passes a half, and a fine light line round strong and above.
export function heat(
	grid: Uint8Array,
	columns: number,
	rows: number,
	scale: number
): Uint8ClampedArray<ArrayBuffer> {
	const sea = Float32Array.from(grid, (v) => (v === LAND ? 0 : 1));
	const wet = blur(sea, columns, rows);
	const shares = CLASSES.map((_, k) => {
		const held = Float32Array.from(grid, (v) => (v !== LAND && v > k ? 1 : 0));
		const soft = blur(held, columns, rows);
		for (let i = 0; i < soft.length; i++) soft[i] = wet[i] > 0.02 ? soft[i] / wet[i] : 0;
		return soft;
	});
	const width = columns * scale;
	const height = rows * scale;
	const out = new Uint8ClampedArray(width * height * 4);
	for (let py = 0; py < height; py++) {
		const gy = Math.max(0, Math.min(rows - 1, (py + 0.5) / scale - 0.5));
		const r = Math.min(rows - 2, Math.floor(gy));
		const fy = gy - r;
		for (let px = 0; px < width; px++) {
			const gx = ((px + 0.5) / scale - 0.5 + columns) % columns;
			const x = Math.floor(gx);
			const fx = gx - x;
			const i = r * columns + x;
			const j = r * columns + ((x + 1) % columns);
			const u = i + columns;
			const v = j + columns;
			const at = (f: Float32Array) =>
				(f[i] * (1 - fx) + f[j] * fx) * (1 - fy) + (f[u] * (1 - fx) + f[v] * fx) * fy;
			if (!shares[0][i] && !shares[0][j] && !shares[0][u] && !shares[0][v]) continue;
			const coast = clamp((at(sea) - 0.5) * scale * 1.5 + 0.5);
			if (!coast) continue;
			let red = 0;
			let green = 0;
			let blue = 0;
			let alpha = 0;
			let line = 0;
			for (let k = 0; k < CLASSES.length; k++) {
				const f = shares[k];
				const value = at(f);
				// How the share changes from one pixel to the next, for an edge a pixel soft.
				const dx = ((f[j] - f[i]) * (1 - fy) + (f[v] - f[u]) * fy) / scale;
				const dy = ((f[u] - f[i]) * (1 - fx) + (f[v] - f[j]) * fx) / scale;
				const slope = Math.hypot(dx, dy) || 1e-6;
				const away = (value - 0.5) / slope;
				const a = clamp(away + 0.5) * CLASSES[k].alpha;
				if (a) {
					const rgb = CLASSES[k].rgb;
					red = rgb[0] * a + red * (1 - a);
					green = rgb[1] * a + green * (1 - a);
					blue = rgb[2] * a + blue * (1 - a);
					alpha = a + alpha * (1 - a);
				}
				if (CLASSES[k].line) {
					line = Math.max(line, clamp(scale * 0.6 + 0.5 - Math.abs(away)) * CLASSES[k].line);
				}
			}
			if (line) {
				red = LINE[0] * line + red * (1 - line);
				green = LINE[1] * line + green * (1 - line);
				blue = LINE[2] * line + blue * (1 - line);
				alpha = line + alpha * (1 - line);
			}
			if (!alpha) continue;
			const o = (py * width + px) * 4;
			out[o] = red / alpha;
			out[o + 1] = green / alpha;
			out[o + 2] = blue / alpha;
			out[o + 3] = alpha * coast * 255;
		}
	}
	return out;
}

const SCALE: [number, number[]][] = [
	[-3, [38, 92, 150]],
	[-1.5, [30, 74, 112]],
	[-0.4, [18, 42, 62]],
	[0.4, [24, 34, 44]],
	[1.2, [120, 88, 56]],
	[2, [206, 146, 78]],
	[3, [221, 104, 60]],
	[4, [198, 58, 62]],
	[5.5, [140, 30, 74]]
];

export function temperatureColour(v: number): number[] {
	let i = 1;
	while (i < SCALE.length - 1 && SCALE[i][0] < v) i++;
	const [a, A] = SCALE[i - 1];
	const [b, B] = SCALE[i];
	const f = clamp((v - a) / (b - a));
	return A.map((c, n) => c + (B[n] - c) * f);
}

// A curve through four points in a row, at `t` of the way from the second to the third.
const curve = (a: number, b: number, c: number, d: number, t: number) =>
	b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

// RGBA of a field of tenths of a degree, null over land, with a fine line at each degree above the
// usual: the field is drawn smoothly through its points and the lines are cut from that.
export function across(
	values: (number | null)[],
	columns: number,
	width: number,
	height: number
): Uint8ClampedArray<ArrayBuffer> {
	const rows = values.length / columns;
	// Under the land the nearest sea of its row is carried, so that the curve has no cliff.
	const filled = new Float32Array(values.length);
	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < columns; c++) {
			let found = values[r * columns + c];
			for (let d = 1; found === null && d < columns; d++) {
				found = values[r * columns + c - d] ?? values[r * columns + c + d] ?? null;
			}
			filled[r * columns + c] = (found ?? 0) / 10;
		}
	}
	const at = (r: number, c: number) =>
		filled[Math.max(0, Math.min(rows - 1, r)) * columns + Math.max(0, Math.min(columns - 1, c))];
	const field = new Float32Array(width * height);
	const tall = new Float32Array(rows * width);
	for (let r = 0; r < rows; r++) {
		for (let px = 0; px < width; px++) {
			const gx = (px / (width - 1)) * (columns - 1);
			const c = Math.floor(gx);
			tall[r * width + px] = curve(at(r, c - 1), at(r, c), at(r, c + 1), at(r, c + 2), gx - c);
		}
	}
	const row = (r: number) => Math.max(0, Math.min(rows - 1, r)) * width;
	for (let py = 0; py < height; py++) {
		const gy = (py / (height - 1)) * (rows - 1);
		const r = Math.floor(gy);
		for (let px = 0; px < width; px++) {
			field[py * width + px] = curve(
				tall[row(r - 1) + px],
				tall[row(r) + px],
				tall[row(r + 1) + px],
				tall[row(r + 2) + px],
				gy - r
			);
		}
	}
	const out = new Uint8ClampedArray(width * height * 4);
	for (let py = 0; py < height; py++) {
		const r = Math.round((py / (height - 1)) * (rows - 1));
		for (let px = 0; px < width; px++) {
			const i = py * width + px;
			const o = i * 4;
			const c = Math.round((px / (width - 1)) * (columns - 1));
			if (values[r * columns + c] === null) {
				out.set([9, 18, 28, 255], o);
				continue;
			}
			const v = field[i];
			let [red, green, blue] = temperatureColour(v);
			const nearest = Math.round(v);
			if (nearest >= 1 && nearest <= 5) {
				const dx = field[px + 1 < width ? i + 1 : i] - field[px ? i - 1 : i];
				const dy = field[py + 1 < height ? i + width : i] - field[py ? i - width : i];
				const slope = Math.hypot(dx, dy) / 2 || 1e-6;
				const a = clamp(1.6 - Math.abs(v - nearest) / slope) * 0.38;
				red = 255 * a + red * (1 - a);
				green = 232 * a + green * (1 - a);
				blue = 200 * a + blue * (1 - a);
			}
			out[o] = red;
			out[o + 1] = green;
			out[o + 2] = blue;
			out[o + 3] = 255;
		}
	}
	return out;
}
