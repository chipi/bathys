// The one module that calls the platform's routes (RFC-015 §5), always on the page's own origin.
const BASE = '/api/app/ocean';
const TIME_LIMIT_MS = 8000;

export interface Timeline {
	baseline: string;
	state: 'current' | 'late' | 'unavailable';
	entries: { day: string; kind: string; ref_id: string; evidence_id: number | null }[];
	evidence: { id: number; credit_text: string; licence: string; source_url: string }[];
}

async function get<T>(path: string, leave: AbortSignal): Promise<T> {
	const response = await fetch(BASE + path, {
		signal: AbortSignal.any([leave, AbortSignal.timeout(TIME_LIMIT_MS)])
	});
	if (!response.ok) throw new Error(`${path}: ${response.status}`);
	return response.json();
}

export function placeTimeline(placeId: string, leave: AbortSignal): Promise<Timeline> {
	return get(`/places/${encodeURIComponent(placeId)}/timeline?baseline=1982-2011`, leave);
}
