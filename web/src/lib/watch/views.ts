// What each chart of What we watch draws, reads out, marks and keeps, worked out from the numbers
// alone, so that it is tested without a browser.
import { longDay, month, shortDay } from '#lib/components/pulse/front/front.ts';
import { BLEACHING, DYING } from '#lib/components/pulse/reefs/reefs.ts';
import type { Point } from '#lib/components/pulse/chart/series.ts';
import { degrees, percent } from '#lib/components/ui/format.ts';
import { watch as words, watched } from '#lib/strings/watch.ts';
import {
	axis,
	calendarOf,
	cut,
	dailyOf,
	nearestDay,
	points,
	runs,
	timeOf,
	type DailyHistory,
	type Range
} from './chart.ts';
import { factOf } from './sentences.ts';
import type { Baseline } from '#lib/api.ts';
import type { History, Mark, Today } from './types.ts';

export const ACCENT = '#f2b84b';
const MUTED = '#9db3bf';
// Older years from darkest to palest; the newest is drawn in the accent.
const OLDER = ['#3f5563', '#4d6675', '#5d7888', '#718d9d', '#8aa5b4', '#c3d6df'];
const DOTTED = '1 3';

export interface Said {
	big: string;
	when: string;
	small: string;
}

export interface View {
	points: Point[];
	span: [number, number];
	domain: [number, number];
	ticks: { value: number; text: string }[];
	zero: number | null;
	colour: string;
	stroke: string;
	more: { points: Point[]; colour: string; width?: number; dash?: string }[];
	band: { top: Point[]; foot: Point[]; colour: string } | null;
	axis: { t: number; text: string }[];
	// The moment read where the reader has chosen none, and what is said at a moment.
	newest: number;
	read: (t: number) => Said & { point: Point | null };
	key: { colour: string; text: string; kind: 'line' | 'room' | 'note' }[];
	marks: { label: string; value: string; note: string }[];
	saved: { title: string; line: string; file: string };
}

// Room over the highest step, so that its number stands clear of what is written above the chart.
export const roomAbove = ([low, high]: [number, number]): [number, number] => [
	low,
	+(high + (high - low) * 0.1).toFixed(6)
];

// Round steps that hold every value, with a little room.
export function scale(values: number[], step: number, floor?: number): [number, number] {
	const low = floor ?? Math.floor(Math.min(...values) / step) * step;
	const high = Math.ceil(Math.max(...values) / step) * step;
	return [+low.toFixed(6), +Math.max(high, low + step).toFixed(6)];
}
const stepsOf = ([low, high]: [number, number], step: number, text: (v: number) => string) =>
	Array.from({ length: Math.round((high - low) / step) + 1 }, (_, i) => {
		const value = +(low + i * step).toFixed(6);
		return { value, text: text(value) };
	});

const labels = (days: string[], range: Range) =>
	axis(days, range).map(({ t, day }) => ({
		t,
		text: range === 'all' ? day.slice(0, 4) : month(Number(day.slice(5, 7)) - 1)
	}));

// A mark the product states, under its label; one it does not state is not shown.
const mark = (
	history: History,
	key: string,
	series: string,
	label: (found: Mark) => string,
	value: (v: number) => string
) => {
	const found = history.marks.find((one) => one.key === key && one.series === series);
	return found
		? [{ label: label(found), value: value(found.value), note: longDay(found.day) }]
		: [];
};

const seriesOf = (history: History, key: string) => history.series.find((one) => one.key === key)!;
const dailyIn = (history: History, key: string): DailyHistory =>
	dailyOf(seriesOf(history, key), history.preliminary);

const celsius = (v: number) => degrees(v, 2, false);
const above = (v: number) => degrees(v, 2, true);

export type Measure = 'value' | 'above';

const temperatureMarks = (history: History) => [
	...mark(history, 'highest', 'sst', () => words.marks.highest, celsius),
	...mark(history, 'furthest-above-usual', 'anomaly', () => words.marks.furthest, above),
	...mark(history, 'year-before', 'sst', () => words.marks.before, celsius),
	...mark(
		history,
		'next-warmest-same-day',
		'sst',
		(found) => words.marks.sameDay(shortDay(found.day)),
		celsius
	)
];

