// Until a product's routes are served (RFC-023), its answer is put together here, in its own form,
// from the routes that are served today. What is worked out here the product will state itself:
// the facts, the marks and the usual of a day. A product's part goes when its routes come.
import {
	figureFrames,
	oceanSeries,
	oceanToday,
	pulseBundle,
	reefBundle,
	strongAreas,
	type Baseline,
	type EvidenceRecord,
	type Series as Served,
	type Today as ServedToday,
	type TodayFigure
} from '#lib/api.ts';
import type { PulseData } from '#lib/components/pulse/front/front.ts';
import { byHeat, BLEACHING, DYING, type ReefData } from '#lib/components/pulse/reefs/reefs.ts';
import { watched } from '#lib/strings/watch.ts';
import { highest, lowest, sameDayBefore, yearBefore } from './chart.ts';
import type {
	Answer,
	Drawing,
	Fact,
	History,
	MapInfo,
	Mark,
	Series,
	Today,
	WatchId
} from './types.ts';

export const HISTORY_FROM = 2020;
// Where the comparison record that Pulse ranks a day in begins (RFC-023).
export const RECORD_FROM = 1982;
const DAY = 86_400_000;

// The platform holds no value to show; a page words that apart from a failed request.
export class NotHeld extends Error {
	constructor(what: string) {
		super(`not held: ${what}`);
		this.name = 'NotHeld';
	}
}
export const notHeld = (error: unknown): boolean =>
	error instanceof NotHeld || (error instanceof Error && /: 404$/.test(error.message));

// The strengths, the rank and the count are extras: without them the value still stands.
const optional = <T>(call: Promise<T>): Promise<T | null> => call.catch(() => null);

const fetched = (records: EvidenceRecord[]): string | null =>
	records
		.map((record) => record.retrieved_at?.slice(0, 10))
		.filter(Boolean)
		.sort()
		.at(-1) ?? null;

const fact = (
	key: string,
	value: number | string | null | undefined,
	unit: string,
	day: string,
	subject = ''
): Fact[] => (value === null || value === undefined ? [] : [{ key, value, unit, day, subject }]);

function figure(today: ServedToday, key: string): TodayFigure & { value: number; as_of: string } {
	const found = today.figures.find((one) => one.key === key);
	if (!found || found.value === null || found.as_of === null || found.state === 'unavailable') {
		throw new NotHeld(key);
	}
	return found as TodayFigure & { value: number; as_of: string };
}

const recordsOf = (today: ServedToday, one: TodayFigure | undefined) =>
	today.evidence.filter((record) => one?.evidence_id.includes(record.id));

export function temperatureToday(served: ServedToday, pulse: PulseData | null): Today {
	const sst = figure(served, 'sst');
	const anomaly = served.figures.find((one) => one.key === 'sst_anomaly');
	const records = recordsOf(served, sst);
	const day = sst.as_of;
	const above = anomaly?.as_of === day ? anomaly.value : null;
	// The newest day ranks first in the record's ranking of its day of the year.
	const first = pulse?.last === day && pulse.today['same-day'][0]?.[0] === Number(day.slice(0, 4));
	return {
		id: 'ocean-temperature',
		question: watched['ocean-temperature'].question,
		value: sst.value,
		unit: 'degC',
		of: null,
		subject: 'the ocean from 60° S to 60° N',
		day,
		newest_input_day: day,
		last_loaded: fetched(records),
		lag_days: 0,
		state: sst.state === 'late' ? 'late' : 'current',
		preliminary: records[0]?.product_state === 'preliminary',
		facts: [
			...fact('anomaly', above, 'degC', day),
			...fact('usual', above === null ? null : sst.value - above, 'degC', day),
			...fact('error', sst.err, 'degC', day),
			...fact('change-week', sst.delta, 'degC', day),
			...fact(`rank-since-${RECORD_FROM}`, first ? 1 : null, 'count', day)
		],
		revision: '',
		method_version: watched['ocean-temperature'].method.version,
		published_at: null,
		evidence: records
	};
}

