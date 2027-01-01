const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const data = {
	leavesLabel: (what: string) => `${what}, leaves Bathys`,
	leaves: '↗',
	contents: 'Contents',
	pages: {
		sources: 'Sources and credits',
		credits: 'Credits',
		colophon: 'Colophon',
		library: 'Library',
		about: 'About this project',
		privacy: 'Privacy'
	},
	sources: {
		title: 'Sources and credits · Bathys',
		line: "Every dataset Bathys shows, who made it, under which licence, and where to get it from its provider. Bathys shows and credits. A day's values reach your browser only where a dataset's terms allow it, and Bathys offers no downloads.",
		// Without a snapshot the table has no licence and no link to promise.
		bareLine:
			"Every dataset Bathys shows, who made it and how fresh it is. Bathys shows and credits. A day's values reach your browser only where a dataset's terms allow it, and Bathys offers no downloads.",
		table: 'Datasets',
		columns: ['Source', 'Provider', 'Licence', 'Published, we ask', 'Freshness', 'Get it'],
		bareColumns: ['Source', 'Provider', 'We ask', 'Freshness'],
		upTo: 'to',
		newestPublished: 'newest published:',
		status: {
			current: () => 'up to date',
			waiting: (provider: string) => `waiting for ${provider}`,
			delayed: () => 'update delayed',
			unavailable: () => 'unavailable'
		},
		// Beside what the provider publishes the two are told apart by these words.
		weAsk: 'we ask',
		asks: {
			weekly: 'once a week',
			'twice-weekly': 'twice a week',
			quarterly: 'four times a year',
			edition: 'with a new edition'
		},
		notAsked: 'not again',
		retrieved: 'retrieved',
		empty: 'The list of datasets is not available yet.',
		notListed: 'not listed',
		getIt: 'provider',
		getFrom: (source: string) => `${source} from its provider`,
		cite: 'How each dataset is cited'
	},
	ownPhotographs:
		'All rights reserved by the photographer. Bathys shows these photographs with the photographer’s permission, which is for Bathys only: ask the photographer before you reuse one.',
	withPermission: (licence: string) => `${licence}, shown with the photographer’s permission`,
	credits: {
		title: 'Credits · Bathys',
		line: 'Every picture and drawing Bathys shows and every video it links to, with its author, its licence or terms and where it is used.',
		images: (n: number) => (n === 1 ? 'image' : 'images'),
		sources: (n: number) => (n === 1 ? 'source' : 'sources'),
		from: 'from',
		endorsement:
			"Use of an agency's or institution's imagery does not imply its endorsement; trademarks belong to their owners.",
		commons: 'Wikimedia Commons',
		photographs: 'Our own photographs',
		maps: 'Bathys maps',
		videos: 'Videos, linked at their own sites',
		charts: 'Bathys charts',
		illustrations: 'Bathys illustrations',
		renders: 'Bathys renders from providers’ data',
		modelRenders: 'Bathys renders of its craft models',
		drawnByCode: 'Bathys pictures made by code from our own drawings and models',
		perFile: (licences: string) => `Per file: ${licences}`,
		original: 'original',
		originalOf: (title: string) => `original of ${title}`,
		licenceOf: (licence: string) => `${licence}, the licence`,
		changed: (what: string) => `changed: ${what}`,
		usedOn: 'Used on',
		nonCommercial: 'non-commercial',
		noDerivatives: 'no derivatives',
		illustration: 'Bathys illustration',
		illustrationLicence: 'CC BY 4.0',
		covers: 'Covers, posters, stills and marks',
		coversNote:
			'Covers, posters, stills and marks of other people’s books, films, podcasts and channels, shown small and only so that a reader can recognise the work. They are not ours and not under a free licence; all rights stay with their holders. A rights holder who wants one gone can reach the maker of Bathys from the Colophon.',
		illustrationLicenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
		checkedAgainst: 'checked against',
		drawingFor: (title: string) => `Drawing for ${title}`,
		thanks: {
			heading: 'Thank you',
			line: 'Bathys stands on other people’s pictures, data and software. Thank you to them.',
			pictures: 'For pictures:',
			data: 'For data and maps:',
			relief: 'NOAA ETOPO1',
			coast: 'Natural Earth',
			software: 'The Globe is drawn by CesiumJS, under the',
			licence: 'Apache License 2.0',
			licenceUrl: 'https://github.com/CesiumGS/cesium/blob/main/LICENSE.md',
			models: 'The craft models are drawn by Three.js, under the',
			modelsLicence: 'MIT License',
			modelsLicenceUrl: 'https://github.com/mrdoob/three.js/blob/r164/LICENSE'
		},
		wording: {
			heading: 'Words and sources',
			line: 'The texts of Bathys are compared with the sentences that the research notes record from their sources. Where a passage follows a source’s wording too closely, it is reworded. The check covers the source sentences that were recorded, not every page of every source.'
		},
		standIn: (kind: string) => `Stand-in drawing: ${kind}`,
		standKinds: {
			ship: 'ship',
			hov: 'crewed submersible',
			rov: 'remotely operated vehicle',
			auv: 'autonomous vehicle',
			habitat: 'habitat',
			tow: 'towed system',
			exp: 'expedition',
			prog: 'programme',
			org: 'organization'
		} as Record<string, string>
	},
	library: {
		title: 'Library · Bathys',
		line: 'Every source our pages cite, grouped by kind, with the pages that cite it.',
		sources: (n: number) => (n === 1 ? 'source' : 'sources'),
		kinds: (n: number) => (n === 1 ? 'kind' : 'kinds'),
		in: 'in',
		original: 'We send you to the original wherever we can.',
		from: 'From',
		unsorted: 'Unsorted',
		others: 'Other people’s books and films about the sea are on two pages of Science.',
		names: {
			agency: 'Agencies',
			book: 'Books and textbooks',
			institute: 'Institutes',
			interview: 'Interviews',
			museum: 'Museums',
			operator: "Operators' own pages",
			paper: 'Papers',
			participant: "Participants' pages",
			partner: "Partners' pages",
			pointer: 'Encyclopedias',
			media: 'News and media',
			news: 'News and media',
			press: 'News and media',
			programme: 'Programmes',
			report: 'Reports',
			textbook: 'Books and textbooks'
		} as Record<string, string>
	},
	colophon: {
		title: 'Colophon · Bathys',
		line: 'How Bathys is made: our diagrams, illustrations, fonts and code.',
		summary: 'What Bathys makes itself, and how.',
		ai: 'Bathys is made with AI: its texts, its drawings, its code and the checks on them. The photographs are by the people credited with them, and the measurements come from the sources each page names.',
		reused: 'Reused material is on',
		cited: 'every source our pages cite is in the',
		on: 'On',
		more: (n: number) => count(n, 'more page', 'more pages'),
		and: 'and',
		sections: {
			charts: 'Profiles and charts',
			diagrams: 'Diagrams',
			maps: 'Maps',
			illustrations: 'Generated illustrations',
			renders: 'Renders',
			photographs: 'Photographs',
			fonts: 'Fonts',
			code: 'Code',
			contact: 'Contact'
		},
		contact: {
			name: 'Write to Bathys',
			what: 'To ask about reusing a picture, to say that a right of yours is not respected, or for a lesson',
			write: 'Write to',
			coming: 'A contact address is coming.'
		},
		charts: {
			name: 'Charts in the stories',
			what: 'Bars and lines beside the text of a story',
			made: 'Drawn by the pages in SVG from the numbers in each story'
		},
		diagrams: {
			name: 'Science diagrams',
			what: 'Diagrams in the Science articles',
			made: 'Drawn for Bathys in SVG'
		},
		depth: {
			name: 'Depth ladder',
			what: 'Ships and machines at their depth',
			made: 'Drawn by the page from their own data'
		},
		maps: {
			name: 'Bathys maps',
			what: 'Locator cards, place plates and sections',
			made: 'Drawn by code from NOAA ETOPO1 relief and depths and from Natural Earth coasts and names.'
		},
		dataCharts: {
			name: 'Bathys charts',
			what: 'Charts of measured records, shown as pictures',
			made: 'Drawn by code from the data each chart names.'
		},
		models: {
			name: '3D models',
			what: 'Craft of the Atlas rebuilt from their sources, to turn, take apart and follow',
			made: 'Built in code from published measurements and photographs, and drawn with Three.js'
		},
		figures: {
			name: 'Interactive figures',
			what: 'Figures a reader can move through, each value held to its source',
			made: 'Drawn by the page in code from the values and sources each figure names'
		},
		modelRenders: {
			name: 'Still pictures of the craft models',
			what: 'A machine of the Atlas rebuilt from its sources, part by part',
			made: 'Drawn in code by the Model view, with Three.js, and captured'
		},
		renders: {
			name: 'Still picture of the Globe',
			what: 'The base map with one day’s measurements drawn over it, shown with its providers’ credits',
			made: 'Drawn by the Globe’s own engine, CesiumJS, and captured by a script'
		},
		illustrations: {
			name: (n: number) => count(n, 'illustration', 'illustrations'),
			what: 'Species plates, diagrams, scale silhouettes, story drawings and the stand-in for each kind of entry',
			made: 'Generated with an image model from written briefs and checked against reference photographs or descriptions'
		},
		photographs: {
			name: 'Our own photographs',
			what: 'Photographs taken by the person who makes Bathys'
		},
		font: {
			what: 'Typeface',
			made: 'SIL Open Font License 1.1; self-hosted'
		},
		code: {
			name: 'This site',
			what: 'Pages built with SvelteKit and Svelte',
			made: 'MIT licence'
		}
	}
} as const;
