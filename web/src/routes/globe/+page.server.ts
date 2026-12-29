import { subkind } from '#lib/components/atlas/kinds.ts';
import type { PlacePoint } from '#lib/globe/labels.ts';
import { listEntries } from '#lib/server/catalogue.ts';
import { catalogueCards } from '../atlas/views.server.ts';
import type { PageServerLoad } from './$types';

interface Placed {
	id: string;
	position?: { lon: number; lat: number };
}

/** Every place that has a position, as the Atlas catalogue shows it. */
function placePoints(): PlacePoint[] {
	const cards = new Map(catalogueCards('place').map((card) => [card.id, card]));
	return (listEntries('place') as Placed[]).flatMap(({ id, position }) => {
		const card = cards.get(id);
		if (!card || !position) return [];
		return {
			id,
			name: card.name,
			kind: card.subkind,
			kindName: subkind('place', card.subkind).one,
			lon: position.lon,
			lat: position.lat,
			line: card.curio ?? '',
			href: card.href,
			...(card.frame?.type === 'picture' && {
				picture: {
					src: card.frame.src,
					alt: card.frame.description ?? card.frame.alt,
					...(card.frame.drawn && { drawn: card.frame.drawn })
				}
			})
		};
	});
}

export const load: PageServerLoad = () => ({ points: placePoints() });
