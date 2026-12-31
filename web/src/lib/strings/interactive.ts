// The words of the interactive figures. What a figure says about the sea is in its content file.

const number = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });
const metres = (depth: number) => `${number.format(depth)} m`;

// A provider's citation may come with its own full stop.
const closed = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`);

export const interactive = {
	figures: 'Figures you can move',
	open: (title: string) => `Open ${title}`,
	illustration: 'Bathys illustration',
	notes: 'About this figure',
	sourcesCount: (n: number) => `Sources (${number.format(n)})`,
	dataTo: (day: string) => `Data to ${day}.`,
	loading: 'Loading the figure.',
	failed: 'The figure could not load. Its words are below.',
	number: (value: number) => number.format(value),
	metres,
	section: {
		time: 'Time of day',
		previous: 'Previous stop',
		next: 'Next stop',
		play: 'Play the day',
		pause: 'Pause',
		replay: 'Play the day again',
		spans: (down: string, up: string) => `By Piccard’s clock: ${down} down, and about ${up} up.`,
		spent: (minutes: number) => `${Math.floor(minutes / 60)} h ${minutes % 60} min`,
		stop: (n: number, of: number) => `Stop ${number.format(n)} of ${number.format(of)}`,
		stops: (n: number) => `All ${number.format(n)} stops, as a list`,
		about: (value: number) => `about ${metres(value)}`,
		feet: (value: number) => `${number.format(value)} ft`,
		surface: 'at the surface',
		noDepth: 'depth not recorded',
		worked: 'worked out',
		recorded: 'time and depth from the accounts',
		workedClock: (clock: string) => `about ${clock}, worked out`,
		pressure: (bar: number) => `about ${number.format(bar)} bar of pressure, worked out`,
		valueText: (clock: string, depth: string, title: string) => `${clock}, ${depth}, ${title}`,
		told: 'Told from',
		cut: 'A section through the trench, north on the left and south on the right',
		north: 'north',
		south: 'south',
		level: 'sea level',
		km: (value: number) => `${number.format(value)} km`,
		plan: 'Where the cut runs',
		trueScale: 'The same cut at true scale',
		stretched: (times: number) => `above, heights are stretched ${number.format(times)} times`,
		unseen: (cut: number) =>
			`At true scale the craft could not be seen on a cut ${number.format(Math.round(cut))} km long.`
	},
	years: {
		seas: 'Which sea',
		year: 'Year',
		previous: 'Year before',
		next: 'Year after',
		play: 'Play the years',
		pause: 'Pause',
		replay: 'Play the years again',
		compare: 'Compare with another year',
		none: 'Compare…',
		line: 'each year’s average',
		failed: 'The daily values could not be loaded. The picture and the sentences stand.',
		chart: (heading: string) => `${heading}: the temperature of each day of each year`,
		reading: 'Day read from the chart',
		degrees: (value: number, places: number) => `${value.toFixed(places)} °C`,
		against: (value: number, places: number) =>
			`${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(places)} °C`,
		base: (year: number) => `${year} against the middle of the 1980s, same day`,
		mean: (value: string) => `${value} on average`,
		key: 'Each line is a year; its shade is its decade',
		evidence: (credit: string, last: string) => `${closed(credit)} Data to ${last}.`,
		preliminary: 'The newest days are preliminary.',
		source: 'The dataset'
	},
	map: {
		editions: 'Which years',
		week: 'Week shown on the map',
		previous: 'Week before',
		next: 'Week after',
		play: 'Play the weeks',
		pause: 'Pause',
		replay: 'Play the weeks again',
		line: 'the Peru coast, week by week',
		highest: (value: string, date: string) => `Highest sampled week: ${value}, ${date}`,
		coast: (value: string) => `Peru coast ${value}`,
		degrees: (value: number) =>
			`${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(1)} °C`,
		preliminary: '(preliminary)',
		legend: 'Degrees cooler or warmer than usual',
		cooler: 'Cooler',
		warmer: 'Warmer, °C',
		usual: 'Uncoloured sea: within 1 °C of usual',
		boxed: 'The dashed box is the stretch of coast whose figure is given',
		equator: 'The dashed line is the Equator',
		failed: 'The weekly maps could not be loaded. The picture and the sentences stand.',
		evidence: (credit: string, last: string) =>
			`${closed(credit)} Data to ${last}. The edges of the colours are smoothed from a quarter-degree grid.`,
		source: 'The dataset'
	},
	column: {
		kinds: { animal: 'Animal', craft: 'People and craft', place: 'Place' },
		legend: {
			animal: 'an animal',
			craft: 'people and their craft',
			place: 'a place in the sea'
		},
		key: 'Key to the marks',
		things: 'Things by depth, shallowest first',
		placed: { deeper: 'drawn at the deeper end', middle: 'drawn at the middle' },
		tighter: (depth: number) => `From ${metres(depth)} down, the scale is tighter.`,
		scaleHead: 'Scale',
		scale: (parts: { pxPerMetre: number; to: number | null }[]) =>
			`To scale within each stretch, and tighter as you go down: ${parts
				.map(
					({ pxPerMetre, to }) =>
						`${number.format(pxPerMetre)} points of screen to a metre ${to === null ? 'below' : `to ${metres(to)}`}`
				)
				.join(', ')}. Where a label had no room, a bent line joins it to its true depth.`,
		pressureHead: 'Pressure',
		pressureNote: (metresPerBar: number, denser: boolean) =>
			`Worked out by Bathys for the depth at the middle of the screen: 1 bar of air at the surface and 1 bar for every ${metres(metresPerBar)} of sea water${denser ? ', with deep water a little denser, so that at the deepest point it is about 3 per cent more' : ''}.`,
		onFloor: 'Just above this depth, too close to part at this scale:',
		back: 'Back to the surface',
		controls: 'Move through the depths',
		skip: 'Skip to the depth controls',
		rail: 'Depth',
		readout: (depth: number) => metres(depth),
		pressure: (bar: number) => `about ${number.format(bar)} bar of pressure`,
		valueText: (depth: number, bar: number) =>
			`${number.format(depth)} metres, about ${number.format(bar)} bar`,
		floorTick: 'floor',
		play: 'Go down',
		pause: 'Stop',
		deeper: 'Next deeper',
		shallower: 'Next shallower'
	}
};
