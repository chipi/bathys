// What the pages for sources and credits are drawn from: every picture and drawing the site shows,
// with where it is shown, and every source a piece cites, with the pieces that cite it.
import {
	articleAddress,
	entryAddress,
	featureAddress,
	modelAddress,
	lineUpAddress,
	modelDiveAddress,
	figureAddress,
	listAddress,
	sectionAddress,
	storyAddress
} from '#lib/address.ts';
import { plateId } from '#lib/components/atlas/groups.ts';
import { catalogueAddress, KINDS } from '#lib/components/atlas/kinds.ts';
import { served } from '#lib/components/atlas/routes.ts';
import { isDrawn } from '#lib/components/science/types.ts';
import { atlas } from '#lib/strings/atlas.ts';
import { shell } from '#lib/strings/shell.ts';
import { science } from '#lib/strings/science.ts';
import { lists as listWords } from '#lib/strings/lists.ts';
import { stories as storyWords } from '#lib/strings/stories.ts';
import { model as modelWords } from '#lib/strings/model.ts';
import { content, type Entry, type EntryKind, type Source } from './content';
import {
	featureArticles,
	firstLesson,
	ordering,
	scienceSections,
	type ScienceArticle
} from './editorial';
import { told } from '../../routes/stories/views.server';
import { files, inOneRead, single } from './files';
import { publishedModels } from './models';
import { publishedSites, siteAddress } from './sites';
import { figureOf, publishedFigures } from './interactive';
import { LIST_IDS, listSections, type ListId } from './lists';
import { graphicOf, pictureOf, STILL, type Graphic, type Picture } from './media';
import { release } from './release';

export interface Page {
	title: string;
	// Null where no route serves the piece: it is named in text.
	href: string | null;
}

export interface Shown {
	id: string;
	from: 'pictures' | 'graphics';
	own: boolean;
	record: Picture | Graphic;
	src: string | null;
	// The still or side view of a craft model: a render of ours, credited apart from the generated illustrations.
	still?: true;
	usedOn: Page[];
}

export interface Cited {
	url: string;
	label: string;
	// Null where no piece names a kind, or only the generic "source".
	kind: string | null;
	citedBy: Page[];
}

// A video an entry links to: nothing of it is on the site, and it is credited as what is shown is.
export interface Watched {
	id: string;
	title: string;
	credit: string;
	licence: string;
	licence_id?: string;
	source: string;
	non_commercial?: boolean;
	no_derivatives?: boolean;
	usedOn: Page[];
}

export interface Manifests {
	videos: Watched[];
	shown: Shown[];
	sources: Cited[];
	ownWork: Shown[];
}

type Full = Entry & {
	story?: { art?: { path: string } };
	route?: string;
	size?: unknown[];
	maps?: string[];
	videos?: (Omit<Watched, 'id' | 'usedOn'> & { poster?: string })[];
	interactive?: string;
};

// The site's own names for the pages that are no record's.
export const PAGE_NAMES = { atlas: 'Atlas', stories: storyWords.name, glossary: 'Glossary' };

// The drawing that stands in for a thing with no photograph, as the Atlas picks it.
const STAND: Record<string, string> = {
	ship: 'ship',
	hov: 'hov',
	rov: 'rov',
	auv: 'auv',
	habitat: 'habitat',
	tow: 'tow',
	exp: 'exp',
	cruise: 'exp',
	prog: 'prog'
};

const page = (title: string, address: string): Page => ({ title, href: served(address) });

function addPage(pages: Page[], next: Page) {
	if (!pages.some((p) => p.title === next.title && p.href === next.href)) pages.push(next);
}

type Lookup = 'pictures' | 'graphics';

// A page asks one record list first and the other next; `first` says which.
function uses() {
	const found = new Map<string, Shown>();
	const lists = {
		pictures: single<Record<string, Picture>>('pictures') ?? {},
		graphics: single<Record<string, Graphic>>('graphics') ?? {}
	};
	function key(id: string, first: Lookup = 'pictures'): string | undefined {
		const order: Lookup[] =
			first === 'pictures' ? ['pictures', 'graphics'] : ['graphics', 'pictures'];
		const from = order.find((name) => Object.hasOwn(lists[name], id));
		return from && `${from}:${id}`;
	}
	function use(id: string | undefined, on: Page | Page[], first?: Lookup) {
		const at = id ? key(id, first) : undefined;
		if (!at) return;
		let shown = found.get(at);
		if (!shown) {
			const from = at.split(':')[0] as Lookup;
			const { src, ...record } =
				from === 'pictures' ? pictureOf(lists.pictures[id!]) : graphicOf(lists.graphics[id!]);
			const own = from === 'graphics' || (record as Picture).own === true;
			found.set(at, (shown = { id: id!, from, own, record, src, usedOn: [] }));
		}
		for (const one of [on].flat()) addPage(shown.usedOn, one);
	}
	const videos: Watched[] = [];
	return { found, key, use, lists, videos };
}

