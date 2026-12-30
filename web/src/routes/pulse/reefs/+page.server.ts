import { picture } from '#lib/server/media.ts';
import { onwardTo } from '#lib/server/onward.ts';

// The places this build has a page for, so that a reef is linked only where one stands.
const places = import.meta.glob<{ id: string; kind: string }>('@content/place/*.json', {
	eager: true,
	import: 'default'
});

// The relief under the map and the mask of its sea, where the body this build runs on holds them.
export function load() {
	return {
		onward: onwardTo('reef-heat-stress', 'reef-2016'),
		pictures: {
			relief: picture('pulse-reefs-relief')?.src ?? null,
			sea: picture('pulse-reefs-sea')?.src ?? null
		},
		pages: Object.values(places)
			.filter((place) => place.kind === 'reef')
			.map((place) => place.id)
	};
}
