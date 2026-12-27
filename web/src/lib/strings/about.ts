import { data } from './data.ts';

export const SOURCE_URL = 'https://github.com/chipi/bathys';

export const about = {
	title: 'About this project · Bathys',
	line: 'A learning laboratory for the ocean, from the surface to the seabed.',
	sections: [
		{
			id: 'what',
			name: 'What Bathys is',
			paragraphs: [
				'Bathys is a place to learn the ocean: a globe over real seafloor, stories, science articles and an atlas of the places, species, vessels and expeditions that shape what we know about the sea. Think of an orrery for the ocean.'
			]
		},
		{
			id: 'why',
			name: 'Why it exists',
			paragraphs: [
				'The ocean covers most of the planet and is almost invisible to most people. Bathys sets out to change that through wonder, not alarm.'
			]
		},
		{
			id: 'numbers',
			name: 'Where the numbers come from',
			paragraphs: [
				'A measured value comes from a dataset, and a stated fact from a paper or a page that Bathys cites. Not every fact names its own source yet.',
				'Bathys is not a data service: it offers no downloads and passes on no provider’s data for others to use. Each dataset’s provider is where to get it.'
			]
		},
		{
			id: 'today',
			name: 'Where it stands',
			paragraphs: [
				'Bathys is being built. The Globe, Pulse, the stories, the Atlas, the science articles, the search and the Science Lens are here in a first form, and some of them are still partly empty.'
			]
		},
		{
			id: 'who',
			name: 'Who makes it',
			paragraphs: ['Bathys is made by one person, Marko Dragoljevic.']
		}
	],
	open: {
		id: 'open',
		name: 'Open',
		licences:
			'The code is under the MIT licence. The text and illustrations Bathys makes are under CC BY 4.0. Data, and the maps and renders made from it, such as the Globe and its still picture, keep their providers’ terms. Each picture by others keeps its own licence.',
		photographsName: 'The photographer’s own photographs:',
		photographs: data.ownPhotographs,
		source: 'Source code'
	}
} as const;

export const privacy = {
	title: 'Privacy · Bathys',
	line: 'What Bathys learns about you when you read it, and what it does not.',
	// The one sentence about something that is not built.
	later:
		'This page changes before Bathys starts to count visits or to collect faults from your browser.',
	sections: [
		{
			id: 'none',
			name: 'No accounts, no advertising',
			paragraphs: [
				'Bathys has no accounts, shows no advertising and sets no cookies.',
				'The pages do not measure your visit, and your browser sends Bathys no report when something breaks.'
			]
		},
		{
			id: 'browser',
			name: 'What your browser keeps',
			paragraphs: [
				'While a tab is open, the framework the pages are built with keeps your scroll positions in the browser’s session storage. They go when the tab closes.',
				'Apart from that and your browser’s ordinary history and cache, Bathys has your browser store nothing: no cookies and no local storage.'
			]
		},
		{
			id: 'search',
			name: 'Search',
			paragraphs: [
				'Search runs in your browser. The words you type are not sent anywhere.',
				'Your browser fetches the search index from Bathys like any other file, and then the text of the results it shows. The server can see which texts were fetched, but not what you typed.'
			]
		},
		{
			id: 'requests',
			name: 'Where the pages connect',
			paragraphs: [
				'The pages fetch their files, pictures, fonts and data from Bathys’s own address and from no other. The engine that draws the Globe comes from there too.'
			]
		},
		{
			id: 'server',
			name: 'What the server sees',
			paragraphs: [
				'Like any web server, ours sees the internet address a request comes from, what is requested and what your browser says about itself. That includes the pages you open and the parts of the map you view.'
			]
		},
		{
			id: 'outside',
			name: 'Other sites',
			paragraphs: [
				'A link that leaves Bathys opens another site, which has its own rules and may learn that you came from Bathys. Nothing is fetched from it until you follow the link.'
			]
		}
	],
	changes: 'Changes',
	dated: 'As of 26 December 2026.'
} as const;
