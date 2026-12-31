// The arithmetic of a chart of the sea's years: each year's days, their middle and their mean.

export interface Year {
	year: number;
	// The day of the year, from 1, and the value of that day.
	points: [number, number][];
	mean: number;
}

export function dayOfYear(date: string): number {
	const at = Date.parse(`${date}T00:00:00Z`);
	return (at - Date.UTC(Number(date.slice(0, 4)), 0, 1)) / 86_400_000 + 1;
}

export function yearsOf(
	dates: string[],
	values: (number | null)[],
	// Each year's mean as the product worked it out; without one, the mean of the days here.
	means: [number, number][] = []
): Year[] {
	const given = new Map(means);
	const found = new Map<number, [number, number][]>();
	for (const [k, date] of dates.entries()) {
		const value = values[k];
		if (value === null || value === undefined) continue;
		const year = Number(date.slice(0, 4));
		if (!found.has(year)) found.set(year, []);
		found.get(year)!.push([dayOfYear(date), value]);
	}
	return [...found].map(([year, points]) => ({
		year,
		points,
		mean: given.get(year) ?? points.reduce((sum, [, v]) => sum + v, 0) / points.length
	}));
}

/** The middle of the years from `first` to `last` on each day of the year. */
export function middle(years: Year[], first: number, last: number): Map<number, number> {
	const held = new Map<number, number[]>();
	for (const { year, points } of years) {
		if (year < first || year > last) continue;
		for (const [day, value] of points) {
			if (!held.has(day)) held.set(day, []);
			held.get(day)!.push(value);
		}
	}
	return new Map(
		[...held].map(([day, values]) => {
			const sorted = values.sort((a, b) => a - b);
			const half = sorted.length >> 1;
			return [day, sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2];
		})
	);
}

/** The point of a year nearest a day of the year. */
export function nearest(points: [number, number][], day: number): [number, number] {
	let found = points[0];
	for (const point of points)
		if (Math.abs(point[0] - day) < Math.abs(found[0] - day)) found = point;
	return found;
}

const longDay = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

/** What a sentence names: the content's own claim, or the bundle's for the same series and kind. */
export interface Named {
	series: string;
	kind: string;
	years?: number[];
	year?: number;
}

export interface Said {
	text: string;
	// The words for one year that stands alone, where `text` speaks of several level ones.
	otherwise?: string;
	claim: Named;
}

/** "2023 to 2026" for a run of three or more, else "2020, 2023 and 2024". */
export function listed(years: number[]): string {
	if (years.length > 2 && years.every((year, k) => year === years[0] + k))
		return `${years[0]} to ${years.at(-1)}`;
	const [last, ...rest] = [...years].reverse();
	return rest.length ? `${rest.reverse().join(', ')} and ${last}` : String(last);
}

/** A sentence with its years filled: by the bundle's, and until it is in by the content's. */
export function sentence(said: Said, named: Named[] | undefined, to: string): string {
	const { series, kind } = said.claim;
	const found = named?.find((one) => one.series === series && one.kind === kind) ?? said.claim;
	const words = found.years?.length === 1 ? (said.otherwise ?? said.text) : said.text;
	return dated(
		words.replace('{years}', listed(found.years ?? [])).replace('{year}', String(found.year ?? '')),
		to
	);
}

/** A sentence with its `{to}` filled by the last day the figure's values reach. */
export const dated = (said: string, to: string): string =>
	said.replace('{to}', longDay.format(new Date(`${to}T00:00:00Z`)));