export function temperatureView(all: History, range: Range, measure: Measure): View {
	const history = dailyIn(all, 'sst');
	const held = cut(history, range);
	const usual = held.days.map((_, i) => held.usual?.[i] ?? null);
	const anomaly = held.values.map((v, i) => (usual[i] === null ? null : v - usual[i]!));
	const shown = measure === 'value' ? held.values : anomaly.map((v) => v ?? 0);
	const low = held.values.map((v, i) => v - (held.error?.[i] ?? 0));
	const top = held.values.map((v, i) => v + (held.error?.[i] ?? 0));
	const domain =
		measure === 'value'
			? scale([...low, ...top, ...usual.filter((v) => v !== null)], 0.5)
			: scale(shown, 0.25, 0);
	const lines = runs(held.days, shown, held.preliminary).map((run) => ({
		points: run.points,
		colour: ACCENT,
		width: 1.6,
		dash: run.preliminary ? DOTTED : undefined
	}));
	const day = history.days.at(-1)!;
	return {
		points: points(held.days, shown),
		span: [timeOf(held.days[0]), timeOf(day)],
		domain: roomAbove(domain),
		ticks:
			measure === 'value'
				? stepsOf(domain, 0.5, (v) => v.toFixed(1))
				: stepsOf(domain, 0.25, (v) => (v ? `+${v}` : words.key.usualAt)),
		zero: measure === 'value' ? null : 0,
		colour: ACCENT,
		stroke: 'none',
		more: [
			...(measure === 'value'
				? [{ points: points(held.days, usual), colour: MUTED, dash: '4 4' }]
				: []),
			...lines
		],
		band:
			measure === 'value'
				? {
						top: points(held.days, top),
						foot: points(held.days, low),
						colour: 'rgb(230 244 247 / 0.12)'
					}
				: null,
		axis: labels(held.days, range),
		newest: timeOf(day),
		read: (t) => {
			const i = nearestDay(held.days, t);
			const error = held.error?.[i];
			const small = [
				measure === 'above'
					? words.reading.temperature(celsius(held.values[i]))
					: usual[i] === null
						? ''
						: words.reading.fromUsual(above(anomaly[i]!), celsius(usual[i]!)),
				error == null ? '' : words.reading.error(celsius(error)),
				held.preliminary[i] ? words.preliminary : ''
			];
			return {
				big: measure === 'value' ? celsius(held.values[i]) : above(shown[i]),
				when: longDay(held.days[i]),
				small: small.filter(Boolean).join(' · '),
				point: [timeOf(held.days[i]), shown[i]]
			};
		},
		key: [
			{ colour: ACCENT, text: measure === 'value' ? words.key.day : words.key.above, kind: 'line' },
			...(measure === 'value'
				? ([
						{ colour: MUTED, text: words.key.usual, kind: 'line' },
						{ colour: 'rgb(230 244 247 / 0.3)', text: words.key.error, kind: 'room' }
					] as const)
				: []),
			{ colour: '', text: words.key.dotted, kind: 'note' }
		],
		marks: temperatureMarks(all),
		saved: {
			title: watched['ocean-temperature'].cited,
			line: `${longDay(held.days[0])} to ${longDay(day)}, ${measure === 'value' ? '°C' : '°C above the 1971 to 2000 usual'}`,
			file: 'bathys-ocean-temperature.png'
		}
	};
}

