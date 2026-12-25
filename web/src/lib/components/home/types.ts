import type { Kind } from '#lib/components/ui/Chip.svelte';

export interface Suggestion {
	kind: Kind;
	href: string;
	label: string;
}

export interface Piece {
	label: string;
	title: string;
	// Set in italics after the title, as a species' scientific name is.
	latin?: string;
	meta: string;
	// The page it leads to; a page not built yet leaves the row as text.
	path: string;
}

export interface Way {
	path: string;
	name: string;
	// Absent where there is nothing to count yet.
	count?: string;
}

export interface HomeView {
	suggestions: Suggestion[];
	pieces: Piece[];
	ways: Way[];
}
