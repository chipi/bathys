// The one module that calls the platform's routes (RFC-015 §5), always on the page's own origin.
const BASE = '/api/app/ocean';
const TIME_LIMIT_MS = 8000;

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
	}[];
	evidence: Evidence[];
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
	area_km2: number | null;
	method_version: string;
	merged_into: string | null;
	split_from: string | null;
	evidence: Evidence[];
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

export type FigureKey = 'sst' | 'sst_anomaly';

export interface TodayFigure {
	key: FigureKey;
	value: number | null;
	unit: string;
	baseline: string | null;
	delta: number | null;
	delta_basis: 'week' | null;
	err: number | null;
	as_of: string | null;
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
	retrieved_at: string;
	period_end: string | null;
	state: ValueState;
}

export interface Datasets {
	datasets: HeldDataset[];
}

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

// Only the fields the pages read.
const record = shape({
	id: number,
	credit_text: text,
	licence: text,
	source_url: text,
	dataset_id: text,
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

const datasetsShape = shape({
	datasets: listOf(
		shape({
			provider: text,
			dataset_id: text,
			retrieved_at: day,
			period_end: orNull(day),
			state
		})
	)
});

async function getShaped<T>(path: string, check: Check, leave: AbortSignal): Promise<T> {
	const answer = await get<T>(path, leave);
	if (!check(answer)) throw new Error(`${path}: an answer of another shape`);
	return answer;
}

export function oceanToday(leave: AbortSignal): Promise<Today> {
	return getShaped('/today', todayShape, leave);
}

export function oceanSeries(
	id: 'sst_global' | 'sst_anomaly_global',
	window: { from?: string; to?: string },
	leave: AbortSignal
): Promise<Series> {
	const query = new URLSearchParams(window).toString();
	return getShaped(`/series/${id}${query && `?${query}`}`, seriesShape, leave);
}

export function heldDatasets(leave: AbortSignal): Promise<Datasets> {
	return getShaped('/datasets', datasetsShape, leave);
}
