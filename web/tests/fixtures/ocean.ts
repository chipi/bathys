// The answers the route tests of ocean/ expect (test_series_routes.py, test_datasets.py), on
// their made-up rows: no number here is an observation.
import type { Datasets, EvidenceRecord, Series, Today, TodayFigure } from '../../src/lib/api.ts';

export function record(id: number, day: string, state = 'final'): EvidenceRecord {
	const file = `test-source-${day}${state === 'final' ? '' : '-preliminary'}.nc`;
	return {
		id,
		kind: 'observation',
		dataset_id: 'noaa-oisst-v2.1-avhrr',
		dataset_version: 'test',
		dataset_doi: null,
		credit_text: 'TEST DATA: made up for a test, not an observation',
		licence: 'none: test data',
		variables: ['sst', 'anom', 'err'],
		period_start: null,
		period_end: null,
		bbox: null,
		provider_record_id: null,
		file_name: file,
		source_url: `https://example.org/test-data/${file}`,
		product_state: state,
		retrieved_at: '2000-01-01T00:00:00Z',
		size_bytes: 0,
		sha256: '0'.repeat(64)
	};
}

export const sst: TodayFigure = {
	key: 'sst',
	value: 18.5,
	unit: 'degC',
	baseline: null,
	delta: 0.5,
	delta_basis: 'week',
	err: 0.2,
	as_of: '1999-03-10',
	state: 'current',
	dataset_id: 'noaa-oisst-v2.1-avhrr',
	evidence_id: [2, 1]
};

export const anomaly: TodayFigure = {
	...sst,
	key: 'sst_anomaly',
	value: 0.61,
	baseline: '1971-2000',
	delta: 0.21
};

export const today: Today = {
	baseline: '1982-2011',
	figures: [sst, anomaly],
	evidence: [record(2, '1999-03-10', 'preliminary'), record(1, '1999-03-03')]
};

export function todayWith(change: Partial<TodayFigure>): Today {
	return { ...today, figures: today.figures.map((figure) => ({ ...figure, ...change })) };
}

export const unheld: Today = {
	...todayWith({
		value: null,
		delta: null,
		delta_basis: null,
		err: null,
		as_of: null,
		state: 'unavailable',
		evidence_id: []
	}),
	evidence: []
};

export const series: Series = {
	series_id: 'sst_global',
	variable: 'sst',
	unit: 'degC',
	climatology: null,
	step: 'day',
	state: 'current',
	points: [
		{ day: '1999-03-10', value: 18.5, err: 0.2, product_state: 'preliminary', evidence_id: 2 }
	],
	evidence: [record(2, '1999-03-10', 'preliminary')]
};

export const datasets: Datasets = {
	datasets: [
		{
			provider: 'B',
			dataset_id: 'sea',
			retrieved_at: '1999-03-05T01:30:00Z',
			period_end: '1999-03-04',
			state: 'current'
		}
	]
};

// Route 2 as test_series_routes.py shapes it: a point a day, the newest one preliminary.
export const anomalyDays: Series = {
	series_id: 'sst_anomaly_global',
	variable: 'anom',
	unit: 'degC',
	climatology: '1971-2000',
	step: 'day',
	state: 'current',
	points: [
		{ day: '1999-03-08', value: 0.4, err: 0.2, product_state: 'final', evidence_id: 1 },
		{ day: '1999-03-09', value: 0.5, err: 0.2, product_state: 'final', evidence_id: 3 },
		{ day: '1999-03-10', value: 0.6, err: 0.2, product_state: 'preliminary', evidence_id: 2 }
	],
	evidence: [
		record(1, '1999-03-08'),
		record(3, '1999-03-09'),
		record(2, '1999-03-10', 'preliminary')
	]
};

// A window over 366 days: a point for each month, with the days it is the mean of.
export const anomalyMonths: Series = {
	...anomalyDays,
	step: 'month',
	points: [
		{ day: '1998-03-01', value: 0.3, err: 0.2, product_state: 'final', evidence_id: 1, days: 31 },
		{ day: '1998-04-01', value: 0.4, err: 0.2, product_state: 'final', evidence_id: 1, days: 30 },
		{ day: '1998-05-01', value: 0.2, err: 0.2, product_state: 'final', evidence_id: 1, days: 31 }
	],
	evidence: [record(1, '1998-03-01')]
};

export const noPoints: Series = { ...anomalyDays, state: 'unavailable', points: [], evidence: [] };
