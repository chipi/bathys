import { MISSING } from '../components/pulse/ice/missing.ts';
// The words of the Ice view of Pulse. Every number, day and year in them comes from the data.
import { dataLate } from './pulse-shared.ts';

const gone = MISSING.name;

export const ice = {
	switcher: {
		name: 'What Pulse shows',
		heat: 'Heat',
		ice: 'Ice',
		reefs: 'Reefs',
		slow: 'Slow changes'
	},
	title: 'Sea ice',
	shows: (pole: string, day: string, extent: string, usual: string) =>
		`${pole}, ${day}: ${extent} million km², against a usual of ${usual}.`,
	onward: { article: 'Science', story: 'Story' },
	line: 'Sea ice in the Arctic and around Antarctica, day by day, beside what was usual.',
	without: 'The sea ice today',
	poles: { N: 'Arctic', S: 'Antarctic' },
	// The sea each pole's sentences speak of.
	around: { N: 'The Arctic is', S: 'Antarctica is' },
	has: { N: 'The Arctic has', S: 'Antarctica has' },
	smallest: { N: 'The Arctic’s', S: 'Antarctica’s' },
	headline: {
		least: (pole: string, day: string) => `Less ${pole} ice than on any ${day} on record.`,
		leastTied: (pole: string, day: string) =>
			`As little ${pole} ice as on the lowest ${day} on record.`,
		most: (pole: string, day: string) => `More ${pole} ice than on any ${day} on record.`,
		mostTied: (pole: string, day: string) =>
			`As much ${pole} ice as on the highest ${day} on record.`,
		nextLeast: (ordinal: string, pole: string, day: string) =>
			`${ordinal} least ${pole} ice on any ${day} on record.`,
		missing: (who: string, fraction: string) => `${who} missing ${fraction} of its usual sea ice.`,
		usual: (pole: string, day: string) => `${pole} sea ice is close to its usual for ${day}.`,
		extra: (who: string, fraction: string) => `${who} ${fraction} more sea ice than usual.`
	},
	ordinals: { 2: 'Second', 3: 'Third' } as Record<number, string>,
	nearly: (fraction: string) => `nearly ${fraction}`,
	moreThan: (fraction: string) => `more than ${fraction}`,
	fractions: [
		[0.05, 'a twentieth'],
		[0.1, 'a tenth'],
		[1 / 6, 'a sixth'],
		[0.2, 'a fifth'],
		[0.25, 'a quarter'],
		[1 / 3, 'a third'],
		[0.4, 'two fifths'],
		[0.5, 'half'],
		[0.6, 'three fifths'],
		[2 / 3, 'two thirds'],
		[0.75, 'three quarters'],
		[0.8, 'four fifths'],
		[0.9, 'nine tenths']
	] as [number, string][],
	sea: {
		of: (fraction: string, whose: string) =>
			fraction.endsWith('half')
				? `${fraction} ${whose} usual ice`
				: `${fraction} of ${whose} usual ice`,
		none: (whose: string) => `almost none of ${whose} usual ice`,
		usual: (whose: string) => `${whose} usual ice`,
		more: (percent: number, whose: string) => `${percent}% more than ${whose} usual ice`
	},
	seas: {
		barents: { name: 'Barents Sea', where: 'north of Norway and Russia', whose: 'its' },
		kara: { name: 'Kara Sea', where: '', whose: 'its' },
		hudson: { name: 'Hudson Bay', where: '', whose: 'its' },
		baffin: { name: 'Baffin Bay and Labrador Sea', where: '', whose: 'its' },
		bellingshausen: {
			name: 'Bellingshausen and Amundsen seas',
			where: 'Antarctica',
			whose: 'their'
		},
		weddell: { name: 'Weddell Sea', where: 'Antarctica', whose: 'its' }
	} as Record<string, { name: string; where: string; whose: string }>,
	// Countries by total area in millions of km², the largest last, to say how large an area is.
	countries: [
		[0.357, 'Germany'],
		[0.506, 'Spain'],
		[0.604, 'Ukraine'],
		[0.784, 'Turkey'],
		[1.002, 'Egypt'],
		[1.285, 'Peru'],
		[1.648, 'Iran'],
		[1.964, 'Mexico'],
		[2.78, 'Argentina'],
		[3.287, 'India']
	] as [number, string][],
	map: {
		names: 'Which pole the map shows',
		ice: 'sea ice',
		missing: 'usually ice on this day, now open water',
		alt: (pole: string, day: string, extent: string, usual: string) =>
			`A map of the ${pole} seen from above the pole: the sea ice of ${day}, ${extent} million km² against a usual of ${usual}, and in ${gone} where there is usually ice on this day and now open water.`
	},
	views: { name: 'What the display shows', season: 'Season', ring: 'Both poles' },
	season: {
		usual: (first: number, last: number) => `usual, ${first} to ${last}`,
		caption: (pole: string, first: number, last: number) =>
			`${pole} sea ice through the year, million km². The band holds eight of every ten years from ${first} to ${last}.`,
		low: (year: number) => `The thin blue line is ${year}, the year with the smallest summer ice.`,
		lowBefore: (year: number, newest: number) =>
			`The thin blue line is ${year}, the year with the smallest summer ice before ${newest}.`
	},
	ring: (year: number, before: boolean) =>
		`The year as a ring. Pale areas: the usual ice; lines: ${before ? `${year - 1}, and ${year} so far` : year}. Shape only, not to scale.`,
	summer: {
		title: (pole: string) => `The smallest single day of each summer, ${pole}`,
		alt: (pole: string, first: number, from: string, last: number, to: string) =>
			`The smallest single day of ${pole} ice each summer, from ${from} million km² in ${first} to ${to} million km² in ${last}.`
	},
	strip: {
		arctic: (day: string) => `million km² of ice in the Arctic, ${day}`,
		there: (usual: string) => `million km² against the usual of ${usual} there`,
		around: (usual: string) => `million km² against the usual of ${usual} around Antarctica`,
		larger: (country: string) => `: an area larger than ${country}`,
		basis: (day: string, date: string, first: number, last: number) =>
			`The ice of ${day} alone is set beside the average of ${date} alone in ${first} to ${last}. The seas, on the map and below, are five-day averages.`,
		record: 'On record means since 1979.',
		counted: 'Ice is counted where at least 15% of a 25 km square is frozen.',
		beyond: (pole: string, value: string) =>
			`The ${gone} counts only what is missing: the ${pole} also has ${value} million km² of ice where there usually is none.`
	},
	years: {
		falling: 'Less ice, decade by decade',
		since: (year: number) => `Little ice since ${year}`,
		plain: 'The ice, year by year',
		line: (first: string) => `Every line is one year since ${first}`,
		shade: 'Lines shaded by year',
		extent: (value: string) => `${value} million km²`,
		on: (day: string) => `on ${day}`,
		four: 'The four years with the least ice on this day.',
		alt: (pole: string, first: string, last: string) =>
			`${pole} sea ice through the year, million km², one line for each year from ${first} to ${last}.`
	},
	stripes: {
		line: (whose: string) => `${whose} smallest day of ice, summer by summer: the darker, the less`,
		year: 'Year',
		value: 'Smallest day, million km²'
	},
	where: {
		title: 'Where the ice is missing',
		titlePlain: 'Six seas through the year',
		lead: (to: string, day: string) =>
			`Six seas over the twelve months to ${to}. White is the ice that was there, ${gone} what was missing to the usual for that day. At the right, the ice of ${day} as a share of its usual.`,
		noUsual: 'none usual',
		day: 'Day',
		now: 'Ice, million km²',
		usual: 'Usual, million km²',
		foot: (first: number, last: number) =>
			`Each sea is drawn to its own largest usual ice, each day the average of the five days to it. NSIDC Sea Ice Index, version 4; the newest days are preliminary. Usual: the average of ${first} to ${last}. Six of the regions NSIDC reports; the Indian Ocean sector of Antarctica is among those not drawn.`,
		late: dataLate
	},
	failed: 'The day’s data could not be loaded.',
	// What a finger, the pointer or the arrow keys read from the drawings.
	read: {
		hint: 'Touch or point at a chart to read it; the arrow keys do the same.',
		season: (pole: string) => `${pole} ice through the year: arrow keys read one day`,
		summers: (pole: string) => `The smallest ${pole} ice of each summer: arrow keys read one year`,
		years: (pole: string) => `${pole} ice, every year: arrow keys read one day`,
		seas: 'Six seas over twelve months: arrow keys read one day in all six',
		km: (value: string) => `${value} million km²`,
		year: (year: number | string, value: string) => `${year}: ${value} million km²`,
		none: (year: number | string) => `${year}: no value for this day`,
		usual: (mean: string) => `usual: ${mean} million km²`,
		band: (low: string, high: string) => `eight usual years in ten: ${low} to ${high}`,
		least: (year: string, value: string) => `least, ${year}: ${value}`,
		most: (year: string, value: string) => `most, ${year}: ${value}`,
		sea: (name: string, now: string, usual: string) => `${name}: ${now}, usual ${usual}`,
		seasUnit: 'million km²'
	}
} as const;