export function heatwaveToday(
	served: ServedToday,
	pulse: PulseData | null,
	strong: { open: string | undefined; count: number } | null
): Today {
	const share = figure(served, 'heatwave_area_share');
	const newest = served.figures.find((one) => one.key === 'sst');
	const records = recordsOf(served, share);
	const day = share.as_of;
	const newestDay = newest?.as_of ?? day;
	const strengths = pulse?.shown === day ? pulse.share : null;
	return {
		id: 'marine-heatwaves',
		question: watched['marine-heatwaves'].question,
		value: share.value,
		unit: '%',
		of: null,
		subject: 'the ocean from 60° S to 60° N',
		day,
		newest_input_day: newestDay,
		last_loaded: fetched(newest ? recordsOf(served, newest) : records),
		lag_days: Math.round((Date.parse(newestDay) - Date.parse(day)) / DAY),
		state: share.state === 'late' ? 'late' : 'current',
		preliminary: records.some((record) => record.product_state === 'preliminary'),
		facts: [
			...fact('moderate', strengths?.['1'], '%', day),
			...fact('strong', strengths?.['2'], '%', day),
			...fact('severe', strengths?.['3'], '%', day),
			...fact('extreme', strengths?.['4'], '%', day),
			...fact('strong-areas', strong?.open === day ? strong.count : null, 'count', day)
		],
		revision: '',
		method_version: watched['marine-heatwaves'].method.version,
		published_at: null,
		evidence: records
	};
}

export function reefToday(data: ReefData, record: EvidenceRecord, now: number): Today {
	const hot = [...data.reefs].filter((reef) => reef.now >= DYING).sort(byHeat);
	return {
		id: 'reef-heat',
		question: watched['reef-heat'].question,
		value: hot.length,
		unit: 'count',
		of: data.reefs.length,
		subject: 'our reefs',
		day: data.shown,
		newest_input_day: data.shown,
		last_loaded: fetched([record]),
		lag_days: 0,
		// The bundle carries no state: a day more than three days old is late (RFC-001).
		state: now - Date.parse(data.shown) >= 4 * DAY ? 'late' : 'current',
		preliminary: true,
		facts: [
			...hot.flatMap((reef) => fact('reef-at-eight', reef.now, 'weeks', data.shown, reef.id)),
			...fact('share-tropics', data.share, '%', data.shown)
		],
		revision: '',
		method_version: watched['reef-heat'].method.version,
		published_at: null,
		evidence: [record]
	};
}

export async function standToday(id: WatchId, leave: AbortSignal): Promise<Today> {
	if (id === 'reef-heat') {
		const bundle = await reefBundle(leave);
		return reefToday(bundle.data, bundle.evidence[0], Date.now());
	}
	if (id === 'ocean-temperature') {
		const [served, pulse] = await Promise.all([oceanToday(leave), optional(pulseBundle(leave))]);
		return temperatureToday(served, pulse?.data ?? null);
	}
	const [served, pulse, strong] = await Promise.all([
		oceanToday(leave),
		optional(pulseBundle(leave)),
		optional(strongAreas(leave))
	]);
	return heatwaveToday(
		served,
		pulse?.data ?? null,
		strong && { open: strong.open_on, count: strong.count }
	);
}

// A window of one year answers a value a day; a longer one answers months.
const byYear = (
	id: 'sst_global' | 'sst_anomaly_global' | 'heatwave_area_share',
	newest: string,
	leave: AbortSignal,
	baseline?: Baseline
): Promise<Served[]> =>
	Promise.all(
		Array.from({ length: Number(newest.slice(0, 4)) - HISTORY_FROM + 1 }, (_, i) => {
			const year = HISTORY_FROM + i;
			const window = { from: `${year}-01-01`, to: `${year}-12-31` };
			return oceanSeries(id, baseline ? { ...window, baseline } : window, leave);
		})
	);

// One value a day from the first held to the last, nothing where a day is not held.
function daily(series: Served[]) {
	const points = series.flatMap((one) => one.points);
	const held = new Map(points.map((p) => [p.day, p]));
	const first = points[0]?.day ?? '';
	const days: string[] = [];
	for (let t = Date.parse(first); t <= Date.parse(points.at(-1)?.day ?? ''); t += DAY) {
		days.push(new Date(t).toISOString().slice(0, 10));
	}
	const at = days.map((day) => held.get(day));
	return {
		first,
		days,
		values: at.map((p) => p?.value ?? null),
		error: at.map((p) => p?.err ?? null),
		preliminary: days.filter((_, i) => at[i] && at[i]!.product_state !== 'final')
	};
}

