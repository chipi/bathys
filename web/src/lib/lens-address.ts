/** Writes the Lens into a page's address, where the page has a route to be written for. */
export function carryLens(route: string | null, address: URL, move: (to: URL) => void): void {
	if (route !== null) move(address);
}
