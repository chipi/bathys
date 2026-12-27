export const pulse = {
	line: 'The ocean now, set in its record since 2020.',
	orbit: 'Sea surface anomaly',
	orbitSst: 'Sea surface temperature',
	figures: {
		sst_anomaly: 'Global mean anomaly',
		sst: 'Global mean sea surface temperature',
		heatwave_area_share: 'Share of the ocean in a marine heatwave'
	},
	source: 'OISST v2.1',
	rangeName: 'Range',
	ranges: { '30d': '30 days', '1y': '1 year', all: 'Since 2020' },
	seriesName: 'Series',
	series: { anomaly: 'Anomaly', sst: 'Temperature' },
	charts: {
		anomaly: 'Global mean anomaly, day by day, 60°S\u00a0to\u00a060°N',
		sst: 'Global mean sea surface temperature, day by day, 60°S\u00a0to\u00a060°N',
		share: 'Ocean area in a marine heatwave, day by day, 60°S\u00a0to\u00a060°N'
	},
	monthly: {
		anomaly: 'Global mean anomaly, month by month, 60°S\u00a0to\u00a060°N',
		sst: 'Global mean sea surface temperature, month by month, 60°S\u00a0to\u00a060°N',
		share: 'Ocean area in a marine heatwave, month by month, 60°S\u00a0to\u00a060°N'
	},
	noPoints: 'No values are held for this range.',
	area: 'Mean of the ocean from 60°S to 60°N, weighted by area.',
	against: (period: string) => `°C against the ${period} average.`,
	celsius: '°C.',
	preliminary: 'The lighter line is preliminary data.',
	months: 'One point for each calendar month, the mean of the days held in it.',
	soFar: (month: string) => `${month} so far`,
	partial: (month: string, days: number) =>
		`${month}: the lighter end of the line, the mean of ${days} ${days === 1 ? 'day' : 'days'}.`,
	wholeOnly: 'Highest and lowest are of whole months.',
	summary: (of: string, direction: string) => `${of}. ${direction}`,
	direction: (first: string, from: string, last: string, to: string) =>
		`It begins at ${first} (${from}) and ends at ${last} (${to}).`,
	table: 'First, last, lowest and highest point',
	columns: { point: 'Point', when: 'Date', value: 'Value' },
	points: { first: 'First', last: 'Last', lowest: 'Lowest', highest: 'Highest' },
	heatwaves: 'Marine heatwaves',
	baselineName: 'Heatwaves against',
	baselineWhat:
		'A baseline is the run of years the sea is compared with: the later one, 1991–2020, was warmer, so against it less of the ocean counts as being in a heatwave.',
	baselineArticle: 'Baselines',
	shareUnit: (period: string) => `Percent of the area, against the ${period} average.`
} as const;
