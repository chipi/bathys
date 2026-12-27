import { formerAnchors, landingLinks, scienceTree } from './views.server.ts';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = () => ({
	...landingLinks(),
	// No record holds an introduction yet; the landing then keeps its one line.
	intro: null as string[] | null,
	tree: scienceTree(),
	former: formerAnchors()
});