// Every year since 2020 over one calendar, the newest in the accent.
export function yearsView(all_: History, measure: Measure, key = 'sst', name = ''): View {
	const history = dailyIn(all_, key);
	// A sea's series is its distance from usual already.
	const sea = key !== 'sst';
	const of = (i: number) =>
		sea || measure === 'value' ? history.values[i] : history.values[i] - (history.usual?.[i] ?? 0);
	const warmth = sea || measure === 'above';
	const byYear = new Map<string, Map<string, number>>();
	history.days.forEach((day, i) => {
		const year = day.slice(0, 4);
		if (!byYear.has(year)) byYear.set(year, new Map());
		byYear.get(year)!.set(day.slice(5), of(i));
	});
	const years = [...byYear.keys()];
	const line = (year: string): Point[] =>
		[...byYear.get(year)!].map(([md, v]) => [calendarOf(`${year}-${md}`), v]);
	const newest = years.at(-1)!;
	const all = history.days.map((_, i) => of(i));
	const step = sea ? stepFor(all) : warmth ? 0.25 : 0.2;
	const domain = scale(all, step, sea || !warmth ? undefined : 0);
	const calendar = [...new Set([...byYear.values()].flatMap((year) => [...year.keys()]))]
		.sort()
		.map((md) => `2024-${md}`);
	const day = history.days.at(-1)!;
	const older = years.slice(0, -1);
	return {
		points: line(newest),
		span: [0, calendarOf('2024-12-31')],
		domain: roomAbove(domain),
		ticks: stepsOf(domain, step, (v) =>
			sea ? signed(v) : warmth ? `+${v.toFixed(2)}` : v.toFixed(1)
		),
		zero: null,
		colour: ACCENT,
		stroke: ACCENT,
		more: older.map((year, i) => ({
			points: line(year),
			colour: OLDER[Math.max(0, OLDER.length - older.length + i)]
		})),
		band: null,
		axis: calendar
			.filter((d) => d.endsWith('-01'))
			.map((d) => ({ t: calendarOf(d), text: month(Number(d.slice(5, 7)) - 1) })),
		newest: calendarOf(day),
		read: (t) => {
			const md = calendar
				.reduce((best, d) =>
					Math.abs(calendarOf(d) - t) < Math.abs(calendarOf(best) - t) ? d : best
				)
				.slice(5);
			const say = warmth ? above : celsius;
			const value = byYear.get(newest)!.get(md);
			return {
				big: value === undefined ? '' : say(value),
				when: shortDay(`2024-${md}`),
				small: years
					.filter((year) => byYear.get(year)!.has(md))
					.map((year) => `${year} ${say(byYear.get(year)!.get(md)!)}`)
					.join(' · '),
				point: value === undefined ? null : [calendarOf(`2024-${md}`), value]
			};
		},
		key: [
			{ colour: ACCENT, text: words.key.thisYear(newest), kind: 'line' },
			...(older.length
				? ([
						{
							colour: OLDER[4],
							text: words.key.older(Number(older[0]), Number(older.at(-1))),
							kind: 'line'
						}
					] as const)
				: [])
		],
		marks: sea ? seaMarks(all_, key) : temperatureMarks(all_),
		saved: {
			title: sea ? `${watched.seas.cited}: ${name}` : watched['ocean-temperature'].cited,
			line: `Each year from ${years[0]} to ${longDay(day)}, ${warmth ? '°C from the 1971 to 2000 usual' : '°C'}`,
			file: sea ? `bathys-sea-${key}.png` : 'bathys-ocean-temperature.png'
		}
	};
}

// A step of the scale that keeps a handful of them.
const stepFor = (values: number[]) => {
	const reach = Math.max(0, ...values) - Math.min(0, ...values);
	return reach > 6 ? 2 : reach > 3 ? 1 : 0.5;
};
const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : words.key.usualAt);
const seaMarks = (history: History, key: string) =>
	mark(history, 'highest', key, () => words.marks.highestAbove, above);

