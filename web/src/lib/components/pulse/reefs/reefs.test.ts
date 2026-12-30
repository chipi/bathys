// The sentences of the Reefs view, each against the condition under which it is said.
import { describe, expect, it } from 'vitest';
import { mapAt, seenAt } from './paint.ts';
import {
	calloutWords,
	decades,
	figures,
	headline,
	lastLabel,
	lately,
	mostYear,
	named,
	restWords,
	standing,
	step,
	told,
	westToEast,
	title,
	weekWords,
	worstYear,
	type Reef,
	type ReefData
} from './reefs.ts';

const YEARS = 41;
const years = (held: Record<number, number> = {}) =>
	Array.from({ length: YEARS }, (_, i) => held[1986 + i] ?? 0);
const reef = (id: string, more: Partial<Reef> = {}): Reef => ({
	id,
	name: id,
	short: id,
	lon: 150,
	lat: -15,
	sea: 'western-pacific',
	ocean: 'pacific',
	now: 0,
	alert: 0,
	'peak-month': 10,
	years: years(),
	...more
});
const data = (list: Reef[], share = 22.1): ReefData => ({
	shown: '2026-12-29',
	first: 1986,
	share,
	events: [[1998, 1998]],
	map: { columns: 1440, rows: 288, north: 36, cell: 0.25, scale: 10 },
	reefs: list
});
const say = (list: Reef[]) => headline(data(list), '29 December');

describe('the headline', () => {
	const hot = (id: string, now: number, alert = 4) => reef(id, { now, alert });

	it('names one or two reefs where the sea is hot on the day, and counts more', () => {
		expect(say([hot('Komodo', 8.5), reef('Moorea')])).toBe(
			'At Komodo the sea is too hot for corals.'
		);
		expect(say([hot('Komodo', 8.5), hot('Phoenix Islands', 14.6)])).toBe(
			'At Phoenix Islands and Komodo the sea is too hot for corals.'
		);
		expect(say([hot('a', 9), hot('b', 9), hot('c', 9)])).toBe(
			'At three of our reefs the sea is too hot for corals.'
		);
	});

	it('does not say the sea is too hot where only the weeks before were', () => {
		expect(say([hot('Komodo', 9, 0)])).toBe(
			'At Komodo the sea has been too warm for corals for too long.'
		);
	});

	it('speaks of the risk of bleaching from four heat weeks, and else of none', () => {
		expect(say([hot('Cabo Pulmo', 4, 0)])).toBe(
			'At Cabo Pulmo the heat has reached the level where corals are at risk of bleaching.'
		);
		expect(say([hot('Cabo Pulmo', 3.9)])).toBe(
			'No reef of ours has built up enough heat for corals to risk bleaching, 29 December.'
		);
	});

	it('gives a name its "the" inside a sentence, and only where it takes one', () => {
		const one = (id: string, short: string) => reef(id, { short, now: 9, alert: 3 });
		expect(
			say([{ ...one('phoenix-islands', 'Phoenix Islands'), now: 14 }, one('komodo', 'Komodo')])
		).toBe('At the Phoenix Islands and Komodo the sea is too hot for corals.');
		expect(say([one('rock-islands', 'Rock Islands, Palau')])).toBe(
			'At the Rock Islands in Palau the sea is too hot for corals.'
		);
	});
});

describe('heat that stands over a sea since cooled', () => {
	// The provider's alert of the day: 2 and up only where the water is 1 °C above its usual.
	const at = (now: number, alert: number) => reef('a', { now, alert });

	it('is said from four heat weeks, by the alert and not by the heat weeks', () => {
		expect(standing(at(5.9, 0))).toBe('heat built up; the sea has since cooled');
		expect(standing(at(9, 1))).toBe('heat built up; the sea has since cooled');
		expect(standing(at(5.9, 2))).toBe('at the level where corals are at risk of bleaching');
		expect(standing(at(3.9, 0))).toBe('some heat, below the bleaching level');
	});

	it('is said under the name on the map too', () => {
		const cabo = reef('a', { now: 5.9, alert: 0, years: years({ 2026: 24.1 }) });
		expect(calloutWords(data([]), cabo)).toBe(
			'six heat weeks, after twenty-four in October; sea since cooled'
		);
	});
});

