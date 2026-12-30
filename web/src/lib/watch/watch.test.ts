import { describe, expect, it } from 'vitest';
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
import type { History, Today } from './types.ts';
import { headline, reefName, sentences, stateSaid } from './sentences.ts';
import { notHeld } from './ask.ts';
import {
	anomalyView,
	besideView,
	countView,
	heatwaveView,
	reefView,
	scale,
	temperatureView,
	yearsView
} from './views.ts';

// Every value here is made up.
const fact = (key: string, value: number) => ({
	key,
	value,
	unit: null,
	day: '2031-03-02',
	subject: null,
	source: null
});

const temperature = (
	facts: Record<string, number>,
	state: 'current' | 'late' = 'current'
): Today => ({
	id: 'ocean-temperature',
	question: 'How warm is the sea today?',
	value: 20,
	unit: 'degC',
	of: null,
	subject: 'the ocean',
	day: '2031-03-02',
	newest_input_day: '2031-03-02',
	last_loaded: '2031-03-04',
	lag_days: 0,
	state,
	preliminary: true,
	provider: 'NOAA',
	provider_delay_days: 2,
	facts: Object.entries(facts).map(([key, value]) => fact(key, value)),
	revision: 'r',
	method_version: 'made-up-v1',
	published_at: '2031-03-04T10:00:00Z',
	evidence: []
});

const series = (key: string, choice: string, values: (number | null)[]) => ({
	key,
	name: key,
	choice,
	unit: 'degC',
	step: 'day' as const,
	first: '2030-03-02',
	values,
	usual: null,
	error: null,
	source: null
});

// A year and a day of made-up days, nothing held between the first three and the last.
const gap = (first: number, third: number, last: number) => [
	first,
	null,
	third,
	...Array<null>(362).fill(null),
	last
];
const temperatures = (): History => ({
	series: [
		{
			...series('sst', 'temperature', gap(19, 19.4, 20)),
			usual: gap(20, 20.2, 20.5),
			error: gap(0.1, 0.1, 0.1)
		},
		series('anomaly', 'anomaly', gap(-1, -0.8, -0.5))
	],
	preliminary: ['2031-03-02'],
	marks: [{ key: 'year-before', series: 'sst', value: 19, day: '2030-03-02' }]
});

describe('the sentences of ocean temperature', () => {
	it('say colder, the record and the week only as far as the facts hold', () => {
		const facts = { anomaly: -0.5, 'rank-since-2020': 1, 'rank-of': 7, 'change-week': 0.2 };
		const said = sentences(temperature(facts)).join(' ');

		expect(said).toContain('0.50 °C (0.9 °F) colder than usual for 2 March, by 1971 to 2000.');
		expect(said).toContain('No 2 March since 2020 was warmer.');
		expect(said).toContain('It is 0.20 °C up on a week before.');
		expect(said).not.toContain('1982');
		expect(sentences(temperature({ ...facts, 'rank-since-1982': 1 })).join(' ')).toContain(
			'since 1982, in the comparison record, was warmer.'
		);
		expect(sentences(temperature({ 'rank-since-2020': 1, 'rank-of': 1 }))).toEqual([]);
	});

	it('say once that the value is late, and what that means', () => {
		expect(stateSaid(temperature({}, 'late'))).toBe(
			'Late: the newest day is 2 March. NOAA’s files come about two days after their day; the newest one here was fetched on 4 March. The newest days are preliminary.'
		);
		expect(stateSaid(temperature({}))).not.toContain('Late');
	});

	it('take a missing route as a value not held', () => {
		expect(notHeld(new Error('/watch/x: 404'))).toBe(true);
		expect(notHeld(new Error('/watch/x: 500'))).toBe(false);
	});
});

