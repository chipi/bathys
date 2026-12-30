export const atlas = {
	name: 'Atlas',
	title: 'Atlas · Bathys',
	line: 'Every place, species, ship or machine, expedition and organization in Bathys.',
	kindsLabel: 'Kinds',
	front: {
		longRead: 'Long read',
		longReads: 'Long reads',
		follow: 'Follow an animal',
		followLine: 'Where one animal travels or gathers, and what is known about why.',
		allAnimals: (n: number) =>
			`All ${['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n - 1] ?? n}`,
		dives: 'Dives and wrecks',
		divesLine: 'One descent or one wreck, told from its sources.',
		allReads: 'All long reads',
		lines: {
			place: 'Reefs, wrecks, vents and trenches',
			species: 'The animals you meet in our stories',
			asset: 'What carries people and instruments down',
			mission: 'Who went, when, and what they found',
			organization: 'The people behind the work',
			articles: 'One place, animal or dive, told in full'
		}
	},
	articles: {
		title: 'Every feature article',
		line: 'The long reads of the Atlas, each about one place: its wrecks, reefs, vent fields and the routes animals travel.',
		subject: 'About'
	},
	migrations: 'Migrations',
	viewLabel: 'View',
	byDepth: 'By depth',
	tableView: 'Table',
	cards: 'Cards',
	// The first view of each catalogue, and what its groups are called.
	first: {
		place: 'By region',
		species: 'Plates',
		asset: 'Sheet',
		mission: 'Timeline',
		organization: 'Register'
	},
	sidesLabel: 'Sides of the globe',
	noSinglePoint: 'No single point',
	decade: (from: number) => `${from}s`,
	noYear: 'Year not recorded',
	sheetStamp: 'Bars: depth scale stretched near the surface so shallow depths stay readable',
	register: { short: 'Short name', type: 'Type', facts: 'Facts' },
	list: 'List',
	depthFigure: 'Places placed at their depth, from the surface to the trenches',
	depthStamp: 'Places in order of depth, band by band; the spacing is not to scale',
	assetDepthFigure:
		'Ships and machines placed at their working depth, from the surface to the deepest trench',
	assetDepthStamp:
		'Grouped by depth band, shallowest first. Rated depths, or the depth reached on one famous dive.',
	depthRange: (from: string, to: string) => `${from} to ${to}`,
	bands: [
		'Sunlit · 0–200 m',
		'Twilight · 200–1,000 m',
		'Midnight · 1,000–4,000 m',
		'Abyss · 4,000–6,000 m',
		'Trenches · 6,000–10,935 m'
	],
	metres: (depth: number) => `${depth.toLocaleString('en-US')} m`,
	columns: {
		place: 'Place',
		kind: 'Kind',
		runBy: 'Run by',
		years: 'Years',
		depth: 'Depth',
		status: 'Status'
	},
	breadcrumb: 'Breadcrumb',
	all: 'All',
	status: {
		active: 'Active',
		retired: 'Retired',
		historic: 'Historic',
		running: 'Running',
		complete: 'Completed',
		commissioning: 'Installed, not yet lived in'
	} as Record<string, string>,
	// The order of the keys inside `subkinds` is the order of the kind tiles.
	kinds: {
		place: {
			name: 'Places',
			one: 'Place',
			noun: 'places',
			intro:
				'Where things happen in the ocean: wrecks, reefs, vent fields, the routes animals travel, and the water itself.',
			subkinds: {
				wreck: ['Wrecks', 'wreck'],
				reef: ['Reefs', 'reef'],
				seamount: ['Sharks at a seamount', 'seamount'],
				migration: ['Migrations', 'migration'],
				range: ['Home ranges', 'home range'],
				vent: ['Vent fields', 'vent field'],
				deep: ['The deepest place', 'deep place'],
				water: ['Two seas meeting', 'strait'],
				bay: ['Bays', 'bay'],
				now: ['The ocean now', 'event'],
				instrument: ['Instruments at work', 'instrument'],
				ashore: ['Organizations ashore', 'place on land'],
				ridge: ['Ridges', 'ridge'],
				sea: ['Seas', 'sea']
			}
		},
		species: {
			name: 'Species',
			one: 'Species',
			noun: 'species',
			intro:
				'The animals, plants and seaweeds the feature articles follow, in photographs and in our own drawings.',
			subkinds: {
				fish: ['Fish', 'fish'],
				shark: ['Sharks', 'shark'],
				ray: ['Rays', 'ray'],
				whale: ['Whales', 'whale'],
				seal: ['Seals and sea lions', 'seal or sea lion'],
				'sea-cow': ['Sea cows', 'sea cow'],
				bird: ['Seabirds', 'seabird'],
				reptile: ['Reptiles', 'reptile'],
				invertebrate: ['Invertebrates', 'invertebrate'],
				plant: ['Plants', 'plant'],
				alga: ['Seaweeds', 'seaweed']
			}
		},
		asset: {
			name: 'Ships and machines',
			one: 'Ship or machine',
			noun: 'ships and machines',
			intro:
				'The machines that carry instruments into the ocean, from ships at the surface to submersibles in the deepest trench.',
			subkinds: {
				ship: ['Ships', 'Ship'],
				hov: ['Crewed submersibles', 'Crewed submersible'],
				rov: ['Robots on a cable', 'Remotely operated vehicle'],
				auv: ['Free robots and floats', 'Autonomous'],
				habitat: ['Habitats', 'Underwater habitat'],
				tow: ['Towed sleds', 'Towed vehicle']
			}
		},
		mission: {
			name: 'Expeditions',
			one: 'Expedition',
			noun: 'expeditions',
			intro:
				'What the machines were sent to do: expeditions and dives, research cruises, and the long programmes that keep instruments in the water for decades.',
			subkinds: {
				exp: ['Expeditions and dives', 'Expedition'],
				cruise: ['Research cruises', 'Cruise'],
				prog: ['Programmes', 'Programme']
			}
		},
		organization: {
			name: 'Organizations',
			one: 'Organization',
			noun: 'organizations',
			intro:
				'Who studies the ocean: the United Nations bodies that coordinate it, the national agencies, the institutes and universities, the foundations, the networks that join them, and the bodies that represent peoples and communities.',
			subkinds: {
				igo: ['Intergovernmental', 'Intergovernmental body'],
				gov: ['Government', 'Government agency'],
				inst: ['Institutes and universities', 'Institute'],
				found: ['Foundations and non-profits', 'Foundation or non-profit'],
				net: ['Networks', 'Network'],
				co: ['Companies', 'Company'],
				community: ['Community bodies', 'Community body']
			}
		}
	},
	filter: {
		label: 'Search and filter',
		search: (noun: string) => `Search ${noun}`,
		hint: 'Name, operator, place or year',
		more: 'Filters',
		moreWith: (n: number) => `Filters (${n})`,
		fields: {
			kind: 'Kind',
			by: 'Operator',
			status: 'Status',
			decade: 'Decade',
			depth: 'Working depth'
		},
		any: {
			kind: 'All kinds',
			by: 'All operators',
			status: 'Any status',
			decade: 'Any decade',
			depth: 'Any depth'
		},
		chosen: 'Chosen filters',
		remove: (name: string) => `Remove ${name}`,
		quoted: (query: string) => `“${query}”`,
		clear: 'Clear all',
		none: (noun: string) => `No ${noun} match.`
	},
	panel: {
		close: 'Close',
		sectionsLabel: 'Sections of this entry',
		tabs: {
			overview: 'Overview',
			model: 'Model',
			story: 'Story',
			missions: 'Expeditions',
			timeline: 'Timeline',
			pictures: 'Pictures',
			data: 'Data',
			sources: 'Sources'
		},
		built: 'Built',
		inService: 'In service',
		since: (year: string) => `since ${year}`,
		where: 'Where',
		scientificName: 'Scientific name',
		noOperator: 'No single operator:',
		endYearUnknown: 'End year not known:',
		noPosition: 'No position:',
		noPictureOf: (name: string) => `No picture of ${name}`,
		ownCredit: 'Bathys illustration · CC BY 4.0',
		standAlt: (one: string, name: string) => `A drawing of a typical ${one}, not of ${name}`,
		standCredit: (one: string, name: string) =>
			`Bathys illustration · a typical ${one}, not ${name}`,
		original: 'original ↗',
		mapFull: 'Open at full size',
		mapGone: 'This map cannot be shown. In words:',
		showPicture: (title: string) => `Show ${title}`,
		watch: (title: string, channel: string) => `Watch: ${title}, ${channel}, opens in a new tab`,
		videoLength: (seconds: number) => {
			const [minutes, rest] = [Math.floor(seconds / 60), seconds % 60];
			return [minutes && `${minutes} min`, rest && `${rest} s`].filter(Boolean).join(' ');
		},
		supportShip: 'its support ship',
		carriedAboard: 'carried aboard',
		read: 'Read',
		feature: (title: string) => `Feature article: ${title} →`,
		story: (title: string) => `Story: ${title} →`,
		science: (title: string) => `Science: ${title} →`,
		assets: 'Ships and machines',
		runs: 'Runs',
		aboard: 'Aboard',
		carries: 'Carries',
		linked: 'Linked',
		original_sources: 'Go to the original',
		checked: (date: string) => `Last checked ${date}`,
		fromEntries: 'Lines on expeditions, ships and machines come from their Atlas entries.',
		links: 'Every link we point to',
		credits: 'Credits'
	}
} as const;
