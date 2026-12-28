import { rmSync } from 'node:fs';
import { join } from 'node:path';
import type { ComponentProps } from 'svelte';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it } from 'vitest';
import Landing from '#lib/components/science/Landing.svelte';
import { science as words } from '#lib/strings/index.ts';
import { edit, fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';
import { load } from './+page.server';

afterEach(removeCopies);

async function landing() {
	const data = (await load({} as Parameters<typeof load>[0])) as ComponentProps<typeof Landing>;
	return { intro: data.intro, html: render(Landing, { props: data }).body };
}

const paragraphs = (html: string) =>
	[...html.matchAll(/<p class="intro[^"]*">([^<]*)<\/p>/g)].map((m) => m[1]);

describe('the introduction on the landing', () => {
	it('shows each paragraph of the reviewed record, in place of the one line', async () => {
		const root = fixtureContent();
		edit(root, 'science.json', (record) => {
			Object.assign(record, { intro: ['First made-up paragraph.', 'Second one.'] });
		});

		const { html } = await landing();

		expect(paragraphs(html)).toEqual(['First made-up paragraph.', 'Second one.']);
		expect(html).not.toContain(words.line);
	});

	it('shows none of a record without a review', async () => {
		const root = fixtureContent();
		edit(root, 'science.json', (record) => {
			Object.assign(record, { reviewed: false });
		});

		const { intro, html } = await landing();

		expect(intro).toBeNull();
		expect(paragraphs(html)).toEqual([]);
		expect(html).toContain(words.line);
	});

	it('keeps its one line where there is no record', async () => {
		const root = fixtureContent();
		rmSync(join(root, 'science.json'));

		const { intro, html } = await landing();

		expect(intro).toBeNull();
		expect(paragraphs(html)).toEqual([]);
		expect(html).toContain(words.line);
	});
});
