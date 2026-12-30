import { listView } from '#lib/server/lists.ts';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = () => listView('watching');
