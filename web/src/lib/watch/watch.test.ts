import { describe, expect, it } from 'vitest';
import type { PulseData } from '#lib/components/pulse/front/front.ts';
import type { ReefData } from '#lib/components/pulse/reefs/reefs.ts';
import type { EvidenceRecord, Series, Today as ServedToday } from '#lib/api.ts';
import {
	axis,
	calendarOf,
	cut,
	dailyOf,
	nearestDay,
	runs,
	sameDayBefore,
	timeOf,
	yearBefore
} from './chart.ts';
import { wrap } from './save.ts';
import { factOf, headline, reefName, sentences, stateSaid } from './sentences.ts';
import {
	answerOf,
	heatwaveHistory,
	heatwaveToday,
	notHeld,
	NotHeld,
	reefGrid,
	reefHistory,
	reefMapInfo,
	reefToday,
	temperatureHistory,
	temperatureToday
} from './stand-in.ts';
import { heatwaveView, reefView, scale, temperatureView, yearsView } from './views.ts';

// Every value here is made up.
const record = (id: number, product_state = 'final'): EvidenceRecord => ({
	id,
	kind: 'observation',
	dataset_id: 'made-up',
	credit_text: 'Made-up credit.',
	licence: 'Made-up licence',
	source_url: 'https://example.org',
	dataset_version: '1',
	dataset_doi: null,
	variables: [],
	period_start: null,
	period_end: null,
	bbox: null,
	provider_record_id: null,
	file_name: 'made-up.nc',
	product_state,
	retrieved_at: '2031-03-04T10:00:00Z',
	size_bytes: 1,
	sha256: ''
});

const figure = (key: string, value: number, as_of: string, state = 'current') => ({
	key: key as ServedToday['figures'][number]['key'],
	value,
	unit: 'degC',
	baseline: null,
	delta: 0.2,
	delta_basis: 'week' as const,
	err: 0.1,
	as_of,
	state: state as 'current',
	dataset_id: 'made-up',
	evidence_id: [1]
});

const served = (state = 'current'): ServedToday => ({
	baseline: '1982-2011',
	figures: [
		figure('sst', 20, '2031-03-02', state),
		figure('sst_anomaly', -0.5, '2031-03-02', state),
		figure('heatwave_area_share', 12, '2031-02-23', state)
	],
	evidence: [record(1, 'preliminary')]
});

const pulse = (year: number) =>
	({
		last: '2031-03-02',
		shown: '2031-02-23',
		share: { all: 12, '1': 6, '2': 3, '3': 2, '4': 1 },
		today: { sst: 20, anom: -0.5, 'same-day': [[year, 20]] }
	}) as unknown as PulseData;

const series = (values: [string, number][], state = 'final'): Series[] => [
	{
		series_id: 'made-up',
		variable: 'sst',
		unit: 'degC',
		climatology: null,
		step: 'day',
		state: 'current',
		points: values.map(([day, value]) => ({
			day,
			value,
			err: 0.1,
			product_state: day === '2031-03-02' ? 'preliminary' : state,
			evidence_id: 1
		})),
		evidence: []
	}
];

const temperatures = () =>
	temperatureHistory(
		series([
			['2030-03-02', 19],
			['2030-03-04', 19.4],
			['2031-03-02', 20]
		]),
		series([
			['2030-03-02', -1],
			['2030-03-04', -0.8],
			['2031-03-02', -0.5]
		])
	);

