// The one module that calls the platform's routes (RFC-015 §5), always on the page's own origin.
const BASE = '/api/app/ocean';
const TIME_LIMIT_MS = 8000;

import type { UnderData } from './components/pulse/front/under.ts';
import type { PulseData } from './components/pulse/front/front.ts';
import type { IceData } from './components/pulse/ice/ice.ts';
import type { ReefData } from './components/pulse/reefs/reefs.ts';
import type { Answer as WatchAnswer, Listed as WatchListed } from './watch/types.ts';

export interface Evidence {
	id: number;
	credit_text: string;
	licence: string;
	source_url: string;
}

export interface Timeline {
	baseline: string;
	state: 'current' | 'late' | 'unavailable';
	entries: {
		day: string;
		kind: string;
		ref_id: string;
		evidence_id: number | null;
		precision?: 'year';
		// A heatwave's course; absent on every other line, and from an older server.
		severity_level?: number | null;
		day_count?: number | null;
		until?: string | null;
		peak_anomaly?: number | null;
		reached_on?: string | null;
	}[];
	evidence: EvidenceRecord[];
}

export type Baseline = '1982-2011' | '1991-2020';

export interface EventDay {
	day: string;
	in_event: boolean;
	area_km2: number | null;
	category: number | null;
	evidence_id: number;
}

export interface OceanEvent {
	id: string;
	baseline: string | null;
	kind: string;
	region_id: string | null;
	place_id: string | null;
	lon: number | null;
	lat: number | null;
	since: string;
	until: string | null;
	day_count: number | null;
	severity_level: number | null;
	status: string;
	evidence_id: number;
	state: 'current' | 'late' | 'unavailable';
	counterpart_id: string | null;
	peak_anomaly: number | null;
	peak_day: string | null;
	// The newest day the event has a row for.
	as_of: string | null;
	area_km2: number | null;
	method_version: string;
	merged_into: string | null;
	split_from: string | null;
	evidence: EvidenceRecord[];
	// Absent from an older server's answer.
	region_name?: string | null;
	shown_day?: string | null;
	days?: EventDay[];
}

function call(path: string, leave: AbortSignal): Promise<Response> {
	return fetch(BASE + path, {
		signal: AbortSignal.any([leave, AbortSignal.timeout(TIME_LIMIT_MS)])
	});
}

async function get<T>(path: string, leave: AbortSignal): Promise<T> {
	const response = await call(path, leave);
	if (!response.ok) throw new Error(`${path}: ${response.status}`);
	return response.json();
}

export function placeTimeline(placeId: string, leave: AbortSignal): Promise<Timeline> {
	return get(`/places/${encodeURIComponent(placeId)}/timeline?baseline=1982-2011`, leave);
}

// Null is the platform's answer that there is no such event; every other failure throws.
export async function oceanEvent(id: string, leave: AbortSignal): Promise<OceanEvent | null> {
	const path = `/events/${encodeURIComponent(id)}?baseline=1982-2011`;
	const response = await call(path, leave);
	if (response.status === 404) return null;
	if (!response.ok) throw new Error(`${path}: ${response.status}`);
	return response.json();
}

// The evidence record of TA §contracts/evidence-record, whole, as routes 1 and 2 send it.
export interface EvidenceRecord extends Evidence {
	kind: 'observation' | 'record';
	dataset_id: string;
	// Absent from an older server's answer.
	short_name?: string;
	dataset_version: string;
	dataset_doi: string | null;
	variables: string[];
	period_start: string | null;
	period_end: string | null;
	bbox: string | null;
	provider_record_id: string | null;
	file_name: string;
	product_state: string | null;
	retrieved_at: string;
	size_bytes: number;
	sha256: string;
}

export type ValueState = 'current' | 'late' | 'unavailable';

// The figures of the whole ocean, and those of one stretch of coast.
export type GlobalFigureKey = 'sst' | 'sst_anomaly' | 'heatwave_area_share';
export type CoastFigureKey = 'sst_california_coast' | 'sst_anomaly_peru_coast';
// A count of floats over a window of days.
export type CountFigure = 'argo_floats_30_days';
export type FigureKey = GlobalFigureKey | CoastFigureKey | CountFigure;

