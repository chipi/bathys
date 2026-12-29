import { entryAddress, featureAddress } from '#lib/address.ts';
import { served } from '#lib/components/atlas/routes.ts';
import { wordsOf } from '#lib/components/feature/label.ts';
import type {
	ArticleView,
	FeatureBlock,
	Photo,
	Plate,
	Prose,
	Route,
	Scale,
	Sketch
} from '#lib/components/feature/types.ts';
import { linksOf } from '#lib/server/catalogue.ts';
import type { Entry } from '#lib/server/content.ts';
import {
	featureArticles,
	scienceArticle,
	type Block,
	type FeatureArticle
} from '#lib/server/editorial.ts';
import { inlineLink } from '#lib/server/inline-link.ts';
import { creditOf, graphic, picture } from '#lib/server/media.ts';
import { parseInline } from '#lib/server/refs.ts';
import { release } from '#lib/server/release.ts';
// The dots' places on the base map stayed with the mock-up when the places moved to content/.
import routeMaps from '#lib/components/feature/route-maps.json';

export type FeaturePlace = Entry &
	Partial<Omit<Route, 'name' | 'where' | 'base' | 'pos'>> & {
		where?: string;
		data?: string;
		route?: string;
		size?: [number, string] | [number, string, string];
	};

const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

export function photo(id: string, alt?: string): Photo | null {
	const found = picture(id);
	if (found?.src) {
		const credit = creditOf(found);
		const { src, focal } = found;
		return {
			src,
			alt: alt ?? found.alt ?? found.caption ?? found.title,
			credit,
			...(focal && { focal }),
			...(found.no_free_area && { noFreeArea: true as const })
		};
	}
	const drawn = graphic(id);
	if (!drawn?.src) return null;
	const { src, name, note, focal } = drawn;
	return {
		src,
		alt: alt ?? name ?? '',
		credit: null,
		own: true,
		...(note && { caption: note }),
		...(focal && { focal }),
		...(drawn.no_free_area && { noFreeArea: true as const })
	};
}

type Label = Extract<FeatureBlock, { type: 'afig' }>['labels'][number];

const stem = (file: string) => file.replace(/\.[a-z]+$/i, '');

function plate(key: string): Plate | null {
	const found = graphic(`plate-${key}`);
	if (!found?.src || !found.name) return null;
	const { src, aspect, name, sci, reference } = found;
	const { look } = found as { look?: string };
	return { src, aspect, name, sci, look, reference: stem(reference.file) };
}

function sketch(id: string): Sketch | null {
	const found = graphic(`sketch-${id}`);
	if (!found?.src) return null;
	const placed: Sketch['placed'] = [];
	const listed: Sketch['listed'] = [];
	for (const label of found.labels ?? []) {
		if (label.length === 4) placed.push({ title: label[2], text: label[3] });
		else listed.push({ title: label[0], text: label[1] });
	}
	const { src, aspect, note, reference } = found;
	return { src, aspect, note, placed, listed, reference: stem(reference.file) };
}

function scale(place: FeaturePlace): Scale | null {
	const animal = graphic(`sil-${place.route}`);
	const diver = graphic('diver');
	if (!place.size || !animal?.src || !diver?.src || !diver.length_m) return null;
	const [length, ...rest] = place.size;
	return {
		length,
		name: rest.at(-1)!,
		unverified: rest.length > 1 && !!rest[0],
		animal: { src: animal.src, aspect: animal.aspect },
		diver: { src: diver.src, aspect: diver.aspect, length: diver.length_m }
	};
}

function route(place: FeaturePlace): Route | null {
	const maps: Record<string, { pos: Record<string, number[]> }> = routeMaps;
	const key = place.route;
	if (!key || !Object.hasOwn(maps, key)) return null;
	return {
		name: place.name,
		where: place.where ?? '',
		base: (picture(`map-${key}`) ?? graphic(`map-${key}`))?.src ?? null,
		pos: maps[key].pos,
		labels: place.labels ?? [],
		pts: place.pts ?? [],
		segs: place.segs ?? [],
		phases: place.phases ?? [],
		months: place.months ?? {},
		callouts: place.callouts ?? [],
		mapLabels: place.mapLabels ?? []
	};
}

