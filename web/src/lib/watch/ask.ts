// What the pages call. A product whose routes are served is asked there, and the rest are put
// together by the stand-in; a product moves from one to the other by joining SERVED.
import { watchAnswer, watchGrid, watchList } from '#lib/api.ts';
import { longDay } from '#lib/components/pulse/front/front.ts';
import { watch as words } from '#lib/strings/watch.ts';
import {
	answerOf,
	standHistory,
	standLine,
	standMap,
	standToday,
	type MapWords
} from './stand-in.ts';
import type { Answer, Drawing, MapInfo, ProductId, Today, WatchId } from './types.ts';

export { notHeld } from './stand-in.ts';

// None yet: the routes of RFC-023 are described and not served.
export const SERVED: ReadonlySet<ProductId> = new Set();

const mapWords: MapWords = {
	heat: { classes: words.map.strengths, sentence: words.map.heat },
	reef: { classes: words.map.reefs.slice(1), sentence: words.map.reef }
};

export async function askToday(id: WatchId, leave: AbortSignal): Promise<Today> {
	if (!SERVED.has(id)) return standToday(id, leave);
	const found = (await watchList(leave)).answers.find((one) => one.id === id);
	if (!found) throw new Error('/watch: 404');
	return found;
}

export async function askAnswer(id: WatchId, leave: AbortSignal): Promise<Answer> {
	if (SERVED.has(id)) return watchAnswer(id, leave);
	const today = await standToday(id, leave);
	return answerOf(today, await standHistory(today, leave), null, longDay(today.day));
}

export async function askMap(
	answer: { today: Today; map: MapInfo | null },
	leave: AbortSignal
): Promise<{ info: MapInfo; grid: Uint8Array } | null> {
	const { id, revision } = answer.today;
	if (!SERVED.has(id)) return standMap(id, mapWords, leave);
	return answer.map && { info: answer.map, grid: await watchGrid(id, revision, leave) };
}

export async function askDrawing(today: Today, leave: AbortSignal): Promise<Drawing | null> {
	if (today.id === 'ocean-temperature') return standLine(today.newest_input_day, leave);
	const answer = SERVED.has(today.id) ? await watchAnswer(today.id, leave) : { today, map: null };
	const map = await askMap(answer, leave);
	return map && { kind: 'map', ...map };
}
