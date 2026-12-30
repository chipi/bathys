import { catalogueAddress } from '#lib/components/atlas/kinds.ts';
import { isDrawn } from '#lib/components/science/types.ts';
import { served } from '#lib/components/atlas/routes.ts';
import { articleAddress, figureAddress, modelAddress, storyAddress } from '#lib/address.ts';
import { contactOf, type Contact } from '#lib/contact.ts';
import { content } from '#lib/server/content.ts';
import { ILLUSTRATIONS, sourceOf } from '#lib/server/credit-groups.ts';
import { inOneRead, single } from '#lib/server/files.ts';
import { PROVIDERS_TERMS } from '#lib/server/media.ts';
import { stories } from '#lib/server/editorial.ts';
import { publishedFigures } from '#lib/server/interactive.ts';
import { publishedModels } from '#lib/server/models.ts';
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
	link?: Contact;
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
		.filter((article) => article.state === 'full' && article.parts?.some(({ fig }) => isDrawn(fig)))
		.map(({ id, section, title }) => ({ title, href: served(articleAddress(section, id)) }));
}

// Some drawings stand in pictures.json too, under the entry's id: the file says it is a drawing.
function illustrations(): Item[] {
	const records = single<Record<string, { file: string }>>('graphics') ?? {};
	const files = new Set(Object.values(records).map((record) => record.file));
	const drawn = manifests().shown.filter(
		(shown) => files.has(shown.record.file) && sourceOf(shown).id === ILLUSTRATIONS
	);
	if (!drawn.length) return [];
	const on = new Map(drawn.flatMap((shown) => shown.usedOn.map((page) => [page.href, page])));
	const { what, made, name } = text.illustrations;
	return [item({ name: name(drawn.length), what, made }, [...on.values()])];
}

// The pages that show a picture held under one licence id, or nothing.
function under(licence: string, about: Parameters<typeof item>[0]): Item[] {
	const shown = manifests().shown.filter(
		({ record }) => 'licence_id' in record && record.licence_id === licence
	);
	if (!shown.length) return [];
	const on = new Map(shown.flatMap((one) => one.usedOn.map((page) => [page.href, page])));
	return [item(about, [...on.values()])];
}

// The maps drawn from data, which are no generated illustrations.
function maps(): Item[] {
	const shown = manifests().shown.filter(({ record }) => 'map' in record);
	if (!shown.length) return [];
	const on = new Map(shown.flatMap((one) => one.usedOn.map((page) => [page.href, page])));
	return [item(text.maps, [...on.values()])];
}

// The charts drawn from measured records, stored as pictures.
function dataCharts(): Item[] {
	const shown = manifests().shown.filter(({ record }) => 'chart' in record);
	if (!shown.length) return [];
	const on = new Map(shown.flatMap((one) => one.usedOn.map((page) => [page.href, page])));
	return [item(text.dataCharts, [...on.values()])];
}

// The craft that have a model, on their model pages.
function models(): Item[] {
	const on = publishedModels().map((model) => ({
		title: model.full_name,
		href: served(modelAddress(model.id))
	}));
	return on.length ? [item(text.models, on)] : [];
}

// The figures a reader moves through, each on its own page.
function figures(): Item[] {
	const on = publishedFigures().map((figure) => ({
		title: figure.title,
		href: served(figureAddress(figure.id))
	}));
	return on.length ? [item(text.figures, on)] : [];
}

// The stills of the craft models, on the pages that show them.
function modelRenders(): Item[] {
	const shown = manifests().shown.filter((one) => one.still);
	if (!shown.length) return [];
	const on = new Map(shown.flatMap((one) => one.usedOn.map((page) => [page.href, page])));
	return [item(text.modelRenders, [...on.values()])];
}

// The faces the site serves, read from the stylesheet that declares them. A face with no file of its
// own is a stand-in cut from a system font, not a typeface of ours.
function typefaces(): string[] {
	const css = readFileSync('src/lib/styles/00-fonts.css', 'utf8');
	const served = [...css.matchAll(/@font-face\s*\{[^}]*\}/g)].filter(([face]) =>
		face.includes('url(')
	);
	return [...new Set(served.map(([face]) => face.match(/font-family:\s*'([^']+)'/)![1]))];
}

function contactItem(): Item {
	const { name, what, write, coming } = text.contact;
	const found = contactOf(__BATHYS_CONTACT__);
	return found
		? { ...item({ name, what, made: write }), link: found }
		: item({ name, what, made: coming });
}

const page = () => {
	const charts = charted();
	const drawnCharts = dataCharts();
	const diagrams = diagrammed();
	const assets = content().kinds.get('asset')?.size;
	const sections = [
		{
			id: 'profiles-and-charts',
			name: text.sections.charts,
			items: [...(charts.length ? [item(text.charts, charts)] : []), ...drawnCharts]
		},
		{
			id: 'diagrams',
			name: text.sections.diagrams,
			items: [
				...(diagrams.length ? [item(text.diagrams, diagrams)] : []),
				...figures(),
				...(assets
					? [
							item(text.depth, [
								{ title: atlas.kinds.asset.name, href: served(catalogueAddress('asset')) }
							])
						]
					: [])
			]
		},
		{ id: 'maps', name: text.sections.maps, items: maps() },
		{
			id: 'generated-illustrations',
			name: text.sections.illustrations,
			items: illustrations()
		},
		{
			id: 'renders',
			name: text.sections.renders,
			items: [...under(PROVIDERS_TERMS, text.renders), ...models(), ...modelRenders()]
		},
		{
			id: 'photographs',
			name: text.sections.photographs,
			items: under('all-rights-reserved', { ...text.photographs, made: words.ownPhotographs })
		},
		{ id: 'writing', name: text.sections.writing, items: [item(text.writing)] },
		{
			id: 'fonts',
			name: text.sections.fonts,
			items: typefaces().map((name) => item({ name, ...text.font }))
		},
		{ id: 'code', name: text.sections.code, items: [item(text.code)] },
		{ id: 'contact', name: text.sections.contact, items: [contactItem()] }
	];
	return { sections: sections.filter((section) => section.items.length) };
};

export const load: PageServerLoad = () => inOneRead(page);