export interface TodayFigure {
	key: FigureKey;
	value: number | null;
	unit: string;
	baseline: string | null;
	delta: number | null;
	delta_basis: 'week' | null;
	err: number | null;
	as_of: string | null;
	// A count's alone.
	window?: { first: string; last: string };
	state: ValueState;
	dataset_id: string;
	evidence_id: number[];
}

export interface Today {
	baseline: string;
	figures: TodayFigure[];
	evidence: EvidenceRecord[];
}

export interface SeriesPoint {
	day: string;
	value: number;
	err: number | null;
	product_state: string | null;
	evidence_id: number;
	days?: number;
}

export interface Series {
	series_id: string;
	variable: string;
	unit: string;
	climatology: string | null;
	step: 'day' | 'month';
	state: ValueState;
	points: SeriesPoint[];
	evidence: EvidenceRecord[];
}

export interface HeldDataset {
	provider: string;
	dataset_id: string;
	short_name?: string;
	retrieved_at: string;
	period_end: string | null;
	state: ValueState;
	newest_day: string | null;
	// Null for a dataset that cannot be late.
	status: 'current' | 'waiting' | 'delayed' | 'unavailable' | null;
	// How often its provider is asked; null for one that was loaded once.
	asks: 'weekly' | 'twice-weekly' | 'quarterly' | 'edition' | null;
	// Values allowed to be so old that an old newest day is no fault.
	slow: boolean;
}

export interface Datasets {
	datasets: HeldDataset[];
}

export interface PlaceHeatwave {
	state: ValueState;
	baseline: string;
	as_of: string | null;
	in_heatwave: boolean | null;
	since: string | null;
	days: number | null;
	category: number | null;
	highest_category: number | null;
	offset_km: number | null;
	evidence_id: number | null;
	reason: 'no_sea_cell' | 'not_computed' | null;
}

export interface PlaceToday {
	baseline: string;
	heatwave?: PlaceHeatwave;
	as_of?: string | null;
	surface_temperature?: number | null;
	surface_anomaly?: number | null;
	surface_climatology?: string | null;
	surface_err?: number | null;
	surface_state?: ValueState;
	surface_dataset_id?: string;
	surface_evidence_id?: number | null;
	surface_cell?: { lon: number; lat: number } | null;
	surface_offset_km?: number | null;
	surface_reason?: 'inland' | null;
	evidence: EvidenceRecord[];
}

// The name a page prints under a value; the id where the server sends none.
export const datasetName = (of: { dataset_id: string; short_name?: string }): string =>
	of.short_name || of.dataset_id;

// A 200 of another shape is a failed request: a page that trusted it would throw while it draws.
type Check = (value: unknown) => boolean;

const text: Check = (value) => typeof value === 'string';
const number: Check = (value) => Number.isFinite(value);
const day: Check = (value) => typeof value === 'string' && !Number.isNaN(Date.parse(value));
const orNull =
	(check: Check): Check =>
	(value) =>
		value === null || check(value);
const oneOf =
	(...allowed: string[]): Check =>
	(value) =>
		allowed.includes(value as string);
const listOf =
	(check: Check): Check =>
	(value) =>
		Array.isArray(value) && value.every(check);
const shape =
	(fields: Record<string, Check>): Check =>
	(value) =>
		typeof value === 'object' &&
		value !== null &&
		Object.entries(fields).every(([name, check]) =>
			check((value as Record<string, unknown>)[name])
		);

const state = oneOf('current', 'late', 'unavailable');

const optional =
	(check: Check): Check =>
	(value) =>
		value === undefined || check(value);

// Only the fields the pages read.
const record = shape({
	id: number,
	credit_text: text,
	licence: text,
	source_url: text,
	dataset_id: text,
	short_name: optional(text),
	dataset_version: text,
	variables: listOf(text),
	file_name: text,
	product_state: orNull(text)
});

