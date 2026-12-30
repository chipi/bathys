import { picture } from '#lib/server/media.ts';

// The relief of each pole and the mask of its sea, where the body this build runs on holds them.
export function load() {
	const of = (pole: string) => ({
		relief: picture(`pulse-ice-relief-${pole}`)?.src ?? null,
		sea: picture(`pulse-ice-sea-${pole}`)?.src ?? null
	});
	return { pictures: { N: of('north'), S: of('south') } };
}
