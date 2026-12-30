import { describe, expect, it, vi } from 'vitest';
import { carryLens } from './lens-address.ts';

describe('the Lens in a page’s address', () => {
	const address = new URL('https://example.org/anywhere?lens=on');

	it('moves a page of the site to it', () => {
		const move = vi.fn();
		carryLens('/about', address, move);

		expect(move).toHaveBeenCalledWith(address);
	});

	// The not-found page is no route: the router refuses a move to its address and says so loudly.
	it('leaves the address of a page that has no route', () => {
		const move = vi.fn();
		carryLens(null, address, move);

		expect(move).not.toHaveBeenCalled();
	});
});
