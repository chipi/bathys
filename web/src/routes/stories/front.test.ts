// The front page of Stories as an issue: a lead, the other stories by their questions, the newest
// feature articles by their pictures.
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import FeatureCard from '#lib/components/feature/FeatureCard.svelte';
import StoryRow from '#lib/components/stories/StoryRow.svelte';
import { minutes } from '#lib/server/reading.ts';
import { stories as words } from '#lib/strings/index.ts';
import IndexPage from './+page.svelte';
import { index } from './views.server';
import { all, read } from '../../../tests/body';

vi.mock('$app/env', () => ({ building: true }));

interface Story {
	id: string;
	beside?: number;
	published: string;
	chapters: { verdicts?: { word: string }[] }[];
}
interface Feature {
	id: string;
	reviewed?: { on: string } | false;
}

const order = read<{
	lead_story: string;
	collections: { stories: string[] }[];
}>('order');
const files = all<Story>('story');
const features = all<Feature>('feature-article');

type Data = Parameters<typeof render<typeof IndexPage>>[1];

const data = () => index();
const html = () =>
	render(IndexPage, { props: { data: data() } } as unknown as Data).body.replace(/<!--.*?-->/g, '');
const articles = (page: string) =>
	[...page.matchAll(/<article\b.*?<\/article>/gs)].map((found) => found[0]);

afterEach(() => vi.unstubAllEnvs());

describe('reading time', () => {
	const said = (n: number) => Array(n).fill('word').join(' ');

	it('counts 200 words a minute, rounded up', () => {
		expect([200, 201, 400].map((n) => minutes([said(n)]))).toEqual([1, 2, 2]);
	});

	it('counts the words of a link and not its address, and no evidence marker', () => {
		expect(minutes([`${said(198)} [two words](place:somewhere){ev:a-note}`])).toBe(1);
	});
});

const cards = () => {
	const { lead, beside, rows } = data();
	return [...(lead ? [lead] : []), ...beside, ...rows.flatMap((row) => row.stories)];
};

describe('the front page of Stories', () => {
	it('opens with the lead and those that stand beside it, then every story once', () => {
		const linked = [...html().matchAll(/href="\/stories\/([a-z0-9-]+)"/g)].map((found) => found[1]);
		const named = files
			.filter((story) => story.beside)
			.sort((a, b) => a.beside! - b.beside!)
			.map((story) => story.id);
		const opening = [order.lead_story, ...named];

		expect(linked.slice(0, opening.length)).toEqual(opening);
		expect([...linked].sort()).toEqual(files.map((story) => story.id).sort());
		expect(articles(html())[0]).toContain(`href="/stories/${order.lead_story}"`);
	});

	it('counts the stories in words, and leads to all the feature articles', () => {
		expect(html()).toContain(words.heading(files.length));
		expect(data().total).toBe(features.length);
		expect(html()).toContain(words.allFeatures(features.length));
		expect(html()).toMatch(/<a[^>]*href="\/atlas\/articles"/);
	});

	it('gives the lead and each listed story its reading time and the tally of its verdicts', () => {
		const page = html();
		expect(page).toContain(words.minutes(data().lead!.minutes));
		for (const card of cards()) {
			const file = files.find((story) => `/stories/${story.id}` === card.href)!;
			const verdicts = file.chapters.flatMap((chapter) => chapter.verdicts ?? []);
			expect(card.tally.reduce((sum, one) => sum + one.count, 0)).toBe(verdicts.length);
		}
		const listed = data().rows.filter((row) => row.shape === 'list');
		for (const card of [data().lead!, ...listed.flatMap((row) => row.stories)]) {
			for (const { word, count } of card.tally) expect(page).toContain(words.tally(word, count));
		}
	});

	it('draws no empty picture box and no picture without a file', () => {
		const images = html().match(/<img\b[^>]*>/g) ?? [];
		for (const image of images) expect(image).toMatch(/ src="[^"]+"/);
		expect(html()).not.toMatch(/<figure[^>]*>\s*<\/figure>/);
	});

	it('names no story and no feature article that a release withholds', async () => {
		vi.stubEnv('BATHYS_RELEASE', '1');
		vi.resetModules();
		const route = await import('./+page.server');
		const said = JSON.stringify((route.load as () => object)());
		const withheld = [
			...all<Story & { reviewed?: unknown }>('story')
				.filter((story) => !story.reviewed)
				.map((story) => `"/stories/${story.id}"`),
			...features.filter((one) => !one.reviewed).map((one) => `"/atlas/place/${one.id}/story"`)
		];

		expect(withheld.filter((address) => said.includes(address))).toEqual([]);
		vi.resetModules();
	});
});

const credit = { author: 'A. Maker', licence: 'CC BY 4.0', href: '', from: '' };
const picture = { src: '/media/made-up.jpg', alt: 'Made up', credit, own: false };

describe('a story row', () => {
	const story = {
		href: '/stories/made-up',
		title: 'A made-up title',
		question: 'Why is it made up?',
		dek: 'A made-up line.',
		collection: 'Made up',
		tally: [{ word: 'Holds', count: 2 }],
		picture
	};

	it('leads with the question and carries the title under it', () => {
		const row = render(StoryRow, { props: { story } }).body;
		expect(row.indexOf(story.question)).toBeLessThan(row.indexOf(story.title));
		expect(row).toContain(credit.author);
		expect(row).toContain(words.tally('Holds', 2));
	});

	it('gives its text the width where there is no picture: no box, no icon', () => {
		const row = render(StoryRow, { props: { story: { ...story, picture: undefined } } }).body;
		expect(row).not.toMatch(/<(img|figure|svg)\b/);
	});
});

describe('a count in words', () => {
	it('says the number as a heading says it', () => {
		expect([1, 8, 17, 20, 23, 100].map((n) => words.heading(n))).toEqual([
			'One question',
			'Eight questions',
			'Seventeen questions',
			'Twenty questions',
			'Twenty-three questions',
			'100 questions'
		]);
	});
});

describe('a feature card', () => {
	const card = {
		href: '/atlas/place/made-up/story',
		title: 'A made-up article',
		kicker: 'Made · Up',
		dek: 'A made-up line.',
		minutes: 3,
		picture
	};

	it('has its picture, its credit and its title as the link', () => {
		const drawn = render(FeatureCard, { props: { card } }).body;
		expect(drawn).toMatch(/<img[^>]* src="\/media\/made-up.jpg"/);
		expect(drawn).toContain(credit.author);
		expect(drawn).toMatch(
			/<a[^>]*href="\/atlas\/place\/made-up\/story"[^>]*>\s*(<!--.*?-->)*A made/
		);
	});

	it('without a picture holds its kicker and title in the block', () => {
		const drawn = render(FeatureCard, {
			props: { card: { ...card, picture: undefined } }
		}).body.replace(/<!--.*?-->/g, '');
		expect(drawn).not.toContain('<img');
		const block = drawn.match(/<div class="block[^>]*>(.*?)<\/div>/s)![1];
		expect(block).toContain(card.kicker);
		expect(block).toContain(card.title);
		expect(block).not.toContain(card.dek);
	});
});
