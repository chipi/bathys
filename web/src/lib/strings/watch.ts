// The words of What we watch (PRD-009, UXS-021, UXS-022). Every number in them comes from a
// product's answer; watch/sentences.ts holds the conditions under which each is said.
import type { WatchId } from '#lib/watch/types.ts';

interface Words {
	name: string;
	question: string;
	// Under the value on the list, and beside it on the page.
	unit: string;
	// What a search result and the head of the page say: no number.
	line: string;
	where: { href: string; label: string; line: string }[];
	steps: { head: string; line: string }[];
	limits: { head: string; line: string; href?: string; linked?: string }[];
	method: { line: string; history: string };
	provider: string;
	// What a saved picture is titled.
	cited: string;
}

const ATBD =
	'https://www.ncei.noaa.gov/pub/data/sds/cdr/CDRs/Sea_Surface_Temperature_Optimum_Interpolation/AlgorithmDescription_01B-09.pdf';
const CPC =
	'https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/enso-alert-readme.shtml';

const OLIVER = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5893591/';
const ARGO_STATUS = 'https://argo.ucsd.edu/about/status/';
const CRW = 'https://coralreefwatch.noaa.gov/product/5km/methodology.php';
const RONI = 'https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/roni/';

// NOAA's own index of El Niño, typed by hand from its table: the one line to change when it is read
// again (ocean/README.md, "Values typed by hand").
export const NOAA_RONI = {
	celsius: 2.15,
	months: 'September to November 2026',
	read: '26 December 2026'
};