const marked = (
	key: string,
	series: string,
	found: { value: number; day: string } | null
): Mark[] => (found ? [{ key, series, ...found }] : []);

export function temperatureHistory(sst: Served[], anomaly: Served[]): History {
	const held = daily(sst);
	const above = daily(anomaly);
	const byDay = new Map(above.days.map((day, i) => [day, above.values[i]]));
	const anomalies = held.days.map((day) => byDay.get(day) ?? null);
	const usual = held.values.map((v, i) =>
		v === null || anomalies[i] === null ? null : v - anomalies[i]!
	);
	const series = (key: string, choice: string, values: (number | null)[]): Series => ({
		key,
		name: watched['ocean-temperature'].name,
		choice,
		unit: 'degC',
		step: 'day',
		first: held.first,
		values,
		usual: choice === 'temperature' ? usual : null,
		error: choice === 'temperature' ? held.error : null
	});
	const newest = held.days.at(-1) ?? '';
	return {
		series: [series('sst', 'temperature', held.values), series('anomaly', 'anomaly', anomalies)],
		preliminary: held.preliminary,
		marks: [
			...marked('highest', 'sst', highest(held.days, held.values)),
			...marked('furthest-above-usual', 'anomaly', highest(held.days, anomalies)),
			...marked('year-before', 'sst', yearBefore(held.days, held.values, newest)),
			...marked('next-warmest-same-day', 'sst', sameDayBefore(held.days, held.values, newest))
		]
	};
}

export function heatwaveHistory(byBaseline: [Baseline, Served[]][]): History {
	const all = byBaseline.map(([baseline, served]) => ({
		baseline,
		key: `share-${baseline}`,
		held: daily(served)
	}));
	return {
		series: all.map(({ baseline, key, held }) => ({
			key,
			name: watched['marine-heatwaves'].name,
			choice: baseline,
			unit: '%',
			step: 'day',
			first: held.first,
			values: held.values,
			usual: null,
			error: null
		})),
		preliminary: all[0].held.preliminary,
		marks: all.flatMap(({ key, held }) => [
			...marked('highest', key, highest(held.days, held.values)),
			...marked('lowest', key, lowest(held.days, held.values)),
			...marked('year-before', key, yearBefore(held.days, held.values, held.days.at(-1) ?? ''))
		])
	};
}

// A series a reef, by year from the provider's first, and the reefs counted at four and eight.
export function reefHistory(data: ReefData): History {
	const series = (key: string, name: string, choice: string, values: number[]): Series => ({
		key,
		name,
		choice,
		unit: choice === 'all' ? 'count' : 'weeks',
		step: 'year',
		first: `${data.first}-01-01`,
		values,
		usual: null,
		error: null
	});
	const counted = (level: number) =>
		data.reefs[0].years.map((_, i) => data.reefs.filter((r) => r.years[i] >= level).length);
	return {
		series: [
			series('at-four', '', 'all', counted(BLEACHING)),
			series('at-eight', '', 'all', counted(DYING)),
			...data.reefs.map((reef) => series(reef.id, reef.short, 'reef', reef.years))
		],
		preliminary: [],
		marks: []
	};
}

export function answerOf(today: Today, history: History, map: MapInfo | null, day: string): Answer {
	const of = watched[today.id];
	return {
		today,
		history,
		map,
		citation: {
			text: `Bathys. ${of.cited}, method ${today.method_version}: value for ${day}. {address}. ${today.evidence[0]?.credit_text ?? ''}`,
			credit_line: `Bathys, method ${today.method_version}. ${of.credited}`,
			provider_url: of.provider.href,
			licence: today.evidence[0]?.licence ?? '',
			retrieved_at: today.last_loaded
		},
		method: {
			version: today.method_version,
			history_from: `${HISTORY_FROM}-01-01`,
			sources: of.sources.map((one) => ({ name: one.text, url: one.href, says: '' })),
			changes: []
		}
	};
}

