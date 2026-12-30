import type { Group } from '#lib/search/types.ts';

const results = (n: number) => `${n} ${n === 1 ? 'result' : 'results'}`;

export const search = {
	name: 'Search Bathys',
	placeholder: 'A place, a species, a ship, an expedition, a source',
	escape: 'Esc',
	close: 'Close search',
	results: 'Results',
	groups: {
		place: 'Places',
		journey: 'Journeys',
		species: 'Species',
		asset: 'Ships and machines',
		mission: 'Expeditions and events',
		organization: 'Organizations',
		feature: 'Feature articles',
		story: 'Stories',
		science: 'Science',
		term: 'Glossary',
		page: 'Pages'
	} satisfies Record<Group, string>,
	more: (n: number, group: string) => `${n} more in ${group}`,
	hint: 'Try Lucky Strike, hammerhead, Nautilus, heatwave, GEBCO.',
	nothing: (query: string) => `Nothing matches "${query}".`,
	loading: 'Loading search…',
	searching: 'Still searching the text…',
	unavailable: 'Search is unavailable.',
	namesOnly: 'Only names were searched: the text could not be loaded.',
	retry: 'Try again',
	keys: '↑↓ to move, Enter to open.',
	found: results
} as const;
