import { listEntries } from '#lib/server/catalogue.ts';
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
	return { places };
};