describe('the charts of ocean temperature', () => {
	it('hold only the days a series holds, and show the marks the product states', () => {
		const history = temperatures();

		expect(dailyOf(history.series[0], history.preliminary).days).toEqual([
			'2030-03-02',
			'2030-03-04',
			'2031-03-02'
		]);
		expect(temperatureView(history, 'all', 'value').marks).toEqual([
			{ label: 'A year before', value: '19.00 °C', note: '2 March 2030' }
		]);
	});

	it('draw the usual, the error and the preliminary days dotted', () => {
		const view = temperatureView(temperatures(), 'all', 'value');

		expect(view.stroke).toBe('none');
		expect(view.more.map((line) => line.dash)).toEqual(['4 4', undefined, '1 3']);
		expect(view.band!.top).toHaveLength(3);
		expect(view.read(view.newest).small).toContain('preliminary');
	});

	it('stand the warmth above usual on zero', () => {
		const view = temperatureView(temperatures(), 'all', 'above');

		expect([view.zero, view.domain[0]]).toEqual([0, 0]);
		expect(view.band).toBeNull();
	});

	it('lay every year over one calendar, the newest as its own line', () => {
		const view = yearsView(temperatures(), 'value');

		expect(view.points).toHaveLength(1);
		expect(view.more).toHaveLength(1);
		expect(view.read(calendarOf('2031-03-02')).small).toContain('2030 19.00 °C');
	});
});

describe('the months under a chart', () => {
	it('name the month of the day they stand on: 1 January reads Jan', () => {
		const days = Array<number>(70).fill(1);
		const calendar = Array<number>(365).fill(1);
		const history: History = {
			series: [{ ...series('peru', 'anomaly', days), first: '2030-12-20' }],
			preliminary: [],
			marks: []
		};

		expect(anomalyView(history, 'peru', '90', 'T', 'f.png').axis.map((one) => one.text)).toEqual([
			'Jan',
			'Feb'
		]);
		const year: History = {
			series: [{ ...series('sst', 'temperature', calendar), first: '2031-01-01' }],
			preliminary: [],
			marks: []
		};
		const months = yearsView(year, 'value').axis.map((one) => one.text);
		expect([months[0], months.at(-1)]).toEqual(['Jan', 'Dec']);
	});

	it('are named alike where 1997 is laid under the year', () => {
		const calendar = Array<number>(366).fill(1);
		const history: History = {
			series: [
				{ ...series('peru', 'anomaly', calendar), first: '2031-01-01' },
				{ ...series('peru-1997', 'compare', calendar), first: '1997-01-01' }
			],
			preliminary: [],
			marks: []
		};

		expect(besideView(history)!.axis[0].text).toBe('Jan');
	});
});

describe('marine heatwaves', () => {
	const today: Today = {
		...temperature({ moderate: 6, strong: 3, severe: 2, extreme: 1, 'strong-areas': 4 }),
		id: 'marine-heatwaves',
		value: 12,
		day: '2031-02-23',
		lag_days: 7
	};

	it('speak of their own day and say how far behind it is', () => {
		expect(sentences(today)[0]).toContain('the ocean was in a marine heatwave on 23 February');
		expect(headline(today)).toEqual({ value: '12.0%', unit: 'of the ocean' });
		expect(stateSaid(today)).toBe('Shown to 23 February, a week behind the newest day, 2 March.');
	});

	it('draw the baseline chosen, and name the strong areas only for the headline’s', () => {
		const history: History = {
			series: [
				series('share-1982-2011', '1982-2011', [10, 12]),
				series('share-1991-2020', '1991-2020', [8, 9])
			],
			preliminary: [],
			marks: []
		};

		expect(heatwaveView(history, 'all', '1991-2020', today).read(2031).big).toBe('9.0%');
		expect(heatwaveView(history, 'all', '1991-2020', today).marks).toEqual([]);
		expect(heatwaveView(history, 'all', '1982-2011', today).marks[0].value).toBe('4');
	});
});

const said = (change: Partial<Today>, facts: Today['facts'] = []): Today => ({
	...temperature({}),
	day: '2031-03-02',
	facts,
	...change
});
const factSaid = (key: string, value: number | string | null, day = '2031-03-02') => ({
	...fact(key, 0),
	value,
	day
});

