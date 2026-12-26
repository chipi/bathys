import { catalogueAddress } from '#lib/components/atlas/kinds.ts';
import { served } from '#lib/components/atlas/routes.ts';
import { articleAddress, storyAddress } from '#lib/address.ts';
import { content } from '#lib/server/content.ts';
import { single } from '#lib/server/files.ts';
import { stories } from '#lib/server/editorial.ts';
import { manifests, publishedArticles, type Page } from '#lib/server/manifests.ts';
import { atlas, data as words } from '#lib/strings/index.ts';
import { readFileSync } from 'node:fs';
import type { PageServerLoad } from './$types';

export const prerender = true;

const text = words.colophon;

interface Item {
	name: string;
	what: string;
	made: string;
	on: Page[];
}

const item = (
	{ name, what, made }: { name: string; what: string; made: string },
	on: Page[] = []
): Item => ({ name, what, made, on });

function charted(): Page[] {
	return stories()
		.filter((story) =>
			story.chapters.some(({ exhibit }) => exhibit?.type === 'bars' || exhibit?.type === 'line')
		)
		.map((story) => ({ title: story.title, href: served(storyAddress(story.id)) }));
}

function diagrammed(): Page[] {
	return publishedArticles()
		.filter(
			(article) =>
				article.state === 'full' &&
				article.parts?.some(({ fig }) => fig === 'year' || fig === 'below')
		)
		.map(({ id, section, title }) => ({ title, href: served(articleAddress(section, id)) }));
}

// Some drawings stand in pictures.json too, under the entry's id: the file says it is a drawing.
function illustrations(): Item[] {
	const records = single<Record<string, { file: string }>>('graphics') ?? {};
	const files = new Set(Object.values(records).map((record) => record.file));
	const drawn = manifests().shown.filter((shown) => files.has(shown.record.file));
	if (!drawn.length) return [];
	const on = new Map(drawn.flatMap((shown) => shown.usedOn.map((page) => [page.href, page])));
	const { what, made, name } = text.illustrations;
	const count = new Set(drawn.map((shown) => shown.record.file)).size;
	return [item({ name: name(count), what, made }, [...on.values()])];
}

function photographs(): Item[] {
	const shown = manifests().shown.filter(
		({ record }) => 'licence_id' in record && record.licence_id === 'all-rights-reserved'
	);
	if (!shown.length) return [];
	const on = new Map(shown.flatMap((one) => one.usedOn.map((page) => [page.href, page])));
	return [item({ ...text.photographs, made: words.ownPhotographs }, [...on.values()])];
}

// The faces the site serves, read from the stylesheet that declares them.
function typefaces(): string[] {
	const css = readFileSync('src/lib/styles/00-fonts.css', 'utf8');
	return [...new Set([...css.matchAll(/font-family:\s*'([^']+)'/g)].map((found) => found[1]))];
}

export const load: PageServerLoad = () => {
	const charts = charted();
	const diagrams = diagrammed();
	const assets = content().kinds.get('asset')?.size;
	const sections = [
		{
			id: 'profiles-and-charts',
			name: text.sections.charts,
			items: charts.length ? [item(text.charts, charts)] : []
		},
		{
			id: 'diagrams',
			name: text.sections.diagrams,
			items: [
				...(diagrams.length ? [item(text.diagrams, diagrams)] : []),
				...(assets
					? [
							item(text.depth, [
								{ title: atlas.kinds.asset.name, href: served(catalogueAddress('asset')) }
							])
						]
					: [])
			]
		},
		{
			id: 'generated-illustrations',
			name: text.sections.illustrations,
			items: illustrations()
		},
		{ id: 'photographs', name: text.sections.photographs, items: photographs() },
		{ id: 'writing', name: text.sections.writing, items: [item(text.writing)] },
		{
			id: 'fonts',
			name: text.sections.fonts,
			items: typefaces().map((name) => item({ name, ...text.font }))
		},
		{ id: 'code', name: text.sections.code, items: [item(text.code)] }
	];
	return { sections: sections.filter((section) => section.items.length) };
};
