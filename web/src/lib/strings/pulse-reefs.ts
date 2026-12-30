// The words of the Reefs view of Pulse. Every number, day, name and year in them comes from the
// data. What the thresholds mean is NOAA Coral Reef Watch's, as its method page words it.
import { dataLate, stateLine } from './pulse-shared.ts';

export const reefs = {
	title: 'Reefs',
	line: 'How long our coral reefs have been too warm: the heat at each, day by day, since 1986.',
	without: 'The heat at our reefs today',
	soFar: (year: number) => `${year} so far`,
	headline: {
		hot: (who: string) => `At ${who} the sea is too hot for corals.`,
		built: (who: string) => `At ${who} the sea has been too warm for corals for too long.`,
		bleaching: (who: string) =>
			`At ${who} the heat has reached the level where corals are at risk of bleaching.`,
		none: (day: string) =>
			`No reef of ours has built up enough heat for corals to risk bleaching, ${day}.`,
		both: (first: string, second: string) => `${first} and ${second}`,
		many: (count: string) => `${count} of our reefs`
	},
	// The reefs whose names take "the" inside a sentence, by id, and how each is then written.
	named: {
		'abrolhos-bank': 'the Abrolhos Bank',
		'belize-barrier-reef': 'the Belize Barrier Reef',
		'brothers-islands': 'the Brothers Islands',
		chagos: 'the Chagos Archipelago',
		'florida-reef': 'the Florida Reef',
		'great-barrier-reef': 'the Great Barrier Reef',
		'great-sea-reef': 'the Great Sea Reef',
		'jardines-de-la-reina': 'the Jardines de la Reina',
		'phoenix-islands': 'the Phoenix Islands',
		quirimbas: 'the Quirimbas Islands',
		ribbon: 'the ribbon reefs',
		'rock-islands': 'the Rock Islands in Palau',
		'sekisei-lagoon': 'the Sekisei Lagoon',
		tubbataha: 'the Tubbataha Reefs'
	} as Record<string, string>,
	heat: {
		exact: (n: string) => n,
		more: (n: string) => `more than ${n}`,
		nearly: (n: string) => `nearly ${n}`,
		weeks: (text: string) => `${text} heat weeks`,
		after: (now: string, peak: string, when: string) => `${now}, after ${peak} in ${when}`,
		cooled: (text: string) => `${text}; sea since cooled`
	},
	// What a dot or a tentacle says when it is pointed at.
	reef: (name: string, now: string, day: string, most: string, year: number) =>
		`${name}: ${now} heat weeks on ${day}; most in ${year}, ${most}.`,
	onward: 'How long it has been too warm here: Reefs, on Pulse',
	map: {
		reef: 'our reefs',
		reefs: 'Our reefs on the map, west to east; the arrows move between them',
		ringed: 'at 4 heat weeks or more',
		below: 'below the bleaching level, in the drawings',
		weeks: (n: number) => `${n} heat weeks`,
		means:
			'A heat week (a degree heating week): one week at 1 °C (1.8 °F) above the warmest usual month, added up over twelve weeks.',
		open: 'Heat in all the sea, not only at reefs.',
		most: '20 and more',
		unnamed: (count: number) =>
			count === 1
				? 'One more reef at 8 heat weeks or more has no name on this map.'
				: `${count} more reefs at 8 heat weeks or more have no name on this map.`,
		alt: (day: string, hot: number, count: number, named: string) =>
			`A map of the world’s sea floor with the Pacific in the middle: the heat built up over twelve weeks to ${day}, and our ${count} reefs as dots, ${hot} of them at eight heat weeks or more.${named && ` Heat weeks at the reefs named: ${named}.`}`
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
			`Heat weeks, ${day}. Pale: the most each reef had in ${year}. Round from west to east. The rings mark 4, 8 and 16; lengths are not in proportion.`,
		alt: (count: number, hot: number, day: string, year: number, top: string, most: string) =>
			`A sea anemone with a tentacle for each of ${count} reefs, as long as its heat weeks on ${day}, and pale as long as the most it had in ${year}. ${hot} ${hot === 1 ? 'is' : 'are'} at eight heat weeks or more. The longest today is ${top}; the longest pale one is ${most}.`
	},
	curve: {
		title: 'Reefs with eight heat weeks or more, each year',
		most: (count: number, year: number) => `${count} in ${year}`,
		last: (year: number) => `${year}, the last whole year`,
		alt: (first: number, last: number, count: number, year: number) =>
			`The number of reefs with eight heat weeks or more in each year from ${first} to ${last}; the most, ${count}, in ${year}.`
	},
	strip: {
		of: (count: number, all: number) => `${count} of ${all}`,
		now: (count: number, day: string) =>
			`of our reefs ${count === 1 ? 'is' : 'are'} at eight heat weeks or more, where sensitive corals are likely to die, ${day}`,
		most: (count: number, year: number, since: number) =>
			`${count === 1 ? 'was' : 'were'} at eight heat weeks or more at some time in ${year}, more than in any other year since ${since}`,
		tied: (count: number, year: number, since: number) =>
			`${count === 1 ? 'was' : 'were'} at eight heat weeks or more at some time in ${year}, as many as in any year since ${since}`,
		never: (since: number) => `were there in any year since ${since}`,
		share: (percent: number) => (percent < 1 ? 'under 1%' : `${percent}%`),
		none: 'none',
		sea: 'of all the sea between 30° north and 30° south has at least four heat weeks'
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
		table: 'Each reef since the first year, with each year’s heat weeks',
		reef: 'Reef',
		times: 'Years with eight heat weeks or more',
		most: 'Most heat weeks',
		year: 'Year of the most'
	},
	stripes: {
		line: 'All our reefs together, each year’s heat; the colours are stretched to show the years apart',
		year: 'Year',
		value: 'Heat weeks, the average of our reefs'
	},
	list: {
		title: 'How they are today',
		lead: (day: string, since: number) =>
			`Heat weeks on ${day}, and the most each reef has known since ${since}. A heat week is one week at 1 °C (1.8 °F) above the warmest usual month. Heat weeks are added up over the last twelve weeks; only days at least 1 °C (1.8 °F) above count, and half a week at 2 °C (3.6 °F) makes one heat week too. The warmest usual month is as it was in 1985 to 1990 and 1993. From four, corals are at risk of bleaching; from eight, the sensitive ones are likely to begin to die. From twelve, many kinds of coral are likely to die; from twenty, nearly all.`,
		rest: (shown: string, others: string, most: string) =>
			`Shown: the ${shown} with the most heat today. The other ${others} ${others === 'one' ? 'has' : 'have'} ${most} heat weeks or less.`,
		dying: 'at the level where sensitive corals are likely to die',
		bleaching: 'at the level where corals are at risk of bleaching',
		cooled: 'heat built up; the sea has since cooled',
		warm: 'some heat, below the bleaching level',
		calm: 'no heat stress',
		now: 'now',
		most: (year: number) => `most, ${year}`,
		more: (count: string) => `Show the other ${count}`,
		fewer: 'Show fewer'
	},
	source: {
		heat: 'Degree heating weeks, NOAA Coral Reef Watch, daily 5 km, version 3.1. A reef’s value is near the highest in the water within about 25 km (15 miles) of its point: nine tenths of that water is at or below it, and half of it can be well below. Coral Reef Watch’s station values are worked out differently, from reef waters only and over a whole region.',
		observed:
			'This is heat, not observed bleaching: what the corals did can only be seen under water.',
		which:
			'Our reefs here are those of warm-water corals with a published position; deep, cold-water and temperate reefs, and reefs with no published position, are not among them. They are reefs this atlas writes about, not a sample of the world’s reefs.',
		most: 'A past year’s most is taken from the highest each part of that water reached in the year; the current year’s is the highest of its months’ and days’ values, which can be a little lower.',
		thresholds: 'What four and eight heat weeks mean, in Coral Reef Watch’s words',
		higher: 'What twelve and twenty mean',
		events: 'The four global bleaching events, as Coral Reef Watch lists them',
		state: (day: string, late: string) =>
			stateLine(`Heat to ${day}`, 'the warmest month as it was in 1985 to 1990 and 1993', late),
		late: dataLate
	},
	// What a finger, the pointer or the arrow keys read from the drawings.
	read: {
		hint: 'Touch or point at a chart to read it; the arrow keys do the same.',
		curve: 'Reefs at eight heat weeks or more, year by year: arrow keys read one year',
		stripes: 'The heat of all our reefs, year by year: arrow keys read one year',
		threads: 'Every reef’s thread: arrow keys read one year down all of them',
		count: (year: string, count: number) =>
			`${year}: ${count} ${count === 1 ? 'reef' : 'reefs'} at eight heat weeks or more`,
		mean: (year: string, value: string) => `${year}: ${value} heat weeks, the average of our reefs`,
		strongest: (name: string, value: string) => `${name}: ${value} heat weeks`,
		open: 'Its years',
		close: 'Close',
		openName: (name: string) => `The years of ${name}`,
		closeName: (name: string) => `Close the years of ${name}`,
		reef: (name: string) => `${name}, the most of each year: arrow keys read one year`,
		year: (year: string, value: string) => `${year}: ${value} heat weeks`
	},
	failed: 'The day’s data could not be loaded.'
} as const;
