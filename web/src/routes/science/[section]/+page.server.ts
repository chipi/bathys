import { error } from '@sveltejs/kit';
import { scienceSections } from '#lib/server/editorial.ts';
import { scienceTree, sectionView } from '../views.server.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => scienceSections().map((s) => ({ section: s.id }));

export const load: PageServerLoad = ({ params }) => {
	const section = sectionView(params.section);
	if (!section) error(404, 'No such science section');
	return { section, tree: scienceTree() };
};