describe('the answer of ocean temperature, in the form of a product', () => {
	it('states its facts and leaves out the rank where the day is not first of the record', () => {
		const first = temperatureToday(served(), pulse(2031));
		const not = temperatureToday(served(), pulse(2016));

		expect(factOf(first, 'rank-since-1982')).toBe(1);
		expect(factOf(not, 'rank-since-1982')).toBeNull();
		expect(factOf(first, 'usual')).toBe(20.5);
		expect([first.last_loaded, first.preliminary, first.lag_days]).toEqual(['2031-03-04', true, 0]);
	});

	it('says colder, the record and the week only as far as the facts hold', () => {
		const said = sentences(temperatureToday(served(), pulse(2031))).join(' ');

		expect(said).toContain('0.50 °C (0.9 °F) colder than usual for 2 March.');
		expect(said).toContain('since 1982, in the comparison record, was warmer.');
		expect(said).toContain('It is 0.20 °C up on a week before.');
		expect(sentences(temperatureToday(served(), null)).join(' ')).not.toContain('1982');
	});

	it('says once that it is late, and what that means', () => {
		expect(stateSaid(temperatureToday(served('late'), null))).toBe(
			'Late: the newest day is 2 March. NOAA’s files come about two days after their day; the newest one here was fetched on 4 March. The newest days are preliminary.'
		);
		expect(stateSaid(temperatureToday(served(), null))).not.toContain('Late');
	});

	it('holds no value where the platform holds none', () => {
		expect(() => temperatureToday({ ...served(), figures: [] }, null)).toThrow(NotHeld);
		expect(notHeld(new Error('/today: 404'))).toBe(true);
		expect(notHeld(new Error('/today: 500'))).toBe(false);
	});

	it('holds a series a day with nothing where a day is missing, and its marks', () => {
		const history = temperatures();
		const [sst] = history.series;

		expect([sst.first, sst.values[1]]).toEqual(['2030-03-02', null]);
		expect(history.preliminary).toEqual(['2031-03-02']);
		expect(history.marks.find((m) => m.key === 'year-before')).toMatchObject({ value: 19 });
		expect(dailyOf(sst, history.preliminary).days).toEqual([
			'2030-03-02',
			'2030-03-04',
			'2031-03-02'
		]);
	});

	it('draws the usual, the error and the preliminary days dotted', () => {
		const view = temperatureView(temperatures(), 'all', 'value');

		expect(view.stroke).toBe('none');
		expect(view.more.map((line) => line.dash)).toEqual(['4 4', undefined, '1 3']);
		expect(view.band!.top).toHaveLength(3);
		expect(view.read(view.newest).small).toContain('preliminary');
		expect(view.marks.map((m) => m.label)).toContain('A year before');
	});

	it('stands the warmth above usual on zero', () => {
		const view = temperatureView(temperatures(), 'all', 'above');

		expect([view.zero, view.domain[0]]).toEqual([0, 0]);
		expect(view.band).toBeNull();
	});

	it('lays every year over one calendar, the newest as its own line', () => {
		const view = yearsView(temperatures(), 'value');

		expect(view.points).toHaveLength(1);
		expect(view.more).toHaveLength(1);
		expect(view.read(calendarOf('2031-03-02')).small).toContain('2030 19.00 °C');
	});

	it('makes a citation that leaves the address to the page', () => {
		const today = temperatureToday(served(), null);
		const answer = answerOf(today, temperatures(), null, '2 March 2031');

		expect(answer.citation.text).toContain('value for 2 March 2031. {address}. Made-up credit.');
		expect(answer.method.history_from).toBe('2020-01-01');
	});
});

describe('the answer of marine heatwaves', () => {
	const today = () => heatwaveToday(served(), pulse(2031), { open: '2031-02-23', count: 4 });

	it('is a week behind, and takes the strengths only of its own day', () => {
		expect(today().lag_days).toBe(7);
		expect(factOf(today(), 'moderate')).toBe(6);
		expect(factOf(today(), 'strong-areas')).toBe(4);
		const other = heatwaveToday(served(), null, { open: '2031-01-01', count: 4 });
		expect([factOf(other, 'moderate'), factOf(other, 'strong-areas')]).toEqual([null, null]);
	});

	it('speaks of its own day and says how far behind it is', () => {
		expect(sentences(today())[0]).toContain('the ocean was in a marine heatwave on 23 February');
		expect(headline(today())).toEqual({ value: '12.0%', unit: 'of the ocean' });
		expect(stateSaid(today())).toBe('Shown to 23 February, a week behind the newest day, 2 March.');
	});

	it('holds a series for each baseline and marks each', () => {
		const history = heatwaveHistory([
			[
				'1982-2011',
				series([
					['2031-02-22', 10],
					['2031-02-23', 12]
				])
			],
			[
				'1991-2020',
				series([
					['2031-02-22', 8],
					['2031-02-23', 9]
				])
			]
		]);
		const view = heatwaveView(history, 'all', '1991-2020', today());

		expect(history.marks.filter((m) => m.key === 'highest').map((m) => m.value)).toEqual([12, 9]);
		expect(view.read(view.newest).big).toBe('9.0%');
		expect(view.marks.map((m) => m.label)).not.toContain('Strong heatwaves now');
	});
});

