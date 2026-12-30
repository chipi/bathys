// A made-up bundle of the Pulse page, for its tests in Node and in the browser.

/** @param {string} from @param {number} k */
const day = (from, k) => new Date(Date.parse(from) + k * 86_400_000).toISOString().slice(0, 10);
/** @param {number} n @param {(k: number) => number} make */
const series = (n, make) => Array.from({ length: n }, (_, k) => Math.round(make(k) * 100) / 100);

/** @param {boolean} underWay whether an El Niño is under way in it */
export function pulseBundle(underWay = true) {
	const days = Array.from({ length: 90 }, (_, k) => day('1984-01-01', k * 4));
	const last = days[days.length - 1];
	const warm = underWay ? 4 : 0.6;
	/** @param {number} peak */
	const rise = (peak) => series(days.length, (k) => (peak * k) / (days.length - 1));
	const years = [1982, 1983, 1984];
	const events = Array.from({ length: 3 }, (_, k) => ({
		id: `mhw-test-${k + 1}`,
		name: ['tropical Test Ocean, east', 'South Test Ocean, east', 'Test Sea'][k],
		lon: [-110, -95, 60][k],
		lat: [-8, -48, 15][k],
		severity: 3 - (k % 2),
		days: [230, 18, 60][k],
		since: '1984-05-01',
		area: [30e6, 4e6, 2e6][k],
		series: Array.from({ length: 40 }, (_, i) => [
			day('1984-08-01', i * 3),
			(4 - k) * 1e5 * (i + 1)
		])
	}));
	return {
		id: 'pulse',
		last,
		shown: day(last, -7),
		preliminary: [last],
		'el-nino': { 'under-way': underWay, mean: underWay ? 3 : 0.1 },
		'first-warm': underWay
			? { peru: '1984-05-12', nino34: '1984-07-06' }
			: { peru: null, nino34: null },
		share: { all: 47.8, 1: 27.35, 2: 14.23, 3: 5.15, 4: 1.07 },
		yearly: [
			[1982, 5.7, 365],
			[1983, 20, 365],
			[1984, 40, 360]
		],
		seasons: {
			1983: [
				[1, 10],
				[180, 20],
				[360, 25]
			],
			1984: [
				[1, 30],
				[180, 40],
				[350, 47.8]
			]
		},
		zonal: Array.from({ length: 60 }, (_, k) => [-59 + k * 2, k === 30 ? 2.5 : 0.5]),
		oceans: ['pacific', 'atlantic', 'indian', 'mediterranean', 'caribbean'].map((key, k) => ({
			key,
			all: 40 + k * 12,
			strong: 5 + k * 10
		})),
		seas: {
			days,
			peru: rise(warm + 1),
			nino34: rise(warm),
			carib: rise(1.5),
			med: rise(1.1),
			ocean: rise(0.9)
		},
		peru: [1982, 1984].map((first) => ({
			first,
			points: Array.from({ length: 50 }, (_, k) => [
				day(`${first}-01-01`, k * 7),
				Math.sin(k / 6) * 2
			])
		})),
		years: Object.fromEntries(
			years.map((y, n) => [
				y,
				Array.from({ length: 90 }, (_, k) => [1 + k * 4, 19.5 + n * 0.4 + Math.sin(k / 14) * 0.3])
			])
		),
		stripes: years.map((y, n) => [y, 19.8 + n * 0.3]),
		pacific: {
			west: 120,
			east: 282,
			columns: 162,
			days,
			values: Array.from({ length: days.length * 162 }, (_, k) =>
				k % 162 > 158 ? null : Math.round(((Math.floor(k / 162) / 90) * (k % 162)) / 4)
			)
		},
		today: {
			sst: 21.083,
			anom: 0.927,
			'same-day': [
				[1984, 21.08],
				[1983, 20.68],
				[1982, 20.28]
			]
		},
		events,
		map: { west: 75, north: 60, south: -60, columns: 72, rows: 24 }
	};
}

/** The day's categories on the made-up grid: a patch of each strength, and some land. */
export function pulseGrid() {
	return Uint8Array.from({ length: 72 * 24 }, (_, k) => {
		const [x, y] = [k % 72, Math.floor(k / 72)];
		if (x < 6) return 255;
		return Math.max(0, 4 - Math.floor(Math.hypot(x - 40, y - 12) / 2));
	});
}
