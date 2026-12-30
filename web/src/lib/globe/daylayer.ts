// One day's layer on the globe: routes 26, 27 and 25 in that order (26 only to find the newest
// day), and the states a reader is told. Nothing is drawn without the day's evidence record.
import { dayFile, heldDays, oneDay, type EvidenceRecord } from '#lib/api.ts';
import { decode, type DayData } from '#lib/dayfile/decode.ts';
import type { Variable } from '#lib/dayfile/ramps.ts';
import { readValid } from '#lib/dayfile/valid.ts';

export type DayLayer =
	| { phase: 'off' }
	// 'notServed': no day is held that may be shown; 'noValue': the named day is not held.
	| { phase: 'asking' | 'failed' | 'notServed' | 'noValue'; variable: Variable }
	| {
			phase: 'shown';
			variable: Variable;
			day: DayData;
			state: 'current' | 'late';
			productState: string | null;
			record: EvidenceRecord;
	  };

const KEPT = 3;

export function createDayLayer(tell: (next: DayLayer) => void) {
	let leave: AbortController | null = null;
	const kept = new Map<string, DayData>();

	function keep(key: string, day: DayData) {
		kept.delete(key);
		kept.set(key, day);
		if (kept.size > KEPT) kept.delete(kept.keys().next().value!);
	}

	async function load(
		variable: Variable,
		date: string | null,
		signal: AbortSignal
	): Promise<DayLayer> {
		const failed = { phase: 'failed', variable } as const;
		const notServed = { phase: 'notServed', variable } as const;
		const noValue = { phase: 'noValue', variable } as const;

		if (!date) {
			const days = await heldDays({}, signal);
			if (days === 'unavailable') return failed;
			if (days.state === 'unavailable' || !days.last_day) return notServed;
			date = days.last_day;
		}

		const one = await oneDay(date, signal);
		if (one === 'not held') return noValue;
		if (one === 'unavailable') return failed;
		const record = one.evidence.find((item) => item.id === one.evidence_id);
		if (!record) return notServed;

		const key = `${one.day} ${one.rev}`;
		let day = kept.get(key);
		if (!day) {
			const file = await dayFile(one.day, one.rev, signal);
			if (file === 'not held') return noValue;
			if (file === 'unavailable') return failed;
			day = readValid(await decode(file));
			if (day.day !== one.day) return failed;
		}
		keep(key, day);
		return {
			phase: 'shown',
			variable,
			day,
			state: one.state,
			productState: one.product_state,
			record
		};
	}

	return {
		// A newer choice aborts the older one, whose answer is then never told. No date is the newest.
		choose(variable: Variable | null, date: string | null = null) {
			leave?.abort();
			if (!variable) return tell({ phase: 'off' });
			const mine = (leave = new AbortController());
			const answer = (next: DayLayer) => {
				if (!mine.signal.aborted) tell(next);
			};
			tell({ phase: 'asking', variable });
			load(variable, date, mine.signal).then(answer, () => answer({ phase: 'failed', variable }));
		}
	};
}