const todayShape = shape({
	figures: listOf(
		shape({
			key: text,
			value: orNull(number),
			baseline: orNull(text),
			delta: orNull(number),
			err: orNull(number),
			as_of: orNull(day),
			state,
			evidence_id: listOf(number)
		})
	),
	evidence: listOf(record)
});

const seriesShape = shape({
	series_id: text,
	climatology: orNull(text),
	step: oneOf('day', 'month'),
	state,
	points: listOf(
		shape({
			day,
			value: number,
			product_state: orNull(text),
			evidence_id: number,
			days: (value) => value === undefined || number(value)
		})
	),
	evidence: listOf(record)
});

// A place with no position, or a dataset not cleared, has no surface group at all.
const placeTodayShape = shape({
	as_of: optional(orNull(day)),
	surface_temperature: optional(orNull(number)),
	surface_anomaly: optional(orNull(number)),
	surface_climatology: optional(orNull(text)),
	surface_state: optional(state),
	surface_evidence_id: optional(orNull(number)),
	surface_offset_km: optional(orNull(number)),
	surface_reason: optional(orNull(oneOf('inland'))),
	heatwave: optional(
		shape({
			state,
			baseline: text,
			as_of: orNull(day),
			in_heatwave: orNull((value) => typeof value === 'boolean'),
			since: orNull(day),
			days: orNull(number),
			category: orNull(number),
			highest_category: orNull(number),
			offset_km: orNull(number),
			evidence_id: orNull(number),
			reason: orNull(oneOf('no_sea_cell', 'not_computed'))
		})
	),
	evidence: listOf(record)
});

const eventsShape = shape({
	baseline: text,
	state,
	count: number,
	open_on: (value) => value === undefined || day(value),
	events: listOf(
		shape({
			id: text,
			lon: orNull(number),
			lat: orNull(number),
			since: day,
			day_count: orNull(number),
			area_km2: orNull(number),
			severity_level: orNull(number),
			evidence_id: number
		})
	),
	evidence: listOf(record)
});

const datasetsShape = shape({
	datasets: listOf(
		shape({
			provider: text,
			dataset_id: text,
			short_name: optional(text),
			retrieved_at: day,
			period_end: orNull(day),
			state,
			newest_day: orNull(day),
			status: orNull(oneOf('current', 'waiting', 'delayed', 'unavailable')),
			asks: orNull(oneOf('weekly', 'twice-weekly', 'quarterly', 'edition')),
			slow: (value) => typeof value === 'boolean'
		})
	)
});

async function getShaped<T>(path: string, check: Check, leave: AbortSignal): Promise<T> {
	const answer = await get<T>(path, leave);
	if (!check(answer)) throw new Error(`${path}: an answer of another shape`);
	return answer;
}

// The routes answer 1982-2011 without a word, so only the other baseline is named.
const against = (baseline: Baseline): string =>
	baseline === '1982-2011' ? '' : `baseline=${baseline}`;

export function oceanToday(leave: AbortSignal, baseline: Baseline = '1982-2011'): Promise<Today> {
	const query = against(baseline);
	return getShaped(`/today${query && `?${query}`}`, todayShape, leave);
}

export interface ListedEvent {
	id: string;
	kind: string;
	region_name?: string | null;
	place_id: string | null;
	lon: number | null;
	lat: number | null;
	since: string;
	until: string | null;
	day_count: number | null;
	area_km2: number | null;
	severity_level: number | null;
	evidence_id: number;
}

export interface OceanEvents {
	baseline: string;
	state: ValueState;
	count: number;
	truncated: boolean;
	// Absent where nothing is detected.
	open_on?: string;
	events: ListedEvent[];
	evidence: EvidenceRecord[];
}

// The heatwave areas alive on the shown day, the largest first.
export function strongAreas(
	leave: AbortSignal,
	baseline: Baseline = '1982-2011'
): Promise<OceanEvents> {
	return getShaped(
		`/events?status=open&kind=marine_heatwave&baseline=${baseline}`,
		eventsShape,
		leave
	);
}

