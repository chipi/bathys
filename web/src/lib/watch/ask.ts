// What the pages ask of the products' routes (RFC-023).
import { oceanSeries, watchAnswer, watchGrid, watchList } from '#lib/api.ts';
import type { Answer, Drawing, MapInfo, Today, WatchId } from './types.ts';

// The platform holds no value to show; a page words that apart from a failed request.
export const notHeld = (error: unknown): boolean =>
	error instanceof Error && /: 404$/.test(error.message);

export async function askToday(id: WatchId, leave: AbortSignal): Promise<Today> {
	const found = (await watchList(leave)).answers.find((one) => one.id === id);
	if (!found) throw new Error('/watch: 404');
	return found;
}

export const askAnswer = (id: WatchId, leave: AbortSignal): Promise<Answer> =>
	watchAnswer(id, leave);

export async function askMap(
	answer: Answer,
	leave: AbortSignal
): Promise<{ info: MapInfo; grid: Uint8Array } | null> {
	const { id, revision } = answer.today;
	return answer.map && { info: answer.map, grid: await watchGrid(id, revision, leave) };
}

// The form of answer holds no small drawing for the list: the temperature's line is the series
// route's monthly means since 2020, and a map is that of the product's whole answer.
export async function askDrawing(today: Today, leave: AbortSignal): Promise<Drawing | null> {
	if (today.id === 'ocean-temperature') {
		const from = '2020';
		const series = await oceanSeries(
			'sst_global',
			{ from: `${from}-01-01`, to: today.newest_input_day },
			leave
		);
		return {
			kind: 'line',
			values: series.points.map((point) => point.value),
			first: from,
			last: today.newest_input_day.slice(0, 4)
		};
	}
	const map = await askMap(await askAnswer(today.id, leave), leave);
	return map && { kind: 'map', ...map };
}
