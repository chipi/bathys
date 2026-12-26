import type { SeriesPoint } from '#lib/api.ts';

export const WIDTH = 1000;
export const HEIGHT = 300;

export interface Tick {
	value: number;
	digits: number;
	y: number;
}

export interface Drawn {
	at: { x: number; y: number }[];
	line: string;
	preliminary: string;
	ticks: Tick[];
	zero: number | null;
	// Indexes of the points whose dates are written under the chart.
	dated: number[];
	// Of whole days and months; none where the only month held is not over.
	lowest?: SeriesPoint;
	highest?: SeriesPoint;
}

// Adding zero turns a rounded -0 into 0.
const round = (n: number) => Math.round(n * 100) / 100 + 0;

// Round values that the line itself crosses; its two ends where fewer than two fit.
function ticksBetween(low: number, high: number): { value: number; digits: number }[] {
	if (low === high) return [{ value: low, digits: 2 }];
	const rough = (high - low) / 3;
	const power = 10 ** Math.floor(Math.log10(rough));
	const step = power * ([1, 2, 5, 10].find((m) => m * power >= rough) ?? 10);
	const digits = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
	const found = [];
	for (let n = Math.ceil(low / step - 1e-9); n * step <= high + 1e-9; n++) {
		found.push({ value: n * step, digits });
	}
	return found.length > 1 ? found : [low, high].map((value) => ({ value, digits: 2 }));
}

export function isPartial(point: SeriesPoint, step: 'day' | 'month'): boolean {
	if (step !== 'month' || point.days === undefined) return false;
	const month = new Date(point.day);
	const length = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0));
	return point.days < length.getUTCDate();
}

export function draw(points: SeriesPoint[], step: 'day' | 'month'): Drawn {
	const times = points.map((point) => Date.parse(point.day));
	const span = times[times.length - 1] - times[0];
	const values = points.map((point) => point.value);
	let low = Math.min(...values);
	let high = Math.max(...values);
	if (low === high) [low, high] = [low - 0.5, high + 0.5];

	const x = (i: number) => round(span ? ((times[i] - times[0]) / span) * WIDTH : WIDTH / 2);
	const y = (value: number) => round(HEIGHT - ((value - low) / (high - low)) * HEIGHT);
	const at = points.map((point, i) => ({ x: x(i), y: y(point.value) }));

	// A day or month that is not held is a break in the line, never a line across it.
	const longest = (step === 'day' ? 1 : 31) * 86_400_000;
	const joined = (i: number) => i > 0 && times[i] - times[i - 1] <= longest;
	const last = points.length - 1;
	const early = (i: number) =>
		points[i].product_state === 'preliminary' || (i === last && isPartial(points[i], step));

	function path(light: boolean): string {
		const parts: string[] = [];
		let pen = -1;
		points.forEach((_, i) => {
			if (joined(i) && (early(i) || early(i - 1)) === light) {
				if (pen !== i - 1) parts.push(`M${at[i - 1].x} ${at[i - 1].y}`);
				parts.push(`L${at[i].x} ${at[i].y}`);
				pen = i;
			} else if (!joined(i) && !joined(i + 1) && early(i) === light) {
				parts.push(`M${at[i].x} ${at[i].y}h0`);
			}
		});
		return parts.join('');
	}

	const whole = points.filter((point) => !isPartial(point, step));
	const wholeValues = whole.map((point) => point.value);
	const lowest = whole[wholeValues.indexOf(Math.min(...wholeValues))];
	const highest = whole[wholeValues.indexOf(Math.max(...wholeValues))];

	return {
		at,
		line: path(false),
		preliminary: path(true),
		ticks: ticksBetween(Math.min(...values), Math.max(...values)).map((tick) => ({
			...tick,
			y: y(tick.value)
		})),
		zero: low < 0 && high > 0 ? y(0) : null,
		dated: last > 1 ? [0, Math.round(last / 2), last] : last === 1 ? [0, 1] : [0],
		lowest,
		highest
	};
}
