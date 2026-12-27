import { oceanSeries, type Baseline, type Series, type SeriesPoint } from '#lib/api.ts';

export const RANGES = ['30d', '1y', 'all'] as const;
export type Range = (typeof RANGES)[number];
export const KINDS = ['anomaly', 'sst'] as const;
export type Kind = (typeof KINDS)[number];
// The share of the ocean in a heatwave is drawn by the same chart, and is no series to switch to.
export type Charted = Kind | 'share';

export const SERIES_ID = {
	anomaly: 'sst_anomaly_global',
	sst: 'sst_global',
	share: 'heatwave_area_share'
} as const;
export const BASELINES: readonly Baseline[] = ['1982-2011', '1991-2020'];
// V1's record starts here (D93).
const RECORD_START = '2020-01-01';

export function readAddress(search: string): { range: Range; kind: Kind; baseline: Baseline } {
	const query = new URLSearchParams(search);
	return {
		range: RANGES.find((range) => range === query.get('range')) ?? '1y',
		kind: query.get('series') === 'sst' ? 'sst' : 'anomaly',
		baseline: BASELINES.find((one) => one === query.get('baseline')) ?? BASELINES[0]
	};
}

export function addressOf(range: Range, kind: Kind, baseline: Baseline = BASELINES[0]): string {
	const series = kind === 'sst' ? '&series=sst' : '';
	const against = baseline === BASELINES[0] ? '' : `&baseline=${baseline}`;
	return `/pulse?range=${range}${series}${against}`;
}

// Without a window the route answers the 365 days that end at the newest day held, so the short
// ranges need no date of the reader's clock.
// The baseline is the share's alone: the temperature's series keep the provider's.
export function loadSeries(
	kind: Charted,
	all: boolean,
	leave: AbortSignal,
	baseline: Baseline = BASELINES[0]
): Promise<Series> {
	const against = kind === 'share' && baseline !== BASELINES[0] ? { baseline } : {};
	return oceanSeries(SERIES_ID[kind], { ...(all && { from: RECORD_START }), ...against }, leave);
}

export function inRange(points: SeriesPoint[], range: Range): SeriesPoint[] {
	const newest = points.at(-1);
	if (range !== '30d' || !newest) return points;
	const first = new Date(Date.parse(newest.day) - 29 * 86_400_000).toISOString().slice(0, 10);
	return points.filter((point) => point.day >= first);
}
