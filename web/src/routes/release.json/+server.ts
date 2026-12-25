import { json } from '@sveltejs/kit';
import { content } from '$lib/server/content';

export const prerender = true;

// The commit the site was built from, to compare with route 17.
export function GET() {
	return json({ commit: content().commit });
}