function prose(article: string, text: string): Exclude<Prose, string> {
	return parseInline(text).map((segment) => {
		if (segment.type === 'text') return segment;
		if (segment.type === 'evidence') {
			throw new Error(`feature-article/${article}: no evidence notes for '{ev:${segment.key}}'`);
		}
		const { href } = inlineLink(segment.ref);
		return { type: 'link', text: segment.text, href };
	});
}

function blocks(article: FeatureArticle, place: FeaturePlace, mapped: boolean): FeatureBlock[] {
	let first = true;
	const cut = (text: string) => prose(article.id, text);
	return article.body.flatMap((block: Block): FeatureBlock | [] => {
		switch (block.type) {
			case 'p': {
				const made: FeatureBlock = { type: 'p', text: cut(block.text), first };
				first = false;
				return made;
			}
			case 'h':
				return { type: 'h', text: block.text };
			case 'quote':
				return { type: 'quote', text: cut(block.text), who: block.who };
			case 'fig': {
				const caption = cut(block.caption);
				const found = photo(block.picture, wordsOf(caption));
				return found ? { type: 'fig', photo: found, caption } : [];
			}
			case 'afig': {
				const caption = cut(block.caption);
				const found = photo(block.picture, wordsOf(caption));
				const labels = block.labels.map(([x, y, title, text, side]): Label => {
					return [x, y, title, cut(text), side];
				});
				return found ? { type: 'afig', photo: found, caption, labels } : [];
			}
			case 'sketch': {
				const found = sketch(article.id);
				return found ? { type: 'sketch', sketch: found } : [];
			}
			case 'scale': {
				const found = scale(place);
				return found ? { type: 'scale', scale: found } : [];
			}
			// The month strip sits under the map; on its own it stands only where no map is drawn.
			case 'season':
				return !mapped && place.months ? { type: 'season' } : [];
			// The plate and the map are placed by the page. A chart's numbers are not in content/ yet.
			default:
				return [];
		}
	});
}

// A release lists no science article that has no page.
function offered({ kind, id }: { kind: string; id: string }): boolean {
	if (!release || kind !== 'science-article') return true;
	const article = scienceArticle(id);
	return article?.state === 'full' && !!article.reviewed;
}

function related(id: string): Pick<ArticleView, 'science' | 'related'> {
	const { out, in: inward } = linksOf('place', id);
	const links = new Map(
		[...out, ...inward]
			.filter((l) => l.kind !== 'feature-article')
			.map((l) => [`${l.kind}/${l.id}`, l])
	);
	const sorted = [...links.values()].sort(
		(a, b) => Number(b.kind === 'science-article') - Number(a.kind === 'science-article')
	);
	return {
		science: sorted[0]?.kind === 'science-article',
		related: sorted.filter(offered).map((link) => ({
			name: link.name,
			// A planned science article has no page.
			href:
				link.kind === 'science-article' && scienceArticle(link.id)?.state === 'planned'
					? null
					: served(link.href)
		}))
	};
}

export function articleView(article: FeatureArticle, place: FeaturePlace): ArticleView {
	const drawn = route(place);
	const { id, kicker, title, dek, reviewed } = article;
	return {
		id,
		kicker,
		title,
		dek,
		hero: article.hero ? photo(article.hero) : null,
		reviewed: reviewed ? day.format(new Date(reviewed.on)) : null,
		place: { name: place.name, href: entryAddress('place', place.id) },
		facts: place.facts.map(({ label, value }) => ({ label, value })),
		globeHref: served(`/globe?place=${place.id}`),
		colophonHref: served('/colophon'),
		creditsHref: served('/credits'),
		plate: place.route ? plate(place.route) : null,
		route: drawn,
		season: !drawn && place.months ? { phases: place.phases ?? [], months: place.months } : null,
		blocks: blocks(article, place, !!drawn),
		...related(place.id),
		data: place.data ?? null,
		sources: place.sources.map(({ label, url }) => ({ label, url })),
		more: featureArticles().flatMap((other) => {
			if (other.id === id || !other.hero || (release && !other.reviewed)) return [];
			return {
				href: featureAddress(other.id),
				src: photo(other.hero)?.src ?? null,
				focal: photo(other.hero)?.focal,
				own: photo(other.hero)?.own,
				kicker: other.kicker,
				title: other.title
			};
		})
	};
}
