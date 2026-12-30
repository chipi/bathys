// The words of the Reefs view of Pulse. Every number, day, name and year in them comes from the
// data. What the thresholds mean is NOAA Coral Reef Watch's, as its method page words it.
export const reefs = {
	title: 'Reefs',
	line: 'How long our coral reefs have been too warm: the heat at each, day by day, since 1986.',
	without: 'The heat at our reefs today',
	soFar: (year: number) => `${year} so far`,
	headline: {
		hot: (who: string) => `At ${who} the sea is too hot for corals.`,
		built: (who: string) => `At ${who} the sea has been too warm for corals for too long.`,
		bleaching: (who: string) =>
			`At ${who} the heat has reached the level where corals are expected to bleach.`,
		none: (day: string) => `No reef of ours is at the level where corals bleach, ${day}.`,
		both: (first: string, second: string) => `${first} and ${second}`,
		many: (count: string) => `${count} of our reefs`
	},
	heat: {
		exact: (n: string) => n,
		more: (n: string) => `more than ${n}`,
		nearly: (n: string) => `nearly ${n}`,
		weeks: (text: string) => `${text} heat weeks`,
		after: (now: string, peak: string, when: string) => `${now}, after ${peak} in ${when}`
	},
	map: {
		reef: 'our reefs',
		weeks: (n: number) => `${n} weeks`,
		most: '20 and more',
		unnamed: (count: number) =>
			count === 1
				? 'one more reef at 8 weeks or more is ringed, not named'
				: `${count} more reefs at 8 weeks or more are ringed, not named`,
		alt: (day: string, hot: number, count: number) =>
			`A map of the world’s sea floor with the Pacific in the middle: the heat built up over twelve weeks to ${day}, and our ${count} reefs as dots, ${hot} of them at eight heat weeks or more.`
	},
	views: {
		name: 'Which reefs the display shows',
		all: 'Our reefs',
		pacific: 'Pacific',
		indian: 'Indian Ocean',
		atlantic: 'Atlantic'
	},
	anemone: {
		reefs: 'reefs',
		caption: (day: string, year: number) =>
			`Weeks of heat, ${day}. Pale: the most each reef had in ${year}`,
		alt: (count: number, hot: number, day: string, year: number) =>
			`A sea anemone with a tentacle for each of ${count} reefs, as long as its heat weeks on ${day}, and pale as long as the most it had in ${year}. ${hot} are at eight heat weeks or more.`
	},
	curve: {
		title: 'Reefs with eight heat weeks or more, each year',
		most: (count: number, year: number) => `${count} in ${year}`,
		alt: (first: number, last: number, count: number, year: number) =>
			`The number of reefs with eight heat weeks or more in each year from ${first} to ${last}; the most, ${count}, in ${year}.`
	},
	strip: {
		of: (count: number, all: number) => `${count} of ${all}`,
		now: (day: string) =>
			`of our reefs are at eight heat weeks or more, where sensitive corals are likely to die, ${day}. A heat week is a week one degree above the warmest usual month.`,
		most: (year: number, since: number) =>
			`were there at some time in ${year}, more than in any other year since ${since}`,
		tied: (year: number, since: number) =>
			`were there at some time in ${year}, as many as in any year since ${since}`,
		never: (since: number) => `were there in any year since ${since}`,
		share: (percent: number) => (percent < 1 ? 'under 1%' : `${percent}%`),
		none: 'none',
		sea: 'of the tropical sea has at least four weeks of heat behind it'
	},
	threads: {
		title: (years: string, count: string) => `${years} years at ${count} reefs`,
		lead: (times: string) =>
			`Each thread is a reef. It swells in the years when the water stayed too warm for too long, and its colour deepens with every week. The pale bands are the ${times} times corals bleached around the whole world.`,
		span: (first: number, last: number) => `${first} to ${last}`,
		decades:
			'Times that one of our reefs spent eight heat weeks or more in a year, decade by decade.',
		seas: {
			'red-sea': 'Red Sea and Gulf',
			indian: 'Indian Ocean',
			'coral-triangle': 'Coral Triangle and Japan',
			'western-pacific': 'Australia and the western Pacific',
			'eastern-pacific': 'Central and eastern Pacific',
			atlantic: 'Atlantic and Caribbean'
		} as Record<string, string>,
		alt: (count: number, first: number, last: number) =>
			`The heat weeks of ${count} reefs, a thread for each, year by year from ${first} to ${last}.`,
		table: 'Each reef since the first year',
		reef: 'Reef',
		times: 'Years with eight heat weeks or more',
		most: 'Most heat weeks',
		year: 'Year of the most'
	},
	stripes: {
		line: 'All our reefs together, each year’s heat',
		year: 'Year',
		value: 'Heat weeks, the average of our reefs'
	},
	list: {
		title: 'How they are today',
		lead: (day: string, since: number) =>
			`Heat weeks on ${day}, and the most each reef has known since ${since}. A heat week is a week one degree above the warmest usual month, as it was around 1985 to 1993; two degrees for half a week count the same. From four, corals are expected to bleach; from eight, the sensitive ones are likely to begin to die.`,
		rest: (shown: string, others: string, most: string) =>
			`Shown: the ${shown} with the most heat today. The other ${others} have ${most} heat weeks or less.`,
		dying: 'at the level where sensitive corals are likely to die',
		bleaching: 'at the level where corals are expected to bleach',
		warm: 'some heat, below the bleaching level',
		calm: 'no heat stress',
		now: 'now',
		most: (year: number) => `most, ${year}`,
		more: (count: string) => `Show the other ${count}`,
		fewer: 'Show fewer'
	},
	source: {
		heat: 'Degree heating weeks, NOAA Coral Reef Watch, daily 5 km, version 3.1. A reef’s value is the one that nine tenths of the water within about 25 km of its point stay at or below; it is our summary, not one of Coral Reef Watch’s station values.',
		observed:
			'This is heat, not observed bleaching: what the corals did can only be seen under water.',
		which:
			'Our reefs here are those of warm-water corals with a published position; deep, cold-water and temperate reefs, and reefs with no published position, are not among them.',
		most: 'A year’s most is taken the same way, from the highest each part of that water reached in the year.',
		thresholds: 'What four and eight heat weeks mean, in Coral Reef Watch’s words',
		events: 'The four global bleaching events, as Coral Reef Watch lists them',
		preliminary: 'The newest days are preliminary.',
		late: (day: string) => `The data is late: it ends on ${day}.`
	},
	failed: 'The day’s data could not be loaded.'
} as const;