const LAND = 255;
const classOf = (weeks: number) =>
	weeks >= 12 ? 3 : weeks >= DYING ? 2 : weeks >= BLEACHING ? 1 : 0;

export function heatMap(pulse: PulseData, words: string[], sentence: string): MapInfo {
	const { columns, rows, west, north, south } = pulse.map;
	return {
		columns,
		rows,
		west,
		north,
		south,
		day: pulse.shown,
		classes: words.map((word, i) => ({ code: i + 1, word })),
		sentence
	};
}

// Heat weeks in tenths as classes of 4, 8 and 12, with the land of the heatwave grid under them: the
// reef heat grid holds none of its own.
export function reefGrid(
	weeks: Uint8Array,
	data: ReefData,
	land: { grid: Uint8Array; columns: number; rows: number; west: number; north: number }
): Uint8Array {
	const { columns, north, cell, scale } = data.map;
	const size = 360 / land.columns;
	return weeks.slice(0, columns * data.map.rows).map((tenths, i) => {
		const lon = -180 + ((i % columns) + 0.5) * cell;
		const lat = north - (Math.floor(i / columns) + 0.5) * cell;
		const x = Math.floor(((lon - land.west + 720) % 360) / size);
		const y = Math.floor((land.north - lat) / size);
		return land.grid[y * land.columns + x] === LAND ? LAND : classOf(tenths / scale);
	});
}

export function reefMapInfo(data: ReefData, words: string[], sentence: string): MapInfo {
	const { columns, rows, north, cell } = data.map;
	return {
		columns,
		rows,
		west: -180,
		north,
		south: north - rows * cell,
		day: data.shown,
		classes: words.map((word, i) => ({ code: i + 1, word })),
		sentence,
		points: data.reefs.map((reef) => ({
			lon: reef.lon,
			lat: reef.lat,
			name: reef.short,
			code: classOf(reef.now)
		}))
	};
}

export interface MapWords {
	heat: { classes: string[]; sentence: string };
	reef: { classes: string[]; sentence: string };
}

export async function standMap(
	id: WatchId,
	words: MapWords,
	leave: AbortSignal
): Promise<{ info: MapInfo; grid: Uint8Array } | null> {
	if (id === 'ocean-temperature') return null;
	const pulse = await pulseBundle(leave);
	const year = pulse.data.shown.slice(0, 4);
	const grid = await figureFrames('pulse', year, pulse.rev, leave);
	if (id === 'marine-heatwaves') {
		return { info: heatMap(pulse.data, words.heat.classes, words.heat.sentence), grid };
	}
	const bundle = await reefBundle(leave);
	const weeks = await figureFrames('reef-heat', bundle.data.shown.slice(0, 4), bundle.rev, leave);
	return {
		info: reefMapInfo(bundle.data, words.reef.classes, words.reef.sentence),
		grid: reefGrid(weeks, bundle.data, { grid, ...pulse.data.map })
	};
}

export async function standHistory(today: Today, leave: AbortSignal): Promise<History> {
	const newest = today.newest_input_day;
	if (today.id === 'reef-heat') return reefHistory((await reefBundle(leave)).data);
	if (today.id === 'ocean-temperature') {
		const [sst, anomaly] = await Promise.all([
			byYear('sst_global', newest, leave),
			byYear('sst_anomaly_global', newest, leave)
		]);
		return temperatureHistory(sst, anomaly);
	}
	const baselines: Baseline[] = ['1982-2011', '1991-2020'];
	const served = await Promise.all(
		baselines.map((baseline) => byYear('heatwave_area_share', newest, leave, baseline))
	);
	return heatwaveHistory(baselines.map((baseline, i) => [baseline, served[i]]));
}

// The monthly means since 2020, for the small drawing of the list: one request.
export async function standLine(newest: string, leave: AbortSignal): Promise<Drawing> {
	const series = await oceanSeries(
		'sst_global',
		{ from: `${HISTORY_FROM}-01-01`, to: newest },
		leave
	);
	return {
		kind: 'line',
		values: series.points.map((p) => p.value),
		first: String(HISTORY_FROM),
		last: newest.slice(0, 4)
	};
}