export const watch = {
	name: 'What we watch',
	line: 'Questions about the sea, each with its newest answer and a page that says how it is made and how far to trust it.',
	sources: 'Sources and credits',
	tabs: 'Data',
	lede: 'From the ocean’s temperature to marine heatwaves: each question has its newest answer, and a page that says how it is made and how far to trust it.',
	block: 'What Bathys makes of these sources.',
	blockAll: 'All of them, with their drawings',
	states: {
		loading: 'Loading the newest day.',
		empty: 'No day is held yet.',
		failed: 'The day’s data could not be loaded.',
		retry: 'Try again'
	},
	upTo: (day: string) => `To ${day}`,
	preliminary: 'preliminary',
	behind: 'a week behind the newest day',
	late: (day: string) => `Late: the newest day is ${day}.`,
	// Over the list, in one line, only what is late.
	lateOne: (provider: string, day: string) => `Late: ${provider}’s newest day is ${day}.`,
	lateMany: (items: { provider: string; day: string }[]) =>
		`Late: ${items.map((one) => `${one.provider} to ${one.day}`).join(', ')}.`,
	newest: (day: string) => `Newest day ${day}.`,
	shownBehind: (day: string, newest: string) =>
		`Shown to ${day}, a week behind the newest day, ${newest}.`,
	shownBehindLate: (day: string, newest: string, provider: string, days: string) =>
		`Shown to ${day}, a week behind the newest file (${newest}). That file is late: ${provider}’s usually come after about ${days} ${days === 'one' ? 'day' : 'days'}.`,
	canRise: 'The newest counts can still rise as late reports arrive.',
	stillRising: 'counts can still rise',
	version: (version: string) => `Version: ${version}`,
	arrives: (provider: string, days: string, day: string | null) =>
		`${provider}’s files come about ${days} ${days === 'one' ? 'day' : 'days'} after their day` +
		(day ? `; the newest one here was fetched on ${day}.` : '.'),
	notBleaching: 'This is heat, not observed bleaching.',
	sections: {
		time: 'Through time',
		where: 'Where it appears on Bathys',
		made: 'How it is made',
		limits: 'What it cannot tell you',
		use: 'Quote it, keep it',
		history: 'Method and history'
	},
	method: 'Method',
	noChange: 'No change of method is recorded.',
	change: (day: string, what: string) => `${day}: ${what}`,
	read: 'Touch or point at the chart to read it; the arrow keys do the same.',
	ranges: {
		name: 'Range',
		all: 'Since 2020',
		'365': '1 year',
		'90': '90 days',
		years: 'Year over year',
		from1986: 'Since 1986'
	},
	measures: { name: 'Measure', value: 'Temperature', above: 'Above usual' },
	baselines: {
		name: 'Measured against',
		'1982-2011': 'Against 1982–2011',
		'1991-2020': 'Against 1991–2020'
	},
	which: 'Show',
	places: { name: 'Where', peru: 'Off Peru', nino34: 'Along the Equator' },
	seaNames: {
		carib: 'Caribbean',
		med: 'Mediterranean',
		peru: 'Off Peru',
		nino34: 'Equator, Pacific',
		ocean: 'The ocean'
	},
	beside: 'Beside 1997',
	captions: {
		temperature: (from: string) => `Each month since ${from}; dashed, the usual`,
		nino: (years: string[]) =>
			years.length > 1
				? `Off Peru by month: ${years[0]}, and ${years[1]} dashed`
				: `Off Peru by month, ${years[0]}`,
		seas: (year: string) => `${year} by month, against usual`
	},
	allReefs: (n: number) => `all ${n} reefs`,
	key: {
		day: 'each day',
		above: 'above usual, each day',
		usual: 'usual for the day, 1971 to 2000 (dashed)',
		error: 'NOAA’s error estimate',
		dotted: 'dotted: preliminary days',
		share: 'share of the ocean in a heatwave, each day',
		thisYear: (year: string) => year,
		older: (first: number, last: number) => `${first} to ${last}, older darker`,
		four: 'reefs at 4 heat weeks or more',
		eight: 'reefs at 8 or more',
		oneReef: (name: string) => `${name}, each year’s most`,
		usualAt: 'usual',
		places: 'places in a marine heatwave, each day',
		floats: 'floats with a profile in the 30 days to each day',
		anomaly: 'above or below the usual of 1971 to 2000, each day',
		record: (year: number) => `${year}, from the comparison record`
	},
	reading: {
		fromUsual: (above: string, usual: string) => `${above} from usual · usual ${usual}`,
		error: (e: string) => `error estimate ±${e}`,
		temperature: (v: string) => `temperature ${v}`,
		against: (years: string) => `against ${years}`,
		ofAll: (n: number, of: number) => `${n} of ${of}`,
		reefsAt8: (when: string) => `reefs at 8 heat weeks or more at some time in ${when}`,
		at4: (n: number) => `${n} at 4 or more`,
		weeks: (when: string) => `heat weeks, the most in ${when}`,
		soFar: (year: number, day: string) => `${year}, to ${day}`,
		heatWeeks: (value: string) => `${value} heat weeks`,
		thresholds: ['4: risk of bleaching', '8: sensitive corals likely to die']
	},
	marks: {
		highest: 'Highest day since 2020',
		lowest: 'Lowest day since 2020',
		furthest: 'Furthest above usual',
		before: 'A year before',
		sameDay: (day: string) => `Warmest ${day} before this`,
		strong: 'Strong heatwaves now',
		highestAbove: 'Highest above usual since 2020',
		areas: (day: string) => `areas on ${day}`,
		mostReefs: 'Most reefs at 8 or more',
		inYear: (year: number) => `in ${year}, the most of any year since 1986`,
		highestNow: 'Highest at one reef',
		highestYear: (year: number) => `Highest at one reef in ${year}`,
		tropics: 'All the tropical sea',
		tropicsSaid: 'between 30° north and south has 4 heat weeks or more',
		at: (name: string, day: string) => `${name}, ${day}`
	},
	map: {
		heat: 'Map of the marine heatwaves of the day by their strength',
		reef: 'Map of the heat of the day in the tropics, with our reefs',
		large: (where: string) => `See it large in ${where}`,
		pulse: 'Pulse',
		strengths: ['moderate', 'strong', 'severe', 'extreme'],
		under: 'under 4',
		notWorkedOut: 'not worked out',
		places: 'Map of our places and whether each was in a marine heatwave',
		floats: 'Map of where the floats last surfaced',
		onGlobe: 'See our places on the Globe',
		reefs: ['4', '8', '12 heat weeks']
	},
	use: {
		cite: 'Cite it',
		copy: 'Copy the citation',
		copied: 'Copied',
		save: 'Save the chart',
		saveLine: 'The chart as it stands above, as a picture with its title and credit line.',
		savePicture: 'Save as picture',
		link: 'Link to it',
		linkLine: 'This page keeps its address.',
		numbers: 'Want the numbers?',
		numbersLine:
			'Bathys offers no download and no interface for programs. The people who made the measurements do.',
		waiting: 'The citation names the day of the value and stands once a day is loaded.'
	},
	fromPulse: (many: boolean) =>
		`How ${many ? 'these numbers are' : 'this is'} made and how far to trust ${many ? 'them' : 'it'}, under What we watch:`,
	onward: {
		list: 'How these numbers are made and how far to trust them: What we watch',
		one: (name: string) => `How this is made and how far to trust it: ${name}, under What we watch`
	}
};

