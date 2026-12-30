import { onwardTo } from '#lib/server/onward.ts';
import { listEntries } from '#lib/server/catalogue.ts';
import { scienceArticle } from '#lib/server/editorial.ts';
import { catalogueCards } from '../../atlas/views.server.ts';
import type { PageServerLoad } from './$types';

interface Placed {
	id: string;
	position?: { lon: number; lat: number };
}

// Our places that have a position, as the Atlas shows them, so that a cut can name those it passes.
export const load: PageServerLoad = () => {
	const cards = new Map(catalogueCards('place').map((card) => [card.id, card]));
	const places = (listEntries('place') as Placed[]).flatMap(({ id, position }) => {
		const card = cards.get(id);
		if (!card || !position) return [];
		return { id, name: card.name, lon: position.lon, lat: position.lat, href: card.href };
	});
	// A science article is linked only where this build has it written.
	const article = (section: string, id: string) => {
		const found = scienceArticle(id);
		return found && found.state !== 'planned' ? `/science/${section}/${id}` : undefined;
	};
	const articles = {
		heat: article('temperature', 'ocean-heat'),
		sea: article('temperature', 'sea-level-rise'),
		acid: article('chemistry', 'carbon-and-acidity'),
		oxygen: article('chemistry', 'oxygen-in-the-sea')
	};
	return { places, articles, onward: onwardTo('oxygen-in-the-sea', 'line-that-hurts') };
};
