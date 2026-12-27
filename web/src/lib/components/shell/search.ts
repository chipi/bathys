// How a page opens the search dialog that the layout holds.
export const SEARCH = Symbol('search');

export interface SearchSwitch {
	open: () => void;
}