type Uses = ReturnType<typeof uses>;

const pictureId = (kind: EntryKind, entry: Full) =>
	entry.pic ?? (kind === 'asset' ? entry.id : entry.gallery?.[0]);

function frameId(u: Uses, kind: EntryKind, entry: Full): string | undefined {
	const id = pictureId(kind, entry);
	if (id && u.key(id)) return id;
	if (kind === 'place' || kind === 'species') return undefined;
	return `kind-${STAND[entry.kind] ?? 'org'}`;
}

interface Linked {
	assets: Full[];
	aboard: Full[];
	carries: Full[];
	missions: Full[];
}

// The entries whose pictures an entry page shows because of a relation, either way round.
function linked(
	kinds: Map<string, Map<string, Entry>>,
	kind: EntryKind,
	entry: Entry
): Linked & { cards: Full[] } {
	const out: Linked = { assets: [], aboard: [], carries: [], missions: [] };
	const get = (folder: string, id: string) => kinds.get(folder)?.get(id) as Full | undefined;
	const put = (list: Full[], found: Full | undefined) => {
		if (found && !list.includes(found)) list.push(found);
	};
	for (const r of entry.relations) {
		if (kind === 'mission' && r.relation === 'used') put(out.assets, get('asset', r.to_id));
		if (r.relation === 'carried_by') put(out.aboard, get('asset', r.to_id));
	}
	for (const [from, others] of kinds) {
		for (const other of others.values()) {
			for (const r of other.relations) {
				if (r.to_kind !== kind || r.to_id !== entry.id) continue;
				if (kind === 'asset' && r.relation === 'used') put(out.missions, other);
				if (kind === 'organization' && r.relation === 'run_by') put(out.missions, other);
				if (kind === 'organization' && r.relation === 'operated_by' && from === 'asset') {
					put(out.assets, other);
				}
				if (r.relation === 'carried_by' && from === 'asset') put(out.carries, other);
			}
		}
	}
	return { ...out, cards: [...out.assets, ...out.aboard, ...out.carries] };
}

function atlasUses(u: Uses) {
	const { kinds } = content();
	for (const { url, folder } of KINDS) {
		const catalogue = page(atlas.kinds[url].name, catalogueAddress(url));
		for (const entry of (kinds.get(folder)?.values() ?? []) as Iterable<Full>) {
			const own = page(entry.name, entryAddress(url, entry.id));
			u.use(frameId(u, folder, entry), [own, catalogue]);
			for (const id of entry.maps ?? []) u.use(id, own);
			// The species catalogue opens on the plates.
			if (folder === 'species') u.use(plateId(entry.gallery), catalogue, 'graphics');

			const art = entry.story?.art?.path;
			if (art) {
				const id = art.replace(/^.*\/|\.[a-z]+$/g, '');
				if (u.lists.graphics[id]?.file === art) u.use(id, own, 'graphics');
			}

			const { cards, missions } = linked(kinds, folder, entry);
			for (const asset of cards) u.use(frameId(u, 'asset', asset), own);
			for (const mission of missions) u.use(frameId(u, 'mission', mission), own);

			// The gallery: the entry's pictures, then those of the linked assets, five at most.
			const shots = [
				pictureId(folder, entry),
				...(entry.gallery ?? []),
				...cards.map((asset) => pictureId('asset', asset))
			];
			const seen = new Set<string>();
			for (const id of shots) {
				const at = id ? u.key(id) : undefined;
				// A video takes one of the five places.
				if (!at || seen.size === (entry.videos?.length ? 4 : 5)) continue;
				seen.add(at);
				u.use(id, own);
			}
			for (const video of entry.videos ?? []) {
				u.use(video.poster, own);
				u.videos.push({ ...video, id: `${url}-${entry.id}`, usedOn: [own] });
			}
		}
	}
}

const listPage = (id: ListId): Page => page(listWords[id].name, listAddress(id));

function listUses(u: Uses) {
	for (const id of LIST_IDS) {
		for (const { entries } of listSections(id)) {
			for (const { cover } of entries) u.use(cover, listPage(id));
		}
	}
}

// A release has no page for a piece with no recorded review, so it uses nothing and cites nothing.
const features = () => featureArticles().filter((a) => !release || a.reviewed);

