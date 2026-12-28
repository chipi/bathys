import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Article from '#lib/components/feature/Article.svelte';
import { getEntry } from '#lib/server/catalogue.ts';
import { featureArticle, featureArticles } from '#lib/server/editorial.ts';
import { articleView, type FeaturePlace } from './view.server';
import { all, first, read } from '../../../../../../tests/body';

vi.mock('$app/env', () => ({ building: true }));

const SOME = featureArticles()[0].id;
const mission = first('mission', all<{ id: string }>('mission')).id;
const [drawing, { file }] = first(
	'graphic with a file',
	Object.entries(read<Record<string, { file?: string }>>('graphics')),
	([, record]) => record.file
) as [string, { file: string }];

const LINK = `[the visible words](mission:${mission})`;
const ANCHOR = `<a href="/atlas/mission/${mission}">the visible words</a>`;

const view = (body: object[]) =>
	articleView({ ...featureArticle(SOME)!, body } as never, getEntry('place', SOME) as FeaturePlace);

const html = (body: object[]) =>
	render(Article, { props: { view: view(body) } }).body.replace(/<!--.*?-->/gs, '');

afterEach(() => vi.unstubAllEnvs());

describe('a link in the text of a feature article', () => {
	it('is an anchor on its words in a paragraph and a quotation', () => {
		const page = html([
			{ type: 'p', text: `Before ${LINK}, after.` },
			{ type: 'quote', text: `Said of ${LINK}.`, who: 'A made-up diver' }
		]);
		expect(page).toContain(`Before ${ANCHOR}, after.`);
		expect(page).toContain(`“Said of ${ANCHOR}.”`);
		expect(page).not.toContain('](');
	});

	it('is an anchor in a caption and a margin note, and words in the text of the picture', () => {
		const root = mkdtempSync(join(tmpdir(), 'feature-links-'));
		mkdirSync(dirname(join(root, file)), { recursive: true });
		writeFileSync(join(root, file), '');
		vi.stubEnv('BATHYS_MEDIA_DIR', root);
		const caption = `Under ${LINK}.`;
		const page = html([
			{ type: 'fig', picture: drawing, caption },
			{ type: 'afig', picture: drawing, caption, labels: [[30, 40, 'Head', `By ${LINK}.`, 'l']] }
		]);
		expect(page.split(`Under ${ANCHOR}.`)).toHaveLength(3);
		expect(page).toContain(`By ${ANCHOR}.`);
		expect(page).toContain('alt="Under the visible words."');
		expect(page).not.toContain('](');
		rmSync(root, { recursive: true });
	});

	it('stops the build when no record answers it', () => {
		expect(() => view([{ type: 'p', text: '[x](mission:no-such-mission)' }])).toThrow(
			'no record for mission:no-such-mission'
		);
	});

	it('stops the build at an evidence marker, which has no note here', () => {
		expect(() => view([{ type: 'p', text: 'Counted.{ev:count}' }])).toThrow('{ev:count}');
	});
});