describe('El Niño watch', () => {
	const nino = (facts: Today['facts']) => sentences(said({ id: 'el-nino', value: 1.25 }, facts));

	it('says nothing that no fact holds', () => {
		expect(nino([])).toEqual(['The sea off Peru is 1.3 °C (2.3 °F) above usual on 2 March.']);
	});

	it('answers first whether one is under way, by our own count', () => {
		const running = nino([
			factSaid('equator', -0.5),
			factSaid('under-way', 1),
			factSaid('since', '2030-06-07'),
			factSaid('same-week-1997', 3.2, '1997-02-26')
		]);

		expect(running[0]).toBe(
			'Yes. By our count an El Niño has been under way since 7 June 2030, the first day our thirteen-week average reached 0.5 °C.'
		);
		expect(running[2]).toBe('On the Equator, in the Niño 3.4 box, it is 0.5 °C below usual.');
		// The year set beside is read on the chart, on the same day as this year.
		expect(running.join(' ')).not.toContain('1997');
		expect(nino([factSaid('under-way', 0), factSaid('since', null)])[0]).toBe(
			'By our count no El Niño is under way.'
		);
	});

	const history: History = {
		series: [
			{ ...series('peru', 'anomaly', [1, 2]), first: '2031-03-01' },
			{ ...series('peru-1997', 'compare', [0.5, 3]), first: '1997-03-01' }
		],
		preliminary: ['2031-03-02'],
		marks: [{ key: 'highest', series: 'peru', value: 2, day: '2031-03-02' }]
	};

	it('stands the sea off Peru on zero, with the newest days dotted', () => {
		const view = anomalyView(history, 'peru', 'all', 'T', 'f.png');

		expect([view.zero, view.domain[0]]).toEqual([0, 0]);
		expect(view.more.at(-1)!.dash).toBe('1 3');
		expect(view.marks).toEqual([
			{ label: 'Highest above usual since 2020', value: '+2.00 °C', note: '2 March 2031' }
		]);
	});

	it('lays 1997 under this year, and not at all without that line', () => {
		const view = besideView(history)!;

		expect(view.key.map((one) => one.text)).toEqual(['2031', '1997, from the comparison record']);
		expect(view.read(view.newest).small).toBe('2031 +2.00 °C · 1997 +3.00 °C');
		expect(besideView({ ...history, series: [history.series[0]] })).toBeNull();
	});
});

describe('the seas', () => {
	const sea = (key: string, value: number) => factSaid(key, value);

	it('names first the one further from its usual, and the ocean', () => {
		expect(
			sentences(said({ id: 'seas' }, [sea('carib', 0.5), sea('med', -1.5), sea('ocean', 0.9)]))
		).toEqual([
			'The Mediterranean is 1.5 °C (2.7 °F) below usual on 2 March, the Caribbean 0.5 °C above usual.',
			'The ocean from 60° S to 60° N is 0.9 °C above usual.'
		]);
		expect(sentences(said({ id: 'seas' }, [sea('carib', 0.5)]))).toEqual([]);
	});

	it('lays every year of one sea over the calendar, below zero too', () => {
		const history: History = {
			series: [series('med', 'anomaly', gap(-1, -0.8, 0.5))],
			preliminary: [],
			marks: []
		};
		const view = yearsView(history, 'value', 'med', 'Mediterranean');

		expect(view.domain[0]).toBeLessThan(0);
		expect(view.saved.title).toBe('The seas: Mediterranean');
		expect(view.read(calendarOf('2031-03-02')).small).toContain('2030 −1.00 °C');
	});
});

