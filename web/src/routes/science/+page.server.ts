import { formerAnchors, glossaryLetters, sectionCards } from './views.server.ts';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = () => ({
	sections: sectionCards(),
	glossary: glossaryLetters(),
	former: formerAnchors()
});