export function oceanSeries(
	id: 'sst_global' | 'sst_anomaly_global' | 'heatwave_area_share',
	window: { from?: string; to?: string; baseline?: Baseline },
	leave: AbortSignal
): Promise<Series> {
	const query = new URLSearchParams(window).toString();
	return getShaped(`/series/${id}${query && `?${query}`}`, seriesShape, leave);
}

export function heldDatasets(leave: AbortSignal): Promise<Datasets> {
	return getShaped('/datasets', datasetsShape, leave);
}

export function placeToday(placeId: string, leave: AbortSignal): Promise<PlaceToday> {
	return getShaped(`/places/${encodeURIComponent(placeId)}/today`, placeTodayShape, leave);
}

// The day files of the Globe, routes 25 to 27. A day that is not held and a platform that cannot
// read its files are answers a page words differently; every other failure throws.
export type Absent = 'not held' | 'unavailable';

export interface HeldDays {
	state: ValueState;
	first_day: string | null;
	last_day: string | null;
	missing: string[];
}

export interface OneDay {
	day: string;
	rev: string;
	evidence_id: number;
	product_state: string | null;
	state: 'current' | 'late';
	evidence: EvidenceRecord[];
}

const heldDaysShape = shape({
	state,
	first_day: orNull(day),
	last_day: orNull(day),
	missing: listOf(day)
});

const oneDayShape = shape({
	day,
	rev: (value) => typeof value === 'string' && /^[0-9a-f]{16}$/.test(value),
	evidence_id: number,
	product_state: orNull(text),
	state: oneOf('current', 'late'),
	evidence: listOf(record)
});

// About 1 MB, so a slow phone gets longer than for the other answers.
const FILE_TIME_LIMIT_MS = 30000;

export async function heldDays(
	window: { from?: string; to?: string },
	leave: AbortSignal
): Promise<HeldDays | 'unavailable'> {
	const query = new URLSearchParams(window).toString();
	const path = `/days${query && `?${query}`}`;
	const response = await call(path, leave);
	if (response.status === 503) return 'unavailable';
	if (!response.ok) throw new Error(`${path}: ${response.status}`);
	const answer = await response.json();
	if (!heldDaysShape(answer)) throw new Error(`${path}: an answer of another shape`);
	return answer;
}

export async function oneDay(date: string, leave: AbortSignal): Promise<OneDay | Absent> {
	const path = `/days/${encodeURIComponent(date)}`;
	const response = await call(path, leave);
	if (response.status === 404) return 'not held';
	if (response.status === 503) return 'unavailable';
	if (!response.ok) throw new Error(`${path}: ${response.status}`);
	const answer = await response.json();
	if (!oneDayShape(answer)) throw new Error(`${path}: an answer of another shape`);
	return answer;
}

// The file's bytes, for `decode`; `rev` is the one `oneDay` named.
export async function dayFile(
	date: string,
	rev: string,
	leave: AbortSignal
): Promise<ArrayBuffer | Absent> {
	const path = `/day-files/${encodeURIComponent(date)}?rev=${encodeURIComponent(rev)}`;
	const response = await fetch(BASE + path, {
		signal: AbortSignal.any([leave, AbortSignal.timeout(FILE_TIME_LIMIT_MS)])
	});
	if (response.status === 404) return 'not held';
	if (response.status === 503) return 'unavailable';
	if (!response.ok) throw new Error(`${path}: ${response.status}`);
	const body = await response.arrayBuffer();
	const head = String.fromCharCode(...new Uint8Array(body.slice(0, 4)));
	// The file, or its gzip stream when a server did not say that it is one.
	if (head !== 'BSST' && !head.startsWith('\x1f\x8b')) {
		throw new Error(`${path}: an answer of another shape`);
	}
	return body;
}

