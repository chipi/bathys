// What the pages ask of the products' routes (RFC-023).
import { watchAnswer, watchGrid, watchList } from '#lib/api.ts';
import type { Answer, Listed, MapInfo, Today, WatchId } from './types.ts';

// The platform holds no value to show; a page words that apart from a failed request.
export const notHeld = (error: unknown): boolean =>
	error instanceof Error && /: 404$/.test(error.message);

// One request answers the whole list.
export const askList = async (leave: AbortSignal): Promise<Listed[]> =>
	(await watchList(leave)).answers;

export const askAnswer = (id: WatchId, leave: AbortSignal): Promise<Answer> =>
	watchAnswer(id, leave);

// A map's grid, under the revision of the answer it belongs to.
export const askGrid = (today: Today, leave: AbortSignal): Promise<Uint8Array> =>
	watchGrid(today.id, today.revision, leave);

export type Drawn = { info: MapInfo; grid: Uint8Array };
