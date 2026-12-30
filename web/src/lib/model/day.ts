// The day a scene shows, where the scene tells it itself: the same shape a figure of a section gives.
import type { Stop } from '#lib/components/interactive/types.ts';
import type { OwnStop } from './types.ts';

export interface Day {
	stops: Stop[];
	timeline: [number, number][];
	length: number;
	start: number;
	rest: number;
}

// Apart on the line, for stops no source gives a time.
const APART = 10;

/** Untimed stops carry an empty clock: the page then shows none, and offers steps alone. */
export function ownDay(
	stops: OwnStop[],
	sources: { id: string; label: string; url: string }[],
	// The stop the page opens on; without it, the deepest.
	opens?: string
): Day {
	const told = new Map(sources.map(({ id, label, url }) => [id, { label, href: url }]));
	const made: Stop[] = stops.map((stop, at) => ({
		id: stop.id,
		minute: stop.minute ?? at * APART,
		title: stop.title,
		text: stop.text,
		clock: stop.clock ?? '',
		workedClock: false,
		feet: stop.feet,
		workedDepth: false,
		lamps: stop.lamps,
		// 0 stands for a pressure no source records: none is shown.
		bar: stop.bar ?? 0,
		signs: stop.signs ?? [],
		...(stop.quote && { quote: { text: stop.quote.text, by: stop.quote.by } }),
		told: stop.citations.flatMap(({ key }) => told.get(key) ?? [])
	}));
	const [first] = made;
	const [hours, minutes] = first.clock.split(':').map(Number);
	const deepest = Math.max(...stops.map((stop) => stop.feet));
	return {
		stops: made,
		timeline: made.map((stop) => [stop.minute, stop.feet!]),
		length: made.at(-1)!.minute,
		start: first.clock ? hours * 60 + minutes - first.minute : 0,
		rest: (made.find((stop) => stop.id === opens) ?? made.find((stop) => stop.feet === deepest)!)
			.minute
	};
}
