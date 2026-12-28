import { scienceIntro } from '#lib/server/editorial.ts';
import { formerAnchors, landingLinks, scienceTree } from './views.server.ts';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = () => ({
	...landingLinks(),
	intro: scienceIntro(),
	tree: scienceTree(),
	former: formerAnchors()
});
