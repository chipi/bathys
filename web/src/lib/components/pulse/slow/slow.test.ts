import { describe, expect, it } from 'vitest';
import { acidOf, energyYears, heatOf, riseOf } from './records.ts';
import { extremes, paintCut, reading, shown, type Sea } from './paint.ts';
import {
	acrossEquator,
	addressOf,
	floorAlong,
	placesAlong,
	unpack,
	viewOf,
	walk,
	type Point
} from './slow.ts';
import { cutSentence, isLate, monthHeadline, nearest, type Found } from './words.ts';
import { slow as words } from '#lib/strings/pulse-slow.ts';

const LINES = {
	world: [
		[66, -29],
		[59, -144]
	],
	atlantic: [
		[65, -31],
		[-74, -30]
	],
	pacific: [
		[59, -145],
		[-74, -140]
	],
	indian: [
		[24.6, 62],
		[-66, 72]
	],
	equator: [
		[0, 132],
		[0, -81]
	]
} as Record<'world' | 'atlantic' | 'pacific' | 'indian' | 'equator', Point[]>;

describe('a line over the globe', () => {
	it('is walked in even steps along great circles', () => {
		const { points, km } = walk(
			[
				[0, 0],
				[0, 90]
			],
			3
		);

		expect(km).toBeCloseTo((Math.PI / 2) * 6371, 0);
		expect(points.map((p) => Math.round(p[1]))).toEqual([15, 45, 75]);
	});

	it('keeps the depth of a trench narrower than a column of the picture', () => {
		const floor = new Uint8Array(1800 * 3600).fill(150);
		// One cell of a tenth of a degree at 11.3 N 142.2 E, 10,900 m deep.
		const byte = Math.round(255 * Math.sqrt(10900 / 11000));
		floor[1013 * 3600 + 3222] = byte;

		const found = floorAlong(
			floor,
			11000,
			[
				[40, 142.25],
				[-20, 142.25]
			],
			100
		);

		expect(Math.max(...found)).toBeGreaterThan(10850);
		expect(Math.max(...found)).toBeLessThan(10960);
		expect(found.filter((depth) => depth > 9000)).toHaveLength(1);
	});

	it('reads a column that is mostly land as land', () => {
		const floor = new Uint8Array(1800 * 3600);

		expect([
			...floorAlong(
				floor,
				11000,
				[
					[10, 0],
					[-10, 0]
				],
				4
			)
		]).toEqual([0, 0, 0, 0]);
	});
});

describe('a layer', () => {
	it('is put together again from the steps between its bytes', () => {
		const arrays = unpack(new Uint8Array([5, 1, 255, 9, 0, 1]), [
			{ name: 'a', shape: [1, 3] },
			{ name: 'b', shape: [3] }
		]);

		expect([...arrays.a]).toEqual([5, 6, 5]);
		expect([...arrays.b]).toEqual([9, 9, 10]);
	});

	it('that is short is refused', () => {
		expect(() => unpack(new Uint8Array(2), [{ name: 'a', shape: [3] }])).toThrow('2 of 3');
	});
});

describe('the address', () => {
	it('is bare for the view the page opens with', () => {
		const view = viewOf('', LINES);

		expect(addressOf(view)).toBe('');
		expect(view.cut.name).toBe('world');
	});

	it('gives back the cut, the colour and the depth it names', () => {
		const query = '?cut=35,140_36,-122&layer=temperature&depth=upper';
		const view = viewOf(query, LINES);

		expect(view.cut).toEqual({
			name: 'own',
			line: [
				[35, 140],
				[36, -122]
			]
		});
		expect(addressOf(view)).toBe(query);
		expect(addressOf(viewOf('?cut=atlantic', LINES))).toBe('?cut=atlantic');
	});

	it('passes over what is no view', () => {
		for (const query of ['?cut=moon', '?cut=1,2', '?cut=a,b_c,d', '?layer=plankton']) {
			expect(addressOf(viewOf(query, LINES))).toBe('');
		}
	});
});

