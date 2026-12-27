// A feature article as a card: its opening picture, kicker, title, line and reading time.
import { featureAddress } from '#lib/address.ts';
import type { Card } from '#lib/components/feature/types.ts';
import { featureArticles, type FeatureArticle } from '#lib/server/editorial.ts';
import { graphic, picture } from '#lib/server/media.ts';
import { minutes } from '#lib/server/reading.ts';
import { release } from '#lib/server/release.ts';
import { photo } from '../[kind]/[id]/story/view.server.ts';

function opening({ hero }: FeatureArticle): Card['picture'] {
	const found = hero ? photo(hero) : null;
	if (!found) return undefined;
	return { ...found, own: !picture(hero!)?.src && !!graphic(hero!)?.src };
}

const said = ({ body }: FeatureArticle) =>
	body.flatMap((block) => ('text' in block ? block.text : []));

// A release has no page for an article without a recorded review.
export const featureCards = () =>
	featureArticles().flatMap((article) => {
		if (release && !article.reviewed) return [];
		return {
			href: featureAddress(article.id),
			title: article.title,
			kicker: article.kicker,
			dek: article.dek,
			minutes: minutes(said(article)),
			picture: opening(article),
			reviewed: article.reviewed ? article.reviewed.on : ''
		};
	});

// What the front page of Stories shows. The sort is stable: articles reviewed on one day keep the
// order of their files.
export const newestCards = () =>
	[...featureCards()].sort((a, b) => b.reviewed.localeCompare(a.reviewed)).slice(0, 6);
