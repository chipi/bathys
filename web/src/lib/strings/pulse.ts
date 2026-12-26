export const pulse = {
	line: 'The ocean now, set in its record since 2020.',
	orbit: 'Sea surface anomaly',
	figures: {
		sst_anomaly: 'Global mean anomaly',
		sst: 'Global mean sea surface temperature'
	},
	source: 'OISST v2.1',
	rangeName: 'Range',
	ranges: { '30d': '30 days', '1y': '1 year', all: 'Since 2020' },
	seriesName: 'Series',
	series: { anomaly: 'Anomaly', sst: 'Temperature' },
	charts: {
		anomaly: 'Global mean anomaly, day by day',
		sst: 'Global mean sea surface temperature, day by day'
	},
	monthly: {
		anomaly: 'Global mean anomaly, month by month',
		sst: 'Global mean sea surface temperature, month by month'
	},
	noPoints: 'No values are held for this range.',
	area: 'Mean of the ocean from 60°S to 60°N, weighted by area.',
	against: (period: string) => `°C against the ${period} average.`,
	celsius: '°C.',
	preliminary: 'The lighter line is preliminary data.',
	months: 'One point for each calendar month, the mean of the days held in it.',
	summary: (of: string, direction: string) => `${of}. ${direction}`,
	direction: (first: string, from: string, last: string, to: string) =>
		`It begins at ${first} (${from}) and ends at ${last} (${to}).`,
	table: 'First, last, lowest and highest point',
	columns: { point: 'Point', when: 'Date', value: 'Value' },
	points: { first: 'First', last: 'Last', lowest: 'Lowest', highest: 'Highest' },
	events: 'Events',
	noEvents: 'Marine heatwaves are not listed yet.'
} as const;