// A water's distance from usual day by day, standing on zero.
export function anomalyView(
	all: History,
	key: string,
	range: Range,
	title: string,
	file: string
): View {
	const history = dailyIn(all, key);
	const held = cut(history, range);
	const day = history.days.at(-1)!;
	const step = stepFor(held.values);
	const domain = scale([0, ...held.values], step);
	return {
		points: points(held.days, held.values),
		span: [timeOf(held.days[0]), timeOf(day)],
		domain: roomAbove(domain),
		ticks: stepsOf(domain, step, signed),
		zero: 0,
		colour: ACCENT,
		stroke: 'none',
		more: runs(held.days, held.values, held.preliminary).map((run) => ({
			points: run.points,
			colour: ACCENT,
			width: 1.6,
			dash: run.preliminary ? DOTTED : undefined
		})),
		band: null,
		axis: labels(held.days, range),
		newest: timeOf(day),
		read: (t) => {
			const i = nearestDay(held.days, t);
			return {
				big: above(held.values[i]),
				when: longDay(held.days[i]),
				small: held.preliminary[i] ? words.preliminary : '',
				point: [timeOf(held.days[i]), held.values[i]]
			};
		},
		key: [
			{ colour: ACCENT, text: words.key.anomaly, kind: 'line' },
			{ colour: '', text: words.key.dotted, kind: 'note' }
		],
		marks: seaMarks(all, key),
		saved: {
			title,
			line: `${longDay(held.days[0])} to ${longDay(day)}, °C from the 1971 to 2000 usual`,
			file
		}
	};
}

// A count day by day, standing on zero.
export function countView(
	all: History,
	key: 'in-heatwave' | 'floats',
	range: Range,
	title: string,
	file: string
): View {
	const history = dailyIn(all, key);
	const held = cut(history, range);
	const day = history.days.at(-1)!;
	const top = Math.max(...held.values);
	const step =
		10 ** Math.max(0, Math.floor(Math.log10(top || 1))) *
		(top / 10 ** Math.floor(Math.log10(top || 1)) > 4 ? 2 : 1);
	const domain = scale(held.values, step, 0);
	const count = (v: number) => v.toLocaleString('en-GB');
	const said = key === 'floats' ? words.key.floats : words.key.places;
	return {
		points: points(held.days, held.values),
		span: [timeOf(held.days[0]), timeOf(day)],
		domain: roomAbove(domain),
		ticks: stepsOf(domain, step, count),
		zero: 0,
		colour: ACCENT,
		stroke: 'none',
		more: runs(held.days, held.values, held.preliminary).map((run) => ({
			points: run.points,
			colour: ACCENT,
			width: 1.6,
			dash: run.preliminary ? DOTTED : undefined
		})),
		band: null,
		axis: labels(held.days, range),
		newest: timeOf(day),
		read: (t) => {
			const i = nearestDay(held.days, t);
			return {
				big: count(held.values[i]),
				when: longDay(held.days[i]),
				small: held.preliminary[i] ? words.preliminary : '',
				point: [timeOf(held.days[i]), held.values[i]]
			};
		},
		key: [
			{ colour: ACCENT, text: said, kind: 'line' },
			...(held.preliminary.some(Boolean)
				? [{ colour: '', text: words.key.dotted, kind: 'note' as const }]
				: [])
		],
		marks: [
			...mark(all, 'highest', key, () => words.marks.highest, count),
			...mark(all, 'year-before', key, () => words.marks.before, count)
		],
		saved: { title, line: `${longDay(held.days[0])} to ${longDay(day)}`, file }
	};
}