function featureUses(u: Uses) {
	// The Atlas index shows the reads and the category pictures that order.json chooses.
	const chosen = ordering()?.atlas;
	const front = new Set(chosen && [chosen.lead, ...chosen.follow, ...chosen.dives]);
	for (const id of Object.values(chosen?.pictures ?? {})) {
		u.use(id, page(PAGE_NAMES.atlas, '/atlas'));
	}
	const articles = features();
	const places = content().kinds.get('place');
	const list = page(atlas.articles.title, '/atlas/articles');
	for (const article of articles) {
		const on = page(article.title, featureAddress(article.id));
		const place = places?.get(article.id) as Full | undefined;
		u.use(article.hero, on);
		u.use(article.hero, list);
		for (const block of article.body) {
			if (block.type === 'fig' || block.type === 'afig') u.use(block.picture, on);
			if (block.type === 'sketch') u.use(`sketch-${article.id}`, on, 'graphics');
			if (block.type === 'scale' && place?.size) {
				const animal = `sil-${place.route}`;
				if (u.lists.graphics[animal] && u.lists.graphics.diver?.length_m) {
					u.use(animal, on, 'graphics');
					u.use('diver', on, 'graphics');
				}
			}
		}
		if (place?.route) {
			u.use(`plate-${place.route}`, on, 'graphics');
			u.use(`map-${place.route}`, on);
		}
		if (front.has(article.id)) {
			u.use(article.hero, page(PAGE_NAMES.atlas, '/atlas'));
		}
		for (const other of articles) {
			if (other.id !== article.id) u.use(other.hero, on);
		}
	}
}

export const publishedArticles = (): ScienceArticle[] =>
	[
		...((files().written.get('science-article')?.values() ?? []) as Iterable<ScienceArticle>)
	].filter((a) => !release || (a.state === 'full' && a.reviewed));

const articlePage = (article: ScienceArticle): Page =>
	article.state === 'full'
		? page(article.title, articleAddress(article.section, article.id))
		: { title: article.title, href: null };

function scienceUses(u: Uses) {
	const sections = scienceSections();
	for (const article of publishedArticles()) {
		if (article.state !== 'full') continue;
		const on = articlePage(article);
		const section = sections.find((s) => s.id === article.section);
		if (article.hero) {
			u.use(article.hero.picture, on, 'graphics');
			if (section?.articles.includes(article.id)) {
				u.use(article.hero.picture, page(section.name, sectionAddress(section.id)), 'graphics');
			}
		}
		for (const { fig } of article.parts ?? []) {
			// A diagram drawn by the page names no picture.
			if (fig && !isDrawn(fig)) {
				u.use(article.figs?.[fig]?.picture, on, 'graphics');
			}
		}
	}
}

function storyUses(u: Uses) {
	for (const story of told()) {
		u.use(
			story.hero?.picture,
			[page(story.title, storyAddress(story.id)), page(PAGE_NAMES.stories, '/stories')],
			'graphics'
		);
		for (const { figure } of story.chapters) {
			u.use(figure?.picture, page(story.title, storyAddress(story.id)), 'graphics');
		}
	}
}

// A model's still stands on its own page and in its asset's panel.
function modelUses(u: Uses) {
	const assets = content().kinds.get('asset');
	for (const model of publishedModels()) {
		u.use(model.still, page(model.full_name, modelAddress(model.id)));
		if (model.side) u.use(model.side, page(modelWords.lineUp.title, lineUpAddress));
		if (model.scene) {
			const dive = page(model.full_name, modelDiveAddress(model.id));
			u.use(model.scene.still, dive);
			// The side view beside the depth is the figure's drawing of the craft.
			const figure = model.scene.figure ? figureOf(model.scene.figure) : undefined;
			if (figure?.type === 'section') u.use(figure.craft.graphic, dive, 'graphics');
			// A scene with its own stops shows the model's side view there.
			else if (!figure && model.side) u.use(model.side, dive);
		}
		for (const id of [model.still, model.side, model.scene?.still]) {
			const at = id && u.key(id);
			const shown = at && u.found.get(at);
			if (shown) shown.still = true;
		}
		const asset = assets?.get(model.id);
		if (asset) u.use(model.still, page(asset.name, entryAddress('asset', asset.id)));
	}
}

// A visit's pictures stand on its page.
function siteUses(u: Uses) {
	for (const found of publishedSites()) {
		const on = page(found.full_name, siteAddress(found));
		// The pictures that stand for a film's shots, where no film runs.
		const films = (found.films ?? []).flatMap((film) => film.shots.map((shot) => shot.still));
		for (const id of [found.still, found.then_now?.then, found.then_now?.now, ...films]) {
			if (id) u.use(id, on);
		}
		// A tour's page marks each stop on the craft seen from her side.
		const side = publishedModels().find((model) => model.id === found.tour)?.side;
		if (side) u.use(side, on);
		// All but the photograph are renders of ours, credited apart from the generated illustrations.
		for (const id of [found.still, found.then_now?.then, ...films]) {
			const at = id && u.key(id);
			const shown = at && u.found.get(at);
			if (shown) shown.still = true;
		}
	}
}