export const watched: Record<WatchId, Words> = {
	'ocean-temperature': {
		name: 'Ocean temperature',
		question: 'How warm is the sea today?',
		unit: '',
		line: 'The temperature of the sea’s surface today, how it is made from satellites, ships, buoys and floats, and what it cannot tell you.',
		where: [
			{
				href: '/pulse',
				label: 'Pulse, Heat',
				line: 'Further down the page: the years since 1982 and the warmth above usual.'
			},
			{ href: '/globe', label: 'Globe', line: 'The day’s temperature as a map, large.' },
			{ href: '/', label: 'Home, the ocean lately', line: 'The day’s global temperature.' },
			{
				href: '/science/temperature/sst',
				label: 'Science, sea surface temperature',
				line: 'What the number is, with its newest value beside it.'
			}
		],
		steps: [
			{
				head: 'Satellites, ships, buoys, floats',
				line: 'Infrared instruments on satellites sense the sea’s surface. Ships, buoys and Argo floats measure in the water, and the satellite readings are corrected to agree with them.'
			},
			{
				head: 'NOAA makes one map a day',
				line: 'OISST v2.1 puts them on a grid of quarter degrees, about 25 km (16 miles) at the Equator, fills the gaps and estimates its own error. Near sea ice it estimates the temperature from the ice cover.'
			},
			{
				head: 'We average 60° north to 60° south',
				line: 'Every sea square between, each counted by its true size: squares shrink toward the poles.'
			},
			{
				head: 'One number a day',
				line: '“Usual” is the average for that day of the year in 1971 to 2000, the one NOAA’s daily file carries. Marine heatwaves are told against 1982 to 2011 instead, the first thirty full years of the daily map.'
			}
		],
		limits: [
			{
				head: 'Nothing below the surface',
				line: 'It is the temperature at the top of the sea. Warm water there can lie on cold water.'
			},
			{
				head: 'Nothing about your beach',
				line: 'One number for most of the ocean. A coast, a bay or a reef can be far from it.'
			},
			{
				head: 'The polar seas are not counted',
				line: 'Our band ends at 60° north and south. NOAA notes that its correction is not very reliable where there are no measurements in the water, especially near the poles.',
				href: ATBD,
				linked: 'NOAA’s algorithm description, of version 2'
			},
			{
				head: 'The newest days can change',
				line: 'NOAA first gives a preliminary file and replaces it about two and a half weeks later. The chart draws those days dotted.'
			},
			{
				head: '“Usual” is an older sea',
				line: 'The years 1971 to 2000 were cooler than today, so today often reads above it.'
			},
			{
				head: 'An error estimate, not a promise',
				line: 'The band is the average over the squares of NOAA’s estimate, not the error of the global average.'
			}
		],
		method: {
			line: 'The mean from 60° south to 60° north, each square weighted by its area.',
			history:
				'From 1 January 2020, all by this one method. Years before 2020 come from a separate record we use only for comparison.'
		},
		provider: 'Daily sea surface temperature at NOAA',
		cited: 'Ocean temperature, sea surface 60°\u00a0S to 60°\u00a0N'
	},
	'marine-heatwaves': {
		name: 'Marine heatwaves',
		question: 'Where is the sea unusually hot?',
		unit: 'of the ocean',
		line: 'How much of the ocean is in a marine heatwave today, what counts as one, and what the number cannot tell you.',
		where: [
			{
				href: '/pulse',
				label: 'Pulse, Heat',
				line: 'The map of the day, large; further down the page, the strong heatwaves.'
			},
			{
				href: '/science/temperature/heatwaves',
				label: 'Science, marine heatwaves',
				line: 'What one is, with the share beside it.'
			},
			{ href: '/', label: 'Home, the ocean lately', line: 'The share of the day.' },
			{
				href: '/atlas/place',
				label: 'Atlas, the places',
				line: 'Each place’s page says whether the sea there is in one.'
			}
		],
		steps: [
			{
				head: 'NOAA’s map of the day',
				line: 'The same daily temperature map as ocean temperature, OISST v2.1.'
			},
			{
				head: 'A line for each square',
				line: 'For each day of the year, the temperature that only one day in ten went above in 1982 to 2011.'
			},
			{
				head: 'Five days make a heatwave',
				line: 'A square is in one when it is above its line five days or more; a break of one or two days does not end it.'
			},
			{
				head: 'The share of the sea',
				line: 'The area of all squares in a heatwave, of all the sea from 60° north to 60° south.'
			}
		],
		limits: [
			{
				head: 'Nothing about what it did to life',
				line: 'It says where the water was unusually warm, not what died or moved.'
			},
			{ head: 'Nothing below the surface', line: 'Only the top of the sea is read.' },
			{
				head: 'A week behind, and it can change once',
				line: 'Whether a day belongs to a heatwave depends on the days after it.'
			},
			{
				head: '“Unusual” depends on the years chosen',
				line: 'Against 1991 to 2020 the share is lower than against 1982 to 2011. Much of the rise in marine heatwaves is the long warming of the sea.',
				href: OLIVER,
				linked: 'Oliver and others, 2018'
			},
			{
				head: 'Small and mild ones are counted, not listed',
				line: 'The share holds every square in a heatwave. The areas listed in Pulse are strong ones only, of 100,000 km² (39,000 square miles) or more.'
			},
			{ head: 'The polar seas are not counted', line: 'Our band ends at 60° north and south.' },
			{
				head: 'The method can change',
				line: 'We may still change how this is worked out. A change rebuilds the history and is noted below.'
			}
		],
		method: {
			line: 'After Hobday and others, 2016 for the definition and 2018 for the four strengths.',
			history: 'From 1 January 2020, all by this one method, against either set of years.'
		},
		provider: 'Daily sea surface temperature at NOAA',
		cited: 'Marine heatwaves, share of the ocean 60°\u00a0S to 60°\u00a0N against 1982 to 2011'
	},
	'el-nino': {
		name: 'El Niño watch',
		question: 'Is the Pacific running hot?',
		unit: 'off Peru',
		line: 'How warm the sea off Peru and along the Equator is today, how this year stands beside 1997, and what Bathys counts as an El Niño.',
		where: [
			{
				href: '/pulse',
				label: 'Pulse, Heat',
				line: 'Further down the page: this El Niño beside earlier ones, and the Pacific along the Equator.'
			},
			{
				href: '/science/figures/el-nino-peru',
				label: 'The sea off Peru, week by week',
				line: 'The map of 1997 and of this year, played.'
			},
			{
				href: '/science/temperature/el-nino',
				label: 'Science, El Niño',
				line: 'What it is, and NOAA’s index of it.'
			},
			{ href: '/globe', label: 'Globe', line: 'The day’s temperature as a map, large.' }
		],
		steps: [
			{
				head: 'NOAA’s map of the day',
				line: 'The same daily temperature map as ocean temperature, OISST v2.1, with how far each square is from its usual of 1971 to 2000.'
			},
			{
				head: 'Two boxes of sea',
				line: 'Off Peru, from 5° to 15° south and 82° to 76° west. Along the Equator, the box called Niño 3.4, from 5° south to 5° north and 170° to 120° west.'
			},
			{
				head: 'One number a day for each',
				line: 'The average over the box of how far the water is from usual, each square counted by its size.'
			},
			{
				head: 'Is one under way?',
				line: 'We count an El Niño as under way when the Niño 3.4 box has averaged 0.5 °C or more above usual over the last thirteen weeks.'
			}
		],
		limits: [
			{
				head: 'Not NOAA’s index',
				line: `NOAA’s Relative Oceanic Niño Index stood at ${NOAA_RONI.celsius} °C (${(NOAA_RONI.celsius * 1.8).toFixed(1)} °F) for ${NOAA_RONI.months}, as read on ${NOAA_RONI.read}. Our numbers are higher: NOAA takes away the warming of the whole tropics, compares with 1991 to 2020 and averages three months, while ours keep that warming, compare with 1971 to 2000 and are of one day, or of thirteen weeks for our count. The number at the top is also of another stretch of sea, off Peru. We do not work NOAA’s index out.`,
				href: RONI,
				linked: 'How NOAA works it out'
			},
			{
				head: '“Off Peru” is a box, not the coast',
				line: 'The strip along the coast that a science article shows is another measure, and its number differs.'
			},
			{
				head: 'Our count, not a declaration',
				line: 'It reads the sea alone. NOAA’s Climate Prediction Center, which declares El Niño, uses its own measure and also asks for a response in the air.',
				href: CPC,
				linked: 'NOAA’s definitions'
			},
			{
				head: 'Not a forecast',
				line: 'It says how warm the sea has been, not how warm it will be.'
			},
			{ head: 'Nothing below the surface', line: 'Only the top of the sea is read.' },
			{
				head: 'The newest days can change',
				line: 'NOAA’s preliminary files are replaced about two and a half weeks later.'
			},
			{
				head: 'One usual for both years',
				line: 'This year and 1997 are measured against the same usual, of 1971 to 2000.'
			}
		],
		method: {
			line: 'The area-weighted mean of the anomaly in each box, from NOAA’s daily file.',
			history:
				'From 1 January 2020, all by this one method. The line of 1997 and 1998 comes from the comparison record and not from this history.'
		},
		provider: 'Daily sea surface temperature at NOAA',
		cited: 'El Niño watch, the sea off Peru and along the Equator'
	},
	seas: {
		name: 'The seas',
		question: 'How warm is each sea?',
		unit: '',
		line: 'How far the Caribbean, the Mediterranean, the sea off Peru, the middle of the Pacific and the whole ocean are from their usual today.',
		where: [
			{
				href: '/pulse',
				label: 'Pulse, Heat',
				line: 'Further down the page: the seas side by side through this year.'
			},
			{ href: '/globe', label: 'Globe', line: 'The day’s temperature as a map, large.' }
		],
		steps: [
			{
				head: 'NOAA’s map of the day',
				line: 'The same daily temperature map as ocean temperature, OISST v2.1, with how far each square is from its usual of 1971 to 2000.'
			},
			{
				head: 'Five waters',
				line: 'The Caribbean box, the Mediterranean, the box off Peru, the Niño 3.4 box of the Pacific and the ocean from 60° north to 60° south.'
			},
			{
				head: 'One number a day for each',
				line: 'The average over its squares of how far the water is from usual, each square counted by its size.'
			},
			{
				head: 'The number at the top',
				line: 'Of the two seas, the Caribbean and the Mediterranean, the one further from its usual.'
			}
		],
		limits: [
			{ head: 'Five waters, not every sea', line: 'These are the ones Pulse draws.' },
			{
				head: 'A box is not a whole sea',
				line: 'The Caribbean here is a box from 9° to 22° north and 88° to 60° west; the sea off Peru is a box, not the coast.'
			},
			{ head: '“Usual” is an older sea', line: 'The years 1971 to 2000 were cooler than today.' },
			{
				head: 'The newest days can change',
				line: 'NOAA’s preliminary files are replaced about two and a half weeks later.'
			}
		],
		method: {
			line: 'The area-weighted mean of the anomaly over each water, from NOAA’s daily file.',
			history: 'From 1 January 2020, all by this one method.'
		},
		provider: 'Daily sea surface temperature at NOAA',
		cited: 'The seas'
	},
	'places-today': {
		name: 'Our places in heatwaves',
		question: 'What is the sea doing at our places?',
		unit: 'places',
		line: 'How many of the places Bathys writes about are in a marine heatwave today, how that is told, and what it cannot say.',
		where: [
			{
				href: '/atlas/place',
				label: 'Atlas, the places',
				line: 'Each place’s page has the sea there for the newest day, which can differ from this count.'
			},
			{ href: '/globe', label: 'Globe', line: 'Our places on the globe.' },
			{ href: '/pulse', label: 'Pulse, Heat', line: 'The marine heatwaves of the whole ocean.' }
		],
		steps: [
			{
				head: 'A square for each place',
				line: 'Each place with a position has the sea square of the daily map that holds it, or the nearest one within 30 km (19 miles).'
			},
			{
				head: 'The same heatwaves',
				line: 'Whether that square is in a marine heatwave is read from the daily detection, against 1982 to 2011. Nothing is worked out a second time.'
			},
			{
				head: 'Every day since 2020',
				line: 'Each day’s state of each square is read in the same way.'
			},
			{
				head: 'We count them',
				line: 'The number is how many places are in a heatwave, of those where it can be told.'
			}
		],
		limits: [
			{
				head: 'One square is not the whole place',
				line: 'A square is about 25 km (16 miles) wide. A lagoon, a bay or a shore within it can be warmer or cooler.'
			},
			{
				head: 'Only our places',
				line: 'They are the places Bathys writes about, not a sample of the ocean.'
			},
			{
				head: 'Not told everywhere',
				line: 'Where no sea square lies within 30 km, the place is left out of the count.'
			},
			{ head: 'Only the surface', line: 'A place deep under water is not read at its depth.' },
			{
				head: 'Nothing younger than five days',
				line: 'A heatwave needs five days, so one that has just begun cannot be told yet. The count is of a day a week behind the newest file.'
			}
		],
		method: {
			line: 'The state of each place’s square in the marine heatwave detection, counted.',
			history:
				'From 1 January 2020, all by this one method, at the places as they are listed today.'
		},
		provider: 'Daily sea surface temperature at NOAA',
		cited: 'Our places in a marine heatwave'
	},
	'ocean-floats': {
		name: 'Ocean floats',
		question: 'Where are the floats that reported lately?',
		unit: 'floats',
		line: 'How many Argo floats have reported from inside the sea in the last thirty days, where they surfaced, and what that does not say.',
		where: [
			{
				href: '/pulse/slow-changes',
				label: 'Pulse, Slow changes',
				line: 'What the floats measured below the surface.'
			}
		],
		steps: [
			{
				head: 'Floats drift and dive',
				line: 'Most Argo floats drift about 1,000 m (3,300 ft) down, dive to 2,000 m (6,600 ft) and come up every ten days to send what they measured and where they are.'
			},
			{
				head: 'A list of every report',
				line: 'The Argo programme publishes an index of every profile its floats send, with its day and position.'
			},
			{
				head: 'One float, counted once',
				line: 'A float counts on a day when it has a profile in the thirty days that end on it.'
			},
			{
				head: 'A dot where it was last known',
				line: 'Each dot is the float’s newest report that gave a position.'
			}
		],
		limits: [
			{
				head: 'Where, not what',
				line: 'This counts reports. It says nothing of the temperature or salt they measured.'
			},
			{ head: 'They have moved since', line: 'A dot is a float’s last known position.' },
			{
				head: 'An empty patch is not an empty sea',
				line: 'Argo was first designed for the open ocean, leaving out seas that freeze in season and seas at the ocean’s margins. Newer floats reach more of them.',
				href: ARGO_STATUS,
				linked: 'The Argo programme on its coverage'
			},
			{
				head: 'Not every float has a position',
				line: 'Those without one are counted and not drawn.'
			},
			{
				head: 'The newest counts can rise',
				line: 'A report that reaches the index late is counted on its own day.'
			},
			{
				head: 'Not every instrument in the sea',
				line: 'Only Argo floats are here: no ships, moored buoys or other drifters.'
			}
		],
		method: {
			line: 'Floats with at least one profile in the thirty days that end on the day, from the index of profiles.',
			history:
				'From 1 January 2020, all counted from the newest index, so a late report changes its day.'
		},
		provider: 'Argo data at the programme',
		cited: 'Argo floats with a profile in the last 30 days'
	},
	'reef-heat': {
		name: 'Reef heat',
		question: 'How long have our reefs been too warm?',
		unit: 'reefs',
		line: 'How long the water at our coral reefs has been too warm, in Coral Reef Watch’s heat weeks, and what that does not say.',
		where: [
			{
				href: '/pulse/reefs',
				label: 'Pulse, Reefs',
				line: 'The map, large, and each reef through the years.'
			},
			{
				href: '/science/reefs/reef-heat-stress',
				label: 'Science, heat stress on reefs',
				line: 'What heat does to a coral.'
			},
			{ href: '/atlas/place', label: 'Atlas, the places', line: 'The reefs themselves.' }
		],
		steps: [
			{
				head: 'Satellites see the surface',
				line: 'NOAA Coral Reef Watch maps the sea’s temperature every day on squares of 5 km (3 miles).'
			},
			{
				head: 'Heat is added up',
				line: 'A heat week is one week at 1\u00a0°C (1.8\u00a0°F) above the warmest usual month, added up over twelve weeks. Days less than 1\u00a0°C above it count for nothing.'
			},
			{
				head: 'We read it at each reef',
				line: 'Within about 25 km (15 miles) of the reef’s point, we take the value that nine tenths of the water is at or below.'
			},
			{
				head: 'We count the reefs',
				line: 'At eight heat weeks Coral Reef Watch says sensitive corals are likely to die.'
			}
		],
		limits: [
			{
				head: 'This is heat, not bleaching',
				line: 'No one has looked under water for this number. What the corals did can only be seen there.'
			},
			{
				head: 'A square of 5 km',
				line: 'Coral Reef Watch’s grid cannot see a lagoon, a shallow flat or the shade of a slope, where the water can be warmer or cooler.'
			},
			{
				head: 'Not Coral Reef Watch’s station values',
				line: 'The measure is theirs; the choice of water at each reef is ours. Their stations use reef waters only and a whole region, and half of our 25 km can be well below the value shown.'
			},
			{
				head: 'Only our reefs',
				line: 'Warm-water reefs Bathys writes about that have a published position. They are not a sample of the world’s reefs.'
			},
			{
				head: '“Usual” is an older sea',
				line: 'The warmest usual month is that of 1985 to 1990 and 1993, so warming since then is in the number.',
				href: CRW,
				linked: 'Coral Reef Watch’s method'
			},
			{ head: 'The newest days are preliminary', line: 'They can change.' },
			{
				head: 'Only the surface',
				line: 'Corals live below it, at depths this does not read.'
			},
			{
				head: 'Not a temperature',
				line: 'Heat weeks count time spent too warm, against another usual than ocean temperature’s.'
			}
		],
		method: {
			line: 'Coral Reef Watch degree heating weeks, version 3.1, at the 90th percentile of the water around each reef.',
			history: 'The chart opens at 2020. “Since 1986” is the whole of the provider’s record.'
		},
		provider: 'Daily 5 km products at Coral Reef Watch',
		cited: 'Reef heat at our reefs'
	}
};
