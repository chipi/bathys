import { listEntries } from '#lib/server/catalogue.ts';

// The one shell names whichever place an event was found at.
export function load() {
	return {
		places: Object.fromEntries(listEntries('place').map(({ id, name }) => [id, name]))
	};
}
