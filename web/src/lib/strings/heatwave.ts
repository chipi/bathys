// The words of marine heatwaves, the same on every surface.
export const heatwave = {
	share: 'Share of the ocean in a marine heatwave',
	counted: 'How it is counted: Baselines',
	categories: ['moderate', 'strong', 'severe', 'extreme'],
	areas: 'Strong heatwave areas',
	areaIn: (region: string) => `Strong heatwave area in the ${region}`,
	byDay: 'Day by day',
	sizeAxis: 'Area, million km²',
	categoryAxis: 'Strongest category',
	byDayNote:
		'Above, the size of the area of strong water. Below, the strongest category any sea square of it had that day, as a taller bar for a stronger one.',
	noCategory: 'No category is held by day.',
	heldBack: (date: string) =>
		`Days are drawn to ${date}, a week back: newer ones can still change.`,
	noneOld: 'No day of it is old enough to be drawn yet: days are drawn a week back.',
	byDayDirection: (first: string, from: string, last: string, to: string, most: string) =>
		`The area goes from ${from} on ${first} to ${to} on ${last}; at its largest ${most}.`,
	byDayTable: 'First, last and largest day',
	byDayColumns: { point: 'Point', when: 'Date', size: 'Area', category: 'Strongest category' },
	byDayPoints: { first: 'First', last: 'Last', largest: 'Largest' },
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
	// A line of a place's timeline. The figures are the whole area's, so “here” is said only where
	// the area was over the place on the day it began.
	began: 'A marine heatwave began here.',
	ofStrength: (category: string | undefined) =>
		category
			? `${/^[aeiou]/.test(category) ? 'An' : 'A'} ${category} marine heatwave`
			: 'A marine heatwave',
	lasted: (days: number) => `lasted ${days} ${days === 1 ? 'day' : 'days'}`,
	stillOn: (days: number | null) =>
		days === null ? 'is still on' : `is still on, ${days} ${days === 1 ? 'day' : 'days'} so far`,
	beganHere: (what: string, course: string) => `${what} began here and ${course}.`,
	beganInRegion: (what: string, course: string) => `${what} began in this region and ${course}.`,
	reached: (what: string, date: string, course: string) =>
		`${what} began elsewhere and reached here on ${date}. It ${course}.`,
	warmest: (above: string, period: string) =>
		`At its warmest the area was ${above} above the ${period} average.`,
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
	// No event under the other baseline shares a sea square and a day with this one.
	absent: (region: string | null | undefined, period: string) =>
		`No strong heatwave area${region ? ` in the ${region}` : ''} matches this one against the ${period} average.`,
	method: 'Method version'
} as const;
