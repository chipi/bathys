// The build's own pages only: nothing here runs on a server.
import type { Handle } from '@sveltejs/kit/hooks';
import { early } from '#lib/server/early.ts';

// What a page needs early stands at the head's start: after the scripts' preloads it would wait in
// line behind all of them.
export const handle: Handle = ({ event, resolve }) =>
	event.route.id === '/pulse'
		? resolve(event, {
				transformPageChunk: ({ html }) =>
					html.replace('<meta charset="utf-8" />', (first) => first + early())
			})
		: resolve(event);
