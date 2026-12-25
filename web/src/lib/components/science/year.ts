// A schematic year drawn from a formula: a seeded generator, so that every build draws the same line.
export const W = 760;
export const H = 330;
export const L = 46;
export const R = 14;
const T = 16;
const B = 34;
const DAYS = 365;

export const x = (d: number) => L + ((W - L - R) * d) / (DAYS - 1);
export const y = (t: number) => T + (H - T - B) * (1 - (t - 13) / 13);
export const mean = (d: number) => 18.5 + 4.2 * Math.sin(((d - 110) / 365) * 2 * Math.PI);
export const gap = (d: number) => 1.25 + 0.35 * Math.sin(((d - 40) / 365) * 2 * Math.PI);
export const threshold = (d: number) => mean(d) + gap(d);

function daily(): number[] {
	let seed = 7;
	const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
	let walk = 0;
	return Array.from({ length: DAYS }, (_, d) => {
		walk = 0.86 * walk + (random() - 0.5) * 0.9;
		let value = mean(d) + walk;
		if (d >= 205 && d <= 251) {
			value =
				threshold(d) + 0.2 + 1.9 * Math.sin(((d - 205) / 46) * Math.PI) + (random() - 0.5) * 0.3;
		}
		if (d === 226 || d === 227) value = threshold(d) - 0.25;
		if (d >= 96 && d <= 98) value = threshold(d) + 0.5;
		return value;
	});
}

export const day = daily();

export function path(of: (d: number) => number): string {
	return Array.from(
		{ length: DAYS },
		(_, d) => `${d ? 'L' : 'M'}${x(d).toFixed(1)} ${y(of(d)).toFixed(1)}`
	).join(' ');
}

export function heatwaveArea(): string {
	let area = `M${x(205)} ${y(threshold(205))}`;
	for (let d = 205; d <= 251; d++)
		area += ` L${x(d).toFixed(1)} ${y(Math.max(day[d], threshold(d))).toFixed(1)}`;
	for (let d = 251; d >= 205; d--) area += ` L${x(d).toFixed(1)} ${y(threshold(d)).toFixed(1)}`;
	return `${area} Z`;
}