// This year off Peru over one calendar with 1997, where the product holds that line.
export function besideView(all: History): View | null {
	const then = all.series.find((one) => one.choice === 'compare');
	if (!then) return null;
	const now = dailyIn(all, 'peru');
	const past = dailyOf(then, []);
	const day = now.days.at(-1)!;
	const year = day.slice(0, 4);
	const past0 = Number(then.first.slice(0, 4));
	const of = (held: DailyHistory, wanted: string) =>
		held.days.flatMap((d, i) => (d.startsWith(wanted) ? [{ day: d, value: held.values[i] }] : []));
	const [current, earlier] = [of(now, year), of(past, String(past0))];
	const line = (list: { day: string; value: number }[]): Point[] =>
		list.map((one) => [calendarOf(one.day), one.value]);
	const values = [...current, ...earlier].map((one) => one.value);
	const step = stepFor(values);
	const domain = scale([0, ...values], step);
	const at = (list: { day: string; value: number }[], md: string) =>
		list.find((one) => one.day.slice(5) === md)?.value;
	const calendar = earlier.map((one) => `2024${one.day.slice(4)}`);
	return {
		points: line(current),
		span: [0, calendarOf('2024-12-31')],
		domain: roomAbove(domain),
		ticks: stepsOf(domain, step, signed),
		zero: null,
		colour: ACCENT,
		stroke: ACCENT,
		more: [{ points: line(earlier), colour: MUTED, width: 1.4 }],
		band: null,
		axis: calendar
			.filter((d) => d.endsWith('-01'))
			.map((d) => ({ t: calendarOf(d), text: month(Number(d.slice(5, 7)) - 1) })),
		newest: calendarOf(day),
		read: (t) => {
			const md = calendar
				.reduce((best, d) =>
					Math.abs(calendarOf(d) - t) < Math.abs(calendarOf(best) - t) ? d : best
				)
				.slice(5);
			const [a, b] = [at(current, md), at(earlier, md)];
			return {
				big: a === undefined ? '' : above(a),
				when: shortDay(`2024-${md}`),
				small: [
					a === undefined ? '' : `${year} ${above(a)}`,
					b === undefined ? '' : `${past0} ${above(b)}`
				]
					.filter(Boolean)
					.join(' · '),
				point: a === undefined ? null : [calendarOf(`2024-${md}`), a]
			};
		},
		key: [
			{ colour: ACCENT, text: year, kind: 'line' },
			{ colour: MUTED, text: words.key.record(past0), kind: 'line' }
		],
		marks: seaMarks(all, 'peru'),
		saved: {
			title: watched['el-nino'].cited,
			line: `The sea off Peru, ${year} beside ${past0}, °C from the 1971 to 2000 usual`,
			file: 'bathys-el-nino.png'
		}
	};
}

export function heatwaveView(all: History, range: Range, baseline: Baseline, today: Today): View {
	const key = `share-${baseline}`;
	const history = dailyIn(all, key);
	const held = cut(history, range);
	const against = baseline.replace('-', ' to ');
	const day = history.days.at(-1)!;
	const strong = baseline === '1982-2011' ? factOf(today, 'strong-areas') : null;
	const domain: [number, number] = scale(held.values, 20, 0);
	return {
		points: points(held.days, held.values),
		span: [timeOf(held.days[0]), timeOf(day)],
		domain: roomAbove(domain),
		ticks: stepsOf(domain, 20, (v) => `${v}%`),
		zero: 0,
		colour: ACCENT,
		stroke: 'none',
		more: runs(held.days, held.values, held.preliminary).map((run) => ({
			points: run.points,
			colour: ACCENT,
			width: 1.6,
			dash: run.preliminary ? DOTTED : undefined
		})),
		band: null,
		axis: labels(held.days, range),
		newest: timeOf(day),
		read: (t) => {
			const i = nearestDay(held.days, t);
			return {
				big: percent(held.values[i]),
				when: longDay(held.days[i]),
				small: [words.reading.against(against), held.preliminary[i] ? words.preliminary : '']
					.filter(Boolean)
					.join(' · '),
				point: [timeOf(held.days[i]), held.values[i]]
			};
		},
		key: [
			{ colour: ACCENT, text: words.key.share, kind: 'line' },
			{ colour: '', text: words.key.dotted, kind: 'note' }
		],
		marks: [
			...mark(all, 'highest', key, () => words.marks.highest, percent),
			...mark(all, 'lowest', key, () => words.marks.lowest, percent),
			...mark(all, 'year-before', key, () => words.marks.before, percent),
			...(strong === null
				? []
				: [
						{
							label: words.marks.strong,
							value: String(strong),
							note: words.marks.areas(shortDay(day))
						}
					])
		],
		saved: {
			title: watched['marine-heatwaves'].cited.replace('1982 to 2011', against),
			line: `${longDay(held.days[0])} to ${longDay(day)}, per cent of the ocean`,
			file: 'bathys-marine-heatwaves.png'
		}
	};
}

export type ReefFrom = 'all' | 'recent';
const RECENT = 2020;