// A figure's still stands on the landing of Science and on each piece that shows its card; its
// drawings on its own page.
function figureUses(u: Uses) {
	const landing = page(science.name, '/science');
	const articles = publishedArticles().filter((a) => a.state === 'full');
	for (const figure of publishedFigures()) {
		const on = page(figure.title, figureAddress(figure.id));
		const cards = [
			...articles
				.filter((a) => a.parts?.some((part) => part.interactive === figure.id))
				.map(articlePage),
			...told()
				.filter((story) => story.interactive === figure.id)
				.map((story) => page(story.title, storyAddress(story.id))),
			...([...(content().kinds.get('mission')?.values() ?? [])] as Full[])
				.filter((entry) => entry.interactive === figure.id)
				.map((entry) => page(entry.name, entryAddress('mission', entry.id)))
		];
		u.use(figure.still, [landing, ...cards], 'graphics');
		// A chart of the years shows its still on its own page too, until the values are in.
		if (figure.type === 'years' || figure.type === 'map') {
			u.use(figure.still, on, 'graphics');
			if (figure.type === 'map') {
				u.use(figure.under, on);
				u.use(figure.over, on);
			}
			continue;
		}
		if (figure.type === 'section') {
			u.use(figure.craft.graphic, on, 'graphics');
			u.use(figure.plan.picture, on);
			continue;
		}
		for (const { drawing } of [...figure.items, ...figure.facts]) {
			u.use(drawing?.graphic, on, 'graphics');
		}
	}
}

function citing(): { page: Page; sources: Source[] }[] {
	const pieces: { page: Page; sources: Source[] }[] = [];
	const add = (on: Page, sources: Source[] | undefined) => {
		if (sources?.length) pieces.push({ page: on, sources });
	};
	const { kinds } = content();
	for (const { url, folder } of KINDS) {
		for (const entry of kinds.get(folder)?.values() ?? []) {
			add(page(entry.name, entryAddress(url, entry.id)), entry.sources);
		}
	}
	for (const section of scienceSections()) {
		// A section's sources are its first lesson's: a lesson held back cites nothing.
		if (section.opener && !firstLesson(section)) continue;
		add(page(section.name, sectionAddress(section.id)), section.sources);
	}
	for (const article of publishedArticles()) add(articlePage(article), article.sources);
	for (const story of told()) add(page(story.title, storyAddress(story.id)), story.sources);
	for (const figure of publishedFigures()) {
		add(page(figure.title, figureAddress(figure.id)), figure.sources);
	}
	for (const article of features()) {
		add(page(article.title, featureAddress(article.id)), article.sources);
	}
	for (const model of publishedModels()) {
		add(page(model.full_name, modelAddress(model.id)), model.sources);
	}
	for (const found of publishedSites()) {
		add(page(found.full_name, siteAddress(found)), found.sources);
	}
	for (const id of LIST_IDS) {
		const listed = listSections(id).flatMap((section) => section.entries);
		add(
			listPage(id),
			listed.flatMap((entry) => entry.sources)
		);
	}
	add(
		page(PAGE_NAMES.glossary, '/science/glossary'),
		single<{ sources: Source[] }>('glossary')?.sources
	);
	return pieces;
}

// The most frequent value; a tie goes to the one that sorts first.
function usual(values: string[]): string | null {
	const counts = new Map<string, number>();
	for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
	const sorted = [...counts].sort(([a, m], [b, n]) => n - m || a.localeCompare(b, 'en'));
	return sorted[0]?.[0] ?? null;
}

function cited(): Cited[] {
	const found = new Map<string, { labels: string[]; kinds: string[]; citedBy: Page[] }>();
	for (const piece of citing()) {
		for (const { url, label, kind } of piece.sources) {
			let held = found.get(url);
			if (!held) found.set(url, (held = { labels: [], kinds: [], citedBy: [] }));
			held.labels.push(label);
			if (kind && kind !== 'source') held.kinds.push(kind);
			addPage(held.citedBy, piece.page);
		}
	}
	return [...found].map(([url, { labels, kinds, citedBy }]) => ({
		url,
		label: usual(labels)!,
		kind: usual(kinds),
		citedBy
	}));
}

function homeUses(u: Uses) {
	u.use(STILL, page(shell.home, '/'));
}

export const manifests = (): Manifests => inOneRead(gathered);

function gathered(): Manifests {
	const u = uses();
	homeUses(u);
	atlasUses(u);
	featureUses(u);
	scienceUses(u);
	storyUses(u);
	modelUses(u);
	siteUses(u);
	figureUses(u);
	listUses(u);
	const shown = [...u.found.values()].sort((a, b) => a.id.localeCompare(b.id, 'en'));
	const videos = [...u.videos].sort((a, b) => a.title.localeCompare(b.title, 'en'));
	return { shown, videos, sources: cited(), ownWork: shown.filter((one) => one.own) };
}