describe('our places along a line', () => {
	const place = (id: string, lat: number, lon: number) => ({ id, name: id, lat, lon, href: '' });

	it('are those near it, and says how many are near in all', () => {
		const places = [place('near', 0.5, 10), place('far', 20, 10)];
		for (let i = 0; i < 9; i++) places.push(place(`crowded ${i}`, 0, 20));

		const { put, near } = placesAlong(
			places,
			walk(
				[
					[0, 0],
					[0, 40]
				],
				400
			).points,
			1000
		);

		expect(near).toBe(10);
		expect(put.map((p) => p.place.id)).toContain('near');
		expect(put.length).toBeLessThan(near);
		expect(put.map((p) => p.place.id)).not.toContain('far');
	});
});

const sea = (over: Partial<Sea> = {}): Sea => ({
	levels: [0, 100, 200],
	width: 2,
	values: new Float32Array([100, 100, 10, 100, 100, 100]),
	measured: null,
	floor: new Float32Array([4000, 50]),
	scale: { off: 0, step: 1 },
	measuredFrom: 0.14,
	water: null,
	points: [
		[1, 2],
		[3, 4]
	],
	...over
});

describe('the sea along a cut', () => {
	it('is read only above its floor', () => {
		const [low, high] = extremes(sea(), 6000);

		expect([low?.value, low?.depth]).toEqual([10, 100]);
		expect(high?.value).toBe(100);
	});

	it('is not read where it was hardly measured', () => {
		const measured = new Float32Array([255, 255, 0, 255, 255, 255]);

		expect(extremes(sea({ measured }), 6000)[0]?.value).toBe(100);
	});

	it('fades smoothly into what was hardly measured', () => {
		const steps = [0.07, 0.1, 0.14, 0.18, 0.21].map((share) => shown(share, 0.14));

		expect(steps[0]).toBe(0);
		expect(steps[4]).toBe(1);
		expect([...steps].sort()).toEqual(steps);
		expect(steps[2]).toBeGreaterThan(0.2);
		expect(steps[2]).toBeLessThan(0.8);
	});

	it('gives the water behind a difference', () => {
		const water = { values: new Float32Array(6).fill(20), scale: { off: 1, step: 0.5 } };

		expect(extremes(sea({ water }), 6000)[0]?.temperature).toBe(11);
	});

	it('is painted a pixel for each column and line', () => {
		expect(paintCut(sea(), 'oxygen', 6000, 8)).toHaveLength(2 * 8 * 4);
	});
});

const found = (over: Partial<Found> = {}): Found => ({
	km: 16400,
	deepest: 5800,
	land: 0,
	low: { value: -5.9, depth: 130, point: [0, -173] },
	high: { value: 13.5, depth: 120, point: [0, -115], temperature: 27.2 },
	...over
});

describe('the sentence about the cut', () => {
	// On 1, 2 and 31 January the newest month mapped is the year before's.
	const month = { name: 'November', long: 'November 2026' };

	it('names the newest month with its year, and the value beside the difference', () => {
		const said = cutSentence('month', found(), false, month);

		expect(said).toContain(
			'In November 2026 the water was up to 13.5 °C warmer than usual in November'
		);
		expect(said).toContain('where the water was 27 °C');
		expect(said).toContain('up to 5.9 °C cooler');
		expect(said).not.toMatch(/this (year|month)/i);
	});

	it('says so when nothing differs, and when nothing was measured', () => {
		const flat = found({
			low: { value: -0.2, depth: 0, point: [0, 0] },
			high: { value: 0.3, depth: 0, point: [0, 0] }
		});

		expect(cutSentence('month', flat, false, month)).toContain(
			'no part of this cut was half a degree from its usual'
		);
		expect(cutSentence('change', flat, false, month)).toContain('has changed by half a degree');
		expect(cutSentence('change', found({ low: null, high: null }), false, month)).toContain(
			words.about.unmeasured
		);
	});

	it('counts the land the line crosses', () => {
		expect(cutSentence('salt', found({ land: 0.3 }), true, month)).toContain('30 per cent');
		expect(cutSentence('salt', found({ land: 1 }), true, month)).toBe(words.about.allLand);
	});

	it('names a part of a whole', () => {
		expect(nearest(0.165, words.shares)).toBe('a sixth');
		expect(nearest(0.31, words.fractions)).toBe('a third');
	});
});