describe('the names on the map', () => {
	it('says how many heat weeks, to the whole number or beside it', () => {
		expect(weekWords(14.55)).toBe('nearly fifteen');
		expect(weekWords(8.48)).toBe('more than eight');
		expect(weekWords(6.1)).toBe('six');
	});

	it('says the fall from a year’s most only where it was at eight and twice today’s', () => {
		const fallen = reef('Cabo Pulmo', { alert: 2, now: 5.9, years: years({ 2026: 24.1 }) });
		expect(calloutWords(data([]), fallen)).toBe('six heat weeks, after twenty-four in October');
		expect(calloutWords(data([]), { ...fallen, now: 14.55 })).toBe('nearly fifteen heat weeks');
		expect(calloutWords(data([]), { ...fallen, years: years({ 2026: 7.9 }), now: 3 })).toBe(
			'three heat weeks'
		);
	});

	it('names those at eight or more, filled to three from the bleaching level', () => {
		const list = [14, 8.5, 5.9, 4, 3].map((now) => reef(`r${now}`, { now }));
		expect(named(data(list)).map((r) => r.id)).toEqual(['r14', 'r8.5', 'r5.9']);
		const many = [9, 9, 9, 9, 9, 9, 5].map((now, i) => reef(`r${i}`, { now }));
		expect(named(data(many))).toHaveLength(5);
		expect(named(data([reef('calm')]))).toEqual([]);
	});

	// At every width the whole turn is seen up to 1440, and the map is not enlarged past it.
	it.each([360, 768, 900, 1024, 1280, 1440, 1920, 2560])('shows every reef at %i px', (width) => {
		for (let lon = -180; lon < 180; lon += 1) {
			const [x, y] = seenAt(width, lon, 30);
			expect(x >= 0 && x <= Math.max(width, 0)).toBe(true);
			expect(y).toBeLessThan(660);
		}
		expect(mapAt(width).scale).toBeLessThanOrEqual(1);
	});

	it('is centred where the page is wider than the map', () => {
		expect(mapAt(2560)).toEqual({ scale: 1, left: 560 });
		expect(mapAt(630)).toEqual({ scale: 0.5, left: 0 });
	});

	it('walks the reefs from west to east, and round at the ends', () => {
		const list = [reef('pacific', { lon: -150 }), reef('red-sea', { lon: 34 })];
		expect(westToEast(list).map((r) => r.id)).toEqual(['red-sea', 'pacific']);
		expect([step('ArrowRight', 1, 2), step('ArrowLeft', 0, 2), step('a', 0, 2)]).toEqual([
			0,
			1,
			undefined
		]);
	});

	it('tells a dot and a tentacle in one line', () => {
		const one = reef('Komodo', { now: 8.48, years: years({ 2026: 8.5 }) });
		expect(told(data([one]), one, '29 December')).toBe(
			'Komodo: 8.5 heat weeks on 29 December; most in 2026, 8.5.'
		);
	});
});

describe('the figures', () => {
	const list = [
		reef('a', { now: 9, years: years({ 1998: 9, 2024: 12, 2026: 9 }) }),
		reef('b', { years: years({ 2024: 8 }) })
	];

	it('counts today, the worst year and the share', () => {
		expect(figures(data(list), '29 December')).toEqual([
			{
				value: '1 of 2',
				label:
					'of our reefs is at eight heat weeks or more, where sensitive corals are likely to die, 29 December. A heat week is one week at 1 °C (1.8 °F) above the warmest usual month, added up over the last twelve weeks.'
			},
			{
				value: '2 of 2',
				label:
					'were at eight heat weeks or more at some time in 2024, more than in any other year since 1986'
			},
			{
				value: '22%',
				label: 'of all the sea between 30° north and 30° south has at least four heat weeks'
			}
		]);
	});

	it('says as many where another year matched, and none where no reef was ever there', () => {
		const tied = [reef('a', { years: years({ 1998: 9, 2024: 9 }) })];
		expect(figures(data(tied), '')[1].label).toBe(
			'was at eight heat weeks or more at some time in 2024, as many as in any year since 1986'
		);
		expect(figures(data([reef('a')], 0.2), '').slice(1)).toEqual([
			{ value: 'None', label: 'were there in any year since 1986' },
			{
				value: 'under 1%',
				label: 'of all the sea between 30° north and 30° south has at least four heat weeks'
			}
		]);
		expect(worstYear(data(tied)).tied).toBe(true);
	});

	it('counts by whole decades, the newest year left out', () => {
		expect(decades(data(list)).map((d) => [d.first, d.last, d.count])).toEqual([
			[1986, 1995, 0],
			[1996, 2005, 1],
			[2006, 2015, 0],
			[2016, 2025, 2]
		]);
	});

	it('titles the threads by the whole years and the reefs', () => {
		expect(title(data(list))).toBe('Forty years at two reefs');
	});
});

// The newest year has only begun: nothing drawn or said of "the year" may stand on it alone.
describe.each(['2027-01-01', '2027-01-02', '2027-01-31'])('on %s', (shown) => {
	const turned = (list: Reef[]): ReefData => ({ ...data(list), shown });
	// 1986 to 2027: the year before is whole, the new one holds its first days.
	const cabo = reef('Cabo Pulmo', { alert: 2, now: 6.1, years: [...years({ 2026: 24.1 }), 6.2] });

	it('takes the most from the year before and says which', () => {
		expect(mostYear(turned([cabo]))).toBe(2026);
		expect(lately(turned([cabo]), cabo)).toBe(24.1);
		expect(calloutWords(turned([cabo]), cabo)).toBe('six heat weeks, after twenty-four in 2026');
	});

	it('names the newest year as only begun, and counts its whole years', () => {
		expect(lastLabel(turned([cabo]))).toBe('2027 so far');
		expect(decades(turned([cabo])).at(-1)).toEqual({ first: 2016, last: 2025, count: 0 });
		expect(title(turned([cabo, cabo]))).toBe('Forty-one years at two reefs');
	});
});

it('takes the newest year again from February', () => {
	const february = { ...data([]), shown: '2027-02-01' };
	expect([mostYear(february), lastLabel(february)]).toEqual([2027, '2027']);
});

it('says of the reefs not shown how much heat they have', () => {
	const list = [9, 5, 0.54, 0.2].map((now, i) => reef(`r${i}`, { now }));
	expect(restWords(data(list), 2)).toBe(
		'Shown: the two with the most heat today. The other two have 0.5 heat weeks or less.'
	);
	expect(restWords(data(list), 4)).toBe('');
});

it('says where a reef stands today', () => {
	const at = (now: number) => standing(reef('a', { now, alert: now >= 4 ? 3 : 0 }));
	expect([at(8), at(4), at(0.1), at(0)]).toEqual([
		'at the level where sensitive corals are likely to die',
		'at the level where corals are at risk of bleaching',
		'some heat, below the bleaching level',
		'no heat stress'
	]);
});