const reefs: ReefData = {
	shown: '2031-01-05',
	first: 2029,
	share: 3,
	events: [],
	map: { columns: 4, rows: 2, north: 10, cell: 90, scale: 10 },
	reefs: [
		{
			id: 'made-up-bank',
			name: 'Made-up Bank',
			short: 'Made-up Bank',
			lon: 0,
			lat: 0,
			sea: 'x',
			ocean: 'pacific',
			now: 9,
			alert: 3,
			'peak-month': 1,
			years: [2, 13, 9]
		},
		{
			id: 'other',
			name: 'Other',
			short: 'Other',
			lon: 9,
			lat: 0,
			sea: 'x',
			ocean: 'pacific',
			now: 1,
			alert: 0,
			'peak-month': 1,
			years: [5, 1, 1]
		}
	]
};

describe('the answer of reef heat', () => {
	const today = () => reefToday(reefs, record(1), Date.parse('2031-01-06'));

	it('counts the reefs at eight and names them', () => {
		expect([today().value, today().of, today().state]).toEqual([1, 2, 'current']);
		expect(sentences(today())).toEqual([
			'At Made Up Bank (9.0 heat weeks) the heat stands at the level where sensitive corals are likely to die.'
		]);
		expect(reefName('cabo-pulmo')).toBe('Cabo Pulmo');
		expect(reefToday(reefs, record(1), Date.parse('2031-01-09')).state).toBe('late');
	});

	it('speaks of the year before while January holds too little', () => {
		const view = reefView(reefHistory(reefs), today(), 'all', '');

		expect(view.marks.map((m) => [m.label, m.value])).toContainEqual([
			'Highest at one reef in 2030',
			'13.0'
		]);
		expect(view.read(view.newest).when).toContain('2031, to 5 January');
	});

	it('draws one reef with the two thresholds as dashed lines', () => {
		const view = reefView(reefHistory(reefs), today(), 'all', 'other');

		expect(view.points.map((p) => p[1])).toEqual([5, 1, 1]);
		expect(view.more.map((line) => line.points[0][1])).toEqual([4, 8]);
		expect(view.zero).toBeNull();
	});

	it('gives the map the classes of heat, over the land of another grid', () => {
		const weeks = new Uint8Array([0, 40, 80, 120, 0, 40, 80, 120]);
		const land = {
			grid: new Uint8Array([255, 0, 0, 0, 0, 0, 0, 0]),
			columns: 4,
			rows: 2,
			west: -180,
			north: 90
		};
		const grid = reefGrid(weeks, { ...reefs, map: { ...reefs.map, north: 90 } }, land);

		expect([...grid]).toEqual([255, 1, 2, 3, 0, 1, 2, 3]);
		expect(reefMapInfo(reefs, ['4', '8', '12'], 's').points!.map((p) => p.code)).toEqual([2, 0]);
	});
});

describe('what a chart is cut into', () => {
	const days = ['2030-12-31', '2031-01-01', '2031-01-02', '2031-02-01'];

	it('takes a day as a year and its fraction, and a calendar across years', () => {
		expect(timeOf('2031-01-01')).toBe(2031);
		expect(calendarOf('2031-03-01')).toBe(calendarOf('2030-03-01'));
		expect(nearestDay(days, 2031.001)).toBe(1);
	});

	it('cuts a range from the end, and names years or months', () => {
		const history = { days, values: [1, 2, 3, 4], preliminary: [false, false, true, true] };

		expect(cut(history, 'all')).toBe(history);
		expect(axis(days, 'all').map((a) => a.day)).toEqual(['2031-01-01']);
		expect(axis(days, '90').map((a) => a.day)).toEqual(['2031-01-01', '2031-02-01']);
		expect(runs(days, history.values, history.preliminary).map((r) => r.points.length)).toEqual([
			2, 3
		]);
	});

	it('finds the day a year before, 28 February for 29, and the same day earlier', () => {
		expect(yearBefore(['2031-02-28'], [1], '2032-02-29')).toEqual({ value: 1, day: '2031-02-28' });
		expect(yearBefore(['2031-02-28'], [null], '2032-02-29')).toBeNull();
		expect(
			sameDayBefore(['2029-03-02', '2030-03-02', '2031-03-02'], [3, 2, 9], '2031-03-02')
		).toEqual({ value: 3, day: '2029-03-02' });
		expect(scale([20.1, 21.2], 0.5)).toEqual([20, 21.5]);
	});

	it('breaks the words under a saved picture into lines', () => {
		expect(wrap('aa bb cccc d', 5, (line) => line.length)).toEqual(['aa bb', 'cccc', 'd']);
	});
});
