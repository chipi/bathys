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
