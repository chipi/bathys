// What is not finished is marked one way, "TODO · category: action" (UXS-003); and the three design
// changes that came with it: a short source name, a Lens switch in a panel, a readable label colour.
import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
import Section from '#lib/components/science/Section.svelte';
import LiveFigure from '#lib/components/ui/LiveFigure.svelte';
import { entryView } from '../src/routes/atlas/views.server';
import { sectionView } from '../src/routes/science/views.server';
import { load as library } from '../src/routes/library/+page.server';
import LibraryPage from '../src/routes/library/+page.svelte';
import { load as storyLoad } from '../src/routes/stories/[id]/+page.server';
import StoryPage from '../src/routes/stories/[id]/+page.svelte';
import { sst, today } from './fixtures/ocean.ts';
import { fixtureContent, removeCopies } from './fixtures/content-copy';

vi.mock('$app/env', () => ({ building: true }));
afterEach(() => vi.unstubAllGlobals());
// A filled gap leaves nothing to show, so the gaps are the sample's, whatever body the suite runs on.
beforeAll(() => {
	fixtureContent();
});
afterAll(removeCopies);

const text = (body: string) =>
	body
		.replace(/<[^>]*>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

const panel = (kind: 'place' | 'species', id: string, context?: Map<string, unknown>) =>
	render(EntryPanel, { props: { ...entryView(kind, id), closeHref: '/atlas' }, context }).body;

const section = () => render(Section, { props: { section: sectionView('temperature')! } }).body;

async function pages() {
	const params = { id: 'test-bare-story' };
	const story = await storyLoad({ params } as Parameters<typeof storyLoad>[0]);
	const shelf = library({} as Parameters<typeof library>[0]);
	return {
		place: panel('place', 'test-vent'),
		section: section(),
		story: render(StoryPage, { props: { data: story as never } }).body,
		library: render(LibraryPage, { props: { data: shelf as never } }).body
	};
}

const OLD = [
	'No picture yet',
	'No entry in the catalogue yet',
	'No openly licensed picture yet',
	'no check date recorded',
	'101 is being written',
	'to write<',
	'The opening picture is not made yet',
	'No entry has been written for this place yet'
];

describe('a note that something is not finished', () => {
	it('says TODO, its category and what has to be done', async () => {
		const { place, story, section: reefs } = await pages();

		expect(text(place)).toContain('TODO · picture: find a picture of Test Vent Field');
		expect(text(place)).toContain('TODO · text: write the entry for this place');
		expect(text(story)).toContain('TODO · picture: make the opening picture of this story');
		expect(text(reefs)).toContain('TODO · text: write the 101 of this section');
		expect(place).toMatch(/data-todo="picture"/);
	}, 60_000);

	it('has replaced every older phrase', async () => {
		for (const [name, body] of Object.entries(await pages())) {
			for (const phrase of OLD) expect(body, `${name}: ${phrase}`).not.toContain(phrase);
		}
	}, 60_000);

	it('is printed by no release', () => {
		vi.stubGlobal('__BATHYS_RELEASE__', true);

		expect(section()).not.toContain('TODO');
		expect(panel('place', 'test-vent')).not.toContain('TODO');
	});
});

describe('a science section with no 101', () => {
	it('keeps the heading and its note while the content is being written', () => {
		const body = section();

		expect(body).toContain('sci-101');
		expect(text(body)).toContain('Test Temperature, the first lesson');
		expect(text(body)).toContain('TODO · text: write the 101 of this section');
	});

	it('has no box and no heading in a release', () => {
		vi.stubGlobal('__BATHYS_RELEASE__', true);
		const body = section();

		expect(body).not.toContain('sci-101');
		expect(body).not.toContain('the first lesson');
		expect(body).toContain('Test Temperature');
	});
});

describe('a live figure', () => {
	const body = () =>
		render(LiveFigure, {
			props: {
				phase: 'answered',
				label: 'Sea',
				figure: sst,
				evidence: today.evidence
			}
		}).body;

	it('shows the short name of its dataset and its day, with the citation in the drawer', () => {
		const [main, drawer] = body().split(/<div[^>]*popover="auto"/);

		expect(text(main)).toContain('10 Mar 1999 · NOAA OISST v2.1');
		expect(text(main)).not.toContain('TEST DATA');
		expect(main).toMatch(/<button[^>]*popovertarget[^>]*>NOAA OISST v2\.1<\/button>/);
		expect(text(drawer)).toContain('TEST DATA: made up for a test');
		expect(text(drawer)).toContain('Licence: none: test data');
	});
});

describe('the head of an entry panel', () => {
	it('carries the Lens switch, with the state of the bar', () => {
		for (const on of [false, true]) {
			const lens = new Map([['lens', { on, toggle: () => {} }]]);
			const head = panel('place', 'test-vent', lens).split('class="cp-tabs"')[0];

			expect(head).toMatch(new RegExp(`class="lens-btn[^>]*aria-pressed="${on}"`));
		}
	});
});

describe('text in the highlight colour on the cream of a feature article', () => {
	const luminance = (hex: string) =>
		[1, 3, 5]
			.map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
			.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
			.reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
	const css = (name: string) => readFileSync(`src/lib/styles/${name}.css`, 'utf8');
	const token = (sheet: string, name: string) =>
		sheet.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6});`))?.[1];

	it('reads at 4.5 to 1 or better on both cream grounds', () => {
		const ink = token(css('30-lumen'), '--hl-ink');

		expect(ink).toBeDefined();
		for (const ground of ['--paper', '--paper-2']) {
			const paper = token(css('70-feature'), ground)!;
			const ratio = (luminance(paper) + 0.05) / (luminance(ink!) + 0.05);
			expect(ratio, ground).toBeGreaterThanOrEqual(4.5);
		}
	});

	it('is that token wherever the amber was used for text', () => {
		expect(css('70-feature')).not.toMatch(/(?<![-\w])color: var\(--hl\);/);
	});
});
