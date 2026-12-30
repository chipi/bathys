// Reef heat has no routes of a product yet (RFC-023): until it has, its answer is put together
// here, in the form the others serve, from its bundle. This file goes when its routes come.
import {
	figureFrames,
	oceanSeries,
	pulseBundle,
	reefBundle,
	type EvidenceRecord
} from '#lib/api.ts';
import { byHeat, BLEACHING, DYING, type ReefData } from '#lib/components/pulse/reefs/reefs.ts';
import { watched } from '#lib/strings/watch.ts';
import type { Answer, Drawing, Fact, History, MapInfo, Series, Today } from './types.ts';

export const HISTORY_FROM = 2020;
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
		last_loaded: fetched([record]) ?? data.shown,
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
		published_at: '',
		evidence: [record]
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
	classes: string[];
	sentence: string;
}

export async function standMap(
	words: MapWords,
	leave: AbortSignal
): Promise<{ info: MapInfo; grid: Uint8Array }> {
	const [pulse, bundle] = await Promise.all([pulseBundle(leave), reefBundle(leave)]);
	const [land, weeks] = await Promise.all([
		figureFrames('pulse', pulse.data.shown.slice(0, 4), pulse.rev, leave),
		figureFrames('reef-heat', bundle.data.shown.slice(0, 4), bundle.rev, leave)
	]);
	return {
		info: reefMapInfo(bundle.data, words.classes, words.sentence),
		grid: reefGrid(weeks, bundle.data, { grid: land, ...pulse.data.map })
	};
}

export async function standToday(leave: AbortSignal): Promise<Today> {
	const bundle = await reefBundle(leave);
	return reefToday(bundle.data, bundle.evidence[0], Date.now());
}

export const standHistory = async (leave: AbortSignal): Promise<History> =>
	reefHistory((await reefBundle(leave)).data);

// The monthly means since 2020, for the small drawing of the list: one request.
export async function temperatureLine(newest: string, leave: AbortSignal): Promise<Drawing> {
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
