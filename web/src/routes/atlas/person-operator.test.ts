import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import EntryCard from '#lib/components/atlas/EntryCard.svelte';
import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
import { catalogueCards, entryView } from './views.server';
import { all, first } from '../../../tests/body';

vi.mock('$app/env', () => ({ building: true }));

interface File {
	id: string;
	person_operators?: { person: string }[];
}

describe('a person who operated', () => {
	const found = (['asset', 'mission'] as const).flatMap((kind) =>
		all<File>(kind)
			.filter((file) => file.person_operators)
			.map((file) => ({ kind, file }))
	);

	it('is named on the card and in the panel, with no link and no register row', () => {
		first('entry operated by a person', found);
		for (const { kind, file } of found) {
			const names = file.person_operators!.map((operator) => operator.person).join(', ');
			const card = catalogueCards(kind).find((one) => one.id === file.id)!;
			const view = entryView(kind, file.id);
			const panel = render(EntryPanel, {
				props: { entry: view.entry, links: view.links, pictures: view.pictures, closeHref: '/' }
			}).body;

			expect(render(EntryCard, { props: { card } }).body).toContain(
				`<span class="cat-org">${names}</span>`
			);
			expect(panel).toContain(`<span class="cat-org">${names}</span>`);
			expect(panel).not.toContain('cp-orglink');
			expect(catalogueCards('organization').map((one) => one.name)).not.toContain(names);
		}
	});
});
