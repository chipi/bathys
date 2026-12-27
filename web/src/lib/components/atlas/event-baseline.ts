import { eventAddress } from '#lib/address.ts';
import type { Baseline, OceanEvent } from '#lib/api.ts';
import { BASELINES } from '#lib/components/pulse/view.ts';

// Null where the address names none: an event's id carries its baseline, so its page shows its own.
export function namedBaseline(search: string): Baseline | null {
	const named = new URLSearchParams(search).get('baseline');
	return BASELINES.find((one) => one === named) ?? null;
}

// Where the page goes when the address names the baseline the event was not detected against.
export function counterpartAddress(event: OceanEvent, chosen: Baseline | null): string | null {
	if (!event.baseline || !chosen || chosen === event.baseline || !event.counterpart_id) return null;
	return eventAddress(event.counterpart_id, chosen);
}
