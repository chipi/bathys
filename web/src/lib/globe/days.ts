// The days the server holds, the arithmetic of stepping through them, and the day in the address.
import { heldDays, type HeldDays } from '#lib/api.ts';
import type { Variable } from '#lib/dayfile/ramps.ts';

// The record starts here (D93).
const FIRST_DAY = '2020-01-01';
// The widest window route 26 answers.
const WINDOW = 366;

export const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
export const isoDay = (day: number) => new Date(day * 86_400_000).toISOString().slice(0, 10);

export type Held =
	// 'days' are sorted, and a day that is not among them is a gap.
	{ phase: 'off' | 'asking' | 'failed' | 'notServed' } | { phase: 'held'; days: string[] };

function listed({ first_day, last_day, missing }: HeldDays): string[] {
	if (!first_day || !last_day) return [];
	const gap = new Set(missing);
	const days: string[] = [];
	for (let n = dayNumber(first_day); n <= dayNumber(last_day); n++) {
		const day = isoDay(n);
		if (!gap.has(day)) days.push(day);
	}
	return days;
}

async function allHeld(signal: AbortSignal): Promise<Held> {
	const failed: Held = { phase: 'failed' };
	const newest = await heldDays({}, signal);
	if (newest === 'unavailable') return failed;
	if (newest.state === 'unavailable' || !newest.last_day) return { phase: 'notServed' };

	const windows: { from: string; to: string }[] = [];
	const floor = dayNumber(FIRST_DAY);
	for (let to = dayNumber(newest.last_day) - WINDOW; to >= floor; to -= WINDOW) {
		windows.push({ from: isoDay(Math.max(floor, to - WINDOW + 1)), to: isoDay(to) });
	}
	const older = await Promise.all(windows.map((window) => heldDays(window, signal)));
	const days: string[] = [];
	for (const answer of [newest, ...older]) {
		if (answer === 'unavailable') return failed;
		days.push(...listed(answer));
	}
	return { phase: 'held', days: days.sort() };
}

// Asked once, when a layer is first switched on; again only after a failure.
export function createHeld(tell: (next: Held) => void) {
	let leave: AbortController | null = null;
	let settled: Held['phase'] = 'off';

	return {
		load() {
			if (settled === 'held' || settled === 'asking') return;
			const mine = (leave = new AbortController());
			const answer = (next: Held) => {
				if (mine.signal.aborted) return;
				settled = next.phase;
				tell(next);
			};
			answer({ phase: 'asking' });
			allHeld(mine.signal).then(answer, () => answer({ phase: 'failed' }));
		},
		stop() {
			leave?.abort();
		}
	};
}

export function step(days: string[], day: string, by: 1 | -1): string | null {
	const found = by > 0 ? days.find((d) => d > day) : days.findLast((d) => d < day);
	return found ?? null;
}

// The same day of the next or previous month, or that month's last day where it is shorter.
function shifted(day: string, by: 1 | -1): string {
	const [year, month, date] = day.split('-').map(Number);
	const last = new Date(Date.UTC(year, month + by, 0)).getUTCDate();
	return new Date(Date.UTC(year, month - 1 + by, Math.min(date, last))).toISOString().slice(0, 10);
}

export function month(days: string[], day: string, by: 1 | -1): string | null {
	const target = shifted(day, by);
	const found = by > 0 ? days.find((d) => d >= target) : days.findLast((d) => d <= target);
	if (found) return found;
	// Past an end: the end itself, unless the reader already stands on it.
	const end = by > 0 ? days.at(-1) : days[0];
	return end && (by > 0 ? end > day : end < day) ? end : null;
}

export function nearest(days: string[], day: string): string {
	const wanted = dayNumber(day);
	const off = (d: string) => Math.abs(dayNumber(d) - wanted);
	return days.reduce((best, d) => (off(d) < off(best) ? d : best));
}

// The runs of days not held, counted from the first held one.
export function gaps(days: string[]): { from: number; to: number }[] {
	const first = dayNumber(days[0]);
	return days.slice(1).flatMap((day, i) => {
		const from = dayNumber(days[i]) - first + 1;
		const to = dayNumber(day) - first - 1;
		return to >= from ? { from, to } : [];
	});
}

export function dateFrom(search: string): string | null {
	const date = new URLSearchParams(search).get('date');
	if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
	const day = dayNumber(date);
	return Number.isFinite(day) && isoDay(day) === date ? date : null;
}

export function layerFrom(search: string): Variable | null {
	return new URLSearchParams(search).get('layer') === 'anom' ? 'anom' : null;
}

// The newest day carries nothing in the address; nor does a globe with no layer.
export function addressFor(
	from: URL,
	date: string | null,
	variable: Variable | null,
	newest: string | null
): URL {
	const url = new URL(from);
	const past = variable && date && date !== newest ? date : null;
	if (past) url.searchParams.set('date', past);
	else url.searchParams.delete('date');
	if (past && variable === 'anom') url.searchParams.set('layer', 'anom');
	else url.searchParams.delete('layer');
	return url;
}