describe('the slow records', () => {
	it('set the last year against the first', () => {
		const heat = heatOf([
			[1955, -3.2],
			[1956, -2],
			[1957, 22.8]
		]);
		const level = {
			id: '',
			release: '',
			to: '',
			years: [
				[1993, -16.1],
				[2026, 97.9]
			] as [number, number][]
		};

		expect(heat).toMatchObject({ most: 1957, last: 1957, count: 3, more: 260 });
		expect(riseOf(level)).toMatchObject({ first: 1993, last: 2026, cm: 11.4 });
	});

	it('read the ends of the line through the voyages', () => {
		const acid = acidOf({
			id: '',
			voyages: [[1988.8, 8.11]],
			line: [
				[1988.8, 8.116],
				[2024.9, 8.046]
			]
		});

		expect(acid).toMatchObject({ since: 1988, first: '8.12', last: '8.05', fall: '−0.07' });
	});
});

describe('the newest month', () => {
	const month = 'November 2026';

	it('has a headline of its own, by what the cut shows below the surface', () => {
		expect(monthHeadline(found(), month)).toContain(
			'In November 2026, water along this cut was far warmer'
		);
		const cool = found({ high: { value: 1, depth: 100, point: [0, 0] } });
		expect(monthHeadline(cool, month)).toContain('far cooler');
		const flat = found({
			high: { value: 1, depth: 100, point: [0, 0] },
			low: { value: -1, depth: 100, point: [0, 0] }
		});
		expect(monthHeadline(flat, month)).toBe('The sea below the surface in November 2026.');
		expect(monthHeadline(null, month)).toBe('The sea below the surface in November 2026.');
	});

	it('along the Equator is the mean of the rows either side of it', () => {
		const grid = new Uint8Array(64800);
		// The rows at 1.5 S, 0.5 S, 0.5 N and 1.5 N.
		[10, 20, 30, 40].forEach((value, i) => grid.fill(value, (88 + i) * 360, (89 + i) * 360));

		expect([...acrossEquator(grid, 1, [[0, -113.5]], 2)]).toEqual([25]);
	});

	it('says a place along the Equator by its longitude alone', () => {
		const high = { value: 13.3, depth: 120, point: [0, -113.5] as Point, where: '113.5° W' };

		const said = cutSentence('month', found({ high }), false, { name: 'November', long: month });

		expect(said).toContain('13.3 °C warmer than usual in November, at about 120 m near 113.5° W');
	});
});

describe('the heat said so that it can be grasped', () => {
	it('is years of the world’s energy use, to one figure', () => {
		expect(energyYears(260)).toBe(400);
		expect(energyYears(-75)).toBe(100);
		expect(energyYears(0.3)).toBe(0);
		expect(words.currents.energy(0, true)).toContain('under a year');
	});
});

describe('what the view does not hold', () => {
	it('is not read below the atlas’s deepest level', () => {
		const deep = sea({ floor: new Float32Array([9000, 9000]) });

		expect(reading(deep, 0, 200).shown).toBe(1);
		expect(reading(deep, 0, 201).shown).toBe(0);
	});

	it('says that a line was brought back within the latitudes drawn', () => {
		expect(viewOf('?cut=85,10_40,10', LINES).cut).toMatchObject({ moved: 'south' });
		expect(viewOf('?cut=-85,10_40,10', LINES).cut.moved).toBe('north');
		expect(viewOf('?cut=60,10_40,10', LINES).cut.moved).toBeUndefined();
	});

	it('says a very short cut as under 10 km', () => {
		const said = cutSentence('salt', found({ km: 3 }), false, { name: '', long: '' });

		expect(said).toContain('Under 10 km through the sea');
		expect(said).not.toContain('0 miles');
	});
});

describe('a newest month that is late', () => {
	it('is not, around the turn of the year, while the next is not due', () => {
		for (const day of [1, 2, 31]) {
			expect(isLate(2026, 11, Date.UTC(2027, 0, day))).toBe(day > 26);
		}
		expect(isLate(2026, 11, Date.UTC(2026, 11, 30))).toBe(false);
		expect(isLate(2026, 12, Date.UTC(2027, 0, 31))).toBe(false);
	});
});