describe('our places and the floats', () => {
	const count = (key: string, values: number[]) => ({
		...series(key, 'count', values),
		unit: 'count'
	});

	it('count the places where it can be told, and say at how many it cannot', () => {
		const today = said({ id: 'places-today', value: 3, of: 7 }, [factSaid('not-worked-out', 2)]);

		expect(sentences(today)).toEqual([
			'3 of our 7 places were in a marine heatwave on 2 March.',
			'2 more have no sea square near them, so they are not counted.'
		]);
		expect(headline(today)).toEqual({ value: '3 of 7', unit: 'places' });
	});

	it('write the floats in thousands and say how many have no position', () => {
		const today = said({ id: 'ocean-floats', value: 1234 }, [factSaid('without-position', 0)]);

		expect(sentences(today)).toEqual([
			'1,234 Argo floats measured the sea in the 30 days to 2 March.'
		]);
		expect(headline(today).value).toBe('1,234');
	});

	it('say apart the floats whose dot is older than their newest report', () => {
		const today = said({ id: 'ocean-floats', value: 90 }, [factSaid('older-position', 4)]);

		expect(sentences(today)[1]).toBe(
			'4 more gave none in their newest report; their dot is an earlier position.'
		);
		expect(stateSaid(today)).toContain('can still rise');
		expect(stateSaid(today)).not.toContain('preliminary');
	});

	it('say a value that is behind and late in one go', () => {
		const today = said({ id: 'marine-heatwaves', lag_days: 7, state: 'late' });

		expect(stateSaid(today)).toBe(
			'Shown to 2 March, a week behind the newest file (2 March). That file is late: NOAA’s usually come after about two days.'
		);
	});

	it('say one day where a provider’s file comes a day after', () => {
		const today = said({
			id: 'ocean-floats',
			state: 'late',
			provider: 'Argo',
			provider_delay_days: 1
		});

		expect(stateSaid(today)).toContain('Argo’s files come about one day after their day');
	});

	it('draw a count standing on zero, with the marks the product states', () => {
		const history: History = {
			series: [count('floats', [3000, 4000])],
			preliminary: [],
			marks: [{ key: 'highest', series: 'floats', value: 4000, day: '2030-03-03' }]
		};
		const view = countView(history, 'floats', 'all', 'T', 'f.png');

		expect([view.zero, view.domain[0]]).toEqual([0, 0]);
		expect(view.read(view.newest).big).toBe('4,000');
		expect(view.marks).toEqual([
			{ label: 'Highest day since 2020', value: '4,000', note: '3 March 2030' }
		]);
	});
});

describe('reef heat', () => {
	const reef = (key: string, choice: string, values: number[]) => ({
		...series(key, choice, values),
		name: key,
		step: 'year' as const,
		first: '2029-01-01'
	});
	const history: History = {
		series: [
			reef('at-four', 'all', [1, 1, 1]),
			reef('at-eight', 'all', [0, 1, 1]),
			reef('made-up-bank', 'reef', [2, 13, 9]),
			reef('other', 'reef', [5, 1, 1])
		],
		preliminary: [],
		marks: []
	};
	const today = said({ id: 'reef-heat', value: 1, of: 2, day: '2031-01-05' }, [
		{ ...factSaid('reef-at-eight', 9), subject: 'made-up-bank' }
	]);

	it('names a reef from its id and speaks of the year before while January holds little', () => {
		expect(sentences(today)).toEqual([
			'1 of our 2 reefs is at eight heat weeks or more, where sensitive corals are likely to die, on 5 January.',
			'It is Made Up Bank (9.0 heat weeks).'
		]);
		expect(reefName('cabo-pulmo')).toBe('Cabo Pulmo');
		const view = reefView(history, today, 'all', '');
		expect(view.marks.map((m) => [m.label, m.value])).toContainEqual([
			'Highest at one reef in 2030',
			'13.0 heat weeks'
		]);
	});

	it('draws one reef with the two thresholds as dashed lines', () => {
		const view = reefView(history, today, 'all', 'other');

		expect(view.points.map((p) => p[1])).toEqual([5, 1, 1]);
		expect(view.more.map((line) => line.points[0][1])).toEqual([4, 8]);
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
