import { pair } from '#roots';

export const prerender = true;

// The two commits the site was built from; route 17 reports the content's.
export function GET() {
	return Response.json(pair());
}
