// The block "Here today" of a place's panel.
export const here = {
	title: 'Here today',
	// A place with no position has no sea square, so it has nothing measured. Why it has no position
	// stands above, in the record's own words; nothing of where it is goes into this.
	noPosition:
		'This place is given no position here, so there is no sea temperature and no marine heatwave state for it.',
	temperature: 'Sea surface temperature',
	anomaly: 'Difference from normal',
	above: (value: string, period: string) => `${value} above the ${period} average for this day`,
	below: (value: string, period: string) => `${value} below the ${period} average for this day`,
	level: (period: string) => `At the ${period} average for this day`,
	source: 'OISST v2.1',
	unavailable:
		'Today’s values are not available right now. The rest of this entry does not depend on them.',
	inland: 'This place lies inland of the sea surface temperature grid.',
	offset: (km: number) => `Measured at the nearest sea square, ${km} km away.`,
	square:
		'These values are for the sea surface over a square about 25 km across, not for the water around a reef, a wreck or any one spot.'
} as const;
