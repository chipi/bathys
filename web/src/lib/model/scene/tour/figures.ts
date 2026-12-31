// A figure of the tour as it stands where the site puts it: the village's plain people, posed by the same
// rule in the picture and in the tests of it.
import type { Figure } from '#lib/site/types.ts';
import type { People } from '../village/people.ts';

/** Where nobody is in water: under the bow one lies on a couch. */
export const LYING_SCALE = 0.68;

export function posed(maker: People, one: Figure, who: number) {
	// In water by the record: in a diving suit, a diver with mask and aqualung on a ladder; else one
	// who lies on a couch.
	const dives = one.pose === 'swim' && one.suit === 'black';
	const lies = one.pose === 'swim' && !dives;
	const person = maker.make({ suit: one.suit, gear: dives, mask: dives, beanie: one.beanie, who });
	// On the front, the face to a window, the shins up where there is no room to stretch.
	person.set(
		{ pose: dives ? 'climb' : lies ? 'lie' : one.pose, gone: 0.2, speed: 0 },
		who * 0.7,
		dives
	);
	person.group.position.set(...one.at);
	person.group.rotation.y = -one.turn;
	if (lies) person.group.scale.setScalar(LYING_SCALE);
	person.group.updateMatrixWorld(true);
	return person;
}
