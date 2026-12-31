// Where Jules is at a moment. A barracuda hangs: he drifts a little about one place and now and then
// makes one short dash, then eases back. The same for whoever asks, so that others can give him room.

export interface JulesAt {
	at: [number, number, number];
	// His nose up or down, radians.
	pitch: number;
	// How hard he is swimming: 0 while he hangs, 1 in the middle of a dash.
	effort: number;
}

// Seconds between dashes, the first one, how long it lasts and how far it takes him, metres.
export const DASH = { every: 47, first: 19, lasts: 0.7, far: 1.3, back: 14 };

const ease = (t: number) => t * t * (3 - 2 * t);

// `heading` is his turn about y as the scene has it: at 0 his nose points to +x.
export function julesAt(
	home: [number, number, number],
	heading: number,
	clock: number,
	still = false
): JulesAt {
	const [x, y, z] = home;
	if (still) return { at: [x, y, z], pitch: 0.06, effort: 0 };
	const since = (((clock - DASH.first) % DASH.every) + DASH.every) % DASH.every;
	const dashed = clock >= DASH.first;
	let ahead = 0;
	let effort = 0;
	if (dashed && since < DASH.lasts) {
		const t = since / DASH.lasts;
		ahead = DASH.far * (1 - (1 - t) ** 3);
		effort = Math.sin(Math.PI * t);
	} else if (dashed && since < DASH.lasts + DASH.back) {
		const t = (since - DASH.lasts) / DASH.back;
		ahead = DASH.far * (1 - ease(t));
		effort = 0.12 * Math.sin(Math.PI * t);
	}
	ahead += Math.sin(clock * 0.11) * 0.08;
	return {
		at: [
			x + Math.cos(heading) * ahead,
			y + Math.sin(clock * 0.37) * 0.035,
			z - Math.sin(heading) * ahead
		],
		pitch: 0.06 + Math.sin(clock * 0.23) * 0.025,
		effort
	};
}

// Seconds: the first yawn after the scene comes alive, then one every so often.
export const YAWN = { every: 31, first: 8, lasts: 2, gape: 0.4 };

// How far his jaw is dropped by a yawn, in radians. "Jules was yawning" (Cousteau, 1964).
export function yawnAt(clock: number) {
	const since = (clock - YAWN.first) % YAWN.every;
	if (clock < YAWN.first || since > YAWN.lasts) return 0;
	return YAWN.gape * Math.sin((Math.PI * since) / YAWN.lasts) ** 2;
}
