import { content } from '#lib/server/content.ts';

export const prerender = true;

// The commit the site was built from, to compare with route 17.
export function GET() {
	return Response.json({ commit: content().commit });
}