// Route 28: the series of an interactive figure, with the evidence of the bundle they come from.
export interface FigureSeries {
	rev: string;
	data: {
		first: string;
		last: string;
		dates: string[];
		series: Record<string, (number | null)[]>;
		// The year chart alone: each series' mean by year, as its product worked it out.
		means?: Record<string, [number, number][]>;
		preliminary: string[];
		// What the sentences of a chart of the years name, worked out by the bundle's build.
		named?: { series: string; kind: string; years?: number[]; year?: number }[];
		// A figure with a map: its box, its grid and each year's frames by their days.
		map?: {
			west: number;
			south: number;
			east: number;
			north: number;
			columns: number;
			rows: number;
			frames: Record<string, string[]>;
		};
	};
	evidence: EvidenceRecord[];
}

// Route 29: a year's frames, one byte a cell. The browser has already undone the gzip.
export async function figureFrames(
	id: string,
	year: string,
	rev: string,
	leave: AbortSignal
): Promise<Uint8Array> {
	const path = `/interactive/${encodeURIComponent(id)}/frames/${year}?rev=${encodeURIComponent(rev)}`;
	const response = await fetch(BASE + path, {
		signal: AbortSignal.any([leave, AbortSignal.timeout(FILE_TIME_LIMIT_MS)])
	});
	if (!response.ok) throw new Error(`${path}: ${response.status}`);
	return new Uint8Array(await response.arrayBuffer());
}

// Route 28 for a data product of the Slow changes view (RFC-023), whose data is its own shape.
export async function productBundle<T extends { id: string }>(
	id: string,
	leave: AbortSignal
): Promise<{ rev: string; data: T; evidence: EvidenceRecord[] }> {
	const path = `/interactive/${encodeURIComponent(id)}`;
	const answer = await get<{ rev: string; data: T; evidence: EvidenceRecord[] }>(path, leave);
	if (answer?.data?.id !== id || !answer.evidence?.[0]?.credit_text) {
		throw new Error(`${path}: an answer of another shape`);
	}
	return answer;
}

// A layer of a product's slices or maps under its revision, unpacked by the browser.
export async function productLayer(
	id: string,
	name: string,
	rev: string,
	leave: AbortSignal
): Promise<Uint8Array> {
	const path = `/interactive/${encodeURIComponent(id)}/layers/${name}?rev=${encodeURIComponent(rev)}`;
	const response = await fetch(BASE + path, {
		signal: AbortSignal.any([leave, AbortSignal.timeout(FILE_TIME_LIMIT_MS)])
	});
	if (!response.ok) throw new Error(`${path}: ${response.status}`);
	return new Uint8Array(await response.arrayBuffer());
}

// Route 28 for the Pulse page's bundle, whose data is its own shape.
export async function pulseBundle(
	leave: AbortSignal
): Promise<{ rev: string; data: PulseData; evidence: EvidenceRecord[] }> {
	const path = '/interactive/pulse';
	const answer = await get<{ rev: string; data: PulseData; evidence: EvidenceRecord[] }>(
		path,
		leave
	);
	const data = answer?.data;
	const whole =
		Number.isFinite(data?.share?.all) && Array.isArray(data.events) && data.map?.columns > 0;
	if (!whole || !answer.evidence?.[0]?.credit_text) {
		throw new Error(`${path}: an answer of another shape`);
	}
	return answer;
}

// Route 28 for the sea ice product's bundle (RFC-023), whose data is its own shape.
export async function iceBundle(
	leave: AbortSignal
): Promise<{ rev: string; data: IceData; evidence: EvidenceRecord[] }> {
	const path = '/interactive/sea-ice';
	const answer = await get<{ rev: string; data: IceData; evidence: EvidenceRecord[] }>(path, leave);
	const data = answer?.data;
	const whole = ['N', 'S'].every((pole) => {
		const one = data?.poles?.[pole as 'N' | 'S'];
		return Number.isFinite(one?.extent) && Number.isFinite(one?.usual) && data.map?.[pole as 'N'];
	});
	if (!whole || !answer.evidence?.[0]?.credit_text) {
		throw new Error(`${path}: an answer of another shape`);
	}
	return answer;
}

