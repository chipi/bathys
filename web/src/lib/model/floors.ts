// Which floor a dive's scene has, and the rules of the page that hold for one of them alone. A rule
// keyed on less than the floor it was written for acts on another dive too.
import { firstSentence } from './sentence.ts';
import type { ShippedScene } from './types.ts';

export type Floor =
	// A drawn bottom with its chimneys, the floor of a rift, a walk among coral.
	| 'bottom'
	| 'rift'
	| 'walk'
	// A flat floor on which a pale shape was reported, seen from a sphere.
	| 'reported'
	// A bare floor with a close look at its small life.
	| 'trench'
	// The plain water round a flat floor.
	| 'sea';

export type Side = 'out' | 'sphere';

export function floorOf(world: ShippedScene): Floor {
	if (world.bottom) return 'bottom';
	if (world.rift) return 'rift';
	if (world.coral) return 'walk';
	const sights = Object.values(world.plain?.sights ?? {});
	if (sights.includes('pale-shape')) return world.window ? 'reported' : 'sea';
	return sights.includes('amphipods') || sights.includes('close-life') ? 'trench' : 'sea';
}

const reported = (world: ShippedScene | undefined) => !!world && floorOf(world) === 'reported';

/** Where a stop is seen from until the reader chooses: what a stop shows only at the window opens there. */
export function sideAt(world: ShippedScene | undefined, stop: string): Side {
	return reported(world) && world!.plain!.sights[stop] ? 'sphere' : 'out';
}

/** What is said under the window: where a pale shape was reported, the words of it at its stop alone. */
export function windowNoteAt(world: ShippedScene | undefined, stop: string): string | undefined {
	const note = world?.window?.note;
	if (!note || !reported(world) || world!.plain!.sights[stop] === 'pale-shape') return note;
	return firstSentence(note);
}

/** Whether a stop's words are followed by the pages that tell more of it. */
export const linksStops = (world: ShippedScene | undefined) => reported(world);
