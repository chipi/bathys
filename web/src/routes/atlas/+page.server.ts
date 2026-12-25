import { KINDS } from '#lib/components/atlas/kinds.ts';
import { listEntries } from '#lib/server/catalogue.ts';
import { atlas } from '#lib/strings/index.ts';
import type { PageServerLoad } from './$types';
import { journeys, placesByDepth } from './views.server.ts';

export const prerender = true;

export const load: PageServerLoad = () => ({
	kinds: KINDS.map(({ url, folder, chip }) => ({
		url,
		chip,
		name: atlas.kinds[url].name,
		count: listEntries(folder).length
	})),
	journeys: journeys(),
	...placesByDepth()
});
