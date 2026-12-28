// An entry and a science article may each name the other: the panel lists the article once.

import { describe, expect, it, vi } from 'vitest';
import { all, first } from '../../../tests/body';
import { entryView } from './views.server';

vi.mock('$app/env', () => ({ building: true }));

interface Record {
	id: string;
	relations?: { to_kind: string; to_id: string }[];
}

const kinds = ['place', 'species', 'asset', 'mission', 'organization'] as const;

const entries = kinds.flatMap((kind) => all<Record>(kind).map((record) => ({ ...record, kind })));

describe('the links of an entry panel', () => {
	it('lists no page twice in one group', () => {
		const twice = entries.flatMap(({ kind, id }) =>
			entryView(kind, id).links.flatMap(({ items }) =>
				items
					.map((item) => item.href)
					.filter((href, at, hrefs) => href && hrefs.indexOf(href) !== at)
					.map((href) => `${kind}/${id}: ${href}`)
			)
		);

		expect(twice).toEqual([]);
	});

	it('has a case to hold: an entry and a science article that name each other', () => {
		const articles = all<Record>('science-article');

		expect(
			first('entry and science article that name each other', entries, (entry) =>
				(entry.relations ?? []).some(
					(out) =>
						out.to_kind === 'science-article' &&
						articles
							.find((article) => article.id === out.to_id)
							?.relations?.some((back) => back.to_kind === entry.kind && back.to_id === entry.id)
				)
			)
		).toBeDefined();
	});
});
