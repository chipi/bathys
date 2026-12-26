// The words of marine heatwaves, the same on every surface.
export const heatwave = {
	share: 'Share of the ocean in a marine heatwave',
	counted: 'How it is counted: Baselines',
	categories: ['moderate', 'strong', 'severe', 'extreme'],
	areas: 'Strong heatwave areas',
	areasLine: (count: number, date: string) =>
		`${count} ${count === 1 ? 'area' : 'areas'} on ${date}, the largest first.`,
	unlisted:
		'Moderate heatwaves are not listed: an area here is connected water of category strong or above that has reached at least 100,000 km². With moderate water, neighbouring patches join into areas too large to mean one event. The share counts every heatwave, and each place shows its own.',
	area: 'Strong heatwave area',
	centred: (where: string) => `centred ${where}`,
	since: (date: string) => `Since ${date}`,
	days: (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`,
	peakArea: (size: string) => `peak ${size}`,
	rest: (n: number) => `Show the other ${n}`,
	counting:
		'Days are counted to each area’s last measured day. The peak is the largest the area has been, and the category the one at its warmest.',
	none: (date: string) => `No strong heatwave area on ${date}.`,
	late: 'Newer days are not in yet.',
	unavailable: 'The list of strong areas is not available right now.',
	// A place's line.
	label: 'Marine heatwave',
	inOne: (date: string) => `In a marine heatwave since ${date}`,
	atHighest: (category: string) => `${category} at its highest`,
	notIn: 'Not in a marine heatwave',
	offset: (km: number) => `Sea square ${km} km from this place.`,
	noSea: 'No sea square within 30 km, so there is no heatwave state.',
	notComputed: 'A heatwave state has not been worked out for this place yet.',
	// A line of a place's timeline: route 8 gives the day an event began and nothing of its course.
	began: 'A marine heatwave began here.',
	eventBegan: 'An ocean event began here.',
	timelineMade: (period: string) =>
		`Heatwaves are worked out by Bathys from daily sea surface temperature, counted against the ${period} average.`,
	// An event's page.
	event: 'Ocean event',
	crumb: 'Pulse',
	kind: 'Kind',
	status: 'Status',
	sinceLabel: 'Since',
	lastDay: 'Last day',
	stillGoing: 'Still going',
	on: (date: string) => `on ${date}`,
	daysLabel: 'Days',
	peakAreaLabel: 'Peak area',
	category: 'Category at its warmest',
	peakAnomaly: 'Peak warmth',
	above: (value: string, period: string) => `${value} above the ${period} average`,
	peakDay: 'Peak day',
	centre: 'Centre',
	place: 'Place',
	baseline: 'Measured against',
	method: 'Method version'
} as const;
