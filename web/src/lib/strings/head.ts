import { shell } from './shell.ts';

export const head = {
	site: 'Bathys',
	suffix: ' · Bathys',
	// A page with no words of its own to describe it gets the site's line.
	line: shell.footer.line,
	cardAlt: 'Bathys: the ocean from the surface to the seabed'
} as const;
