import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
import { all } from '../../../tests/body';
import { entryView } from './views.server';

vi.mock('$app/env', () => ({ building: true }));

// An entry page's figure stands directly under the entry's name, so it is one level below it.
describe("the heading of an entry's figure", () => {
	const card = { href: '/f', title: 'A figure', line: 'A line.', still: { alt: '' } };
	const view = entryView('mission', all<{ id: string }>('mission')[0].id);
	const shown = (headingLevel: 1 | 2) =>
		render(EntryPanel, {
			props: {
				...view,
				entry: { ...view.entry, figure: card },
				headingLevel
			} as Parameters<typeof render<typeof EntryPanel>>[1]['props']
		}).body;

	it('follows the level of the name', () => {
		expect(shown(1)).toMatch(/<h3[^>]*aria-level="2"[^>]*>A figure/);
		expect(shown(2)).toMatch(/<h3[^>]*aria-level="3"[^>]*>A figure/);
	});
});