export function reefView(history: History, today: Today, from: ReefFrom, reefId: string): View {
	const reefs = history.series.filter((one) => one.choice === 'reef');
	const begins = Number(seriesOf(history, 'at-eight').first.slice(0, 4));
	const first = from === 'recent' ? Math.max(RECENT, begins) : begins;
	const last = Number(today.day.slice(0, 4));
	const years = Array.from({ length: last - first + 1 }, (_, i) => first + i);
	const of = (values: (number | null)[]) => years.map((year) => values[year - begins] ?? 0);
	const line = (values: number[]): Point[] => years.map((year, i) => [year + 0.5, values[i]]);
	const reef = reefs.find((one) => one.key === reefId);
	const eight = seriesOf(history, 'at-eight').values as number[];
	const values = of(reef ? reef.values : eight);
	const four = reef ? [] : of(seriesOf(history, 'at-four').values);
	const domain: [number, number] = reef
		? scale([...values, 12], 4, 0)
		: [0, Math.ceil(reefs.length / 8) * 8];
	const flat = (level: number): Point[] => [
		[first + 0.5, level],
		[last + 0.5, level]
	];
	// In January the newest year holds too little, so the year before is the one spoken of.
	const spoken = today.day.slice(5, 7) === '01' ? last - 1 : last;
	const heatOf = (one: (typeof reefs)[number]) => one.values[spoken - begins] ?? 0;
	const peak = reefs.reduce((best, one) => (heatOf(one) > heatOf(best) ? one : best));
	const most = Math.max(...eight);
	const hottest = today.facts.find((one) => one.key === 'reef-at-eight');
	const tropics = factOf(today, 'share-tropics');
	const shown = shortDay(today.day);
	const when = (year: number) => (year === last ? words.reading.soFar(year, shown) : String(year));
	const named = (id: string) => reefs.find((one) => one.key === id)?.name ?? id;
	return {
		points: line(values),
		span: [first + 0.5, last + 0.5],
		domain: roomAbove(domain),
		ticks: stepsOf(domain, reef ? 4 : 8, String),
		zero: reef ? null : 0,
		colour: ACCENT,
		stroke: ACCENT,
		more: reef
			? [BLEACHING, DYING].map((level) => ({ points: flat(level), colour: MUTED, dash: '4 4' }))
			: [{ points: line(four), colour: MUTED, width: 1.4 }],
		band: null,
		axis: years
			.filter((year) => from === 'recent' || year % 10 === 0)
			.map((year) => ({ t: year + 0.5, text: String(year) })),
		newest: last + 0.5,
		read: (t) => {
			const year = Math.max(first, Math.min(last, Math.floor(t)));
			const i = year - first;
			return {
				big: reef ? values[i].toFixed(1) : words.reading.ofAll(values[i], reefs.length),
				when: reef ? words.reading.weeks(when(year)) : words.reading.reefsAt8(when(year)),
				small: reef ? reef.name : words.reading.at4(four[i]),
				point: [year + 0.5, values[i]]
			};
		},
		key: reef
			? [
					{ colour: ACCENT, text: words.key.oneReef(reef.name), kind: 'line' },
					{ colour: MUTED, text: `dashed: ${words.reading.thresholds.join('; ')}`, kind: 'line' }
				]
			: [
					{ colour: MUTED, text: words.key.four, kind: 'line' },
					{ colour: ACCENT, text: words.key.eight, kind: 'line' }
				],
		marks: [
			{
				label: words.marks.mostReefs,
				value: `${most} of ${reefs.length}`,
				note: words.marks.inYear(begins + eight.lastIndexOf(most))
			},
			...(hottest
				? [
						{
							label: words.marks.highestNow,
							value: words.reading.heatWeeks(Number(hottest.value).toFixed(1)),
							note: words.marks.at(named(hottest.subject!), shown)
						}
					]
				: []),
			{
				label: words.marks.highestYear(spoken),
				value: words.reading.heatWeeks(heatOf(peak).toFixed(1)),
				note: peak.name
			},
			...(tropics === null
				? []
				: [{ label: words.marks.tropics, value: percent(tropics), note: words.marks.tropicsSaid }])
		],
		saved: {
			title: `Reef heat at ${reef ? reef.name : `${reefs.length} reefs`}, degree heating weeks`,
			line: `${first} to ${longDay(today.day)}`,
			file: 'bathys-reef-heat.png'
		}
	};
}
