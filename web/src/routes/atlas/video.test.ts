import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
import { atlas } from '#lib/strings/atlas.ts';
import { edit, fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';

vi.mock('$app/env', () => ({ building: false }));
afterEach(() => {
	removeCopies();
	vi.resetModules();
});

const HOST = 'video.example.org';
const video = {
	title: 'Un essai inventé',
	credit: 'A test channel',
	licence: 'Creative Commons Attribution',
	source: `https://${HOST}/watch?v=made-up`,
	date: '2021-07-17',
	length_s: 165
};

// The panel of the sample's submersible, with its picture files and this video.
async function panel(more: object = {}, pictures: string[] = []) {
	const root = fixtureContent();
	const media = join(root, '_media');
	for (const name of ['pictures', 'graphics']) {
		const records = JSON.parse(readFileSync(join(root, `${name}.json`), 'utf8'));
		for (const { file } of Object.values(records) as { file: string }[]) {
			mkdirSync(dirname(join(media, file)), { recursive: true });
			writeFileSync(join(media, file), '');
		}
	}
	vi.stubEnv('BATHYS_MEDIA_DIR', media);
	edit(root, 'asset/test-sub.json', (entry) =>
		Object.assign(entry, { videos: [{ ...video, ...more }], gallery: pictures })
	);
	const { entryView } = await import('./views.server');
	const view = entryView('asset', 'test-sub');
	const html = render(EntryPanel, {
		props: { entry: view.entry, links: view.links, pictures: view.pictures, closeHref: '/atlas' }
	}).body.replace(/<!--.*?-->/gs, '');
	return {
		view,
		html,
		gallery: html.slice(html.indexOf('id="section-pictures"')).split('</section>')[0]
	};
}

describe('a video in a gallery', () => {
	it('is a link to its own site, named for what it does, with its credit', async () => {
		const { gallery } = await panel();
		const link = gallery.match(/<a\b[^>]*>/)![0];

		expect(link).toContain(`href="${video.source}"`);
		expect(link).toContain('target="_blank"');
		expect(link).toContain('rel="noopener noreferrer external"');
		expect(link).toContain(`aria-label="${atlas.panel.watch(video.title, video.credit)}"`);
		expect(gallery).toContain('A test channel · 2 min 45 s');
		expect(gallery).toContain(
			'Un essai inventé · A test channel · 17 July 2021 · Creative Commons Attribution'
		);
	});

	it('asks nothing of another host: the address is in the link and nowhere else', async () => {
		const { html } = await panel();

		expect(html).not.toMatch(/<(iframe|video|embed|object)\b/);
		for (const [, address] of html.matchAll(/(?:src|srcset|poster)="([^"]*)"/g)) {
			expect(address).not.toContain('//');
		}
		expect(html.split(HOST)).toHaveLength(2);
	});

	it('shows the entry’s own picture, or the picture of ours it names', async () => {
		const own = await panel();
		expect(own.view.entry.video!.poster!.src).toBe(own.view.pictures[0].src);

		const named = await panel({ poster: 'draw-test-sub' });
		expect(named.view.entry.video!.poster!.src).toContain('draw-test-sub');
	});

	it('takes one of the five places of the gallery', async () => {
		const many = [
			'reef-photo',
			'plate-fish',
			'science-test-open',
			'feature-test-open',
			'story-test-open'
		];
		const { view, gallery, html } = await panel({}, many);

		expect(view.pictures).toHaveLength(4);
		expect(gallery.match(/<button\b/g)).toHaveLength(4);
		expect(html).toMatch(/id="tab-pictures"[^>]*>\s*Pictures\s*<span class="cp-n">5</);
	});
});

describe('a video on the Credits page', () => {
	it('is listed with its channel, its licence and what it forbids, and the entry that links to it', async () => {
		fixtureContent();
		const { load } = await import('../credits/+page.server');
		type Section = {
			id: string;
			items: {
				title: string;
				author: string;
				licence: string;
				usedOn: { href: string | null }[];
			}[];
		};
		const found = (load as unknown as () => { sections: Section[] })().sections.find(
			(section) => section.id === 'videos'
		)!;

		const mission = found.items.find((item) => item.title === 'A made-up survey on film')!;
		expect(mission.author).toBe('A test channel');
		expect(mission.licence).toBe('CC BY-NC 4.0');
		expect(mission.usedOn.map((page) => page.href)).toEqual(['/atlas/mission/test-survey']);
		expect(found.items.length).toBeGreaterThan(1);
	});
});

describe('a mission with a video', () => {
	it('shows it in its gallery as an asset does', async () => {
		fixtureContent();
		const { entryView } = await import('./views.server');

		expect(entryView('mission', 'test-survey').entry.video).toMatchObject({
			href: 'https://video.example.org/watch?v=survey',
			channel: 'A test channel',
			length: '1 min 30 s'
		});
	});
});