// Route 28 for the reef heat product's bundle (RFC-023), whose data is its own shape.
export async function reefBundle(
	leave: AbortSignal
): Promise<{ rev: string; data: ReefData; evidence: EvidenceRecord[] }> {
	const path = '/interactive/reef-heat';
	const answer = await get<{ rev: string; data: ReefData; evidence: EvidenceRecord[] }>(
		path,
		leave
	);
	const data = answer?.data;
	const whole =
		!!data?.reefs?.length &&
		!!data.map &&
		data.reefs.every((reef) => Number.isFinite(reef.now) && reef.years?.every(Number.isFinite));
	if (!whole || !answer.evidence?.[0]?.credit_text) {
		throw new Error(`${path}: an answer of another shape`);
	}
	return answer;
}

// Route 28 for the cut along the Equator (RFC-023), whose data is its own shape.
export async function underBundle(
	leave: AbortSignal
): Promise<{ rev: string; data: UnderData; evidence: EvidenceRecord[] }> {
	const path = '/interactive/sea-under';
	const answer = await get<{ rev: string; data: UnderData; evidence: EvidenceRecord[] }>(
		path,
		leave
	);
	const data = answer?.data;
	const whole =
		(data?.grid?.depth?.length ?? 0) > 1 &&
		data!.grid.lon?.length > 1 &&
		(data!.months?.length ?? 0) > 0 &&
		data!.months.every(
			(one) =>
				one.peak?.length === 3 && one.cool?.length === 3 && one.now?.length && one.usual?.length
		);
	if (!whole || !answer!.evidence?.[0]?.credit_text) {
		throw new Error(`${path}: an answer of another shape`);
	}
	return answer!;
}

export async function figureSeries(id: string, leave: AbortSignal): Promise<FigureSeries> {
	const path = `/interactive/${encodeURIComponent(id)}`;
	const answer = await get<FigureSeries>(path, leave);
	const data = answer?.data;
	const aligned =
		Array.isArray(data?.dates) &&
		Object.values(data.series ?? {}).every((values) => values.length === data.dates.length);
	if (!aligned || !answer.evidence?.[0]?.credit_text) {
		throw new Error(`${path}: an answer of another shape`);
	}
	return answer;
}

// The answers of the data products (RFC-023). A 200 of another shape is a failed request.
const watchTodayShape = shape({
	id: text,
	question: text,
	value: number,
	unit: text,
	subject: text,
	day,
	newest_input_day: day,
	lag_days: number,
	state: oneOf('current', 'late'),
	provider: text,
	provider_delay_days: number,
	last_loaded: day,
	facts: listOf(shape({ key: text, unit: orNull(text), day: orNull(day), subject: orNull(text) })),
	revision: text,
	method_version: text,
	evidence: listOf(record)
});
const watchListShape = shape({ answers: listOf(watchTodayShape) });
const watchAnswerShape = shape({
	today: watchTodayShape,
	history: shape({
		series: listOf(shape({ key: text, choice: text, first: day, values: listOf(orNull(number)) })),
		preliminary: listOf(day),
		marks: listOf(shape({ key: text, series: text, value: number, day }))
	}),
	map: orNull(
		shape({
			columns: number,
			rows: number,
			west: number,
			north: number,
			day,
			sentence: text,
			classes: listOf(shape({ code: number, word: text }))
		})
	),
	citation: shape({ text, credit_line: text, provider_url: text }),
	method: shape({ version: text, history_from: day })
});

export function watchList(leave: AbortSignal): Promise<{ answers: WatchListed[] }> {
	return getShaped('/watch', watchListShape, leave);
}

export function watchAnswer(id: string, leave: AbortSignal): Promise<WatchAnswer> {
	return getShaped(`/watch/${encodeURIComponent(id)}`, watchAnswerShape, leave);
}

export async function watchGrid(id: string, rev: string, leave: AbortSignal): Promise<Uint8Array> {
	const path = `/watch/${encodeURIComponent(id)}/map?rev=${encodeURIComponent(rev)}`;
	const response = await fetch(BASE + path, {
		signal: AbortSignal.any([leave, AbortSignal.timeout(FILE_TIME_LIMIT_MS)])
	});
	if (!response.ok) throw new Error(`${path}: ${response.status}`);
	return new Uint8Array(await response.arrayBuffer());
}
