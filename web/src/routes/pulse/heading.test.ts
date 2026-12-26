import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Page from './+page.svelte';

// A server render runs no navigation hook: this one reads the address as the browser's does.
vi.mock('$app/navigation', () => ({ afterNavigate: (read: () => void) => read() }));

afterEach(() => vi.unstubAllGlobals());

function heading(search: string) {
	vi.stubGlobal('location', { search });
	return /<h2 id="map-h"[^>]*>(.*?)<\/h2>/s.exec(render(Page).body)![1];
}

describe('the heading over the chart', () => {
	it('follows the chosen series', () => {
		expect(heading('')).toBe('Sea surface anomaly');
		expect(heading('?series=sst')).toBe('Sea surface temperature');
	});
});
