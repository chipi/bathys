import { error } from '@sveltejs/kit';
import { WATCH_IDS, type WatchId } from '#lib/watch/types.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => WATCH_IDS.map((id) => ({ id }));

export const load: PageServerLoad = ({ params }) => {
	if (!WATCH_IDS.includes(params.id as WatchId)) error(404, 'Nothing is watched by that name');
	return { id: params.id as WatchId };
};
